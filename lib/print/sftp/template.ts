import type { PrintJob } from "../types";

export interface TemplateContext {
  job: PrintJob;
  orderRef: string;
  sheetNo: number;
  fileName: string;
  productCode: string;
  now: Date;
}

/** Zelfde splitsing als bij Profotonet: eerste woord is voornaam, de rest achternaam. */
function splitName(full: string) {
  const parts = full.trim().split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: parts[0] };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

function countryName(code: string) {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function variables(ctx: TemplateContext): Record<string, string> {
  const r = ctx.job.recipient;
  const iso = ctx.now.toISOString();
  return {
    orderId: ctx.job.orderId,
    orderRef: ctx.orderRef,
    sheetNo: String(ctx.sheetNo),
    sheetCount: String(ctx.job.sheets.length),
    fileName: ctx.fileName,
    productCode: ctx.productCode,
    quantity: "1",
    name: r.name,
    ...splitName(r.name),
    email: r.email,
    street: r.street,
    houseNumber: r.houseNumber,
    streetAndNumber: `${r.street} ${r.houseNumber}`.trim(),
    postalCode: r.postalCode,
    city: r.city,
    country: r.country,
    countryName: countryName(r.country),
    date: iso,
    today: iso.slice(0, 10),
  };
}

/** Vervangt {naam} door de waarde. Een onbekende plaatshouder is een configuratiefout en gooit, zodat een typfout nooit stil een leeg adresveld oplevert. */
export function render(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!(key in vars)) throw new Error(`Onbekende plaatshouder {${key}} in sjabloon "${template}"`);
    return vars[key];
  });
}

/** Alleen tekens die op elk bestandssysteem veilig zijn (klantgegevens komen hier nooit in een bestandsnaam, maar de config wel). */
export function safeFileName(name: string) {
  return name.replace(/[^A-Za-z0-9._-]/g, "_");
}
