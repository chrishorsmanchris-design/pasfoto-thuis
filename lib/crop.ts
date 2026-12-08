import "server-only";
import sharp from "sharp";
import { FACE_LENGTH_MM, PHOTO_MM, PHOTO_PX, TOP_MARGIN_MM, mmToPx } from "./specs";

/** Gezichtsgeometrie in pixels van het originele (EXIF-gecorrigeerde) beeld, gemeten in de browser. */
export interface FaceGeometry {
  /** Geschatte kruin (bovenkant hoofd). */
  crownY: number;
  /** Onderkant kin. */
  chinY: number;
  /** Horizontaal midden van het gezicht. */
  centerX: number;
}

export class CropError extends Error {}

/** Minimale bronresolutie: de uitsnede moet minstens 400 dpi aan echte pixels bevatten. */
const MIN_SOURCE_WIDTH_PX = mmToPx(PHOTO_MM.width, 400);

/**
 * Snijdt het origineel bij tot 35 x 45 mm met het hoofd op 28 mm (kin-kruin) en 7,5 mm vanaf de bovenrand.
 * Alleen bijsnijden en schalen: achtergrond of gezicht bewerken is niet toegestaan.
 */
export async function cropToPassport(original: Buffer, face: FaceGeometry): Promise<Buffer> {
  const img = sharp(original).rotate(); // pas EXIF-orientatie toe
  const meta = await img.metadata();
  const width = meta.autoOrient?.width ?? meta.width;
  const height = meta.autoOrient?.height ?? meta.height;
  if (!width || !height) throw new CropError("Onleesbare foto");

  const faceLenPx = face.chinY - face.crownY;
  if (faceLenPx <= 0) throw new CropError("Geen gezicht gevonden");

  const pxPerMm = faceLenPx / FACE_LENGTH_MM.target;
  const cropW = Math.round(PHOTO_MM.width * pxPerMm);
  const cropH = Math.round(PHOTO_MM.height * pxPerMm);
  const left = Math.round(face.centerX - cropW / 2);
  const top = Math.round(face.crownY - TOP_MARGIN_MM * pxPerMm);

  if (left < 0 || top < 0 || left + cropW > width || top + cropH > height) {
    throw new CropError("Je staat te dichtbij of niet in het midden. Ga iets verder van de camera af.");
  }
  if (cropW < MIN_SOURCE_WIDTH_PX) {
    throw new CropError("De foto heeft te weinig pixels. Ga dichter bij de camera staan of gebruik de achtercamera.");
  }

  return img
    .extract({ left, top, width: cropW, height: cropH })
    .resize(PHOTO_PX.width, PHOTO_PX.height)
    .jpeg({ quality: 95, chromaSubsampling: "4:4:4" })
    .withMetadata({ density: 600 })
    .toBuffer();
}

/** Kleine preview met watermerk, zodat de gratis preview niet als echte pasfoto bruikbaar is. */
export async function watermarkedPreview(cropped: Buffer): Promise<Buffer> {
  const w = 420;
  const h = Math.round((w * PHOTO_MM.height) / PHOTO_MM.width);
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
