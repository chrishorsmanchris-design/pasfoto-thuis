import type { PrintStatus } from "../types";

/**
 * Haalt uit een verzendbevestiging van de drukker (mail) ons bestelnummer en de trackingcode.
 * Bedoeld voor drukkers die alleen mailen. De afzender moet overeenkomen met `mailFrom` van de drukker
 * (aanvullend aan het geheime token in de webhook-URL), want iedereen kan een mail naar ons adres sturen.
 */
export interface ParsedTrackingMail {
  /** Het deel van ons bestelnummer zoals in het manifest (referentie), of null. */
  reference: string | null;
  status: PrintStatus;
}

const REFERENCE = /\b([0-9a-f]{8})\b/;

export function parseTrackingMail(
  input: { from: string; subject: string; body: string },
  opts: { mailFrom?: string; trackingPattern?: string; referencePrefix?: string },
): ParsedTrackingMail | null {
  const from = input.from.trim().toLowerCase();
  if (!opts.mailFrom || !from.includes(opts.mailFrom.toLowerCase())) return null;
  const text = `${input.subject}\n${input.body}`;

  const prefix = opts.referencePrefix ?? "";
  const refMatch = prefix
    ? new RegExp(`${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([0-9a-f]{8})`, "i").exec(text)
    : REFERENCE.exec(text);
  const reference = refMatch ? (prefix ? prefix + refMatch[1] : refMatch[1]).toLowerCase() : null;

  let trackingCode: string | undefined;
  if (opts.trackingPattern) {
    // Patroon komt uit onze eigen configuratie; een ongeldig patroon gooit bij het laden van de configuratie.
    trackingCode = new RegExp(opts.trackingPattern, "i").exec(text)?.[1]?.trim();
  }
  const url = /https?:\/\/[^\s<>"]+/.exec(text)?.[0];
  return {
    reference,
    status: {
      state: "verzonden",
      raw: "mail",
      ...(trackingCode ? { trackingCode } : {}),
      ...(url && /track|volg|parcel|post|dhl|dpd|ups|gls|inpost/i.test(url) ? { trackingUrl: url } : {}),
    },
  };
}
