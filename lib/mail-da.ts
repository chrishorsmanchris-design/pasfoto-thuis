import "server-only";

/**
 * Deense versie van de klantmails, voor bestellingen met bezorgland Denemarken.
 * (De taal wordt afgeleid van het bezorgland; er is nog geen aparte taalkolom bij de bestelling.)
 */
export const isDanish = (country: string | null | undefined) => country === "DK";

export function confirmationDa(o: { first: string; amount: string; packageName: string; orderRef: string; brand: string }) {
  return {
    subject: `Tak for din bestilling (${o.brand})`,
    text: `Hej ${o.first},\n\nTak for din bestilling. Vi har modtaget din betaling på ${o.amount} (pakke ${o.packageName}).\n\nVi printer dine pasfotos og sender dem inden for 1 hverdag. Du får en ny e-mail, når pakken er på vej.\n\nOrdrenummer: ${o.orderRef}\nSpørgsmål? Svar blot på denne mail.\n\nVenlig hilsen\n${o.brand}`,
  };
}

export function shippedDa(o: { first: string; tracking: string; review: string; brand: string }) {
  return {
    subject: `Dine pasfotos er på vej (${o.brand})`,
    text: `Hej ${o.first},\n\nDine pasfotos er printet og sendt.\n${o.tracking}\nSkær fotoerne ud langs skæremærkerne. Tag en lineal med til borgerservice: hvert foto skal være 35 x 45 mm. Er der noget galt, så svar på denne mail.\n${o.review}\nVenlig hilsen\n${o.brand}`,
  };
}
