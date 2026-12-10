/**
 * Test van de beslisregels van de serviceagent, de pushmelding en de uitgaande mail (zonder netwerk of database).
 * Draaien: npx tsx --conditions=react-server scripts/test-service.ts
 */
import assert from "node:assert/strict";

const calls: { url: string; init?: RequestInit }[] = [];
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  calls.push({ url: String(input), init });
  return new Response(JSON.stringify({ MessageID: "pm-1" }), { status: 200, headers: { "content-type": "application/json" } });
}) as typeof fetch;

const order = (over: Partial<import("../lib/service/rules").OrderFacts> = {}): import("../lib/service/rules").OrderFacts => ({
  id: "abcd1234-0000-0000-0000-000000000000", created_at: "2026-11-02T10:00:00Z", status: "verzonden", package_id: "basis",
  digital_addon: false, amount_cents: 995, email: "jan@example.nl", name: "Jan Jansen", country: "NL",
  paid_at: "2026-11-02T10:05:00Z", shipped_at: "2026-11-03T09:00:00Z", sheet_path: "orders/x/printvel.pdf", print_status: "verzonden",
  tracking_url: "https://track.example/1", tracking_code: null, sender_matches: true, ...over,
});

const triage = (over: Partial<import("../lib/service/rules").TriageLike> = {}): import("../lib/service/rules").TriageLike => ({
  categorie: "status_bestelling", risico: "laag", order_id: "abcd1234-0000-0000-0000-000000000000", gewenste_actie: "geen",
  escaleren: false, reden_escalatie: null, antwoord: { onderwerp: "Re: vraag", tekst: "Hoi" }, ...over,
});

