import "server-only";
import { supabaseAdmin } from "../supabase";
import { sendMail } from "../mail";
import { BRAND, reviewUrl } from "../brand";
import { openIncident } from "../service/incidents";
import { isDanish, shippedDa } from "../mail-da";
import { PROVIDERS } from "./router";
import type { PrintStatus } from "./types";

export interface OrderRow {
  id: string;
  email: string;
  name: string;
  status: string;
  print_provider: string | null;
  print_external_id: string | null;
  print_status: string | null;
  print_submitted_at: string | null;
  shipping_mail_sent_at: string | null;
  country?: string | null;
}

export const COLUMNS =
  "id, email, name, status, print_provider, print_external_id, print_status, print_submitted_at, shipping_mail_sent_at, country";

/** Voornaam voor de aanhef; valt terug op de hele naam. */
const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

async function sendShippedMail(order: OrderRow, status: PrintStatus) {
  const tracking = status.trackingUrl
    ? `\nVolg je zending: ${status.trackingUrl}\n`
    : status.trackingCode
      ? `\nTrackingcode: ${status.trackingCode}\n`
      : "";
  const review = reviewUrl();
  const reviewText = review
    ? `\nTevreden met je pasfoto's? Een korte review helpt anderen enorm: ${review}\n`
    : "";
  if (isDanish(order.country)) {
    const da = shippedDa({
      first: firstName(order.name),
      tracking: status.trackingUrl ? `\nFølg din forsendelse: ${status.trackingUrl}\n` : status.trackingCode ? `\nSporingskode: ${status.trackingCode}\n` : "",
      review: review ? `\nTilfreds med dine pasfotos? En kort anmeldelse hjælper andre: ${review}\n` : "",
      brand: BRAND.name,
    });
    return sendMail({ to: order.email, ...da });
  }
  return sendMail({
    to: order.email,
    subject: `Je pasfoto's zijn onderweg (${BRAND.name})`,
    text: `Hoi ${firstName(order.name)},\n\nJe pasfoto's zijn gedrukt en op de post gedaan. Ze liggen meestal binnen 1 tot 2 werkdagen in je brievenbus.\n${tracking}\nSnijd de foto's langs de snijtekens uit. Neem een lineaal mee naar het gemeentehuis: elke foto moet 35 x 45 mm zijn. Klopt er iets niet, antwoord dan op deze mail.\n${reviewText}\nGroet,\n${BRAND.name}`,
  });
}

/**
 * Verwerkt een nieuwe status van de partner in onze bestelling:
 * - bewaart status en tracking;
 * - verzonden: bestelling op "verzonden" en eenmalig een mail naar de klant;
 * - geannuleerd of vastgehouden: incident voor de eigenaar.
 */
export async function applyPrintStatus(order: OrderRow, status: PrintStatus) {
  const db = supabaseAdmin();
  const now = new Date().toISOString();
  const update: Record<string, unknown> = {
    print_status: status.state,
    print_status_checked_at: now,
  };
  if (status.trackingCode) update.tracking_code = status.trackingCode;
  if (status.trackingUrl) update.tracking_url = status.trackingUrl;

  if (status.state === "verzonden" && order.status !== "verzonden") {
    update.status = "verzonden";
    update.shipped_at = now;
  }
  await db.from("orders").update(update).eq("id", order.id);

  if (status.state === "verzonden" && !order.shipping_mail_sent_at) {
    try {
      const { sent } = await sendShippedMail(order, status);
      if (sent) await db.from("orders").update({ shipping_mail_sent_at: now }).eq("id", order.id);
    } catch (e) {
      console.error("Verzendmail mislukt", order.id, e);
    }
  }

  if (status.state === "geannuleerd" || status.state === "vastgehouden") {
    await openIncident({
      type: "printfout",
      title: `${order.print_provider}: bestelling ${order.id.slice(0, 8)} is ${status.state === "geannuleerd" ? "geannuleerd" : "vastgehouden"} (${status.raw})`,
      summary: "De printpartner drukt deze bestelling niet af. Controleer het bestand en het adres in het dashboard van de partner.",
      severity: "hoog",
      source: "detectie",
      orderId: order.id,
      proposedAction: "herdruk",
      needsOwner: true,
      dedupeKey: `print:${order.id}:${status.state}`,
    });
  }
  return update;
}

/** Vraagt de status op bij de partner (nooit op basis van een webhook-inhoud) en verwerkt hem. */
export async function syncOrderPrintStatus(orderId: string) {
  const db = supabaseAdmin();
  const { data: order } = await db.from("orders").select(COLUMNS).eq("id", orderId).single();
  if (!order?.print_provider || !order.print_external_id) return null;
  const provider = PROVIDERS[order.print_provider];
  if (!provider || provider.id === "handmatig" || !provider.isConfigured()) return null;
  const status = await provider.getStatus(order.print_external_id, order.id);
  await applyPrintStatus(order, status);

  // Print API: "Created" blijft staan als PaymentMode niet op factuur staat; meld dat na 2 uur.
  if (status.state === "onvolledig" && order.print_submitted_at) {
    const age = Date.now() - new Date(order.print_submitted_at).getTime();
    if (age > 2 * 3600_000) {
      await openIncident({
        type: "printfout",
        title: `${provider.name}: bestelling ${order.id.slice(0, 8)} is na 2 uur nog niet doorgezet (${status.raw})`,
        summary: "Controleer in het dashboard van de partner of er een betaling of instelling openstaat (bij Print API: PaymentMode op factuur).",
        severity: "hoog",
        source: "detectie",
        orderId: order.id,
        proposedAction: "handmatig",
        needsOwner: true,
        dedupeKey: `print:${order.id}:onvolledig`,
      });
    }
  }

  // Partners zonder API-status (SFTP): geen verzendbevestiging binnen de afgesproken tijd? Dan meldt de eigenaar zich bij de drukker.
  if (provider.staleAfterHours && status.state === "in_behandeling" && order.print_submitted_at) {
    const hours = (Date.now() - new Date(order.print_submitted_at).getTime()) / 3600_000;
    if (hours > provider.staleAfterHours) {
      await openIncident({
        type: "printfout",
        title: `${provider.name}: bestelling ${order.id.slice(0, 8)} is na ${Math.round(hours / 24)} dagen nog niet verzonden`,
        summary: "De drukker heeft geen verzendbevestiging gestuurd. Vraag bij de drukker na of de bestelling is ontvangen en gedrukt, en zet de status op de beheerpagina.",
        severity: "hoog",
        source: "detectie",
        orderId: order.id,
        proposedAction: "handmatig",
        needsOwner: true,
        dedupeKey: `print:${order.id}:achterstallig`,
      });
    }
  }
  return status;
}

/** Bestellingen die bij een externe partner liggen en nog niet verzonden of geannuleerd zijn. */
export async function openPrintOrders(limit = 100) {
  const { data } = await supabaseAdmin()
    .from("orders")
    .select("id")
    .eq("status", "geprint")
    .not("print_provider", "is", null)
    .neq("print_provider", "handmatig")
    .limit(limit);
  return data ?? [];
}
