import "server-only";
import sharp from "sharp";

/**
 * Lichte belichtings- en witbalanscorrectie op de bijgesneden pasfoto.
 *
 * Belangrijk: de Nederlandse eisen (Rijksoverheid, RvIG Fotomatrix) vragen een foto die "niet bewerkt" is.
 * Of een lichte correctie daaronder valt, is niet vastgelegd. Daarom:
 *  - staat dit standaard UIT (zet PHOTO_LIGHT_CORRECTION=on om het aan te zetten);
 *  - is het uitsluitend een GLOBALE aanpassing van de hele foto (per kleurkanaal één factor), dus nooit lokaal:
 *    geen vegen gladstrijken, geen achtergrond vervangen, gezicht en haar worden niet apart aangeraakt;
 *  - zijn de correcties klein en begrensd; bij grotere afwijkingen corrigeren we niet maar krijgt de klant een tip;
 *  - blijft het origineel én de onbewerkte uitsnede bewaard, en krijgt de klant een zichtbare melding.
 */

export const MAX_EXPOSURE_GAIN = 1.15;
export const MAX_WB_GAIN = 1.08;

export interface Correction {
  applied: boolean;
  /** Factoren per kanaal (R, G, B) die over de hele foto zijn toegepast. */
  gains?: [number, number, number];
  /** Zichtbare melding voor de klant. */
  notice?: string;
}

export function lightCorrectionEnabled(): boolean {
  return /^(on|true|1|aan)$/i.test(process.env.PHOTO_LIGHT_CORRECTION ?? "");
}

const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Gemiddelde kleur van de achtergrondstroken (zelfde gebieden als lib/measure.ts) en helderheid van het gezicht. */
async function sample(jpeg: Buffer) {
  const { data, info } = await sharp(jpeg).resize(70, 90, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x0: number, x1: number, y0: number, y1: number) => {
    let n = 0, r = 0, g = 0, b = 0, hot = 0;
    for (let y = Math.floor(y0 * info.height); y < Math.ceil(y1 * info.height); y++) {
      for (let x = Math.floor(x0 * info.width); x < Math.ceil(x1 * info.width); x++) {
        const i = (y * info.width + x) * 3;
        r += data[i]; g += data[i + 1]; b += data[i + 2];
        if (luma(data[i], data[i + 1], data[i + 2]) >= 250) hot++;
        n++;
      }
    }
    return { r: r / n, g: g / n, b: b / n, hot: hot / n };
  };
  const l = px(0, 0.15, 0.02, 0.5), rt = px(0.85, 1, 0.02, 0.5), t = px(0.2, 0.8, 0, 0.06);
  const bg = { r: (l.r + rt.r + t.r) / 3, g: (l.g + rt.g + t.g) / 3, b: (l.b + rt.b + t.b) / 3 };
  const f = px(0.3, 0.7, 0.3, 0.6);
  return { bg, faceLuma: luma(f.r, f.g, f.b), faceHot: f.hot };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Bepaalt en past de correctie toe. Geeft het (mogelijk ongewijzigde) JPEG terug.
 * - Witbalans: alleen als de achtergrond licht en bijna neutraal is (een lichte kleurzweem). Een gekleurde of
 *   donkere muur laten we met rust; die moet de klant zelf oplossen.
 * - Belichting: alleen als gezicht of achtergrond iets te donker is, zonder dat het gezicht daarbij uitbrandt.
 */
export async function lightCorrection(jpeg: Buffer): Promise<{ buffer: Buffer; correction: Correction }> {
  const { bg, faceLuma, faceHot } = await sample(jpeg);
  const bgLuma = luma(bg.r, bg.g, bg.b);
  const spread = Math.max(bg.r, bg.g, bg.b) - Math.min(bg.r, bg.g, bg.b);

  // Witbalans: schaal kanalen zodat de achtergrond neutraal wordt, begrensd op +-8%.
  let wb: [number, number, number] = [1, 1, 1];
  const lightEnough = bgLuma >= 140;
  if (lightEnough && spread >= 12 && spread <= 40) {
    const target = (bg.r + bg.g + bg.b) / 3;
    wb = [target / bg.r, target / bg.g, target / bg.b].map((v) => clamp(v, 1 / MAX_WB_GAIN, MAX_WB_GAIN)) as [number, number, number];
  }

  // Belichting: een gezicht of achtergrond die te donker is, wat lichter. Nooit als het gezicht al glanst.
  let exposure = 1;
  const tooDark = faceLuma < 95 || (bgLuma >= 120 && bgLuma < 175);
  if (tooDark && faceHot < 0.02 && faceLuma < 200) {
    const want = Math.max(faceLuma < 95 ? 105 / faceLuma : 1, bgLuma < 175 ? 185 / bgLuma : 1);
    // Houd lichte delen onder de 250 zodat er niets uitbrandt.
    const headroom = 250 / Math.max(bg.r * wb[0], bg.g * wb[1], bg.b * wb[2], faceLuma);
    exposure = clamp(Math.min(want, headroom), 1, MAX_EXPOSURE_GAIN);
  }

  const gains = wb.map((v) => v * exposure) as [number, number, number];
  const changed = gains.some((g) => Math.abs(g - 1) >= 0.02);
  if (!changed) return { buffer: jpeg, correction: { applied: false } };

  const buffer = await sharp(jpeg)
    .linear(gains, [0, 0, 0])
    .jpeg({ quality: 95, chromaSubsampling: "4:4:4" })
    .withMetadata({ density: 600 })
    .toBuffer();

  const what = [
    wb.some((g) => Math.abs(g - 1) >= 0.02) ? "de kleurbalans" : null,
    exposure >= 1.02 ? "de helderheid" : null,
  ].filter(Boolean).join(" en ");
  return {
    buffer,
    correction: {
      applied: true,
      gains: gains.map((g) => Math.round(g * 1000) / 1000) as [number, number, number],
      notice: `We hebben ${what || "de belichting"} van je foto licht aangepast (de hele foto in gelijke mate, niets op een bepaalde plek). Je originele foto is bewaard. De gemeente beoordeelt uiteindelijk of de foto wordt geaccepteerd; zorg voor een nieuwe foto als de gemeente hem afkeurt.`,
    },
  };
}
