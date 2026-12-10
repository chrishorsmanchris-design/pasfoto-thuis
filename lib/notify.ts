import "server-only";

/**
 * Pushmelding naar de telefoon van de eigenaar via ntfy (https://ntfy.sh).
 * Installeer de ntfy-app, abonneer op het onderwerp uit NTFY_TOPIC en klaar.
 * Kies een lang, willekeurig onderwerp: iedereen die de naam kent kan meelezen
 * (of gebruik een eigen ntfy-server / account met NTFY_TOKEN).
 *
 * Faalt nooit hard: een melding mag een bestelling of webhook niet breken.
 */
export async function notifyOwner(opts: {
  title: string;
  message: string;
  priority?: "min" | "low" | "default" | "high" | "urgent";
  tags?: string[];
  click?: string; // URL die opent bij tikken op de melding
}): Promise<boolean> {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return false;
  const server = (process.env.NTFY_URL ?? "https://ntfy.sh").replace(/\/$/, "");
  const headers: Record<string, string> = {
    // ntfy leest titel uit een header; niet-ASCII kan via RFC 2047, maar we houden het simpel.
    Title: opts.title.replace(/[^\x20-\x7E]/g, "?"),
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
