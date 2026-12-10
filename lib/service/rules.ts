import { addWorkdays, formatDay, workdaysSince } from "../delivery";
import { getPackage } from "../packages";
import {
  ALWAYS_ESCALATE_ACTIONS, ALWAYS_ESCALATE_CATEGORIES, AUTO_CATEGORIES, GUARANTEE_DAYS, LOST_AFTER_WORKDAYS, serviceMode,
} from "./policy";

/**
 * De beslisregels van de serviceagent, bewust los van Claude en de database: het model stelt voor,
 * deze functies beslissen. Getest in scripts/test-service.ts.
 */

export interface OrderFacts {
  id: string;
  created_at: string;
  status: string;
  package_id: string;
  digital_addon: boolean;
  amount_cents: number;
  email: string;
  name: string;
  country: string;
  paid_at: string | null;
  shipped_at: string | null;
  sheet_path: string | null;
  print_status: string | null;
  tracking_url: string | null;
  tracking_code: string | null;
  /** Hoort de bestelling bij het e-mailadres van de afzender? Alleen dan geven we details. */
  sender_matches?: boolean;
}

export interface TriageLike {
  categorie: string;
  risico: "laag" | "middel" | "hoog";
  order_id: string | null;
  gewenste_actie: "geen" | "herdruk" | "terugbetaling" | "nieuwe_betaallink" | "handmatig";
  escaleren: boolean;
  reden_escalatie: string | null;
  antwoord: { onderwerp: string; tekst: string } | null;
}

export interface Decision {
  /** Antwoord direct versturen. */
  autoSend: boolean;
  /** De eigenaar moet beslissen. Het antwoord is dan een neutraal ontvangstbericht zonder toezeggingen. */
  escalate: boolean;
  /** Het antwoord mag weg, maar de eigenaar moet daarna iets uitvoeren (bijv. de nieuwe set versturen). */
  ownerTask: boolean;
  reason: string;
}

const paidDate = (o: OrderFacts) => new Date(o.paid_at ?? o.created_at);

/** Werkdagen sinds betaling. */
export const workdaysSincePaid = (o: OrderFacts, now = new Date()) => workdaysSince(paidDate(o), now);

/** Mag de klant een gratis nieuwe set krijgen omdat de bestelling te lang onderweg is? (/verzending: na 7 werkdagen) */
export function lostEligible(o: OrderFacts, now = new Date()): boolean {
  return ["betaald", "geprint", "verzonden"].includes(o.status) && workdaysSincePaid(o, now) >= LOST_AFTER_WORKDAYS;
}

/** Eerste dag waarop een niet-aangekomen bestelling vervangen mag worden. */
export const lostFrom = (o: OrderFacts) => addWorkdays(paidDate(o), LOST_AFTER_WORKDAYS);

const STATUS_NL: Record<string, string> = {
  open: "nog niet betaald", betaald: "betaald, wordt klaargemaakt voor de drukker", geprint: "bij de drukker",
  verzonden: "verzonden", geannuleerd: "geannuleerd", verlopen: "betaling verlopen",
};

