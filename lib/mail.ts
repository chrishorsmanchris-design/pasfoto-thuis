import "server-only";
import { BRAND } from "./brand";

/**
 * Uitgaande e-mail via Postmark (https://postmarkapp.com/developer/api/email-api).
 * Zonder POSTMARK_SERVER_TOKEN wordt er niets verstuurd en geeft de functie false terug,
 * zodat lokaal ontwikkelen zonder mailaccount werkt.
 */
export async function sendMail(opts: {
  to: string;
  subject: string;
  text: string;
  inReplyTo?: string | null; // Message-ID van de klantmail, zodat het antwoord in hetzelfde gesprek valt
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
      From: process.env.MAIL_FROM ?? `${BRAND.name} <${BRAND.email}>`,
      To: opts.to,
      Subject: opts.subject,
      TextBody: opts.text,
      Headers: headers,
      MessageStream: "outbound",
    }),
  });
  if (!res.ok) throw new Error(`Postmark ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { MessageID?: string };
  return { sent: true, messageId: json.MessageID };
}
