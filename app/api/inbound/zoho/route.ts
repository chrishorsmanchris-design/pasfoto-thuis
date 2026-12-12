import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { BRAND } from "@/lib/brand";
import { ingestMail } from "@/lib/service/inbound";

export const maxDuration = 300;

/**
 * Inkomende klantmail via Zoho Mail zelf (Instellingen > Integraties > Developer Space > Outgoing Webhooks, entiteit Mail).
 * Webhook-URL: https://<domein>/api/inbound/zoho?token=<INBOUND_WEBHOOK_TOKEN>
 * Optioneel: ZOHO_WEBHOOK_SECRET (de x-hook-secret uit het eerste verzoek van Zoho); dan controleren we ook X-Hook-Signature.
 * Zoho verwacht HTTP 200, anders wordt de webhook niet opgeslagen of later uitgezet.
 */
type ZohoMail = Record<string, unknown>;

const str = (v: unknown) => (typeof v === "string" ? v : "");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function tokenOk(request: Request): boolean {
  const expected = process.env.INBOUND_WEBHOOK_TOKEN;
  if (!expected) return false;
  return safeEqual(new URL(request.url).searchParams.get("token") ?? "", expected);
}

function signatureOk(request: Request, raw: string): boolean {
  const secret = process.env.ZOHO_WEBHOOK_SECRET?.trim();
  if (!secret) return true;
  const given = request.headers.get("x-hook-signature") ?? "";
  return safeEqual(given, createHmac("sha256", secret).update(raw).digest("base64"));
}

function htmlToText(html: string): string {
  return html
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Alleen de nieuwe tekst van een antwoord: citaat ("Op ... schreef ...", "On ... wrote:", "> ...") valt weg. */
function stripQuote(text: string): string {
  const lines = text.split("\n");
  const cut = lines.findIndex((l) => /^(op .{5,120} schreef|on .{5,120} wrote:|-{2,}\s*(original|oorspronkelijk)|van:\s|from:\s|>)/i.test(l.trim()));
  return (cut > 0 ? lines.slice(0, cut) : lines).join("\n").trim();
}

export async function POST(request: Request) {
  if (!tokenOk(request)) return new NextResponse(null, { status: 401 });
  const raw = await request.text();
  if (!signatureOk(request, raw)) return new NextResponse(null, { status: 401 });

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    console.log("zoho inbound: geen json, lengte", raw.length);
    return NextResponse.json({ ignored: "geen json" });
  }
  const mails = (Array.isArray(json) ? json : [json]) as ZohoMail[];
  console.log("zoho inbound:", mails.length, "mail(s), velden:", Object.keys(mails[0] ?? {}).join(","));
  const results = [];
  for (const m of mails) {
    const fromRaw = str(m.fromAddress) || str(m.sender);
    const email = (fromRaw.match(/[^\s<>"]+@[^\s<>"]+/)?.[0] ?? "").toLowerCase();
    const name = fromRaw.includes("<") ? fromRaw.replace(/<.*$/, "").replace(/"/g, "").trim() || null : null;
    // Eigen mail, bounces en no-reply nooit beantwoorden (voorkomt mailloops).
    if (!email.includes("@") || email === BRAND.email.toLowerCase() || /^(mailer-daemon|postmaster|no-?reply)@/.test(email)) {
      console.log("zoho inbound: genegeerd, afzender:", fromRaw.slice(0, 80));
      results.push({ ignored: "eigen of automatische mail" });
      continue;
    }
    const html = str(m.html);
    const text = stripQuote(html ? htmlToText(html) : str(m.summary)) || str(m.summary) || "(lege mail)";
    // Zoho's numerieke messageId is niet uniek per mail gebleken; de Message-ID-header (messageIdString) wel.
    const messageId = str(m.messageIdString) || str(m.messageId);
    const uniq = `${messageId || email}:${str(m.receivedTime) || str(m.sentDateInGMT)}`;
    results.push(
      await ingestMail({
        email,
        name,
        subject: (str(m.subject) || "(geen onderwerp)").slice(0, 300),
        body: text.slice(0, 20_000),
        providerMessageId: `zoho:${uniq}`,
        messageIdHeader: messageId ? (messageId.startsWith("<") ? messageId : `<${messageId}>`) : null,
      }),
    );
  }
  console.log("zoho inbound resultaat:", JSON.stringify(results));
  return NextResponse.json({ ok: true, results });
}
