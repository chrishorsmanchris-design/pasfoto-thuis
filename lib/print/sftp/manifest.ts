import type { PrintJob } from "../types";
import type { ManifestConfig, ManifestField, SftpPrinterConfig } from "./types";
import { render, variables, type TemplateContext } from "./template";

export interface BuiltManifest {
  /** Bestandsnaam zonder map, met extensie. */
  fileName: string;
  data: Buffer;
}

export interface SheetFile {
  fileName: string;
}

const level = (f: ManifestField) => f.level ?? "item";

function csvCell(value: string, delimiter: string) {
  const mustQuote = value.includes(delimiter) || /["\r\n]/.test(value) || /^\s|\s$/.test(value);
  return mustQuote ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Voorkomt dat Excel/LibreOffice een klantnaam als formule uitvoert (CSV-injectie). */
function csvSafe(value: string) {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

function xmlEscape(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function elementName(name: string) {
  if (!/^[A-Za-z_][\w.-]*$/.test(name)) throw new Error(`Ongeldige XML-elementnaam "${name}"`);
  return name;
}

export function buildManifest(
  cfg: SftpPrinterConfig,
  job: PrintJob,
  orderRef: string,
  sheetFiles: SheetFile[],
  now = new Date(),
): BuiltManifest {
  const manifest: ManifestConfig = cfg.manifest;
  const ctxFor = (i: number): TemplateContext => ({
    job,
    orderRef,
    sheetNo: i + 1,
    fileName: sheetFiles[i].fileName,
    productCode: cfg.productCode,
    now,
  });
  const base = render(cfg.manifestName ?? "{orderRef}", variables(ctxFor(0)));

  if (manifest.format === "csv") {
    const d = manifest.delimiter ?? ",";
    const nl = manifest.newline ?? "\r\n";
    const lines: string[] = [];
    if (manifest.header !== false) lines.push(manifest.fields.map((f) => csvCell(f.name, d)).join(d));
    for (let i = 0; i < job.sheets.length; i++) {
      const vars = variables(ctxFor(i));
      lines.push(manifest.fields.map((f) => csvCell(csvSafe(render(f.value, vars)), d)).join(d));
    }
    const text = lines.join(nl) + nl;
    return { fileName: `${base}.csv`, data: Buffer.from(text, manifest.encoding === "latin1" ? "latin1" : "utf8") };
  }

  const root = elementName(manifest.rootElement ?? "orders");
  const orderEl = elementName(manifest.orderElement ?? "order");
  const itemEl = elementName(manifest.itemElement ?? "item");
  const orderVars = variables(ctxFor(0));
  const field = (f: ManifestField, vars: Record<string, string>, pad: string) =>
    `${pad}<${elementName(f.name)}>${xmlEscape(render(f.value, vars))}</${f.name}>`;
  const out: string[] = ['<?xml version="1.0" encoding="UTF-8"?>', `<${root}>`, `  <${orderEl}>`];
  for (const f of manifest.fields.filter((f) => level(f) === "order")) out.push(field(f, orderVars, "    "));
  for (let i = 0; i < job.sheets.length; i++) {
    const vars = variables(ctxFor(i));
    out.push(`    <${itemEl}>`);
    for (const f of manifest.fields.filter((f) => level(f) === "item")) out.push(field(f, vars, "      "));
    out.push(`    </${itemEl}>`);
  }
  out.push(`  </${orderEl}>`, `</${root}>`);
  return { fileName: `${base}.xml`, data: Buffer.from(out.join("\n") + "\n", "utf8") };
}
