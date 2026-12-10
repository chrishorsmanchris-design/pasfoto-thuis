import { BRAND } from "../brand";
import { PACKAGES, DIGITAL_ADDON_CENTS, euro } from "../packages";
import { DELIVERY_WORKDAYS } from "../delivery";

/**
 * Wat de serviceagent zelf mag en wanneer hij naar de eigenaar escaleert.
 * Eén plek om dit bij te stellen. De agent stelt voor; deze regels (code) beslissen.
 * De feiten in SERVICE_FACTS moeten overeenkomen met de site (/verzending, /garantie, /voorwaarden, FAQ).
 */

/**
 * auto (standaard): de agent beantwoordt klantmail zelf. Wat de eigenaar moet beslissen (terugbetaling, garantie,
 * privacy, klachten) krijgt een neutraal ontvangstbericht en een melding; bij hoog risico gaat er niets uit.
 * concept: elk antwoord wacht op goedkeuring in /admin/service (SERVICE_MODE=concept).
 */
export const serviceMode = (): "concept" | "auto" => (process.env.SERVICE_MODE === "concept" ? "concept" : "auto");
/** auto (standaard): reviews op Google worden zelf beantwoord. concept: antwoorden wachten op goedkeuring (REVIEW_MODE=concept). */
export const reviewMode = (): "concept" | "auto" => (process.env.REVIEW_MODE === "concept" ? "concept" : "auto");

/**
 * Categorieën die de agent zonder tussenkomst mag beantwoorden (alleen in auto-modus, en alleen bij laag risico).
 * zending_probleem alleen zolang er niets toegezegd wordt dat de eigenaar moet uitvoeren (zie decide() in agent.ts).
 * Bewust niet: foto_afgekeurd (garantie-uitzonderingen en de gratis nieuwe set regelt de eigenaar) en printfout.
 */
export const AUTO_CATEGORIES = new Set(["status_bestelling", "vraag_product", "betaling", "zending_probleem"]);

/** Categorieën en acties die altijd naar de eigenaar gaan. */
export const ALWAYS_ESCALATE_CATEGORIES = new Set([
  "terugbetaling", "annuleren", "adres_wijzigen", "privacy", "klacht", "foto_afgekeurd", "printfout",
]);
export const ALWAYS_ESCALATE_ACTIONS = new Set(["terugbetaling", "handmatig"]);

/** Afkeurgarantie (/garantie): klant mailt binnen 30 dagen na levering. */
export const GUARANTEE_DAYS = 30;
/** Levering: na zoveel werkdagen na bestellen mag een niet-aangekomen zending vervangen worden (/verzending). */
export const LOST_AFTER_WORKDAYS = 7;
/** Een klant die in 24 uur zoveel mails stuurt, wordt niet meer automatisch afgehandeld (mailloops, spam, kosten). */
export const MAX_MAILS_PER_DAY = 8;

/**
 * Feiten die de agent mag gebruiken in antwoorden. Alles wat hier niet staat, belooft hij niet.
 * Controleer dit blok voordat je SERVICE_MODE=auto zet.
 */
export const SERVICE_FACTS = `
Bedrijf: ${BRAND.name} (idphotolab.nl). ${BRAND.tagline} Contact: ${BRAND.email}. We reageren op werkdagen binnen 1 werkdag.
Product: de klant maakt thuis met de telefoon een foto, wij controleren die gratis op de eisen van de Rijksoverheid en drukken een vel van 10 x 15 cm met zes pasfoto's van 35 x 45 mm (glad fotopapier, met snijtekens). De klant snijdt de foto's zelf uit.
Gebruik: geschikt voor een Nederlands paspoort, ID-kaart en een rijbewijs dat aan het gemeenteloket wordt aangevraagd of verlengd. NIET voor online rijbewijs verlengen (dat vraagt een digitale foto van een RDW-erkende fotograaf of fotocabine) en niet voor een IND-aanvraag. Voor kinderen onder 6 jaar gelden minder strenge eisen; bij een IND-aanvraag voor een kind jonger dan 2 jaar is een foto van een fotograaf verplicht. De foto's mogen bij de aanvraag niet ouder zijn dan 6 maanden.
Pakketten (incl. btw, gratis verzending):
${PACKAGES.map((p) => `- ${p.name}: ${p.description}, ${euro(p.priceCents)}`).join("\n")}
- Digitaal bestand per e-mail erbij: ${euro(DIGITAL_ADDON_CENTS)} extra (handig voor een visum of buitenlandse aanvraag; voor een Nederlands paspoort of ID-kaart is een geprinte foto nodig).
Betalen: pas na de gratis check, met iDEAL, creditcard of Apple Pay (Mollie). Een mislukte, afgebroken of verlopen betaling kost niets; de klant kan gewoon opnieuw bestellen.
Levering: binnen 1 werkdag na betaling gaat de bestelling naar de drukker. Nederland: meestal binnen ${DELIVERY_WORKDAYS.min} tot ${DELIVERY_WORKDAYS.max} werkdagen na bestellen in de brievenbus. België en Duitsland: meestal 3 tot 6 werkdagen. Verzonden als brievenbuspost; de klant krijgt een mail zodra de bestelling onderweg is, met een trackinglink als de drukker die geeft.
Niet aangekomen: is de bestelling na ${LOST_AFTER_WORKDAYS} werkdagen niet binnen, dan sturen we een nieuwe set (gratis).
Afkeurgarantie: keurt de gemeente de foto af, dan krijgt de klant gratis een nieuwe set. De klant mailt binnen ${GUARANTEE_DAYS} dagen na levering met bestelnummer en de reden van afkeur, maakt een nieuwe foto op de site en krijgt een link waarmee niet opnieuw betaald wordt. Geen garantie als de foto voor een ongeschikt document is gebruikt (zoals online rijbewijs of IND), bij de aanvraag ouder is dan 6 maanden, of beschadigd of buiten de snijtekens bijgeknipt is.
Privacy: foto's zonder bestelling verwijderen we binnen 24 uur, foto's en printvellen van een bestelling ${GUARANTEE_DAYS} dagen na verzending. De klant kan eerder verwijdering of inzage vragen. Foto's gebruiken we nooit voor reclame of om AI te trainen.
Bestelnummer: de eerste 8 tekens van het bestel-id; staat in de bevestigingsmail.
Niet mogelijk via de mail: bestelling wijzigen of annuleren, adres wijzigen, geld terugstorten, de gratis nieuwe set versturen. Dat regelt de eigenaar persoonlijk.
`.trim();
