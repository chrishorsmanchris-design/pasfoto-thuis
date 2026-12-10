import "server-only";
import { BUCKET, supabaseAdmin } from "./supabase";
import { sendMail, type MailAttachment } from "./mail";
import { BRAND } from "./brand";
import { baseUrl } from "./mollie";
import { addWorkdays, formatDay } from "./delivery";
import { euro, getPackage } from "./packages";
import { openIncident } from "./service/incidents";

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;
const COUNTRY_NL: Record<string, string> = { NL: "Nederland", BE: "België", DE: "Duitsland" };

/**
 * Bevestigingsmail na betaling. Bevat het bestelnummer (waar de klant en de serviceagent mee werken) en,
 * bij de digitale optie, de gecontroleerde pasfoto('s) als bijlage. Eenmalig: zet confirmation_mail_sent_at.
 * Geeft true terug als de mail is verstuurd (of al eerder verstuurd was).
 */
export async function sendOrderConfirmation(orderId: string): Promise<boolean> {
  const db = supabaseAdmin();
  const { data: o, error } = await db
    .from("orders")
    .select(
      "id, status, package_id, digital_addon, amount_cents, email, name, street, house_number, postal_code, city, country, paid_at, confirmation_mail_sent_at, order_photos(position, photos(cropped_path))",
    )
    .eq("id", orderId)
    .single();
  if (error) throw error;
  if (o.confirmation_mail_sent_at) return true;
  if (!["betaald", "geprint", "verzonden"].includes(o.status)) return false;

  const pkg = getPackage(o.package_id);
  const paid = new Date(o.paid_at ?? Date.now());
  const win = o.country === "NL" ? [2, 3] : [3, 6];

  const attachments: MailAttachment[] = [];
  if (o.digital_addon) {
    const rows = [...o.order_photos].sort((a, b) => a.position - b.position);
    const storage = db.storage.from(BUCKET);
    for (const [i, row] of rows.entries()) {
      const path = (row.photos as unknown as { cropped_path: string | null } | null)?.cropped_path;
      if (!path) continue;
      const { data, error: dlErr } = await storage.download(path);
      if (dlErr) throw dlErr;
      attachments.push({ name: `pasfoto-${i + 1}.jpg`, contentType: "image/jpeg", content: Buffer.from(await data.arrayBuffer()) });
    }
  }

  const text = `Hoi ${firstName(o.name)},

Bedankt voor je bestelling! We hebben je betaling van ${euro(o.amount_cents)} ontvangen.

Bestelnummer: ${o.id.slice(0, 8)}
Pakket: ${pkg?.name ?? o.package_id} (${pkg?.description ?? ""})${o.digital_addon ? "\nDigitaal bestand: ja, zie de bijlage" : ""}
Bezorgadres: ${o.name}, ${o.street} ${o.house_number}, ${o.postal_code} ${o.city} (${COUNTRY_NL[o.country] ?? o.country})

Wat gebeurt er nu?
We geven je bestelling binnen 1 werkdag door aan de drukker. Je pasfoto's liggen meestal tussen ${formatDay(addWorkdays(paid, win[0]))} en ${formatDay(addWorkdays(paid, win[1]))} in je brievenbus. Zodra ze onderweg zijn, krijg je een e-mail.
${o.digital_addon ? "\nIn de bijlage vind je je digitale pasfoto's (35 x 45 mm, 600 dpi). Een geprinte foto heb je nodig voor een Nederlands paspoort of ID-kaart.\n" : ""}
Vragen? Antwoord op deze mail en noem je bestelnummer. Keurt de gemeente je foto toch af, dan krijg je een gratis nieuwe set: ${baseUrl()}/garantie

Groet,
${BRAND.name}`;

  const { sent } = await sendMail({
    to: o.email,
    subject: `Bestelling ${o.id.slice(0, 8)} ontvangen (${BRAND.name})`,
    text,
    attachments,
  });
  if (sent) await db.from("orders").update({ confirmation_mail_sent_at: new Date().toISOString() }).eq("id", o.id);
  return sent;
}

/** Verstuurt de bevestiging en maakt een incident als dat mislukt bij een bestelling met digitaal bestand (betaald product). */
export async function sendOrderConfirmationSafe(orderId: string, digitalAddon: boolean) {
  try {
    await sendOrderConfirmation(orderId);
  } catch (err) {
    console.error("Bevestigingsmail mislukt", orderId, err);
    if (digitalAddon) {
      await openIncident({
        type: "systeem",
        title: `Bevestigingsmail met digitaal bestand mislukt voor bestelling ${orderId.slice(0, 8)}`,
        summary: String(err),
        severity: "hoog",
        source: "detectie",
        orderId,
        proposedAction: "handmatig",
        needsOwner: true,
        dedupeKey: `bevestiging:${orderId}`,
      });
    }
  }
}
