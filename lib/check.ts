import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { getCountry, type Background, type CountrySpec } from "./countries";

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

const BACKGROUND_LABEL: Record<Background, string> = {
  lichtgrijs: "lichtgrijs",
  lichtblauw: "lichtblauw",
  wit: "wit",
  "licht-effen": "licht en effen",
};

/** Bouwt de beoordelingsinstructie uit de eisen van het land (lib/countries.ts). */
export function buildSystemPrompt(spec: CountrySpec = getCountry()): string {
  const { width, height } = spec.photoMm.value;
  const backgrounds = spec.backgrounds.value.map((b) => BACKGROUND_LABEL[b]).join(", ");
  return `Je beoordeelt pasfoto's voor ${spec.documents.value.join(", ")} van ${spec.name}, volgens de officiële eisen van dat land.
Maatvoering (${width} x ${height} mm, kin-kruin) is al automatisch gecontroleerd; beoordeel alleen wat je ziet:
- Achtergrond: ${backgrounds}${spec.backgrounds.note ? ` (${spec.backgrounds.note.replace(/\.$/, "")})` : ""}; geen patroon, verloop, voorwerpen of schaduw; voldoende contrast met het hoofd.
- Belichting: gelijkmatig, niet over- of onderbelicht, geen schaduw op gezicht of achtergrond, geen reflecties.
- Scherpte: scherp, voldoende detail en contrast, natuurlijke huidskleur, in kleur.
- Houding: hoofd recht naar voren, niet gekanteld, ogen op een horizontale lijn, schouders recht, recht in de camera kijken.
- Uitdrukking: ${spec.expression.value}.
- Ogen en bril: beide ogen open en volledig zichtbaar. Bril: ${spec.glasses.value}.
- Hoofdbedekking: ${spec.headCovering.value}. Pet of hoed nooit.
Kinderen: ${spec.children.value}.
Geef per onderdeel "ok", "fout" of "twijfel" met een korte toelichting in het Nederlands.
advies_voor_klant: een of twee vriendelijke zinnen (je-vorm) over wat de klant moet verbeteren, of dat de foto goed is.
Wees streng: bij twijfel liever "twijfel" dan "ok".`;
}

const client = new Anthropic();

/** Controleert een bijgesneden pasfoto (JPEG) op de visuele eisen van het land. */
export async function checkPhoto(jpeg: Buffer, spec: CountrySpec = getCountry()): Promise<CheckResult> {
  const response = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    // Bij een (onterechte) weigering door veiligheidsfilters draait de API dezelfde vraag op een fallback-model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(CheckResultSchema) },
    system: buildSystemPrompt(spec),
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
