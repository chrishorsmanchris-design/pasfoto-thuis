import "server-only";
import sharp from "sharp";
import { getCountry, type CountrySpec } from "./countries";
import { mmToPx, photoPx } from "./specs";

/** Gezichtsgeometrie in pixels van het originele (EXIF-gecorrigeerde) beeld, gemeten in de browser. */
export interface FaceGeometry {
  /** Geschatte kruin (bovenkant hoofd). */
  crownY: number;
  /** Onderkant kin. */
  chinY: number;
  /** Horizontaal midden van het gezicht. */
  centerX: number;
}

export type CropErrorCode = "unreadable" | "noFace" | "tooClose" | "lowRes";

/** Foto niet te gebruiken. `code` laat de API de melding in de taal van de klant kiezen (lib/i18n/api.ts). */
export class CropError extends Error {
  constructor(message: string, readonly code: CropErrorCode = "noFace") {
    super(message);
  }
}

/**
 * Snijdt het origineel bij volgens de eisen van het land (standaard NL: 35 x 45 mm, hoofd 28 mm kin-kruin,
 * 7,5 mm vanaf de bovenrand). Alleen bijsnijden en schalen: achtergrond of gezicht bewerken is niet toegestaan.
 */
export async function cropToPassport(original: Buffer, face: FaceGeometry, spec: CountrySpec = getCountry()): Promise<Buffer> {
  const photoMm = spec.photoMm.value;
  const outPx = photoPx(spec);
  // De uitsnede moet minstens de minimale dpi van het land aan echte pixels bevatten.
  const minSourceWidthPx = mmToPx(photoMm.width, spec.minDpi.value);
  const img = sharp(original).rotate(); // pas EXIF-orientatie toe
  const meta = await img.metadata();
  const width = meta.autoOrient?.width ?? meta.width;
  const height = meta.autoOrient?.height ?? meta.height;
  if (!width || !height) throw new CropError("Onleesbare foto", "unreadable");

  const faceLenPx = face.chinY - face.crownY;
  if (faceLenPx <= 0) throw new CropError("Geen gezicht gevonden", "noFace");

  const pxPerMm = faceLenPx / spec.headHeightMm.value.target;
  const cropW = Math.round(photoMm.width * pxPerMm);
  const cropH = Math.round(photoMm.height * pxPerMm);
  const left = Math.round(face.centerX - cropW / 2);
  const top = Math.round(face.crownY - spec.topMarginMm.value * pxPerMm);

  if (left < 0 || top < 0 || left + cropW > width || top + cropH > height) {
    throw new CropError("Je staat te dichtbij of niet in het midden. Ga iets verder van de camera af.", "tooClose");
  }
  if (cropW < minSourceWidthPx) {
    throw new CropError("De foto heeft te weinig pixels. Ga dichter bij de camera staan of gebruik de achtercamera.", "lowRes");
  }

  return img
    .extract({ left, top, width: cropW, height: cropH })
    .resize(outPx.width, outPx.height)
    .jpeg({ quality: 95, chromaSubsampling: "4:4:4" })
    .withMetadata({ density: 600 })
    .toBuffer();
}

/** Kleine preview met watermerk, zodat de gratis preview niet als echte pasfoto bruikbaar is. */
export async function watermarkedPreview(cropped: Buffer, spec: CountrySpec = getCountry()): Promise<Buffer> {
  const w = 420;
  const h = Math.round((w * spec.photoMm.value.height) / spec.photoMm.value.width);
  const svg = Buffer.from(`
    <svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-30 ${w / 2} ${h / 2})" fill="white" fill-opacity="0.55"
         font-family="Arial, sans-serif" font-weight="700" font-size="44" text-anchor="middle">
        <text x="${w / 2}" y="${h / 2 - 60}">VOORBEELD</text>
        <text x="${w / 2}" y="${h / 2 + 20}">VOORBEELD</text>
        <text x="${w / 2}" y="${h / 2 + 100}">VOORBEELD</text>
      </g>
    </svg>`);
  return sharp(cropped)
    .resize(w, h)
    .composite([{ input: svg }])
    .jpeg({ quality: 80 })
    .toBuffer();
}
