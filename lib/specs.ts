/**
 * Officiele eisen pasfoto paspoort / ID-kaart (Rijksoverheid, fotomatrix 2020).
 * Bron: https://www.rijksoverheid.nl/onderwerpen/paspoort-en-identiteitskaart/eisen-pasfoto-paspoort-id-kaart
 */
export const PHOTO_MM = { width: 35, height: 45 } as const;
/** Kin tot kruin, volwassenen (vanaf 11 jaar). */
export const FACE_LENGTH_MM = { min: 26, max: 30, target: 28 } as const;
/** Kinderen t/m 10 jaar: 19-30 mm. */
export const FACE_LENGTH_CHILD_MM = { min: 19, max: 30 } as const;
/** Oor-aanzet tot oor-aanzet. */
export const FACE_WIDTH_MM = { min: 16, max: 20 } as const;
/** Afstand bovenkant foto tot kruin waar we op mikken (mm). */
export const TOP_MARGIN_MM = 7.5;

/** We renderen op 600 dpi; ruim boven de minimumeis van 400 dpi. */
export const DPI = 600;
export const mmToPx = (mm: number, dpi = DPI) => Math.round((mm / 25.4) * dpi);
export const PHOTO_PX = {
  width: mmToPx(PHOTO_MM.width),
  height: mmToPx(PHOTO_MM.height),
} as const;

/** Printvel 10 x 15 cm (liggend), 3 x 2 pasfoto's. */
export const SHEET_MM = { width: 150, height: 100 } as const;
export const SHEET_LAYOUT = { cols: 3, rows: 2 } as const;
export const PHOTOS_PER_SHEET = SHEET_LAYOUT.cols * SHEET_LAYOUT.rows;
