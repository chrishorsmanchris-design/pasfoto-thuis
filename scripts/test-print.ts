/**
 * Test van de printpartner-adapters met een nagemaakte fetch (geen echte partner nodig).
 * Draaien: npx tsx --conditions=react-server scripts/test-print.ts
 */
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_BASE_URL = "https://idphotolab.test";
process.env.PRINT_WEBHOOK_SECRET = "geheim";
process.env.PRINTAPI_CLIENT_ID = "id";
process.env.PRINTAPI_CLIENT_SECRET = "secret";
process.env.PRINTAPI_PRODUCT_ID = "prod-1015";
process.env.PRINTAPI_OPTIONS = JSON.stringify([{ id: "finish", value: "gloss" }]);
process.env.PROFOTONET_API_KEY = "key";
process.env.PROFOTONET_PRODUCT_ID = "10001";

type Call = { url: string; init?: RequestInit };
const calls: Call[] = [];
let responder: (url: string, init?: RequestInit) => unknown = () => ({});

globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  calls.push({ url, init });
  const body = responder(url, init);
  return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
}) as typeof fetch;

const job = {
  orderId: "11111111-2222-3333-4444-555555555555",
  recipient: { name: "Jan van der Berg", email: "jan@example.nl", street: "Kerkstraat", houseNumber: "12a", postalCode: "1234 AB", city: "Utrecht", country: "NL" as const },
  sheets: [{ jpegUrl: "https://files/vel-1.jpg", pdfUrl: "https://files/vel-1.pdf" }, { jpegUrl: "https://files/vel-2.jpg", pdfUrl: "https://files/vel-2.pdf" }],
};

async function main() {
  const { printApi, mapPrintApiState } = await import("../lib/print/printapi");
  const { profotonet, mapProfotonetState, splitName } = await import("../lib/print/profotonet");
  const { routePrintJob } = await import("../lib/print/router");

  // --- Print API ---
  responder = (url) => (url.endsWith("/oauth") ? { access_token: "tok", expires_in: 14399 } : { id: "PA-42" });
  const r1 = await printApi.submit(job);
  assert.equal(r1.externalId, "PA-42");
  const order = calls.find((c) => c.url.endsWith("/orders"))!;
  assert.equal((order.init!.headers as Record<string, string>).authorization, "Bearer tok");
  const body = JSON.parse(order.init!.body as string);
  assert.equal(body.items.length, 2);
  assert.equal(body.items[0].productId, "prod-1015");
  assert.equal(body.items[0].files.content, "https://files/vel-1.pdf");
  assert.deepEqual(body.items[0].options, [{ id: "finish", value: "gloss" }]);
  assert.equal(body.shipping.address.line1, "Kerkstraat 12a");
  assert.equal(body.shipping.address.postCode, "1234 AB");

  responder = () => ({ status: "Shipped", trackingUrl: "https://postnl.nl/t/XYZ" });
  const s1 = await printApi.getStatus("PA-42", job.orderId);
  assert.equal(s1.state, "verzonden");
  assert.equal(s1.trackingUrl, "https://postnl.nl/t/XYZ");
  assert.equal(mapPrintApiState("Created"), "onvolledig");
  assert.equal(mapPrintApiState("Processing"), "in_behandeling");
  assert.equal(mapPrintApiState("Cancelled"), "geannuleerd");

  // --- Profotonet ---
  calls.length = 0;
  responder = () => ({ orderId: 777 });
  const r2 = await profotonet.submit(job);
  assert.equal(r2.externalId, "777");
  const pb = JSON.parse(calls[0].init!.body as string);
  assert.equal((calls[0].init!.headers as Record<string, string>).key, "key");
  assert.equal(pb.referenceId, job.orderId);
  assert.equal(pb.firstName, "Jan");
  assert.equal(pb.lastName, "van der Berg");
  assert.equal(pb.zipCode, "1234 AB");
  assert.equal(pb.shippingMethod, "send");
  assert.equal(pb.test, false);
  assert.equal(pb.entries[1].file.url, "https://files/vel-2.jpg");
  assert.equal(pb.notificationUrl, "https://idphotolab.test/api/print/webhook/profotonet?secret=geheim");

  responder = () => ({ status: "shipped", trackAndTrace: [{ code: "3SABC", link: "https://postnl.nl/t/3SABC" }] });
  const s2 = await profotonet.getStatus("777", job.orderId);
  assert.equal(s2.state, "verzonden");
  assert.equal(s2.trackingCode, "3SABC");
  assert.equal(mapProfotonetState("hold"), "vastgehouden");
  assert.equal(mapProfotonetState("production"), "in_behandeling");
  assert.deepEqual(splitName("Madonna"), { firstName: "Madonna", lastName: "Madonna" });

  // --- Router: Print API valt om, Profotonet neemt over ---
  calls.length = 0;
  process.env.PRINT_ROUTES = JSON.stringify({ NL: ["printapi", "profotonet", "handmatig"] });
  responder = (url) => {
    if (url.includes("printapi")) throw new Error("Print API down");
    return { orderId: 888 };
  };
  const routed = await routePrintJob(job);
  assert.equal(routed.provider, "profotonet");
  assert.equal(routed.attempts[0].ok, false);

  // Niets geconfigureerd: handmatig vangt op.
  for (const k of ["PRINTAPI_CLIENT_ID", "PROFOTONET_API_KEY"]) delete process.env[k];
  const fallback = await routePrintJob(job);
  assert.equal(fallback.provider, "handmatig");

  // --- Express: alleen via partners die het ondersteunen ---
  calls.length = 0;
  process.env.PRINT_ROUTES = JSON.stringify({ NL: ["printapi", "profotonet", "handmatig"] });
  process.env.PRINTAPI_CLIENT_ID = "id"; process.env.PRINTAPI_CLIENT_SECRET = "s"; process.env.PRINTAPI_PRODUCT_ID = "p";
  process.env.PROFOTONET_API_KEY = "k"; process.env.PROFOTONET_PRODUCT_ID = "p";
  responder = (url) => (url.includes("oauth") ? { access_token: "t", expires_in: 3600 } : url.includes("printapi") ? { id: "PA-1" } : { orderId: 5 });
  const normal = await routePrintJob(job);
  assert.equal(normal.provider, "printapi");
  const noExpress = await routePrintJob({ ...job, express: true });
  assert.equal(noExpress.provider, "handmatig"); // niemand heeft express ingesteld
  process.env.PRINTAPI_EXPRESS_OPTIONS = JSON.stringify([{ id: "rush", value: "true" }]);
  calls.length = 0;
  const ex = await routePrintJob({ ...job, express: true });
  assert.equal(ex.provider, "printapi");
  const sent = String(calls.find((c) => c.url.endsWith("/orders"))?.init?.body ?? "");
  assert.ok(sent.includes("rush"), "express-optie moet meegestuurd worden");
  delete process.env.PRINTAPI_EXPRESS_OPTIONS;

  console.log("Alle printtests geslaagd");
}
main().catch((e) => { console.error(e); process.exit(1); });
