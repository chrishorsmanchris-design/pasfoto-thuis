import "server-only";
import { manual } from "./manual";
import { printApi } from "./printapi";
import { profotonet } from "./profotonet";
import { prodigi } from "./prodigi";
import { sftpProviders } from "./sftp";
import type { CountryCode, PrintJob, PrintProvider } from "./types";

export const PROVIDERS: Record<string, PrintProvider> = {
  [printApi.id]: printApi,
  [profotonet.id]: profotonet,
  [prodigi.id]: prodigi,
  [manual.id]: manual,
  // Alleen met SFTP_PRINT=on; zet de id ("sftp-<id>") via PRINT_ROUTES in de route van een land.
  ...sftpProviders(),
};

/**
 * Volgorde per bestemming: goedkoopste geschikte partij eerst, "handmatig" altijd als laatste vangnet.
 * Bijwerken zodra de offertes binnen zijn. Overschrijven kan zonder deploy via env PRINT_ROUTES, bijv.:
 *   PRINT_ROUTES={"NL":["printapi","prodigi","handmatig"],"BE":["prodigi","handmatig"]}
 */
const DEFAULT_ROUTES: Record<CountryCode, string[]> = {
  NL: ["printapi", "profotonet", "prodigi", "handmatig"],
  BE: ["prodigi", "printapi", "profotonet", "handmatig"],
  DE: ["prodigi", "printapi", "profotonet", "handmatig"],
  // Buiten NL/BE/DE: tot er een drukker is (bijv. via de SFTP-route) handmatig. Zet er `sftp-<id>` voor via PRINT_ROUTES.
  IT: ["handmatig"],
  PL: ["handmatig"],
  AT: ["handmatig"],
  DK: ["handmatig"],
};

function routesFor(country: CountryCode): string[] {
  try {
    const override = JSON.parse(process.env.PRINT_ROUTES ?? "{}") as Partial<Record<CountryCode, string[]>>;
    const route = override[country] ?? DEFAULT_ROUTES[country];
    return route.includes(manual.id) ? route : [...route, manual.id];
  } catch {
    return DEFAULT_ROUTES[country];
  }
}

export interface RouteAttempt {
  provider: string;
  ok: boolean;
  error?: string;
}

/** Plaatst de printopdracht bij de eerste partij in de route die geconfigureerd is en slaagt. */
export async function routePrintJob(job: PrintJob) {
  const attempts: RouteAttempt[] = [];
  for (const id of routesFor(job.recipient.country)) {
    const provider = PROVIDERS[id];
    if (!provider || !provider.isConfigured() || !provider.supports(job.recipient.country)) continue;
    try {
      const result = await provider.submit(job);
      attempts.push({ provider: id, ok: true });
      return { provider: id, externalId: result.externalId, attempts };
    } catch (e) {
      attempts.push({ provider: id, ok: false, error: e instanceof Error ? e.message : String(e) });
    }
  }
  // Onbereikbaar zolang "handmatig" in elke route zit.
  throw new Error(`Geen printpartner beschikbaar: ${JSON.stringify(attempts)}`);
}
