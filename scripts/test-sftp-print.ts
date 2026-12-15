/**
 * Test van de SFTP-uploader met een nagemaakte drukker (geen echte verbinding nodig).
 * Draaien: npx tsx --conditions=react-server scripts/test-sftp-print.ts
 */
import assert from "node:assert/strict";

process.env.SFTP_PRINT = "on";
process.env.SFTP_PRINTERS = JSON.stringify([]);

const job = {
  orderId: "abcdef12-2222-3333-4444-555555555555",
  recipient: { name: "Anna Kowalska-Nowak", email: "anna@example.pl", street: 'Ulica "Długa"', houseNumber: "12a", postalCode: "00-001", city: "Warszawa", country: "PL" as never },
  sheets: [
    { jpegUrl: "https://files/vel-1.jpg", pdfUrl: "https://files/vel-1.pdf" },
    { jpegUrl: "https://files/vel-2.jpg", pdfUrl: "https://files/vel-2.pdf" },
  ],
};

const csvPrinter = {
  id: "demo-csv",
  name: "Demo CSV",
  countries: ["PL"],
  connection: { host: "sftp.example.test", username: "pasfoto", passwordEnv: "X", hostKeyFingerprint: "SHA256:abc" },
  remoteDir: "/in",
  productCode: "PHOTO-10X15",
  referencePrefix: "PT-",
  manifest: {
    format: "csv" as const,
    delimiter: ";" as const,
    fields: [
      { name: "ref", value: "{orderRef}" },
      { name: "file", value: "{fileName}" },
      { name: "sku", value: "{productCode}" },
      { name: "qty", value: "{quantity}" },
      { name: "name", value: "{lastName}, {firstName}" },
      { name: "address", value: "{streetAndNumber}" },
      { name: "zip", value: "{postalCode}" },
      { name: "city", value: "{city}" },
      { name: "country", value: "{country}" },
    ],
  },
  status: { mode: "mail" as const, mailFrom: "@drukker.test", trackingPattern: "Tracking:\\s*(\\w+)" },
  retries: { attempts: 3, baseDelayMs: 1 },
  staleAfterHours: 48,
};

