/** Eén gemeenschappelijke interface voor alle printpartners. */

/** Bezorgland. IT, PL, AT en DK worden alleen met NEXT_PUBLIC_INTERNATIONAL aangeboden en gaan nu nog naar "handmatig". */
export type CountryCode = "NL" | "BE" | "DE" | "IT" | "PL" | "AT" | "DK";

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
    /** Zelfde vel met 4 mm witte rand rondom (bleed), voor Print API. */
    bleedJpegUrl?: string;
    bleedPdfUrl?: string;
  }[];
}

export interface SubmitResult {
  /** Bestelnummer bij de printpartner. */
  externalId: string;
}

/** Genormaliseerde status van een bestelling bij de printpartner. */
export type PrintState =
  | "onvolledig" // aangemaakt maar nog niet doorgezet (bijv. wacht op betaling bij de partner)
  | "in_behandeling"
  | "vastgehouden" // partner houdt hem aan (bestand of adres afgekeurd): aandacht nodig
  | "verzonden"
  | "geannuleerd";

export interface PrintStatus {
  state: PrintState;
  /** Ruwe status van de partner, voor de beheerpagina en het logboek. */
  raw: string;
  trackingCode?: string;
  trackingUrl?: string;
}

export interface PrintProvider {
  id: string;
  /** Leesbare naam voor de beheerpagina. */
  name: string;
  /** Na zoveel uur zonder verzendbevestiging krijgt de eigenaar een melding (voor partners zonder API-status). */
  staleAfterHours?: number;
  /** Zijn de sleutels/instellingen aanwezig? Niet-geconfigureerde partners worden overgeslagen. */
  isConfigured(): boolean;
  /** Levert deze partner naar dit land? */
  supports(country: CountryCode): boolean;
  /** Plaatst de bestelling. Gooit een fout als het niet lukt; de router probeert dan de volgende partner. */
  submit(job: PrintJob): Promise<SubmitResult>;
  /**
   * Vraagt de actuele status op bij de partner. Webhooks en de cron gebruiken dit altijd zelf,
   * zodat een vervalst verzoek niets kan veranderen.
   * `externalId` is het bestelnummer van de partner, `orderId` ons eigen id.
   */
  getStatus(externalId: string, orderId: string): Promise<PrintStatus>;
}
