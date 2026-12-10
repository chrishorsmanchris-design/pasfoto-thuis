import "server-only";
import type { PrintJob, PrintProvider, PrintState } from "./types";

/**
 * Print API (Groningen), https://www.printapi.nl
 * Docs: https://portal.printapi.nl/test/docs (OAuth client_credentials, POST /orders, GET /orders/{id}).
 *
 * LET OP 1: hun fotoprints zijn 300-grams papier (digitale pers, optioneel hoogglans). Laat eerst een
 * proefbestelling beoordelen voordat klanten via deze partner bestellen.
 * LET OP 2: een bestelling wacht standaard op betaling door de klant. Zet in het dashboard onder
 * "applications/configure" PaymentMode op factuur, anders blijft elke bestelling op "Created" staan.
 *
 * Env:
 *   PRINTAPI_CLIENT_ID, PRINTAPI_CLIENT_SECRET   API-sleutels uit het dashboard
 *   PRINTAPI_PRODUCT_ID                          productId van de 10x15 fotoprint (uit de productlijst)
 *   PRINTAPI_OPTIONS                             optioneel, JSON: [{"id":"...","value":"..."}] (bijv. hoogglans)
 *   PRINTAPI_EXPRESS_OPTIONS                     optioneel, JSON: extra opties voor een expressbestelling (spoed); leeg = geen express via deze partner
 *   PRINTAPI_FILE                                "pdf" (standaard) of "jpeg": welk bestand we sturen
 *   PRINTAPI_BASE_URL                            standaard de testomgeving; live: de URL uit het live-account
 */
const base = () => (process.env.PRINTAPI_BASE_URL ?? "https://test.printapi.nl/v2").replace(/\/$/, "");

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

function parseOptions(name: string): { id: string; value: string }[] {
  const raw = process.env[name];
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`${name} is geen geldige JSON`);
  }
}

function options(express?: boolean): { id: string; value: string }[] | undefined {
  const all = [...parseOptions("PRINTAPI_OPTIONS"), ...(express ? parseOptions("PRINTAPI_EXPRESS_OPTIONS") : [])];
  return all.length ? all : undefined;
}

/** Zet de status van Print API (Created, Processing, Shipped, Cancelled) om naar onze eigen. */
export function mapPrintApiState(status: string): PrintState {
  switch (status.toLowerCase()) {
    case "shipped":
      return "verzonden";
    case "cancelled":
    case "canceled":
      return "geannuleerd";
    case "processing":
      return "in_behandeling";
    default:
      return "onvolledig"; // Created: nog niet doorgezet
  }
}

export const printApi: PrintProvider = {
  id: "printapi",
  name: "Print API (Groningen)",
  isConfigured: () =>
    Boolean(process.env.PRINTAPI_CLIENT_ID && process.env.PRINTAPI_CLIENT_SECRET && process.env.PRINTAPI_PRODUCT_ID),
  supports: (country) => ["NL", "BE", "DE"].includes(country),
  supportsExpress: () => Boolean(process.env.PRINTAPI_EXPRESS_OPTIONS),
  async submit(job: PrintJob) {
    const r = job.recipient;
    const useJpeg = process.env.PRINTAPI_FILE === "jpeg";
    const body = {
      id: job.orderId.slice(0, 36),
      email: r.email,
      items: job.sheets.map((sheet, i) => ({
        id: `${job.orderId.slice(0, 30)}-${i}`,
        productId: process.env.PRINTAPI_PRODUCT_ID,
        pageCount: 1,
        quantity: 1,
        ...(options(job.express) ? { options: options(job.express) } : {}),
        files: { content: useJpeg ? sheet.jpegUrl : sheet.pdfUrl },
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
    if (!json.id) throw new Error("Print API gaf geen bestelnummer terug");
    return { externalId: json.id };
  },
  async getStatus(externalId) {
    const res = await fetch(`${base()}/orders/${encodeURIComponent(externalId)}`, {
      headers: { authorization: `Bearer ${await getToken()}` },
    });
    if (!res.ok) throw new Error(`Print API status mislukt: ${res.status}`);
    const json = (await res.json()) as { status?: string; trackingUrl?: string | null };
    const raw = json.status ?? "onbekend";
    return { state: mapPrintApiState(raw), raw, trackingUrl: json.trackingUrl ?? undefined };
  },
};
