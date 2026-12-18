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

/**
 * Herdruk zonder overleg van het opgeslagen printvel (post niet aangekomen, printfout): alleen zolang het
 * printvel nog bestaat. Staat gelijk aan de bewaartermijn van foto's en printvellen (lib/retention.ts).
 */
import { RETENTION } from "@/lib/retention";
export const REPRINT_DAYS = RETENTION.photoDaysAfterShipped;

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
Herdrukgarantie: komt de post niet aan of is er een printfout, en meldt de klant dat binnen ${REPRINT_DAYS} dagen na verzending, dan sturen we kosteloos een nieuw vel van het bewaarde printvel. Keurt de gemeente de foto af, dan krijgt de klant gratis een nieuwe set, binnen 30 dagen na levering; daarvoor is een nieuwe foto nodig (die maakt de klant opnieuw op de site), want na ${REPRINT_DAYS} dagen zijn de foto en het printvel verwijderd.
Privacy: foto's zonder bestelling verwijderen we na 24 uur, foto's en printvellen van een bestelling ${REPRINT_DAYS} dagen na verzending. Origineel bewaren we niet. Naam en adres wissen we ${RETENTION.addressDaysAfterShipped} dagen na verzending, het e-mailadres ${RETENTION.emailDaysAfterShipped} dagen na verzending.
Niet mogelijk via de mail: bestelling wijzigen of annuleren, adres wijzigen, geld terugstorten. Dat regelt de eigenaar persoonlijk.
`.trim();
