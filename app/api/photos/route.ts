import { NextResponse } from "next/server";
import { z } from "zod";
import { BUCKET, supabaseAdmin } from "@/lib/supabase";
import { CropError, cropToPassport, watermarkedPreview } from "@/lib/crop";
import { checkPhoto, isApproved, mergeMeasurement } from "@/lib/check";
import { measurePhoto } from "@/lib/measure";
import { internationalEnabled, whitenOptionEnabled } from "@/lib/features";
import { lightCorrection, lightCorrectionEnabled, type Correction } from "@/lib/correct";
import { getCountry, selectableCountries, type CountrySpec } from "@/lib/countries";

export const maxDuration = 60;

const MAX_BYTES = 12 * 1024 * 1024;
/** Plafond op uploads per uur en per IP (in het geheugen van de instantie, best effort) en per dag voor de hele site. */
const PER_IP_PER_HOUR = 20;
const SITE_PER_DAY = Number(process.env.PHOTOS_DAILY_LIMIT) || 500;
const hits = new Map<string, number[]>();

function rateLimited(request: Request): boolean {
  const ip = (request.headers.get("x-forwarded-for") ?? "onbekend").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 3_600_000)) hits.delete(k);
  return recent.length > PER_IP_PER_HOUR;
}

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
  // Elke upload kost een AI-controle en opslag; weiger misbruik voordat de body gelezen wordt.
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES + 1024 * 1024) {
    return NextResponse.json({ error: "Upload een foto (jpg of png, max. 12 MB)." }, { status: 413 });
  }
  if (rateLimited(request)) {
    return NextResponse.json({ error: "Te veel pogingen. Probeer het over een uur opnieuw." }, { status: 429 });
  }
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await supabaseAdmin().from("photos").select("id", { count: "exact", head: true }).gte("created_at", since);
  if ((count ?? 0) >= SITE_PER_DAY) {
    return NextResponse.json({ error: "Het is nu erg druk. Probeer het later opnieuw." }, { status: 503 });
  }
  const form = await request.formData();
  const file = form.get("photo");
  const consent = form.get("consent");
  // De klant koos zelf voor een witte achtergrond (bewerking in de browser). We leggen dat vast bij de foto.
  const backgroundWhitened = whitenOptionEnabled() && form.get("background_whitened") === "true";
  let geometryRaw: unknown = null;
  try {
    geometryRaw = JSON.parse(String(form.get("geometry") ?? "null"));
  } catch {
    /* ongeldige JSON: valt hieronder onder "geen gezicht gevonden" */
  }
  const geometry = Geometry.safeParse(geometryRaw);
  // Voor welk land de pasfoto is (eisen uit lib/countries.ts). Zonder NEXT_PUBLIC_INTERNATIONAL alleen NL.
  const countryParam = String(form.get("country") ?? "");
  if (countryParam && !selectableCountries(internationalEnabled()).includes(countryParam as CountrySpec["code"])) {
    return NextResponse.json({ error: "Dit land ondersteunen we nog niet." }, { status: 400 });
  }
  const spec = getCountry(countryParam || undefined);

  if (consent !== "true") {
    return NextResponse.json({ error: "Toestemming voor het verwerken van je foto is nodig." }, { status: 400 });
  }
  if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Upload een foto (jpg of png, max. 12 MB)." }, { status: 400 });
  }
  if (!geometry.success) {
    return NextResponse.json({ error: "Geen gezicht gevonden. Probeer het opnieuw." }, { status: 400 });
  }

  const original = Buffer.from(await file.arrayBuffer());

  let cropped: Buffer;
  try {
    cropped = await cropToPassport(original, geometry.data, spec);
  } catch (e) {
    if (e instanceof CropError) return NextResponse.json({ error: e.message }, { status: 422 });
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
