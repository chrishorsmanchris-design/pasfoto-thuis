import { NextResponse } from "next/server";
import { notifyOwner } from "@/lib/notify";
import { baseUrl } from "@/lib/mollie";

/** Beheer: stuurt een testmelding naar je telefoon, om ntfy te controleren. */
export async function POST() {
  if (!process.env.NTFY_TOPIC) return NextResponse.json({ error: "NTFY_TOPIC is niet ingesteld" }, { status: 503 });
  const ok = await notifyOwner({
    title: "Testmelding",
    message: "Dit is een test vanuit /admin/service. Krijg je dit op je telefoon, dan werken de meldingen.",
    tags: ["bell"],
    click: `${baseUrl()}/admin/service`,
  });
  if (!ok) return NextResponse.json({ error: "ntfy gaf een fout of was niet bereikbaar" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
