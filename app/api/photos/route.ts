import { NextResponse } from "next/server";
import { z } from "zod";
import { BUCKET, supabaseAdmin } from "@/lib/supabase";
import { CropError, cropToPassport, watermarkedPreview } from "@/lib/crop";
import { apiText, parseLocale } from "@/lib/i18n/api";
import { checkPhoto, isApproved, mergeMeasurement } from "@/lib/check";
import { measurePhoto } from "@/lib/measure";
import { internationalEnabled, whitenOptionEnabled } from "@/lib/features";
import { lightCorrection, lightCorrectionEnabled, type Correction } from "@/lib/correct";
import { getCountry, selectableCountries, type CountrySpec } from "@/lib/countries";

export const maxDuration = 60;

const MAX_BYTES = 12 * 1024 * 1024;

const Geometry = z.object({
  crownY: z.number().finite(),
  chinY: z.number().finite(),
  centerX: z.number().finite(),
});

/**
 * Ontvangt een selfie + gezichtsgeometrie, snijdt bij, laat Claude de eisen controleren
 * en geeft een preview met watermerk terug. Geen account nodig.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const t = apiText(parseLocale(form.get("lang")));
  const file = form.get("photo");
  const consent = form.get("consent");
  // De klant koos zelf voor een witte achtergrond (bewerking in de browser). We leggen dat vast bij de foto.
  const backgroundWhitened = whitenOptionEnabled() && form.get("background_whitened") === "true";
  const geometry = Geometry.safeParse(JSON.parse(String(form.get("geometry") ?? "null")));
  // Voor welk land de pasfoto is (eisen uit lib/countries.ts). Zonder NEXT_PUBLIC_INTERNATIONAL alleen NL.
  const countryParam = String(form.get("country") ?? "");
  if (countryParam && !selectableCountries(internationalEnabled()).includes(countryParam as CountrySpec["code"])) {
    return NextResponse.json({ error: t.unsupportedCountry }, { status: 400 });
  }
  const spec = getCountry(countryParam || undefined);

  if (consent !== "true") {
    return NextResponse.json({ error: t.consent }, { status: 400 });
  }
  if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > MAX_BYTES) {
    return NextResponse.json({ error: t.upload }, { status: 400 });
  }
  if (!geometry.success) {
    return NextResponse.json({ error: t.noFace }, { status: 400 });
  }

  const original = Buffer.from(await file.arrayBuffer());

  let cropped: Buffer;
  try {
    cropped = await cropToPassport(original, geometry.data, spec);
  } catch (e) {
    if (e instanceof CropError) {
      const msg = { unreadable: t.cropUnreadable, noFace: t.noFace, tooClose: t.cropTooClose, lowRes: t.cropLowRes }[e.code];
      return NextResponse.json({ error: msg }, { status: 422 });
    }
    throw e;
  }

  // Optioneel (standaard uit): lichte, globale belichtings-/witbalanscorrectie. De onbewerkte uitsnede blijft bewaard.
  const uncorrected = cropped;
  let correction: Correction = { applied: false };
  if (lightCorrectionEnabled()) {
    const res = await lightCorrection(cropped);
    cropped = res.buffer;
    correction = res.correction;
  }

  const measurement = await measurePhoto(cropped);
  const [rawCheck, preview] = await Promise.all([checkPhoto(cropped, spec, measurement), watermarkedPreview(cropped, spec)]);
  const check = mergeMeasurement(rawCheck, measurement, spec);
  const approved = isApproved(check, measurement);

  const db = supabaseAdmin();
  const { data: row, error } = await db
    .from("photos")
    .insert({ consent_at: new Date().toISOString(), approved, check_result: { ...check, metingen: measurement, correctie: correction, achtergrond_wit_gemaakt: backgroundWhitened }, document_country: spec.code })
    .select("id")
    .single();
  if (error) throw error;

  const base = `${row.id}`;
  const paths = {
    original_path: `${base}/original.jpg`,
    cropped_path: `${base}/pasfoto.jpg`,
    preview_path: `${base}/preview.jpg`,
  };
  const storage = db.storage.from(BUCKET);
  await Promise.all([
    ...(correction.applied ? [storage.upload(`${base}/pasfoto-onbewerkt.jpg`, uncorrected, { contentType: "image/jpeg" })] : []),
    storage.upload(paths.original_path, original, { contentType: file.type }),
    storage.upload(paths.cropped_path, cropped, { contentType: "image/jpeg" }),
    storage.upload(paths.preview_path, preview, { contentType: "image/jpeg" }),
  ]);
  await db.from("photos").update(paths).eq("id", row.id);

  return NextResponse.json({
    id: row.id,
    approved,
    check,
    correction: correction.applied ? { notice: correction.notice } : null,
    preview: `data:image/jpeg;base64,${preview.toString("base64")}`,
  });
}
