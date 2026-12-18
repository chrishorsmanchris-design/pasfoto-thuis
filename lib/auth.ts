import "server-only";
import { timingSafeEqual } from "node:crypto";

/** Vergelijking in constante tijd (ook bij ongelijke lengte). */
export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  if (x.length !== y.length) {
    timingSafeEqual(x, x);
    return false;
  }
  return timingSafeEqual(x, y);
}

/**
 * Cron-routes (Vercel Cron stuurt `Authorization: Bearer <CRON_SECRET>`).
 * Zonder ingesteld CRON_SECRET wordt alles geweigerd: anders zou "Bearer undefined" werken.
 */
export function cronAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  return safeEqual(request.headers.get("authorization") ?? "", `Bearer ${secret}`);
}
