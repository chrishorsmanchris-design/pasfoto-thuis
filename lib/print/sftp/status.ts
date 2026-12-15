import type { PrintState, PrintStatus } from "../types";
import type { StatusConfig } from "./types";

/** Eenvoudige CSV-lezer (aanhalingstekens, ; of , als scheiding). Genoeg voor een statusbestand van een drukker. */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^﻿/, "");
  const first = clean.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = [";", "\t", "|", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (quoted) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && clean[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

const DEFAULT_MAP: Record<string, PrintState> = {
  ontvangen: "in_behandeling",
  received: "in_behandeling",
  processing: "in_behandeling",
  in_production: "in_behandeling",
  printed: "in_behandeling",
  shipped: "verzonden",
  sent: "verzonden",
  verzonden: "verzonden",
  dispatched: "verzonden",
  error: "vastgehouden",
  rejected: "vastgehouden",
  geweigerd: "vastgehouden",
  cancelled: "geannuleerd",
  canceled: "geannuleerd",
  geannuleerd: "geannuleerd",
};

/** Zoekt in het statusbestand van de drukker de regel van deze bestelling. Null als er (nog) niets staat. */
export function statusFromFeed(csv: string, reference: string, cfg: StatusConfig): PrintStatus | null {
  const cols = cfg.feedColumns;
  if (!cols) throw new Error("status.feedColumns ontbreekt");
  const rows = parseCsv(csv);
  const head = rows[0]?.map((h) => h.trim());
  if (!head) return null;
  const idx = (name?: string) => (name ? head.indexOf(name) : -1);
  const iRef = idx(cols.reference);
  const iStatus = idx(cols.status);
  if (iRef < 0 || iStatus < 0) throw new Error(`Statusbestand mist kolom ${cols.reference} of ${cols.status}`);
  const iTrack = idx(cols.tracking);
  // Laatste regel wint: een drukker kan meerdere statusregels per bestelling toevoegen.
  const match = rows.slice(1).filter((r) => r[iRef]?.trim() === reference).pop();
  if (!match) return null;
  const raw = match[iStatus].trim();
  const map = { ...DEFAULT_MAP, ...(cfg.feedStatusMap ?? {}) };
  const state = map[raw.toLowerCase()] ?? "in_behandeling";
  const tracking = iTrack >= 0 ? match[iTrack]?.trim() : "";
  return { state, raw, ...(tracking ? { trackingCode: tracking } : {}) };
}
