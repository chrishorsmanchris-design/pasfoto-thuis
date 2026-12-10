import "server-only";
import { PDFDocument, rgb } from "pdf-lib";
import { getCountry, type CountrySpec } from "./countries";
import { SHEET_MM, mmToPx, photoPx } from "./specs";

const MM_TO_PT = 72 / 25.4;

/**
 * Maakt een printklare PDF: per pagina een vel 10 x 15 cm met pasfoto's (indeling per land, NL 3 x 2) en snijtekens.
 * `photosPerPage[i]` is de JPEG die op pagina i komt (600 dpi, fotomaat van het land).
 * Print op ware grootte (100%, geen schaalaanpassing).
 */
export async function buildSheetPdf(
  photosPerPage: Buffer[],
  /** Eén land voor alle pagina's, of per pagina (bij een gezinspakket met verschillende landen). */
  spec: CountrySpec | CountrySpec[] = getCountry(),
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Pasfoto's printvel");

  const pageW = SHEET_MM.width * MM_TO_PT;
  const pageH = SHEET_MM.height * MM_TO_PT;
  const mark = 2 * MM_TO_PT;
  const grey = rgb(0.6, 0.6, 0.6);

  const embedded = new Map<Buffer, Awaited<ReturnType<typeof pdf.embedJpg>>>();
  for (const [i, jpeg] of photosPerPage.entries()) {
    const pageSpec = Array.isArray(spec) ? spec[i] : spec;
    const PHOTO_MM = pageSpec.photoMm.value;
    const SHEET_LAYOUT = pageSpec.sheetLayout.value;
    const photoW = PHOTO_MM.width * MM_TO_PT;
    const photoH = PHOTO_MM.height * MM_TO_PT;
    const gapX = (pageW - SHEET_LAYOUT.cols * photoW) / (SHEET_LAYOUT.cols + 1);
    const gapY = (pageH - SHEET_LAYOUT.rows * photoH) / (SHEET_LAYOUT.rows + 1);
    let image = embedded.get(jpeg);
    if (!image) {
      image = await pdf.embedJpg(jpeg);
      embedded.set(jpeg, image);
    }
    const page = pdf.addPage([pageW, pageH]);
    for (let r = 0; r < SHEET_LAYOUT.rows; r++) {
      for (let c = 0; c < SHEET_LAYOUT.cols; c++) {
        const x = gapX + c * (photoW + gapX);
        const y = gapY + r * (photoH + gapY);
        page.drawImage(image, { x, y, width: photoW, height: photoH });
        // snijtekens op de vier hoeken
        for (const [cx, cy] of [[x, y], [x + photoW, y], [x, y + photoH], [x + photoW, y + photoH]]) {
          const dx = cx === x ? -1 : 1;
          const dy = cy === y ? -1 : 1;
          page.drawLine({ start: { x: cx + dx * 0.5, y: cy }, end: { x: cx + dx * mark, y: cy }, thickness: 0.3, color: grey });
          page.drawLine({ start: { x: cx, y: cy + dy * 0.5 }, end: { x: cx, y: cy + dy * mark }, thickness: 0.3, color: grey });
        }
      }
    }
  }
  return pdf.save();
}

/** Hetzelfde vel als JPEG van 150 x 100 mm op 600 dpi (3543 x 2362 px), voor partners die beelden verwachten. */
export async function buildSheetJpeg(photo: Buffer, spec: CountrySpec = getCountry()): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  const PHOTO_PX = photoPx(spec);
  const SHEET_LAYOUT = spec.sheetLayout.value;
  const W = mmToPx(SHEET_MM.width);
  const H = mmToPx(SHEET_MM.height);
  const gapX = Math.round((W - SHEET_LAYOUT.cols * PHOTO_PX.width) / (SHEET_LAYOUT.cols + 1));
  const gapY = Math.round((H - SHEET_LAYOUT.rows * PHOTO_PX.height) / (SHEET_LAYOUT.rows + 1));
  const tiles: { input: Buffer; left: number; top: number }[] = [];
  for (let r = 0; r < SHEET_LAYOUT.rows; r++) {
    for (let c = 0; c < SHEET_LAYOUT.cols; c++) {
      tiles.push({
        input: photo,
        left: gapX + c * (PHOTO_PX.width + gapX),
        top: gapY + r * (PHOTO_PX.height + gapY),
      });
    }
  }
  return sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
    .composite(tiles)
    .jpeg({ quality: 95, chromaSubsampling: "4:4:4" })
    .withMetadata({ density: 600 })
    .toBuffer();
}
