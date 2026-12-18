import "server-only";
import type { PrintJob, PrintProvider, PrintState } from "./types";

/**
 * Prodigi (VK/EU/VS, levert vanuit de dichtstbijzijnde vestiging), https://www.prodigi.com/print-api/
 * POST https://api.prodigi.com/v5/orders, header X-API-Key (sandbox_... of live_...).
 *
 * Env: PRODIGI_API_KEY, PRODIGI_SKU (SKU van een 6x4"/10x15 fotoprint op glanzend fotopapier;
 *      opzoeken in het Prodigi-dashboard), PRODIGI_SHIPPING (budget | standard, standaard budget).
 */
/** Prodigi-stages: InProgress, Complete, Cancelled; "Complete" betekent verzonden. */
function mapProdigiState(stage: string): PrintState {
  if (stage === "Complete") return "verzonden";
  if (stage === "Cancelled") return "geannuleerd";
  return "in_behandeling";
}

export const prodigi: PrintProvider = {
  id: "prodigi",
  name: "Prodigi",
  isConfigured: () => Boolean(process.env.PRODIGI_API_KEY && process.env.PRODIGI_SKU),
  supports: () => true,
  async getStatus(externalId) {
    const res = await fetch(`https://api.prodigi.com/v5/orders/${encodeURIComponent(externalId)}`, {
      headers: { "X-API-Key": process.env.PRODIGI_API_KEY! },
    });
    if (!res.ok) throw new Error(`Prodigi status mislukt: ${res.status}`);
    const json = (await res.json()) as {
      order?: { status?: { stage?: string }; shipments?: { tracking?: { number?: string; url?: string } }[] };
    };
    const stage = json.order?.status?.stage ?? "onbekend";
    const t = json.order?.shipments?.[0]?.tracking;
    return { state: mapProdigiState(stage), raw: stage, trackingCode: t?.number, trackingUrl: t?.url };
  },
  async submit(job: PrintJob) {
    const r = job.recipient;
    const res = await fetch("https://api.prodigi.com/v5/orders", {
      method: "POST",
      headers: { "X-API-Key": process.env.PRODIGI_API_KEY!, "content-type": "application/json" },
      body: JSON.stringify({
        submit: true,
        merchantReference: job.orderId,
        shippingMethod: process.env.PRODIGI_SHIPPING ?? "budget",
        recipient: {
          name: r.name,
          email: r.email,
          address: {
            line1: `${r.street} ${r.houseNumber}`,
            postalOrZipCode: r.postalCode,
            countryCode: r.country,
            townOrCity: r.city,
          },
        },
        items: job.sheets.map((sheet) => ({
          sku: process.env.PRODIGI_SKU,
          quantity: 1,
          // Het vel is al exact 150 x 100 mm; niet bijsnijden of schalen.
          sizing: "fillPrintArea",
          assets: [{ printArea: "default", url: sheet.jpegUrl }],
        })),
      }),
    });
    if (!res.ok) throw new Error(`Prodigi bestelling mislukt: ${res.status} ${(await res.text()).slice(0, 300)}`);
    const json = (await res.json()) as { order?: { id?: string }; id?: string };
    return { externalId: json.order?.id ?? json.id ?? job.orderId };
  },
};
