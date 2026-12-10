import "server-only";
import type { PrintJob, PrintProvider } from "./types";

/**
 * Print API (Groningen), https://www.printapi.nl
 * Docs: https://portal.printapi.nl/test/docs (OAuth client credentials, POST /orders).
 *
 * LET OP: hun fotoprints worden op 300-grams papier gedrukt (digitale pers). Laat eerst bevestigen
 * dat dit als "glad fotopapier van hoge kwaliteit" telt voordat deze partner live gaat.
 *
 * Env: PRINTAPI_CLIENT_ID, PRINTAPI_CLIENT_SECRET, PRINTAPI_PRODUCT_ID (10x15 fotoprint),
 *      PRINTAPI_BASE_URL (standaard de testomgeving).
 */
const base = () => process.env.PRINTAPI_BASE_URL ?? "https://test.printapi.nl/v2";

let token: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const res = await fetch(`${base()}/oauth`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.PRINTAPI_CLIENT_ID!,
      client_secret: process.env.PRINTAPI_CLIENT_SECRET!,
    }),
  });
  if (!res.ok) throw new Error(`Print API auth mislukt: ${res.status}`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 };
  return token.value;
}

export const printApi: PrintProvider = {
  id: "printapi",
  name: "Print API (Groningen)",
  isConfigured: () =>
    Boolean(process.env.PRINTAPI_CLIENT_ID && process.env.PRINTAPI_CLIENT_SECRET && process.env.PRINTAPI_PRODUCT_ID),
  supports: (country) => ["NL", "BE", "DE"].includes(country),
  async submit(job: PrintJob) {
    const r = job.recipient;
    const body = {
      id: job.orderId.slice(0, 36),
      email: r.email,
      items: job.sheets.map((sheet, i) => ({
        id: `${job.orderId.slice(0, 30)}-${i}`,
        productId: process.env.PRINTAPI_PRODUCT_ID,
        pageCount: 1,
        quantity: 1,
        files: { content: sheet.pdfUrl },
      })),
      shipping: {
        address: {
          name: r.name,
          line1: `${r.street} ${r.houseNumber}`,
          postCode: r.postalCode,
          city: r.city,
          country: r.country,
        },
      },
      metadata: JSON.stringify({ orderId: job.orderId }),
    };
    const res = await fetch(`${base()}/orders`, {
      method: "POST",
      headers: { authorization: `Bearer ${await getToken()}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Print API bestelling mislukt: ${res.status} ${await res.text()}`);
    const json = (await res.json()) as { id?: string };
    return { externalId: json.id ?? job.orderId };
  },
};
