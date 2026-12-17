import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { getCountry, type Background, type CountrySpec } from "./countries";
import { evaluate, type Measurement } from "./measure";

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
export function buildSystemPrompt(spec: CountrySpec = getCountry(), measurement?: Measurement): string {
  const { width, height } = spec.photoMm.value;
  const backgrounds = spec.backgrounds.value.map((b) => BACKGROUND_LABEL[b]).join(", ");
  return `Je beoordeelt pasfoto's voor ${spec.documents.value.join(", ")} van ${spec.name}, volgens de officiële eisen van dat land.
Maatvoering (${width} x ${height} mm, kin-kruin) is al automatisch gecontroleerd; beoordeel alleen wat je ziet:
- Achtergrond: ${backgrounds}${spec.backgrounds.note ? ` (${spec.backgrounds.note.replace(/\.$/, "")})` : ""}; geen patroon, verloop, voorwerpen of schaduw; voldoende contrast met het hoofd. Een lichte, neutrale, effen muur (wit, gebroken wit, lichtgrijs) die niet exact #FFFFFF is, is prima: telefoons en huiskamerlicht maken wit altijd een tikje grijs of warm. Keur alleen af bij een duidelijk gekleurde, donkere, gevlekte of gepatroneerde achtergrond, of een zichtbare schaduw of sterk verloop.
- Belichting: gelijkmatig, niet duidelijk over- of onderbelicht, geen harde schaduw op gezicht of achtergrond, geen reflecties. Een gewone selfie bij daglicht of binnenlicht met een goed zichtbaar gezicht is voldoende; een lichte vignettering of een iets donkerdere foto is geen reden voor "fout".
- Scherpte: scherp, voldoende detail en contrast, natuurlijke huidskleur, in kleur.
- Houding: hoofd recht naar voren, niet gekanteld, ogen op een horizontale lijn, schouders recht, recht in de camera kijken.
- Uitdrukking: ${spec.expression.value}.
- Ogen en bril: beide ogen open en volledig zichtbaar. Bril: ${spec.glasses.value}.
- Hoofdbedekking: ${spec.headCovering.value}. Pet of hoed nooit.
Kinderen: ${spec.children.value}.
Geef per onderdeel "ok", "fout" of "twijfel" met een korte toelichting in ${LANGUAGE_NAME[spec.language ?? "nl"]}.
advies_voor_klant (ook in ${LANGUAGE_NAME[spec.language ?? "nl"]}): een of twee vriendelijke zinnen (je-vorm) over wat de klant moet verbeteren, of dat de foto goed is.
Beoordeel redelijk, niet perfectionistisch: "ok" als het document de foto in de praktijk zou accepteren, "fout" bij een duidelijke afwijking, en "twijfel" alleen als je het echt niet kunt beoordelen of het randgeval is. Houding, ogen, uitdrukking en hoofdbedekking beoordeel je wel strikt.
Geef in de toelichting bij elk onderdeel dat niet "ok" is een concrete tip (waar staan, welke muur, waar komt het licht vandaan).${measurement ? `

Automatisch gemeten waarden op deze foto (0-255, 255 is wit): ${JSON.stringify(measurement)}. Gebruik ze als houvast, niet als enige maatstaf.` : ""}`;
}

const LANGUAGE_NAME = { nl: "het Nederlands", pl: "het Pools", it: "het Italiaans", de: "het Duits (Oostenrijks)", da: "het Deens" } as const;

const client = new Anthropic();

/** Controleert een bijgesneden pasfoto (JPEG) op de visuele eisen van het land. */
export async function checkPhoto(jpeg: Buffer, spec: CountrySpec = getCountry(), measurement?: Measurement): Promise<CheckResult> {
  const response = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    // Bij een (onterechte) weigering door veiligheidsfilters draait de API dezelfde vraag op een fallback-model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(CheckResultSchema) },
    system: buildSystemPrompt(spec, measurement),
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

/** Onderdelen waar een lichte twijfel niet blokkeert (de klant krijgt wel een tip). Alles anders blijft streng. */
const SOFT_PARTS = ["achtergrond", "belichting", "scherpte"] as const;

/**
 * Goedgekeurd als geen enkel onderdeel "fout" is, en "twijfel" alleen voorkomt bij achtergrond, belichting of scherpte.
 * Een harde meting (lib/measure.ts) telt als "fout" en een zachte meting als "twijfel".
 */
export function isApproved(result: CheckResult, measurement?: Measurement): boolean {
  const strict = [result.houding, result.uitdrukking, result.ogen_en_bril, result.hoofdbedekking];
  if (!strict.every((p) => p.oordeel === "ok")) return false;
  if (SOFT_PARTS.some((k) => result[k].oordeel === "fout")) return false;
  if (measurement && evaluate(measurement).some((p) => p.ernst === "hard")) return false;
  return true;
}

/** Past de beoordeling aan op harde metingen en voegt tips toe, zodat de UI altijd iets concreets kan tonen. */
export function mergeMeasurement(result: CheckResult, measurement: Measurement, spec: CountrySpec = getCountry()): CheckResult {
  const out: CheckResult = structuredClone(result);
  for (const p of evaluate(measurement)) {
    const part = out[p.onderdeel];
    if (p.ernst === "hard") part.oordeel = "fout";
    else if (part.oordeel === "ok") part.oordeel = "twijfel";
    // De vaste tips zijn Nederlands; voor een andere taal geeft het model de tips zelf (de metingen staan in de prompt).
    if ((spec.language ?? "nl") === "nl" && !part.toelichting.includes(p.melding)) part.toelichting = `${part.toelichting} ${p.melding}`.trim();
  }
  return out;
}
