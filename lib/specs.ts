import { getCountry, PRINT_REQUIREMENTS, type CountrySpec } from "./countries";

/** Alle land-afhankelijke maten staan in lib/countries.ts. Dit bestand bevat alleen afgeleide helpers. */

export const DPI: number = PRINT_REQUIREMENTS.fileDpi;
export const mmToPx = (mm: number, dpi = DPI) => Math.round((mm / 25.4) * dpi);

export const SHEET_MM = PRINT_REQUIREMENTS.sheetMm;

/** Fotomaat in pixels op 600 dpi voor een land. */
export const photoPx = (spec: CountrySpec = getCountry()) => ({
  width: mmToPx(spec.photoMm.value.width),
  height: mmToPx(spec.photoMm.value.height),
});

export const photosPerSheet = (spec: CountrySpec = getCountry()) =>
  spec.sheetLayout.value.cols * spec.sheetLayout.value.rows;
