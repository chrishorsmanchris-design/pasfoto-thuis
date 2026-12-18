/**
 * Bewaartermijnen (AVG-opschoning, zie app/api/cron/cleanup en app/privacy).
 * Alle termijnen staan hier en kunnen met een omgevingsvariabele worden aangepast zonder code te wijzigen.
 * Pas de privacyverklaring (app/privacy/page.tsx) en lib/service/policy.ts aan als je ze wijzigt.
 */
const num = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const RETENTION = {
  /** Foto's zonder betaalde bestelling: uren na het uploaden. */
  unpaidPhotoHours: num("RETENTION_UNPAID_PHOTO_HOURS", 24),
  /**
   * Uitsnede, printvellen en eventuele resten: dagen na verzending. Minimaal wat nodig is om een zending die niet
   * aankomt (brievenbuspost zonder track & trace, 1 tot 2 werkdagen) of een printfout gratis opnieuw te kunnen sturen.
   * Voor een gemeente-afkeuring is toch een nieuwe foto nodig, dus daar hoeft de oude niet voor bewaard te blijven.
   */
  photoDaysAfterShipped: num("RETENTION_PHOTO_DAYS", 14),
  /** Naam, straat, huisnummer, plaats: dagen na verzending (klachten en navraag bij de drukker). */
  addressDaysAfterShipped: num("RETENTION_ADDRESS_DAYS", 45),
  /** E-mailadres: dagen na verzending (verzendmail, reviewverzoek, nazorg). */
  emailDaysAfterShipped: num("RETENTION_EMAIL_DAYS", 90),
  /**
   * Niet-betaalde bestellingen: dagen na aanmaken. Open bestellingen krijgen langer omdat sommige
   * Mollie-methoden (Bancontact, Przelewy24, EPS) pas later betaald kunnen worden.
   */
  openOrderDays: num("RETENTION_OPEN_ORDER_DAYS", 30),
  closedOrderDays: num("RETENTION_CLOSED_ORDER_DAYS", 7),
  /** Klantmail, tickets en afgehandelde incidenten: maanden na de laatste activiteit. */
  ticketMonths: num("RETENTION_TICKET_MONTHS", 12),
  /**
   * Blijft bewaard na het wissen van de persoonsgegevens (boekhouding, 7 jaar; bij btw-OSS mogelijk 10 jaar en bewijs
   * van de klantlocatie). OPEN PUNT: laat de boekhouder bevestigen. Wat hier blijft staat in de kolommen
   * id, created_at, paid_at, shipped_at, amount_cents, vat_rate, vat_cents, country, postal_code, payment_method, mollie_payment_id.
   */
  taxYears: 7,
} as const;
