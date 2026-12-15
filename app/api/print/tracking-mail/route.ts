import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { applyPrintStatus, COLUMNS } from "@/lib/print/status";
import { sftpPrinterConfigs } from "@/lib/print/sftp";
import { parseTrackingMail } from "@/lib/print/sftp/trackingMail";

/**
 * Verzendbevestigingen van SFTP-drukkers die alleen mailen (status.mode = "mail").
 * Stel in Postmark een apart inbound-adres in (bijv. drukker@...) met als webhook
 *   https://<domein>/api/print/tracking-mail?token=<PRINT_MAIL_TOKEN>
 * De mail moet van het afzenderadres uit `mailFrom` komen en ons bestelnummer bevatten, anders wordt hij genegeerd.
 * Altijd 200 bij onbekende mail, anders blijft Postmark het opnieuw proberen.
 */
function tokenOk(request: Request) {
  const expected = process.env.PRINT_MAIL_TOKEN;
  if (!expected) return false;
  const a = Buffer.from(new URL(request.url).searchParams.get("token") ?? "");
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

type Inbound = { From?: string; FromFull?: { Email?: string }; Subject?: string; TextBody?: string };

export async function POST(request: Request) {
  if (!tokenOk(request)) return new NextResponse(null, { status: 401 });
  const mail = (await request.json().catch(() => ({}))) as Inbound;
  const input = { from: mail.FromFull?.Email ?? mail.From ?? "", subject: mail.Subject ?? "", body: (mail.TextBody ?? "").slice(0, 20_000) };

  for (const printer of sftpPrinterConfigs().filter((p) => p.status.mode === "mail")) {
    const parsed = parseTrackingMail(input, { ...printer.status, referencePrefix: printer.referencePrefix });
    if (!parsed?.reference) continue;
    const { data: order } = await supabaseAdmin()
      .from("orders")
      .select(COLUMNS)
      .eq("print_provider", `sftp-${printer.id}`)
      .eq("print_external_id", parsed.reference)
      .maybeSingle();
    if (!order) continue;
    await applyPrintStatus(order, parsed.status);
    return NextResponse.json({ ok: true, order: order.id.slice(0, 8) });
  }
  return NextResponse.json({ ignored: true });
}
