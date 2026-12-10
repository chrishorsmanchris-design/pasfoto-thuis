import type { PrintProvider } from "./types";

/**
 * Reservepartij: de bestelling komt op de beheerpagina met het printvel als PDF,
 * zodat hij bij een lokaal fotolab of handmatig kan worden afgedrukt. Lukt altijd.
 */
export const manual: PrintProvider = {
  id: "handmatig",
  name: "Handmatig (beheerpagina)",
  isConfigured: () => true,
  supports: () => true,
  supportsExpress: () => true, // de eigenaar handelt express zelf af via de beheerpagina
  async getStatus() {
    // Handmatig: de status zet de eigenaar zelf op de beheerpagina.
    return { state: "in_behandeling" as const, raw: "handmatig" };
  },
  async submit(job) {
    return { externalId: `handmatig-${job.orderId.slice(0, 8)}` };
  },
};
