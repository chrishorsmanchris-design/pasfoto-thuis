import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { syncOrderPrintStatus } from "@/lib/print/status";

/**
 * Statuswijzigingen van de printpartner.
 * - Print API stuurt een form-POST met alleen `orderId` (hun bestelnummer);
 * - Profotonet stuurt JSON met o.a. `referenceId` (ons bestelnummer) en `orderId`.
 * De inhoud wordt niet vertrouwd: we zoeken de bestelling op en vragen de status zelf op bij de partner.
 * De URL bevat ?secret=PRINT_WEBHOOK_SECRET. Altijd 200 teruggeven bij een onbekende bestelling,
 * anders blijft de partner opnieuw proberen.
 */
const fp = (v: string) => createHash("sha256").update(v).digest("hex").slice(0, 6);

function secretOk(given: string | null) {
  const expected = process.env.PRINT_WEBHOOK_SECRET?.trim();
  if (!expected || !given) {
    // Alleen lengte en korte vingerafdruk (geen geheim) om verkeerde instellingen te kunnen vinden.
    console.warn("Print-webhook 401: geheim ontbreekt", { envGezet: !!expected, urlGezet: !!given });
    return false;
  }
  const a = Buffer.from(given.trim());
  const b = Buffer.from(expected);
  const ok = a.length === b.length && timingSafeEqual(a, b);
  if (!ok) console.warn("Print-webhook 401: geheim komt niet overeen", { urlLen: a.length, envLen: b.length, urlFp: fp(given.trim()), envFp: fp(expected) });
  return ok;
}

export async function POST(request: Request, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  if (!["printapi", "profotonet", "prodigi"].includes(provider)) return new NextResponse(null, { status: 404 });
  if (!secretOk(new URL(request.url).searchParams.get("secret"))) return new NextResponse(null, { status: 401 });

  let externalId = "";
  let referenceId = "";
  const type = request.headers.get("content-type") ?? "";
  if (type.includes("application/json")) {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    externalId = String(body.orderId ?? "");
    referenceId = String(body.referenceId ?? "");
  } else {
    const form = await request.formData().catch(() => null);
    externalId = String(form?.get("orderId") ?? form?.get("id") ?? "");
  }

  const db = supabaseAdmin();
  const query = db.from("orders").select("id").eq("print_provider", provider);
  const { data: order } = /^[0-9a-f-]{36}$/.test(referenceId)
    ? await query.eq("id", referenceId).maybeSingle()
    : externalId
      ? await query.eq("print_external_id", externalId).maybeSingle()
      : { data: null };
  if (!order) return new NextResponse(null, { status: 200 });

  try {
    await syncOrderPrintStatus(order.id);
  } catch (e) {
    // 500 laat de partner het later opnieuw proberen; de cron vangt de rest op.
    console.error("Print-webhook mislukt", provider, order.id, e);
    return new NextResponse(null, { status: 500 });
  }
  return new NextResponse(null, { status: 200 });
}
