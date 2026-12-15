/**
 * Configuratie van één drukker die bestellingen via SFTP ontvangt: printvellen (JPEG/PDF) plus een
 * ordermanifest (CSV of XML) in een map. Alle verschillen tussen drukkers zitten hier, niet in code.
 *
 * Wachtwoorden en sleutels staan nooit in de configuratie zelf, alleen de NAAM van de omgevingsvariabele.
 */

/** Plaatshouders in sjablonen: {orderId} {orderRef} {sheetNo} {sheetCount} {fileName} {productCode} {quantity}
 *  {name} {firstName} {lastName} {email} {street} {houseNumber} {streetAndNumber} {postalCode} {city}
 *  {country} {countryName} {date} {today} */
export type Template = string;

export interface ManifestField {
  /** Kolomkop (CSV) of elementnaam (XML). */
  name: string;
  /** Waarde als sjabloon, bijv. "{street} {houseNumber}". Een vaste tekst mag ook. */
  value: Template;
  /** "order": één keer per bestelling (XML-ordernode); "item": per printvel. CSV zet alles op elke regel. Standaard "item". */
  level?: "order" | "item";
}

export interface CsvManifest {
  format: "csv";
  delimiter?: "," | ";" | "\t" | "|";
  /** Standaard true. */
  header?: boolean;
  /** Standaard "\r\n". */
  newline?: "\n" | "\r\n";
  /** Standaard "utf8"; sommige oudere systemen willen latin1. */
  encoding?: "utf8" | "latin1";
  fields: ManifestField[];
}

export interface XmlManifest {
  format: "xml";
  /** Standaard "orders". */
  rootElement?: string;
  /** Standaard "order". */
  orderElement?: string;
  /** Standaard "item". */
  itemElement?: string;
  fields: ManifestField[];
}

export type ManifestConfig = CsvManifest | XmlManifest;

export type StatusMode =
  /** Eigenaar zet status en trackingcode zelf (beheerpagina). */
  | "handmatig"
  /** De drukker mailt een verzendbevestiging naar ons inbound-adres; zie trackingMail.ts. */
  | "mail"
  /** De drukker legt een CSV met status/tracking in een SFTP-map; wij lezen die. */
  | "feed";

export interface StatusConfig {
  mode: StatusMode;
  /** Voor "feed": map op de SFTP-server met het statusbestand. */
  feedPath?: string;
  /** Voor "feed": kolomnamen in het statusbestand. */
  feedColumns?: { reference: string; status: string; tracking?: string };
  /** Voor "feed": statuswaarde (kleine letters) van de drukker naar onze status. */
  feedStatusMap?: Record<string, "in_behandeling" | "vastgehouden" | "verzonden" | "geannuleerd">;
  /** Voor "mail": herkenning van het afzenderadres (deel van het adres, kleine letters). */
  mailFrom?: string;
  /** Voor "mail": reguliere expressie (met één groep) die de trackingcode uit de mail haalt. */
  trackingPattern?: string;
}

export interface SftpPrinterConfig {
  /** Korte sleutel; de providernaam wordt "sftp-<id>". Alleen a-z, 0-9 en "-". */
  id: string;
  name: string;
  /** Standaard true. Zet op false om een drukker te pauzeren zonder de configuratie te verliezen. */
  enabled?: boolean;
  /** Landen (ISO-2) waarnaar deze drukker levert. */
  countries: string[];
  connection: {
    host: string;
    port?: number;
    username: string;
    /** Naam van de omgevingsvariabele met het wachtwoord. */
    passwordEnv?: string;
    /** Naam van de omgevingsvariabele met de privésleutel (PEM). */
    privateKeyEnv?: string;
    /** Vingerafdruk van de hostsleutel, "SHA256:..." (zoals `ssh-keygen -lf`). Verplicht voor echte verbindingen. */
    hostKeyFingerprint?: string;
    /** Alleen voor proefdraaien: schrijf naar deze lokale map in plaats van verbinding te maken. */
    dryRunDir?: string;
  };
  /** Map voor inkomende bestellingen op de server, bijv. "/in". */
  remoteDir: string;
  /** Productcode bij de drukker voor 10 x 15 cm op fotopapier. */
  productCode: string;
  /** Welk bestand per vel wordt aangeleverd. Standaard "jpeg". */
  sheetFile?: "jpeg" | "pdf";
  /** Bestandsnaam per vel; standaard "{orderRef}_{sheetNo}". De extensie komt erachter. */
  fileName?: Template;
  /** Bestandsnaam van het manifest zonder extensie; standaard "{orderRef}". */
  manifestName?: Template;
  /**
   * Prefix voor onze eigen referentie in het manifest en de bestandsnamen, bijv. "PT-". De drukker geeft deze
   * terug in mail of feed. Standaard: de eerste 8 tekens van het bestelnummer.
   */
  referencePrefix?: string;
  manifest: ManifestConfig;
  status: StatusConfig;
  retries?: { attempts?: number; baseDelayMs?: number };
  /** Na zoveel uur zonder verzendbevestiging krijgt de eigenaar een melding. Standaard 96 (4 dagen). */
  staleAfterHours?: number;
}
