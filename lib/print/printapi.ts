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
  if (!(res.headers.get("content-type") ?? "").includes("json")) {
    // Een webpagina in plaats van de API: PRINTAPI_BASE_URL wijst vrijwel zeker naar het verkeerde adres.
    throw new Error(`Print API gaf geen JSON terug op ${base()}/oauth; controleer PRINTAPI_BASE_URL (testomgeving eindigt op /v2).`);
  }
  const json = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 };
  return token.value;
}

/** Roept de API aan; bij 401 (ingetrokken of verlopen token) eenmalig een nieuw token ophalen en opnieuw proberen. */
async function authedFetch(url: string, init: RequestInit): Promise<Response> {
  const call = async () =>
    fetch(url, { ...init, headers: { ...(init.headers as Record<string, string>), authorization: `Bearer ${await getToken()}` } });
  const res = await call();
  if (res.status !== 401) return res;
  token = null;
  return call();
}

function options(): { id: string; value: string }[] | undefined {
  const raw = process.env.PRINTAPI_OPTIONS;
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("PRINTAPI_OPTIONS is geen geldige JSON");
  }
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
        ...(options() ? { options: options() } : {}),
        // Print API wil het vel inclusief bleed (158 x 108 mm); anders vallen we terug op het gewone vel.
        files: { content: useJpeg ? (sheet.bleedJpegUrl ?? sheet.jpegUrl) : (sheet.bleedPdfUrl ?? sheet.pdfUrl) },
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
    const res = await authedFetch(`${base()}/orders`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Print API bestelling mislukt: ${res.status} ${(await res.text()).slice(0, 300)}`);
    const json = (await res.json()) as { id?: string };
    if (!json.id) throw new Error("Print API gaf geen bestelnummer terug");
    return { externalId: json.id };
  },
  async getStatus(externalId) {
    const res = await authedFetch(`${base()}/orders/${encodeURIComponent(externalId)}`, {});
    if (!res.ok) throw new Error(`Print API status mislukt: ${res.status}`);
    const json = (await res.json()) as { status?: string; trackingUrl?: string | null };
    const raw = json.status ?? "onbekend";
    return { state: mapPrintApiState(raw), raw, trackingUrl: json.trackingUrl ?? undefined };
  },
};
