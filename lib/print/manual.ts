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
  async submit(job) {
    return { externalId: `handmatig-${job.orderId.slice(0, 8)}` };
  },
};
