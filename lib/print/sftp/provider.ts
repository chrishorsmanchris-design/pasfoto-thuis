import path from "node:path";
import type { PrintJob, PrintProvider, PrintStatus, SubmitResult } from "../types";
import { buildManifest } from "./manifest";
import { render, safeFileName, variables } from "./template";
import { statusFromFeed } from "./status";
import { connectSftp, type SftpTransport, type TransportFactory } from "./transport";
import type { SftpPrinterConfig } from "./types";

export interface SftpProviderDeps {
  connect?: TransportFactory;
  /** Haalt een bestand op van de publieke (tijdelijke) URL van het vel. */
  fetchFile?: (url: string) => Promise<Buffer>;
  sleep?: (ms: number) => Promise<void>;
  /** Wordt aangeroepen als alle pogingen mislukt zijn, vóór de fout wordt doorgegeven aan de router. */
  onFailure?: (info: { printer: SftpPrinterConfig; orderId: string; attempts: number; error: string }) => Promise<void> | void;
  /** Opgeslagen status uit de database (voor handmatig en mail). */
  storedStatus?: (orderId: string) => Promise<PrintStatus | null>;
}

const defaultFetch = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Printvel ophalen mislukt: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};

const posix = path.posix;

/** Ons referentienummer richting de drukker: voorvoegsel plus de eerste 8 tekens van het bestelnummer. */
export function orderReference(cfg: Pick<SftpPrinterConfig, "referencePrefix">, orderId: string) {
  return `${cfg.referencePrefix ?? ""}${orderId.replace(/-/g, "").slice(0, 8)}`.toLowerCase();
}

/** Fouten die zinloos zijn om opnieuw te proberen (configuratie, rechten). */
const PERMANENT = /plaatshouder|ontbreekt|Ongeldige|Permission denied|Authentication|All configured authentication|hostsleutel/i;

export function createSftpProvider(cfg: SftpPrinterConfig, deps: SftpProviderDeps = {}): PrintProvider {
  const connect = deps.connect ?? connectSftp;
  const fetchFile = deps.fetchFile ?? defaultFetch;
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const attempts = Math.max(1, cfg.retries?.attempts ?? 3);
  const baseDelay = cfg.retries?.baseDelayMs ?? 2000;
  const ext = cfg.sheetFile === "pdf" ? "pdf" : "jpg";

  /** Eén poging: bestanden uploaden, controleren en als laatste het manifest (dat is het "commitmoment"). */
  async function attemptUpload(job: PrintJob, orderRef: string, blobs: Buffer[]) {
    const t: SftpTransport = await connect(cfg);
    try {
      const files = blobs.map((_, i) => {
        const vars = variables({ job, orderRef, sheetNo: i + 1, fileName: "", productCode: cfg.productCode, now: new Date() });
        return { fileName: `${safeFileName(render(cfg.fileName ?? "{orderRef}_{sheetNo}", vars))}.${ext}` };
      });
      const manifest = buildManifest(cfg, job, orderRef, files);
      const finalPath = posix.join(cfg.remoteDir, safeFileName(manifest.fileName));

      // Is het manifest al geplaatst (vorige poging faalde pas daarna)? Dan niet nog een keer: dubbel drukken voorkomen.
      if ((await t.size(finalPath)) === manifest.data.length) return;

      for (let i = 0; i < blobs.length; i++) {
        const p = posix.join(cfg.remoteDir, files[i].fileName);
        await t.put(p, blobs[i]);
        const size = await t.size(p);
        if (size !== blobs[i].length) throw new Error(`Upload onvolledig: ${files[i].fileName} is ${size ?? 0} van ${blobs[i].length} bytes`);
      }
      // Manifest eerst onder een tijdelijke naam en dan hernoemen, zodat de drukker nooit een half manifest oppakt.
      const tmp = `${finalPath}.tmp`;
      await t.put(tmp, manifest.data);
      if ((await t.size(tmp)) !== manifest.data.length) throw new Error("Upload onvolledig: manifest");
      await t.rename(tmp, finalPath);
    } finally {
      await t.close().catch(() => {});
    }
  }

  return {
    id: `sftp-${cfg.id}`,
    name: `${cfg.name} (SFTP)`,
    staleAfterHours: cfg.staleAfterHours ?? 96,
    isConfigured: () => cfg.enabled !== false,
    supports: (country) => cfg.countries.includes(country),

    async submit(job: PrintJob): Promise<SubmitResult> {
      const orderRef = orderReference(cfg, job.orderId);
      const blobs = await Promise.all(job.sheets.map((s) => fetchFile(cfg.sheetFile === "pdf" ? s.pdfUrl : s.jpegUrl)));
      let lastError = "onbekend";
      for (let n = 1; n <= attempts; n++) {
        try {
          await attemptUpload(job, orderRef, blobs);
          return { externalId: orderRef };
        } catch (e) {
          lastError = e instanceof Error ? e.message : String(e);
          if (PERMANENT.test(lastError) || n === attempts) {
            await deps.onFailure?.({ printer: cfg, orderId: job.orderId, attempts: n, error: lastError });
            throw new Error(`SFTP ${cfg.id} mislukt na ${n} poging(en): ${lastError}`);
          }
          await sleep(baseDelay * 2 ** (n - 1));
        }
      }
      throw new Error(lastError); // onbereikbaar
    },

    async getStatus(externalId, orderId): Promise<PrintStatus> {
      if (cfg.status.mode === "feed") {
        if (!cfg.status.feedPath) throw new Error(`${cfg.id}: status.feedPath ontbreekt`);
        const t = await connect(cfg);
        try {
          const csv = (await t.get(cfg.status.feedPath)).toString("utf8");
          const s = statusFromFeed(csv, externalId, cfg.status);
          if (s) return s;
        } finally {
          await t.close().catch(() => {});
        }
      }
      // Handmatig en mail: de status staat in onze database (beheerpagina of inkomende mail).
      const stored = await deps.storedStatus?.(orderId);
      return stored ?? { state: "in_behandeling", raw: `sftp:${cfg.status.mode}` };
    },
  };
}
