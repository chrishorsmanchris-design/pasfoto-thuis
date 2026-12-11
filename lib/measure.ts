import "server-only";
import sharp from "sharp";

/**
 * Objectieve metingen op de bijgesneden pasfoto (35 x 45 mm, hoofd gecentreerd, kruin 7,5 mm van boven).
 * De metingen wijzigen de foto niet: ze geven het beoordelingsmodel harde cijfers en vangen duidelijke fouten
 * af die een model op een telefoonfoto soms mist of te streng beoordeelt.
 *
 * Alle waarden zijn 0-255 (helderheid = Rec. 709 luma op sRGB-waarden, geen gamma-correctie).
 */
export interface Measurement {
  /** Gemiddelde helderheid van de achtergrond (zijkanten, boven het schouderniveau). */
  achtergrondHelderheid: number;
  /** Kleurverzadiging van de achtergrond (max-min van de kanalen, gemiddeld). Wit/grijs = ~0. */
  achtergrondKleur: number;
  /** Hoe sterk de achtergrond onderling verschilt (standaarddeviatie van de helderheid, blokgemiddelden). */
  achtergrondVerloop: number;
  /** Helderheidsverschil tussen linker- en rechterkant van de achtergrond (schaduw / licht van één kant). */
  achtergrondLinksRechts: number;
  /** Gemiddelde helderheid van het gezicht (midden van de foto). */
  gezichtHelderheid: number;
  /** Helderheidsverschil tussen linker- en rechterhelft van het gezicht (zijlicht). */
  gezichtLinksRechts: number;
  /** Aandeel bijna-witte pixels (>= 250) in het gezicht: overbelichting. */
  gezichtUitgebrand: number;
}

/** Drempels. "hard" = duidelijk onbruikbaar; "zacht" = bruikbaar, maar de klant krijgt een tip. */
export const THRESHOLDS = {
  // Lichtgrijs (zoals bij een fotohokje) ligt rond 190-215; een gewone witte muur in een huiskamer meet vaak 170-200.
  achtergrondHelderheid: { hard: 135, zacht: 165 },
  // Een licht warm wit (gloeilamp) heeft een verzadiging van ~20-35; blauw/groen/geel/rood vlak meet >45.
  achtergrondKleur: { hard: 55, zacht: 30 },
  achtergrondVerloop: { hard: 28, zacht: 14 },
  achtergrondLinksRechts: { hard: 40, zacht: 22 },
  gezichtHelderheid: { hardLaag: 55, zachtLaag: 85, hardHoog: 235, zachtHoog: 215 },
  gezichtLinksRechts: { hard: 60, zacht: 35 },
  gezichtUitgebrand: { hard: 0.12, zacht: 0.04 },
} as const;

type Raw = { data: Buffer; w: number; h: number };

