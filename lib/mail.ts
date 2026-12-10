import "server-only";
import { BRAND } from "./brand";

export interface MailAttachment {
  name: string;
  contentType: string;
  content: Buffer;
}

/** Afzender: MAIL_FROM, anders de merknaam met het contactadres. Het domein moet in Postmark geverifieerd zijn. */
export const mailFrom = () => process.env.MAIL_FROM || `${BRAND.name} <${BRAND.email}>`;

/**
 * Uitgaande e-mail via Postmark (https://postmarkapp.com/developer/api/email-api).
 * Zonder POSTMARK_SERVER_TOKEN wordt er niets verstuurd en geeft de functie sent: false terug,
 * zodat lokaal ontwikkelen zonder mailaccount werkt.
 *
 * MAIL_REPLY_TO (optioneel): antwoorden komen hier binnen in plaats van op de afzender. Nodig als het
 * contactadres in een mailbox zonder doorstuurfunctie staat (zie docs/serviceagent.md, route 2).
 */
export async function sendMail(opts: {
  to: string;
  subject: string;
  text: string;
  inReplyTo?: string | null; // Message-ID van de klantmail, zodat het antwoord in hetzelfde gesprek valt
  attachments?: MailAttachment[];
}): Promise<{ sent: boolean; messageId?: string }> {
  const token = process.env.POSTMARK_SERVER_TOKEN;
  if (!token) {
    console.warn("POSTMARK_SERVER_TOKEN ontbreekt; mail niet verstuurd:", opts.subject);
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
      From: mailFrom(),
      To: opts.to,
      ReplyTo: process.env.MAIL_REPLY_TO || undefined,
      Subject: opts.subject,
      TextBody: opts.text,
      Headers: headers,
      Attachments: opts.attachments?.map((a) => ({
        Name: a.name,
        Content: a.content.toString("base64"),
        ContentType: a.contentType,
      })),
      MessageStream: "outbound",
    }),
  });
  if (!res.ok) throw new Error(`Postmark ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { MessageID?: string };
  return { sent: true, messageId: json.MessageID };
}
