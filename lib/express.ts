import { addWorkdays, isWorkday } from "./delivery";

/**
 * Expressservice: voorbereid, maar UIT. Zolang EXPRESS_ENABLED niet "true" is, verandert er voor klanten niets:
 * de API negeert een express-verzoek, er komt geen prijsregel en de partner-order gaat als normaal weg.
 *
 * Aanzetten kan pas als een printpartner express bevestigd heeft (zie README, "Expressservice"):
 *   EXPRESS_ENABLED=true
 *   EXPRESS_PRICE_CENTS=495        toeslag incl. btw (standaard 4,95)
 *   EXPRESS_CUTOFF_HOUR=12         besteld voor dit uur (NL-tijd) op een werkdag = zelfde dag naar de drukker
 *   PRINTAPI_EXPRESS_OPTIONS / PROFOTONET_EXPRESS_SHIPPING   per partner, zie lib/print/*
 */
export const EXPRESS_ENABLED = process.env.EXPRESS_ENABLED === "true";

export const expressPriceCents = () => Number(process.env.EXPRESS_PRICE_CENTS ?? 495);

export const expressCutoffHour = () => Number(process.env.EXPRESS_CUTOFF_HOUR ?? 12);

/** Klaargezette teksten (nog niet getoond). */
export const EXPRESS_COPY = {
  title: "Express",
  summary: "Sneller in je brievenbus",
  note: "Besteld op een werkdag voor 12:00? Dan gaat je bestelling dezelfde dag naar de drukker en ontvang je hem meestal de volgende werkdag.",
  disclaimer: "Express versnelt het printen en het versturen. De bezorging zelf blijft aan de postdienst; een vaste bezorgtijd kunnen we niet beloven.",
} as const;

/** Verwachte levertijd bij express: 1 werkdag na de verzenddag (schatting). */
export function expressDelivery(orderDate: Date, hourNL: number) {
  const sameDay = isWorkday(orderDate) && hourNL < expressCutoffHour();
  const shipDay = sameDay ? orderDate : addWorkdays(orderDate, 1);
  return { from: addWorkdays(shipDay, 1), to: addWorkdays(shipDay, 2), sameDayDispatch: sameDay };
}
