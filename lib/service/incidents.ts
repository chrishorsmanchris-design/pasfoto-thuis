import "server-only";
import { supabaseAdmin } from "../supabase";
import { notifyOwner } from "../notify";
import { baseUrl } from "../mollie";
import { workdaysSince } from "../delivery";

export type IncidentType =
  | "foto_afgekeurd" | "zending_vertraagd" | "zending_kwijt" | "printfout" | "betaling_mislukt"
  | "terugbetaling" | "privacy" | "systeem" | "overig";
export type IncidentStatus = "nieuw" | "in_behandeling" | "wacht_op_klant" | "geescaleerd" | "opgelost" | "gesloten";
export type Severity = "laag" | "middel" | "hoog";
export type ProposedAction = "geen" | "herdruk" | "terugbetaling" | "nieuwe_betaallink" | "handmatig";
export type Actor = "agent" | "beheer" | "systeem" | "klant";

export const INCIDENT_LABEL: Record<IncidentType, string> = {
  foto_afgekeurd: "Foto afgekeurd",
  zending_vertraagd: "Zending vertraagd",
  zending_kwijt: "Zending kwijt",
  printfout: "Printfout",
  betaling_mislukt: "Betaling mislukt",
  terugbetaling: "Terugbetaling gevraagd",
  privacy: "Privacyverzoek",
  systeem: "Systeemfout",
  overig: "Overig",
};

/**
 * Opent een incident (of geeft het bestaande terug bij dezelfde dedupe_key) en
 * stuurt een pushmelding als het aandacht van de eigenaar nodig heeft.
 */
export async function openIncident(input: {
  type: IncidentType;
  title: string;
  summary?: string;
  severity?: Severity;
  source: "klant" | "detectie" | "beheer";
  orderId?: string | null;
  ticketId?: string | null;
  proposedAction?: ProposedAction;
  needsOwner?: boolean;
  dedupeKey?: string;
  actor?: Actor;
  /** Pushmelding bij needsOwner of hoge ernst (standaard aan). Zet uit als de aanroeper zelf één melding stuurt. */
  notify?: boolean;
}): Promise<{ id: string; created: boolean }> {
  const db = supabaseAdmin();
  if (input.dedupeKey) {
    const { data: existing } = await db.from("incidents").select("id, status").eq("dedupe_key", input.dedupeKey).maybeSingle();
    if (existing) {
      // Dezelfde klacht komt terug nadat de agent hem sloot, en nu moet de eigenaar eraan: heropenen.
      if (input.needsOwner && ["opgelost", "gesloten"].includes(existing.status)) {
        await setIncidentStatus(existing.id, "geescaleerd", input.actor ?? "systeem", "opnieuw opgepakt na een nieuwe mail");
      }
      return { id: existing.id, created: false };
    }
  }
  const needsOwner = input.needsOwner ?? false;
  const { data, error } = await db
    .from("incidents")
    .insert({
      type: input.type,
      title: input.title,
      summary: input.summary ?? null,
      severity: input.severity ?? "middel",
      source: input.source,
      order_id: input.orderId ?? null,
      ticket_id: input.ticketId ?? null,
      proposed_action: input.proposedAction ?? null,
      needs_owner: needsOwner,
      status: needsOwner ? "geescaleerd" : "nieuw",
      dedupe_key: input.dedupeKey ?? null,
    })
    .select("id")
    .single();
  if (error) {
    // Gelijktijdige detectie met dezelfde sleutel: de ander was eerder.
    if (error.code === "23505" && input.dedupeKey) {
      const { data: again } = await db.from("incidents").select("id").eq("dedupe_key", input.dedupeKey).single();
      if (again) return { id: again.id, created: false };
    }
    throw error;
  }
  await logIncidentEvent(data.id, input.actor ?? "systeem", "aangemaakt", input.summary ?? input.title);

  if (input.notify !== false && (needsOwner || input.severity === "hoog")) {
    await notifyOwner({
      title: `Incident: ${INCIDENT_LABEL[input.type]}`,
      message: input.title + (needsOwner ? "\nWacht op jouw beslissing." : ""),
      priority: input.severity === "hoog" ? "high" : "default",
      tags: ["warning"],
      click: `${baseUrl()}/admin/service`,
    });
  }
  return { id: data.id, created: true };
}

export async function logIncidentEvent(
  incidentId: string,
  actor: Actor,
  kind: string,
  message: string,
  data?: Record<string, unknown>,
) {
  await supabaseAdmin().from("incident_events").insert({ incident_id: incidentId, actor, kind, message, data: data ?? null });
}

export async function setIncidentStatus(incidentId: string, status: IncidentStatus, actor: Actor, note?: string) {
  const db = supabaseAdmin();
  const now = new Date().toISOString();
  const update: Record<string, unknown> = { status, updated_at: now };
  if (status === "opgelost" || status === "gesloten") {
    update.resolved_at = now;
    update.needs_owner = false;
  }
  if (status === "geescaleerd") update.needs_owner = true;
  const { error } = await db.from("incidents").update(update).eq("id", incidentId);
  if (error) throw error;
  await logIncidentEvent(incidentId, actor, "status", note ? `${status}: ${note}` : status);
}

/**
 * Automatische detectie (draait in de service-cron):
 * betaalde bestellingen die na 2 werkdagen nog niet verzonden zijn (de site belooft: binnen 1 werkdag naar de
 * drukker, 2 tot 3 werkdagen in de brievenbus). Weekenden en feestdagen tellen niet mee.
 * "Kwijt" volgt alleen uit een klantmail: leveringsbevestiging krijgen we niet van de post.
 */
export async function detectIncidents(now = new Date()): Promise<{ lateToShip: number }> {
  const db = supabaseAdmin();
  const { data: open, error } = await db
    .from("orders")
    .select("id, paid_at, name, status, print_status")
    .in("status", ["betaald", "geprint"])
    .not("paid_at", "is", null)
    .lt("paid_at", new Date(now.getTime() - 2 * 86_400_000).toISOString())
    .limit(100);
  if (error) throw error;
  let created = 0;
  for (const o of open ?? []) {
    if (workdaysSince(new Date(o.paid_at!), now) < 2) continue;
    const res = await openIncident({
      type: "zending_vertraagd",
      title: `Bestelling ${o.id.slice(0, 8)} (${o.name.trim().split(/\s+/)[0]}) is ${workdaysSince(new Date(o.paid_at!), now)} werkdagen na betaling nog niet verzonden${o.print_status ? ` (drukker: ${o.print_status})` : ""}`,
      severity: "hoog",
      source: "detectie",
      orderId: o.id,
      proposedAction: "handmatig",
      needsOwner: true,
      dedupeKey: `nietverzonden:${o.id}`,
    });
    if (res.created) created++;
  }
  return { lateToShip: created };
}
