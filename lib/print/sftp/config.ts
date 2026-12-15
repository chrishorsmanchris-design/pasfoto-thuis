import { z } from "zod";
import type { SftpPrinterConfig } from "./types";

const template = z.string().min(1);
const field = z.object({ name: z.string().min(1), value: z.string(), level: z.enum(["order", "item"]).optional() });
const fields = z.array(field).min(1);

const Printer = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  enabled: z.boolean().optional(),
  countries: z.array(z.string().length(2).toUpperCase()).min(1),
  connection: z.object({
    host: z.string().min(1),
    port: z.number().int().positive().optional(),
    username: z.string().min(1),
    passwordEnv: z.string().optional(),
    privateKeyEnv: z.string().optional(),
    hostKeyFingerprint: z.string().regex(/^SHA256:[A-Za-z0-9+/]+=*$/, "Verwacht SHA256:...").optional(),
    dryRunDir: z.string().optional(),
  }),
  remoteDir: z.string().startsWith("/"),
  productCode: z.string().min(1),
  sheetFile: z.enum(["jpeg", "pdf"]).optional(),
  fileName: template.optional(),
  manifestName: template.optional(),
  referencePrefix: z.string().max(6).regex(/^[A-Za-z0-9-]*$/).optional(),
  manifest: z.discriminatedUnion("format", [
    z.object({
      format: z.literal("csv"),
      delimiter: z.enum([",", ";", "\t", "|"]).optional(),
      header: z.boolean().optional(),
      newline: z.enum(["\n", "\r\n"]).optional(),
      encoding: z.enum(["utf8", "latin1"]).optional(),
      fields,
    }),
    z.object({
      format: z.literal("xml"),
      rootElement: z.string().optional(),
      orderElement: z.string().optional(),
      itemElement: z.string().optional(),
      fields,
    }),
  ]),
  status: z.object({
    mode: z.enum(["handmatig", "mail", "feed"]),
    feedPath: z.string().optional(),
    feedColumns: z.object({ reference: z.string(), status: z.string(), tracking: z.string().optional() }).optional(),
    feedStatusMap: z.record(z.string(), z.enum(["in_behandeling", "vastgehouden", "verzonden", "geannuleerd"])).optional(),
    mailFrom: z.string().optional(),
    trackingPattern: z.string().optional(),
  }),
  retries: z.object({ attempts: z.number().int().min(1).max(6).optional(), baseDelayMs: z.number().int().min(0).optional() }).optional(),
  staleAfterHours: z.number().positive().optional(),
});

/**
 * Leest SFTP_PRINTERS (JSON-lijst). Een kapotte of onvolledige configuratie levert een duidelijke fout op in het logboek
 * en géén drukkers, zodat een typfout nooit een bestelling blokkeert: de router valt dan terug op de volgende partner.
 */
export function parsePrinters(json: string | undefined): SftpPrinterConfig[] {
  if (!json?.trim()) return [];
  try {
    const list = z.array(Printer).parse(JSON.parse(json));
    const ids = new Set<string>();
    for (const p of list) {
      if (ids.has(p.id)) throw new Error(`dubbele id ${p.id}`);
      ids.add(p.id);
      if (p.status.mode === "feed" && (!p.status.feedPath || !p.status.feedColumns)) throw new Error(`${p.id}: feed vraagt feedPath en feedColumns`);
      if (p.status.mode === "mail") {
        if (!p.status.mailFrom) throw new Error(`${p.id}: mail vraagt mailFrom`);
        if (p.status.trackingPattern) new RegExp(p.status.trackingPattern);
      }
    }
    return list as SftpPrinterConfig[];
  } catch (e) {
    console.error("SFTP_PRINTERS ongeldig, SFTP-drukkers staan uit:", e instanceof Error ? e.message : e);
    return [];
  }
}
