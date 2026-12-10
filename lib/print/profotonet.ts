import "server-only";
import { baseUrl } from "../mollie";
import type { PrintJob, PrintProvider, PrintState } from "./types";

/**
 * Profotonet (Capelle aan den IJssel), echt fotopapier. API v1: https://documentation.profotonet.com/api/v1
 * Toegang vraag je aan via https://profotonet.com/en/profotonet-api/ (geen openbare prijzen).
 *
 * Bestanden gaan als URL (JPG, PNG, TIFF of PDF voor producten die met 11000 beginnen); de partner downloadt ze zelf.
 * Statuswijzigingen komen via notificationUrl; wij vragen daarna zelf de actuele status op.
 *
 * Env:
 *   PROFOTONET_API_KEY            sleutel, wordt als header "key" meegestuurd
 *   PROFOTONET_PRODUCT_ID         productId van de 10x15 fotoprint (uit GET /v1/products)
 *   PROFOTONET_EXPRESS_SHIPPING   shippingMethod voor express (alleen invullen als Profotonet een snellere methode bevestigt)
 *   PROFOTONET_SHIPPING           shippingMethod: send (standaard), sendaspackage, pickup of postnlpickuppoint
 *   PROFOTONET_OPTIONS            optioneel, JSON: [{"code":"...","value":"..."}]
 *   PROFOTONET_TEST               "true" = alleen valideren, geen echte bestelling
 *   PRINT_WEBHOOK_SECRET          deelt de webhook-URL met een geheim (zelfde als voor Print API)
 */
const BASE = "https://api.profotonet.nl/v1";

const headers = () => ({ key: process.env.PROFOTONET_API_KEY!, "content-type": "application/json" });

export function mapProfotonetState(status: string): PrintState {
  switch (status.toLowerCase()) {
    case "shipped":
      return "verzonden";
    case "deleted":
      return "geannuleerd";
    case "hold":
      return "vastgehouden";
    case "accepted":
    case "downloading":
    case "prepare":
    case "production":
    case "reprint":
      return "in_behandeling";
    default:
      return "onvolledig";
  }
}

/** Splitst "Jan van der Berg" in voor- en achternaam (de API wil ze apart). */
export function splitName(full: string): { firstName: string; lastName: string } {
  const parts = full.trim().split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: parts[0] };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export const profotonet: PrintProvider = {
  id: "profotonet",
  name: "Profotonet",
  isConfigured: () => Boolean(process.env.PROFOTONET_API_KEY && process.env.PROFOTONET_PRODUCT_ID),
  supportsExpress: () => Boolean(process.env.PROFOTONET_EXPRESS_SHIPPING),
  supports: (country) => ["NL", "BE", "DE"].includes(country),
  async submit(job: PrintJob) {
    const r = job.recipient;
    const secret = process.env.PRINT_WEBHOOK_SECRET;
    const opts = process.env.PROFOTONET_OPTIONS ? JSON.parse(process.env.PROFOTONET_OPTIONS) : undefined;
    const body = {
      test: process.env.PROFOTONET_TEST === "true",
      referenceId: job.orderId,
      ...splitName(r.name),
      emailAddress: r.email,
      street: r.street,
      houseNumber: r.houseNumber,
      zipCode: r.postalCode,
      city: r.city,
      country: r.country,
      shippingMethod: (job.express && process.env.PROFOTONET_EXPRESS_SHIPPING) || (process.env.PROFOTONET_SHIPPING ?? "send"),
      ...(secret ? { notificationUrl: `${baseUrl()}/api/print/webhook/profotonet?secret=${encodeURIComponent(secret)}` } : {}),
      entries: job.sheets.map((sheet, i) => ({
        referenceId: `${job.orderId.slice(0, 30)}-${i + 1}`,
        productId: process.env.PROFOTONET_PRODUCT_ID,
        quantity: 1,
        ...(opts ? { options: opts } : {}),
        // JPEG van 3543 x 2362 px = exact 10 x 15 cm op 600 dpi.
        file: { name: `vel-${i + 1}.jpg`, url: sheet.jpegUrl },
      })),
    };
    const res = await fetch(`${BASE}/order`, { method: "POST", headers: headers(), body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`Profotonet bestelling mislukt: ${res.status} ${await res.text()}`);
    const json = (await res.json()) as { orderId?: string | number };
    // De bestelling wordt eerst een winkelwagen en krijgt een orderId zodra de bestanden binnen zijn;
    // ons eigen referenceId blijft daarom de sleutel om status op te vragen.
    return { externalId: json.orderId ? String(json.orderId) : job.orderId };
  },
  async getStatus(_externalId, orderId) {
    const res = await fetch(`${BASE}/order?referenceId=${encodeURIComponent(orderId)}`, { headers: headers() });
    if (!res.ok) throw new Error(`Profotonet status mislukt: ${res.status}`);
    const json = (await res.json()) as { status?: string; trackAndTrace?: { code?: string; link?: string }[] };
    const raw = json.status ?? "onbekend";
    const t = json.trackAndTrace?.[0];
    return { state: mapProfotonetState(raw), raw, trackingCode: t?.code, trackingUrl: t?.link };
  },
};