/** Bestelgegevens als tekst voor het model. Alleen feiten, geen beloftes. */
export function describeOrder(o: OrderFacts, now = new Date()): string {
  if (o.sender_matches === false) {
    return `- bestelnummer ${o.id.slice(0, 8)}: LET OP, deze bestelling hoort bij een ander e-mailadres dan dat van de afzender. Geef geen details over de bestelling, vraag de klant te mailen vanaf het e-mailadres van de bestelling en zet escaleren op true.`;
  }
  const paid = o.paid_at ? paidDate(o) : null;
  const win = o.country === "NL" ? [2, 3] : [3, 6];
  const shippedDaysAgo = o.shipped_at ? Math.floor((now.getTime() - Date.parse(o.shipped_at)) / 86_400_000) : null;
  const lines = [
    `- id ${o.id} (bestelnummer ${o.id.slice(0, 8)})`,
    `  besteld ${o.created_at.slice(0, 10)}, pakket ${getPackage(o.package_id)?.name ?? o.package_id}${o.digital_addon ? " + digitaal bestand" : ""}, bezorgland ${o.country}`,
    `  status: ${STATUS_NL[o.status] ?? o.status}${o.print_status ? ` (drukker: ${o.print_status})` : ""}`,
  ];
  if (paid) {
    lines.push(`  betaald ${paid.toISOString().slice(0, 10)}, ${workdaysSince(paid, now)} werkdagen geleden`);
    lines.push(`  verwachte levering: ${formatDay(addWorkdays(paid, win[0]))} tot ${formatDay(addWorkdays(paid, win[1]))}`);
  }
  if (o.shipped_at) lines.push(`  verzonden ${o.shipped_at.slice(0, 10)} (${shippedDaysAgo} dagen geleden)`);
  lines.push(`  tracking: ${o.tracking_url ?? o.tracking_code ?? "geen"}`);
  if (paid && ["betaald", "geprint", "verzonden"].includes(o.status)) {
    lines.push(
      lostEligible(o, now)
        ? `  gratis vervanging bij niet aangekomen: toegestaan (${LOST_AFTER_WORKDAYS} werkdagen verstreken)`
        : `  gratis vervanging bij niet aangekomen: nog niet, mogelijk vanaf ${formatDay(lostFrom(o))}`,
    );
  }
  if (shippedDaysAgo !== null) lines.push(`  afkeurgarantie loopt tot ${GUARANTEE_DAYS} dagen na levering (verzonden ${shippedDaysAgo} dagen geleden)`);
  return lines.join("\n");
}

/**
 * Beslist, in code, wat er met een antwoord gebeurt:
 * - altijd naar de eigenaar: terugbetaling, annuleren, adres wijzigen, privacy, klacht, afkeurgarantie, printfouten,
 *   alles met hoog risico of waar het model twijfelt;
 * - een gratis nieuwe set toezeggen mag alleen voor een niet-aangekomen bestelling na 7 werkdagen;
 * - bij zulke zaken stuurt de agent in automodus wel direct een neutraal ontvangstbericht (zodat de klant niet wacht
 *   zonder reactie), behalve bij hoog risico (boze klant, juridische dreiging): dan gaat er niets uit;
 * - inhoudelijk automatisch antwoorden alleen in SERVICE_MODE=auto, bij laag risico en een automatische categorie.
 */
export function decide(t: TriageLike, orders: OrderFacts[], now = new Date()): Decision {
  const order = orders.find((o) => o.id === t.order_id);
  let escalate =
    t.escaleren || ALWAYS_ESCALATE_CATEGORIES.has(t.categorie) || ALWAYS_ESCALATE_ACTIONS.has(t.gewenste_actie) || t.risico === "hoog";
  let reason = t.reden_escalatie ?? `categorie ${t.categorie}`;
  let ownerTask = false;

  if (t.gewenste_actie === "herdruk") {
    if (t.categorie === "zending_probleem" && order && lostEligible(order, now)) ownerTask = true;
    else {
      escalate = true;
      reason = "nieuwe set gevraagd buiten de regels (alleen toegestaan bij niet aangekomen na 7 werkdagen)";
    }
  }

  if (escalate) {
    const holding = serviceMode() === "auto" && !!t.antwoord && t.risico !== "hoog";
    return { autoSend: holding, escalate: true, ownerTask: true, reason };
  }
  if (!t.antwoord) return { autoSend: false, escalate: false, ownerTask, reason: "geen antwoord nodig" };
  if (serviceMode() !== "auto") return { autoSend: false, escalate: false, ownerTask, reason: "conceptmodus" };
  if (t.risico !== "laag") return { autoSend: false, escalate: false, ownerTask, reason: "risico niet laag" };
  if (!AUTO_CATEGORIES.has(t.categorie)) return { autoSend: false, escalate: false, ownerTask, reason: "categorie niet automatisch" };
  return { autoSend: true, escalate: false, ownerTask, reason: "laag risico" };
}