async function raw(jpeg: Buffer): Promise<Raw> {
  // 70 x 90 px is ruim genoeg voor gemiddelden en houdt het snel.
  const { data, info } = await sharp(jpeg).resize(70, 90, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

function stats(img: Raw, x0: number, x1: number, y0: number, y1: number) {
  let n = 0, sumL = 0, sumC = 0, bright = 0;
  for (let y = Math.floor(y0 * img.h); y < Math.ceil(y1 * img.h); y++) {
    for (let x = Math.floor(x0 * img.w); x < Math.ceil(x1 * img.w); x++) {
      const i = (y * img.w + x) * 3;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const l = luma(r, g, b);
      sumL += l;
      sumC += Math.max(r, g, b) - Math.min(r, g, b);
      if (l >= 250) bright++;
      n++;
    }
  }
  return { l: sumL / n, c: sumC / n, bright: bright / n };
}

export async function measurePhoto(jpeg: Buffer): Promise<Measurement> {
  const img = await raw(jpeg);
  // Achtergrond: smalle stroken links en rechts, boven schouderhoogte. Het hoofd (28 van 45 mm) beslaat in de
  // breedte hooguit ~55% in het midden, dus de buitenste 15% aan beide kanten is achtergrond.
  const left = stats(img, 0, 0.15, 0.02, 0.5);
  const right = stats(img, 0.85, 1, 0.02, 0.5);
  const top = stats(img, 0.2, 0.8, 0, 0.06);
  // Verloop: standaarddeviatie over 6 blokken (2 hoogtes x links/rechts + 2 bovenin).
  const blocks = [
    stats(img, 0, 0.15, 0.02, 0.26), stats(img, 0, 0.15, 0.26, 0.5),
    stats(img, 0.85, 1, 0.02, 0.26), stats(img, 0.85, 1, 0.26, 0.5),
    stats(img, 0.2, 0.5, 0, 0.06), stats(img, 0.5, 0.8, 0, 0.06),
  ].map((b) => b.l);
  const mean = blocks.reduce((a, b) => a + b, 0) / blocks.length;
  const verloop = Math.sqrt(blocks.reduce((a, b) => a + (b - mean) ** 2, 0) / blocks.length);

  // Gezicht: wangen/neus-gebied, midden van de foto.
  const faceL = stats(img, 0.3, 0.5, 0.3, 0.6);
  const faceR = stats(img, 0.5, 0.7, 0.3, 0.6);
  const face = stats(img, 0.3, 0.7, 0.3, 0.6);

  return {
    achtergrondHelderheid: Math.round((left.l + right.l + top.l) / 3),
    achtergrondKleur: Math.round((left.c + right.c + top.c) / 3),
    achtergrondVerloop: Math.round(verloop * 10) / 10,
    achtergrondLinksRechts: Math.round(Math.abs(left.l - right.l)),
    gezichtHelderheid: Math.round(face.l),
    gezichtLinksRechts: Math.round(Math.abs(faceL.l - faceR.l)),
    gezichtUitgebrand: Math.round(face.bright * 100) / 100,
  };
}

export interface Problem {
  onderdeel: "achtergrond" | "belichting";
  /** "hard" blokkeert, "zacht" is een waarschuwing met tip. */
  ernst: "hard" | "zacht";
  melding: string;
}

/** Vertaalt metingen naar problemen, met een concrete tip per probleem. */
export function evaluate(m: Measurement): Problem[] {
  const t = THRESHOLDS;
  const out: Problem[] = [];
  const add = (onderdeel: Problem["onderdeel"], ernst: Problem["ernst"], melding: string) => out.push({ onderdeel, ernst, melding });

  if (m.achtergrondHelderheid < t.achtergrondHelderheid.hard)
    add("achtergrond", "hard", "De achtergrond is te donker. Ga voor een lichte muur staan (wit of lichtgrijs) en zet een lamp of raam aan.");
  else if (m.achtergrondHelderheid < t.achtergrondHelderheid.zacht)
    add("achtergrond", "zacht", "De achtergrond is vrij grijs. Meer licht op de muur of een lichtere muur geeft een betere foto.");

  if (m.achtergrondKleur > t.achtergrondKleur.hard)
    add("achtergrond", "hard", "De achtergrond heeft een kleur. Kies een witte, lichtgrijze of lichtblauwe effen muur.");
  else if (m.achtergrondKleur > t.achtergrondKleur.zacht)
    add("achtergrond", "zacht", "De achtergrond heeft een kleurzweem (vaak door gloeilamp of gekleurde muur). Daglicht van een raam werkt het best.");

  if (m.achtergrondVerloop > t.achtergrondVerloop.hard || m.achtergrondLinksRechts > t.achtergrondLinksRechts.hard)
    add("achtergrond", "hard", "De achtergrond is niet egaal: er zit een schaduw of verloop op. Ga ongeveer een meter van de muur af staan en zorg dat het licht van voren komt.");
  else if (m.achtergrondVerloop > t.achtergrondVerloop.zacht || m.achtergrondLinksRechts > t.achtergrondLinksRechts.zacht)
    add("achtergrond", "zacht", "Op de achtergrond zit licht verloop. Sta iets verder van de muur af en laat het licht van voren komen.");

  if (m.gezichtHelderheid < t.gezichtHelderheid.hardLaag)
    add("belichting", "hard", "Je gezicht is te donker. Draai richting een raam of zet een lamp achter de camera.");
  else if (m.gezichtHelderheid < t.gezichtHelderheid.zachtLaag)
    add("belichting", "zacht", "Je gezicht is aan de donkere kant. Meer licht van voren helpt.");
  if (m.gezichtHelderheid > t.gezichtHelderheid.hardHoog || m.gezichtUitgebrand > t.gezichtUitgebrand.hard)
    add("belichting", "hard", "Je gezicht is overbelicht. Ga niet recht in fel zonlicht of flits staan, maar in zacht daglicht.");
  else if (m.gezichtHelderheid > t.gezichtHelderheid.zachtHoog || m.gezichtUitgebrand > t.gezichtUitgebrand.zacht)
    add("belichting", "zacht", "Je gezicht is erg licht, met mogelijk glans. Zacht daglicht is beter dan direct licht.");

  if (m.gezichtLinksRechts > t.gezichtLinksRechts.hard)
    add("belichting", "hard", "Het licht valt van één kant, waardoor je gezicht half in de schaduw zit. Draai recht naar het raam of zet een lamp voor je.");
  else if (m.gezichtLinksRechts > t.gezichtLinksRechts.zacht)
    add("belichting", "zacht", "Het licht komt iets van opzij. Draai je meer richting het licht.");

  return out;
}
