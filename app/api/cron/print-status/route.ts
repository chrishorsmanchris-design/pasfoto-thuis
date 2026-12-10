import { NextResponse } from "next/server";
import { openPrintOrders, syncOrderPrintStatus } from "@/lib/print/status";

export const maxDuration = 120;

/**
 * Dagelijkse reserve naast de webhooks (Vercel Cron, zie vercel.json): vraagt van alle bestellingen
 * bij een externe printpartner de status op, zodat gemiste webhooks geen bestelling laten hangen.
 */
export async function GET(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse(null, { status: 401 });
  }
  const orders = await openPrintOrders();
  let updated = 0;
  const errors: string[] = [];
  for (const o of orders) {
    try {
      if (await syncOrderPrintStatus(o.id)) updated++;
    } catch (e) {
      errors.push(`${o.id.slice(0, 8)}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return NextResponse.json({ checked: orders.length, updated, errors });
}
