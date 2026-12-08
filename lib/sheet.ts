import "server-only";
import { PDFDocument, rgb } from "pdf-lib";
import { PHOTO_MM, SHEET_LAYOUT, SHEET_MM } from "./specs";

const MM_TO_PT = 72 / 25.4;

/**
 * Maakt een printklare PDF: per pagina een vel 10 x 15 cm met 3 x 2 pasfoto's en snijtekens.
 * `photosPerPage[i]` is de JPEG die op pagina i komt (600 dpi, 35 x 45 mm).
 * Print op ware grootte (100%, geen schaalaanpassing).
 */
export async function buildSheetPdf(photosPerPage: Buffer[]): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Pasfoto's printvel");

  const pageW = SHEET_MM.width * MM_TO_PT;
  const pageH = SHEET_MM.height * MM_TO_PT;
  const photoW = PHOTO_MM.width * MM_TO_PT;
  const photoH = PHOTO_MM.height * MM_TO_PT;
  const gapX = (pageW - SHEET_LAYOUT.cols * photoW) / (SHEET_LAYOUT.cols + 1);
  const gapY = (pageH - SHEET_LAYOUT.rows * photoH) / (SHEET_LAYOUT.rows + 1);
  const mark = 2 * MM_TO_PT;
  const grey = rgb(0.6, 0.6, 0.6);

  const embedded = new Map<Buffer, Awaited<ReturnType<typeof pdf.embedJpg>>>();
  for (const jpeg of photosPerPage) {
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