async function main() {
  process.env.NTFY_TOPIC = "geheim-onderwerp";
  process.env.POSTMARK_SERVER_TOKEN = "pm-token";
  delete process.env.MAIL_FROM;
  delete process.env.MAIL_REPLY_TO;

  const { decide, describeOrder, lostEligible, lostFrom } = await import("../lib/service/rules");
  const { SERVICE_FACTS } = await import("../lib/service/policy");
  const { workdaysSince } = await import("../lib/delivery");
  const { notifyOwner } = await import("../lib/notify");
  const { sendMail } = await import("../lib/mail");

  // --- Werkdagen: vrijdag naar maandag is 1 werkdag ---
  assert.equal(workdaysSince(new Date(2026, 11, 4), new Date(2026, 11, 6)), 0); // vr 4 dec -> zo
  assert.equal(workdaysSince(new Date(2026, 11, 4), new Date(2026, 11, 7)), 1); // vr -> ma
  assert.equal(workdaysSince(new Date(2026, 11, 4), new Date(2026, 11, 11)), 5); // vr -> vr erna

  // --- Feiten komen overeen met de site ---
  assert.match(SERVICE_FACTS, /contact@idphotolab\.nl/);
  assert.match(SERVICE_FACTS, /2 tot 3 werkdagen/);
  assert.match(SERVICE_FACTS, /na 7 werkdagen niet binnen/);
  assert.match(SERVICE_FACTS, /binnen 30 dagen na levering/);
  assert.match(SERVICE_FACTS, /€\s?9,95/);

  const now = new Date("2026-11-20T12:00:00Z"); // ruim 7 werkdagen na 2 november
  const recent = new Date("2026-11-05T12:00:00Z"); // 3 werkdagen

  // --- decide: zaken voor de eigenaar krijgen in automodus een neutraal ontvangstbericht ---
  for (const categorie of ["terugbetaling", "annuleren", "adres_wijzigen", "privacy", "klacht", "foto_afgekeurd", "printfout"]) {
    process.env.SERVICE_MODE = "auto";
    const d = decide(triage({ categorie }), [order()], now);
    assert.equal(d.escalate, true, categorie);
    assert.equal(d.autoSend, true, `${categorie}: ontvangstbericht`);
    process.env.SERVICE_MODE = "concept";
    assert.equal(decide(triage({ categorie }), [order()], now).autoSend, false, `${categorie}: concept`);
  }
  process.env.SERVICE_MODE = "auto";
  const refund = decide(triage({ gewenste_actie: "terugbetaling" }), [order()], now);
  assert.deepEqual([refund.escalate, refund.autoSend], [true, true]);
  const angry = decide(triage({ risico: "hoog", categorie: "klacht" }), [order()], now);
  assert.deepEqual([angry.escalate, angry.autoSend], [true, false], "hoog risico: niets automatisch");
  assert.equal(decide(triage({ escaleren: true, antwoord: null }), [order()], now).autoSend, false);

  // --- decide: standaard is automatisch, concept alleen op verzoek ---
  delete process.env.SERVICE_MODE;
  assert.equal(decide(triage(), [order()], now).autoSend, true, "standaard is auto");
  process.env.SERVICE_MODE = "concept";
  assert.equal(decide(triage(), [order()], now).autoSend, false);
  process.env.SERVICE_MODE = "auto";
  assert.equal(decide(triage(), [order()], now).autoSend, true);
  assert.equal(decide(triage({ risico: "middel" }), [order()], now).autoSend, false);
  assert.equal(decide(triage({ categorie: "overig" }), [order()], now).autoSend, false);
  assert.equal(decide(triage({ antwoord: null }), [order()], now).autoSend, false);

  // --- decide: gratis nieuwe set alleen bij niet aangekomen na 7 werkdagen ---
  const lost = triage({ categorie: "zending_probleem", gewenste_actie: "herdruk" });
  const late = decide(lost, [order()], now);
  assert.deepEqual([late.autoSend, late.escalate, late.ownerTask], [true, false, true]);
  const early = decide(lost, [order()], recent);
  assert.equal(early.escalate, true, "te vroeg: eigenaar beslist");
  assert.equal(early.ownerTask, true);
  assert.equal(decide(triage({ categorie: "vraag_product", gewenste_actie: "herdruk" }), [order()], now).escalate, true);
  assert.equal(decide(lost, [], now).escalate, true, "zonder bestelling geen toezegging");
  assert.equal(lostEligible(order({ status: "open" }), now), false);
  assert.equal(lostEligible(order({ paid_at: null, created_at: "2026-11-19T10:00:00Z" }), now), false);
  assert.match(describeOrder(order(), recent), /nog niet, mogelijk vanaf/);
  assert.match(describeOrder(order(), now), /toegestaan/);
  assert.equal(lostFrom(order()).getDate(), 11); // ma 2 nov + 7 werkdagen = woensdag 11 nov

  // --- Bestelling van een ander e-mailadres: geen details ---
  const other = describeOrder(order({ sender_matches: false }), now);
  assert.match(other, /ander e-mailadres/);
  assert.doesNotMatch(other, /track\.example|pakket|Basis/);
  assert.match(describeOrder(order(), now), /track\.example/);

  // --- Pushmelding (ntfy) ---
  calls.length = 0;
  assert.equal(await notifyOwner({ title: "Bestelling naar België", message: "Basis, €9,95 - Jan", priority: "high", tags: ["moneybag"], click: "https://idphotolab.nl/admin" }), true);
  const n = calls[0];
  assert.equal(n.url, "https://ntfy.sh/geheim-onderwerp");
  const nh = n.init!.headers as Record<string, string>;
  assert.equal(nh.Title, "Bestelling naar Belgie", "accenten uit de titel");
  assert.equal(nh.Priority, "high");
  assert.equal(nh.Tags, "moneybag");
  assert.equal(n.init!.body, "Basis, €9,95 - Jan");
  delete process.env.NTFY_TOPIC;
  calls.length = 0;
  assert.equal(await notifyOwner({ title: "x", message: "y" }), false);
  assert.equal(calls.length, 0, "zonder onderwerp geen verzoek");

  // --- Uitgaande mail (Postmark) ---
  calls.length = 0;
  await sendMail({ to: "jan@example.nl", subject: "Test", text: "Hoi", attachments: [{ name: "pasfoto-1.jpg", contentType: "image/jpeg", content: Buffer.from("abc") }] });
  let body = JSON.parse(String(calls[0].init!.body));
  assert.equal(calls[0].url, "https://api.postmarkapp.com/email");
  assert.equal(body.From, "IDphotolab <contact@idphotolab.nl>");
  assert.equal(body.ReplyTo, undefined);
  assert.equal(body.Attachments[0].Content, Buffer.from("abc").toString("base64"));
  process.env.MAIL_REPLY_TO = "hulp@mail.idphotolab.nl";
  process.env.MAIL_FROM = "IDphotolab <contact@idphotolab.nl>";
  await sendMail({ to: "jan@example.nl", subject: "Test", text: "Hoi", inReplyTo: "<abc@x>" });
  body = JSON.parse(String(calls[1].init!.body));
  assert.equal(body.ReplyTo, "hulp@mail.idphotolab.nl");
  assert.deepEqual(body.Headers[0], { Name: "In-Reply-To", Value: "<abc@x>" });
  delete process.env.POSTMARK_SERVER_TOKEN;
  assert.deepEqual(await sendMail({ to: "a@b.nl", subject: "s", text: "t" }), { sent: false });

  console.log("Alle serviceagent-tests geslaagd.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
