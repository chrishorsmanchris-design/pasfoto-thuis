/** Eén gemeenschappelijke interface voor alle printpartners. */

export type CountryCode = "NL" | "BE" | "DE";

export interface Recipient {
  name: string;
  email: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  country: CountryCode;
}

export interface PrintJob {
  orderId: string;
  recipient: Recipient;
  /** Eén printklaar vel per element (10 x 15 cm, 6 pasfoto's, 600 dpi). */
  sheets: {
    /** Publieke, tijdelijk geldige URL van het vel als JPEG (3543 x 2362 px). */
    jpegUrl: string;
    /** Zelfde vel als PDF (op ware grootte). */
    pdfUrl: string;
  }[];
}

export interface SubmitResult {
  /** Bestelnummer bij de printpartner. */
  externalId: string;
}

export interface PrintProvider {
  id: string;
  /** Leesbare naam voor de beheerpagina. */
  name: string;
  /** Zijn de sleutels/instellingen aanwezig? Niet-geconfigureerde partners worden overgeslagen. */
  isConfigured(): boolean;
  /** Levert deze partner naar dit land? */
  supports(country: CountryCode): boolean;
  /** Plaatst de bestelling. Gooit een fout als het niet lukt; de router probeert dan de volgende partner. */
  submit(job: PrintJob): Promise<SubmitResult>;
}
