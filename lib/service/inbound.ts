import { after } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { handleTicket } from "@/lib/service/agent";
import { notifyActivity } from "@/lib/notify";

export type InboundMail = {
  email: string;
  name: string | null;
  subject: string;
  body: string;
  /** Unieke id van de mail bij de aanbieder (voor ontdubbelen). */
  providerMessageId: string;
  /** Message-ID-header van de mail zelf (voor het antwoord in dezelfde thread). */
  messageIdHeader: string | null;
};

/** Zet een binnengekomen klantmail in een (bestaand of nieuw) ticket en laat de serviceagent het afhandelen. */
export async function ingestMail(mail: InboundMail): Promise<{ ok: true; ticket?: string; duplicate?: true }> {
  const { email, subject, body, messageIdHeader } = mail;
  const db = supabaseAdmin();
  const { data: dup } = await db.from("ticket_messages").select("id").eq("provider_message_id", mail.providerMessageId).maybeSingle();
  if (dup) return { ok: true, duplicate: true };

  // Vervolgmail bij een open ticket van dezelfde klant (laatste 30 dagen) hoort bij dat ticket.
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data: open } = await db
    .from("tickets")
    .select("id")
    .eq("customer_email", email)
    .neq("status", "gesloten")
    .gte("updated_at", since)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let ticketId = open?.id as string | undefined;
  if (ticketId) {
    await db.from("tickets").update({ status: "nieuw", last_message_id: messageIdHeader, updated_at: new Date().toISOString() }).eq("id", ticketId);
    // Een nog niet verstuurd concept is achterhaald door de nieuwe mail.
    await db.from("ticket_messages").delete().eq("ticket_id", ticketId).eq("direction", "concept");
  } else {
    const { data: created, error } = await db
      .from("tickets")
      .insert({ customer_email: email, customer_name: mail.name, subject, last_message_id: messageIdHeader })
      .select("id")
      .single();
    if (error) throw error;
    ticketId = created.id as string;
  }

  const { error: msgErr } = await db.from("ticket_messages").insert({
    ticket_id: ticketId, direction: "in", author: "klant", subject, body, provider_message_id: mail.providerMessageId,
  });
  if (msgErr?.code === "23505") return { ok: true, duplicate: true };
  if (msgErr) throw msgErr;

  await notifyActivity("klantvraag", `Nieuwe klantvraag (ticket ${ticketId.slice(0, 8)}). Lees en beantwoord in /admin/service.`);

  // Analyse na het antwoord aan Postmark; mislukt het, dan pakt de service-cron het ticket (status 'nieuw') later op.
  const id = ticketId;
  after(async () => {
    try {
      await handleTicket(id);
    } catch (err) {
      console.error("serviceagent: ticket afhandelen mislukt", id, err);
    }
  });
  return { ok: true, ticket: ticketId };
}
