import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const Verdict = z.enum(["ok", "fout", "twijfel"]);

export const CheckResultSchema = z.object({
  achtergrond: z.object({ oordeel: Verdict, toelichting: z.string() }),
  belichting: z.object({ oordeel: Verdict, toelichting: z.string() }),
  scherpte: z.object({ oordeel: Verdict, toelichting: z.string() }),
  houding: z.object({ oordeel: Verdict, toelichting: z.string() }),
  uitdrukking: z.object({ oordeel: Verdict, toelichting: z.string() }),
  ogen_en_bril: z.object({ oordeel: Verdict, toelichting: z.string() }),
  hoofdbedekking: z.object({ oordeel: Verdict, toelichting: z.string() }),
  geschat_kind_onder_6: z.boolean(),
  advies_voor_klant: z.string(),
});
export type CheckResult = z.infer<typeof CheckResultSchema>;

const SYSTEM = `Je beoordeelt pasfoto's voor een Nederlands paspoort of ID-kaart volgens de eisen van de Rijksoverheid (fotomatrix 2020).
Maatvoering (35 x 45 mm, kin-kruin) is al automatisch gecontroleerd; beoordeel alleen wat je ziet:
- Achtergrond: egaal lichtgrijs, lichtblauw of wit; geen patroon, verloop, voorwerpen of schaduw; voldoende contrast met het hoofd.
- Belichting: gelijkmatig, niet over- of onderbelicht, geen schaduw op gezicht of achtergrond, geen reflecties.
- Scherpte: scherp, voldoende detail en contrast, natuurlijke huidskleur.
- Houding: hoofd recht naar voren, niet gekanteld, ogen op een horizontale lijn, schouders recht, recht in de camera kijken.
- Uitdrukking: neutraal, mond dicht.
- Ogen en bril: beide ogen open en volledig zichtbaar; glazen helder, geen reflectie of schaduw van het montuur; geen getinte glazen.
- Hoofdbedekking: alleen toegestaan om religieuze of medische redenen, effen en contrasterend met de achtergrond; pet of hoed niet.
Kinderen onder 6 jaar zijn vrijgesteld van eisen aan houding en uitdrukking.
Geef per onderdeel "ok", "fout" of "twijfel" met een korte toelichting in het Nederlands.
advies_voor_klant: een of twee vriendelijke zinnen (je-vorm) over wat de klant moet verbeteren, of dat de foto goed is.
Wees streng: bij twijfel liever "twijfel" dan "ok".`;

const client = new Anthropic();

/** Controleert een bijgesneden pasfoto (JPEG) op de visuele eisen. */
export async function checkPhoto(jpeg: Buffer): Promise<CheckResult> {
  const response = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    // Bij een (onterechte) weigering door veiligheidsfilters draait de API dezelfde vraag op een fallback-model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(CheckResultSchema) },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: jpeg.toString("base64") } },
          { type: "text", text: "Beoordeel deze pasfoto." },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new Error(`Controle mislukt (stop_reason: ${response.stop_reason})`);
  }
  return response.parsed_output;
}

/** Een foto is goedgekeurd als geen enkel onderdeel "fout" of "twijfel" is. */
export function isApproved(result: CheckResult): boolean {
  const parts = [
    result.achtergrond, result.belichting, result.scherpte, result.houding,
    result.uitdrukking, result.ogen_en_bril, result.hoofdbedekking,
  ];
  return parts.every((p) => p.oordeel === "ok");
}
