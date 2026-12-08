import { BRAND } from "../brand";
import { PACKAGES, DIGITAL_ADDON_CENTS, euro } from "../packages";

/**
 * Wat de serviceagent zelf mag en wanneer hij naar de eigenaar escaleert.
 * Eén plek om dit bij te stellen. De agent stelt voor; deze regels (code) beslissen.
 */

/** concept: elk antwoord wacht op goedkeuring in /admin/service. auto: laag-risico-antwoorden gaan direct de deur uit. */
export const serviceMode = (): "concept" | "auto" => (process.env.SERVICE_MODE === "auto" ? "auto" : "concept");
/** concept: elk review-antwoord wacht op goedkeuring. auto: antwoorden op 4 en 5 sterren worden direct geplaatst. */
export const reviewMode = (): "concept" | "auto" => (process.env.REVIEW_MODE === "auto" ? "auto" : "concept");

/** Categorieën die de agent zonder tussenkomst mag beantwoorden (alleen in auto-modus, en alleen bij laag risico). */
export const AUTO_CATEGORIES = new Set(["status_bestelling", "vraag_product", "betaling", "foto_afgekeurd", "zending_probleem"]);

/** Categorieën en acties die altijd naar de eigenaar gaan. */
export const ALWAYS_ESCALATE_CATEGORIES = new Set(["terugbetaling", "annuleren", "adres_wijzigen", "privacy", "klacht"]);
export const ALWAYS_ESCALATE_ACTIONS = new Set(["terugbetaling", "handmatig"]);

/** Herdruk zonder overleg: alleen binnen deze termijn na verzending (foto's worden daarna verwijderd). */
export const REPRINT_DAYS = 30;

/**
 * Feiten die de agent mag gebruiken in antwoorden. Alles wat hier niet staat, belooft hij niet.
 * Controleer dit blok voordat je SERVICE_MODE=auto zet.
 */
export const SERVICE_FACTS = `
Bedrijf: ${BRAND.name}. ${BRAND.tagline} Contact: ${BRAND.email}.
Product: de klant maakt thuis een selfie, wij controleren die op de eisen voor paspoort en ID-kaart en sturen een vel pasfoto's (6 stuks, 35 x 45 mm, op 10 x 15 cm fotopapier) per post.
Pakketten (incl. btw en verzending binnen Nederland):
${PACKAGES.map((p) => `- ${p.name}: ${p.description}, ${euro(p.priceCents)}`).join("\n")}
- Digitaal bestand erbij: ${euro(DIGITAL_ADDON_CENTS)} extra.
Betalen: iDEAL via Mollie. Een mislukte of afgebroken betaling kost niets; de klant kan opnieuw bestellen.
Levering: we printen en versturen binnen 1 werkdag na betaling, per PostNL-brievenbuspost (meestal 1 tot 2 werkdagen onderweg, geen track & trace).
Herdrukgarantie: wordt de foto binnen ${REPRINT_DAYS} dagen na verzending afgekeurd door de gemeente, of komt de post niet aan, dan sturen we kosteloos een nieuw vel.
Privacy: foto's zonder bestelling verwijderen we na 24 uur, foto's van een bestelling ${REPRINT_DAYS} dagen na verzending.
Niet mogelijk via de mail: bestelling wijzigen of annuleren, adres wijzigen, geld terugstorten. Dat regelt de eigenaar persoonlijk.
`.trim();
