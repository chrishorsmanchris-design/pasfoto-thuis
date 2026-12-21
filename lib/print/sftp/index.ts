import "server-only";
import { notifyOwner } from "../../notify";
import { SITE_URL } from "../../site";
import { parsePrinters } from "./config";
import { createSftpProvider } from "./provider";
import type { PrintProvider } from "../types";
import type { SftpPrinterConfig } from "./types";

/** Schakelaar: zonder SFTP_PRINT=on bestaan er geen SFTP-drukkers, wat er ook in SFTP_PRINTERS staat. */
export const sftpPrintEnabled = () => /^(on|true|1|aan)$/i.test(process.env.SFTP_PRINT ?? "");

export function sftpPrinterConfigs(): SftpPrinterConfig[] {
  return sftpPrintEnabled() ? parsePrinters(process.env.SFTP_PRINTERS) : [];
}

async function storedStatus(orderId: string) {
  const { supabaseAdmin } = await import("../../supabase");
  const { data } = await supabaseAdmin().from("orders").select("print_status, tracking_code, tracking_url").eq("id", orderId).single();
  if (!data?.print_status) return null;
  return {
    state: data.print_status as "in_behandeling",
    raw: "opgeslagen",
    ...(data.tracking_code ? { trackingCode: data.tracking_code } : {}),
    ...(data.tracking_url ? { trackingUrl: data.tracking_url } : {}),
  };
}

export function sftpProviders(): Record<string, PrintProvider> {
  const out: Record<string, PrintProvider> = {};
  for (const cfg of sftpPrinterConfigs()) {
    const p = createSftpProvider(cfg, {
      storedStatus,
      onFailure: async ({ printer, orderId, attempts, error }) => {
        await notifyOwner({
          category: "overig",
          title: `SFTP naar ${printer.name} mislukt`,
          message: `Bestelling ${orderId.slice(0, 8)}: ${attempts} poging(en), laatste fout: ${error.slice(0, 300)}\nDe bestelling gaat naar de volgende partner in de route, of naar handmatig.`,
          priority: "high",
          tags: ["warning"],
          click: `${SITE_URL}/admin`,
        });
      },
    });
    out[p.id] = p;
  }
  return out;
}
