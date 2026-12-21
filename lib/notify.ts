import "server-only";

/**
 * Pushmelding naar de telefoon van de eigenaar via ntfy (https://ntfy.sh).
 * Installeer de ntfy-app, abonneer op het onderwerp uit NTFY_TOPIC en klaar.
 * Kies een lang, willekeurig onderwerp: iedereen die de naam kent kan meelezen
 * (of gebruik een eigen ntfy-server / account met NTFY_TOKEN).
 *
 * Faalt nooit hard: een melding mag een bestelling of webhook niet breken.
 */
/**
 * Bericht in een Telegram-groep via een bot (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID).
 * Zonder die twee variabelen gebeurt er niets. Faalt nooit hard.
 */
export async function notifyTelegram(text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chat = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chat) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text: text.slice(0, 3900), disable_web_page_preview: true }),
    });
    if (!res.ok) console.error("Telegram-melding mislukt", res.status);
    return res.ok;
  } catch (err) {
    console.error("Telegram-melding mislukt", err);
    return false;
  }
}

/**
 * Drie categorieen, zodat je in Telegram (en ntfy) in een oogopslag ziet waar een melding over gaat:
 * - order: nieuwe bestelling
 * - klantvraag: klantmail, antwoord, herdruk
 * - review: nieuwe klantreview
 * - overig: incidenten, drukker/SFTP
 */
export type NotifyCategory = "order" | "klantvraag" | "review" | "overig";

const CATEGORY: Record<NotifyCategory, { emoji: string; label: string }> = {
  order: { emoji: "\u{1F6D2}", label: "ORDER" },
  klantvraag: { emoji: "\u{1F4AC}", label: "KLANTVRAAG" },
  review: { emoji: "\u2B50", label: "REVIEW" },
  overig: { emoji: "\u{1F514}", label: "OVERIG" },
};

/** Activiteitsregel (bijv. inkomende of uitgaande klantmail) alleen naar de Telegram-groep. Geen namen, adressen of mailtekst meesturen: alleen een ticket- of bestelnummer. */
export const notifyActivity = (category: NotifyCategory, text: string) =>
  notifyTelegram(`${CATEGORY[category].emoji} ${CATEGORY[category].label}\n${text}`);

export async function notifyOwner(opts: {
  category: NotifyCategory;
  title: string;
  message: string;
  priority?: "min" | "low" | "default" | "high" | "urgent";
  tags?: string[];
  click?: string; // URL die opent bij tikken op de melding
}): Promise<boolean> {
  // Alle eigenaarsmeldingen ook in de Telegram-groep (als die is ingesteld).
  const cat = CATEGORY[opts.category];
  await notifyTelegram(`${cat.emoji} ${cat.label}${opts.priority === "high" || opts.priority === "urgent" ? " \u26A0\uFE0F" : ""}\n${opts.title}\n${opts.message}${opts.click ? `\n${opts.click}` : ""}`);
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return false;
  const server = (process.env.NTFY_URL ?? "https://ntfy.sh").replace(/\/$/, "");
  const headers: Record<string, string> = {
    // ntfy leest titel uit een header; niet-ASCII kan via RFC 2047, maar we houden het simpel.
    Title: `${cat.label}: ${opts.title}`.replace(/[^\x20-\x7E]/g, "?"),
    Priority: opts.priority ?? "default",
  };
  if (opts.tags?.length) headers.Tags = opts.tags.join(",");
  if (opts.click) headers.Click = opts.click;
  if (process.env.NTFY_TOKEN) headers.Authorization = `Bearer ${process.env.NTFY_TOKEN}`;
  try {
    const res = await fetch(`${server}/${encodeURIComponent(topic)}`, { method: "POST", headers, body: opts.message });
    return res.ok;
  } catch (err) {
    console.error("ntfy-melding mislukt", err);
    return false;
  }
}