async function main() {
  const { createSftpProvider, orderReference } = await import("../lib/print/sftp/provider");
  const { MockSftpServer, LocalDirTransport } = await import("../lib/print/sftp/transport");
  const { parsePrinters } = await import("../lib/print/sftp/config");
  const { parseTrackingMail } = await import("../lib/print/sftp/trackingMail");
  const { statusFromFeed } = await import("../lib/print/sftp/status");
  const { buildManifest } = await import("../lib/print/sftp/manifest");
  const fs = await import("node:fs/promises");
  const os = await import("node:os");
  const path = await import("node:path");

  const fetchFile = async (url: string) => Buffer.from(`bytes:${url}`);
  const make = (cfg: object, server: InstanceType<typeof MockSftpServer>, failures: string[] = []) =>
    createSftpProvider(cfg as never, {
      connect: async () => (server.connects++, server),
      fetchFile,
      sleep: async () => {},
      onFailure: ({ error }) => void failures.push(error),
    });

  // --- Geslaagde bestelling: bestanden eerst, manifest als laatste, geen .tmp over ---
  const s1 = new MockSftpServer();
  const p1 = make(csvPrinter, s1);
  assert.equal(p1.supports("PL" as never), true);
  assert.equal(p1.supports("NL"), false);
  const r1 = await p1.submit(job);
  assert.equal(r1.externalId, "pt-abcdef12");
  assert.deepEqual([...s1.files.keys()].sort(), ["/in/pt-abcdef12.csv", "/in/pt-abcdef12_1.jpg", "/in/pt-abcdef12_2.jpg"]);
  const csv = s1.files.get("/in/pt-abcdef12.csv")!.toString();
  const lines = csv.trimEnd().split("\r\n");
  assert.equal(lines[0], "ref;file;sku;qty;name;address;zip;city;country");
  assert.equal(lines[1], 'pt-abcdef12;pt-abcdef12_1.jpg;PHOTO-10X15;1;Kowalska-Nowak, Anna;"Ulica ""Długa"" 12a";00-001;Warszawa;PL');
  assert.equal(lines.length, 3);
  assert.equal(s1.files.get("/in/pt-abcdef12_1.jpg")!.toString(), "bytes:https://files/vel-1.jpg");

  // --- Tijdelijke fout: opnieuw proberen lukt, één manifest ---
  const s2 = new MockSftpServer();
  s2.failOn = { op: "put", times: 2 };
  const r2 = await make(csvPrinter, s2).submit(job);
  assert.equal(r2.externalId, "pt-abcdef12");
  assert.equal(s2.connects, 3);
  assert.ok(s2.files.has("/in/pt-abcdef12.csv"));

  // --- Blijvende fout: gooit na 3 pogingen en meldt de eigenaar ---
  const s3 = new MockSftpServer();
  s3.failOn = { op: "put", times: 99, message: "ECONNRESET" };
  const failures: string[] = [];
  await assert.rejects(make(csvPrinter, s3, failures).submit(job), /mislukt na 3 poging/);
  assert.equal(failures.length, 1);
  assert.equal([...s3.files.keys()].some((k) => k.endsWith(".csv")), false, "geen manifest bij mislukken");

  // --- Configuratiefout wordt niet opnieuw geprobeerd ---
  const s4 = new MockSftpServer();
  const bad = { ...csvPrinter, manifest: { ...csvPrinter.manifest, fields: [{ name: "x", value: "{bestaatniet}" }] } };
  await assert.rejects(make(bad, s4).submit(job), /mislukt na 1 poging/);
  assert.equal(s4.connects, 1);

  // --- Afgebroken upload wordt gezien (grootte klopt niet) ---
  const s5 = new MockSftpServer();
  s5.truncateTo = 3;
  await assert.rejects(make({ ...csvPrinter, retries: { attempts: 2, baseDelayMs: 1 } }, s5).submit(job), /onvolledig/);
  assert.equal([...s5.files.keys()].some((k) => k.endsWith(".csv")), false);

  // --- Rename mislukt maar manifest staat er al: tweede poging plaatst niet dubbel ---
  const s6 = new MockSftpServer();
  const origRename = s6.rename.bind(s6);
  let renames = 0;
  s6.rename = async (a, b) => {
    renames++;
    await origRename(a, b);
    if (renames === 1) throw new Error("verbinding weg na rename");
  };
  await make(csvPrinter, s6).submit(job);
  assert.equal(renames, 1, "manifest niet opnieuw geplaatst");

  // --- XML met orderniveau, escaping en PDF ---
  const xml = buildManifest(
    {
      ...csvPrinter,
      manifest: {
        format: "xml",
        rootElement: "batch",
        fields: [
          { name: "reference", value: "{orderRef}", level: "order" },
          { name: "recipient", value: "{name} <{email}>", level: "order" },
          { name: "file", value: "{fileName}" },
          { name: "product", value: "{productCode}" },
        ],
      },
    } as never,
    job,
    "pt-abcdef12",
    [{ fileName: "a.jpg" }, { fileName: "b.jpg" }],
  );
  assert.equal(xml.fileName, "pt-abcdef12.xml");
  const x = xml.data.toString();
  assert.match(x, /<recipient>Anna Kowalska-Nowak &lt;anna@example.pl&gt;<\/recipient>/);
  assert.equal((x.match(/<item>/g) ?? []).length, 2);

  // CSV-injectie
  const inj = buildManifest(csvPrinter as never, { ...job, recipient: { ...job.recipient, name: "x =HYPERLINK(1)" } }, "r", [{ fileName: "a" }, { fileName: "b" }]);
  assert.match(inj.data.toString(), /'=HYPERLINK/);

  // --- Config: ongeldige JSON geeft geen drukkers; geldige wel ---
  assert.deepEqual(parsePrinters("kapot"), []);
  assert.deepEqual(parsePrinters(JSON.stringify([{ ...csvPrinter, remoteDir: "geenslash" }])), []);
  assert.equal(parsePrinters(JSON.stringify([csvPrinter])).length, 1);
  assert.deepEqual(parsePrinters(JSON.stringify([{ ...csvPrinter, status: { mode: "mail" } }])), []);

  // --- Status: mail ---
  const mail = parseTrackingMail(
    { from: "Verzending <noreply@drukker.test>", subject: `Order ${orderReference(csvPrinter, job.orderId)} verzonden`, body: "Tracking: ABC123\nhttps://track.postnl.test/ABC123" },
    { ...csvPrinter.status, referencePrefix: "PT-" },
  );
  assert.equal(mail?.reference, "pt-abcdef12");
  assert.equal(mail?.status.state, "verzonden");
  assert.equal(mail?.status.trackingCode, "ABC123");
  assert.equal(parseTrackingMail({ from: "oplichter@evil.test", subject: "pt-abcdef12", body: "" }, csvPrinter.status), null);

  // --- Status: feed op de SFTP-server ---
  const feedPrinter = {
    ...csvPrinter,
    status: { mode: "feed" as const, feedPath: "/out/status.csv", feedColumns: { reference: "ref", status: "status", tracking: "track" } },
  };
  const s7 = new MockSftpServer();
  s7.drop("/out/status.csv", "ref;status;track\npt-abcdef12;received;\npt-abcdef12;shipped;ZZ99\nanders;error;\n");
  const st = await make(feedPrinter, s7).getStatus("pt-abcdef12", job.orderId);
  assert.equal(st.state, "verzonden");
  assert.equal(st.trackingCode, "ZZ99");
  assert.equal(statusFromFeed("ref;status;track\nx;error;", "x", feedPrinter.status)!.state, "vastgehouden");
  assert.equal(statusFromFeed("ref;status;track\ny;error;", "x", feedPrinter.status), null);
  // Zonder regel in de feed: nog in behandeling
  const s8 = new MockSftpServer();
  s8.drop("/out/status.csv", "ref;status;track\n");
  assert.equal((await make({ ...feedPrinter }, s8).getStatus("pt-abcdef12", job.orderId)).state, "in_behandeling");

  // --- Proefmap in plaats van verbinding ---
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "sftp-dry-"));
  const lt = new LocalDirTransport(dir);
  await lt.put("/in/a.txt", Buffer.from("hoi"));
  assert.equal(await lt.size("/in/a.txt"), 3);
  await assert.rejects(lt.put("/../ontsnapt.txt", Buffer.from("x")).then(async () => {
    if (await fs.stat(path.join(dir, "..", "ontsnapt.txt")).then(() => true, () => false)) throw new Error("pad ontsnapt");
    throw new Error("binnen proefmap gebleven");
  }), /binnen proefmap gebleven/);

  // --- Router: zonder config geen SFTP-drukkers, NL ongewijzigd ---
  const { PROVIDERS } = await import("../lib/print/router");
  assert.deepEqual(Object.keys(PROVIDERS).filter((k) => k.startsWith("sftp-")), []);

  console.log("sftp-print: alle tests geslaagd");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
