import "server-only";
import { BRAND } from "./brand";

/**
 * Uitgaande e-mail. Voorkeur: Zoho ZeptoMail (ZEPTOMAIL_TOKEN), anders Postmark (POSTMARK_SERVER_TOKEN).
 * Zonder token wordt er niets verstuurd en geeft de functie sent: false terug,
 * zodat lokaal ontwikkelen zonder mailaccount werkt.
 */
export async function sendMail(opts: {
  to: string;
  subject: string;
  text: string;
  inReplyTo?: string | null; // Message-ID van de klantmail, zodat het antwoord in hetzelfde gesprek valt
}): Promise<{ sent: boolean; messageId?: string }> {
  if (process.env.ZEPTOMAIL_TOKEN) return sendViaZeptoMail(opts);
  return sendViaPostmark(opts);
}

type MailOpts = Parameters<typeof sendMail>[0];

/**
 * Adres waar klantantwoorden heen moeten (MAIL_REPLY_TO), bijvoorbeeld het inbound-adres van de serviceagent.
 * Niet gezet: antwoorden gaan naar het afzenderadres.
 */
const replyTo = () => process.env.MAIL_REPLY_TO?.trim() || undefined;

/** "Naam <adres>" of kaal adres uit MAIL_FROM. */
function parseFrom(): { address: string; name?: string } {
  const raw = process.env.MAIL_FROM ?? `${BRAND.name} <${BRAND.email}>`;
  const m = raw.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  return m ? { name: m[1] || undefined, address: m[2] } : { address: raw.trim() };
}

/**
 * Zoho ZeptoMail (https://www.zoho.com/zeptomail/help/api/email-sending.html).
 * ZEPTOMAIL_TOKEN is de Send Mail-token van de mail agent (met of zonder "Zoho-enczapikey " ervoor).
 * ZEPTOMAIL_URL: API-adres van jouw regio; standaard Europa.
 */
async function sendViaZeptoMail(opts: MailOpts): Promise<{ sent: boolean; messageId?: string }> {
  const token = (process.env.ZEPTOMAIL_TOKEN ?? "").replace(/^Zoho-enczapikey\s+/i, "");
  const url = process.env.ZEPTOMAIL_URL ?? "https://api.zeptomail.eu/v1.1/email";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Zoho-enczapikey ${token}`,
    },
    body: JSON.stringify({
      from: parseFrom(),
      to: [{ email_address: { address: opts.to } }],
      subject: opts.subject,
      textbody: opts.text,
      ...(replyTo() ? { reply_to: [{ address: replyTo() }] } : {}),
      ...(opts.inReplyTo ? { mime_headers: { "In-Reply-To": opts.inReplyTo, References: opts.inReplyTo } } : {}),
    }),
  });
  if (!res.ok) throw new Error(`ZeptoMail ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { request_id?: string };
  return { sent: true, messageId: json.request_id };
}

/** Postmark (https://postmarkapp.com/developer/api/email-api), als reserve. */
async function sendViaPostmark(opts: MailOpts): Promise<{ sent: boolean; messageId?: string }> {
  const token = process.env.POSTMARK_SERVER_TOKEN;
  if (!token) {
    console.warn("Geen ZEPTOMAIL_TOKEN of POSTMARK_SERVER_TOKEN; mail niet verstuurd:", opts.subject);
    return { sent: false };
  }
  const headers = opts.inReplyTo
    ? [
        { Name: "In-Reply-To", Value: opts.inReplyTo },
        { Name: "References", Value: opts.inReplyTo },
      ]
    : [];
  const res = await fetch("https://api.postmarkapp.com/email", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Postmark-Server-Token": token,
    },
    body: JSON.stringify({
      From: process.env.MAIL_FROM ?? `${BRAND.name} <${BRAND.email}>`,
      To: opts.to,
      Subject: opts.subject,
      TextBody: opts.text,
      ...(replyTo() ? { ReplyTo: replyTo() } : {}),
      Headers: headers,
      MessageStream: "outbound",
    }),
  });
  if (!res.ok) throw new Error(`Postmark ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { MessageID?: string };
  return { sent: true, messageId: json.MessageID };
}
