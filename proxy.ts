import { NextResponse, type NextRequest } from "next/server";

/** Constante-tijd vergelijking die ook in de Edge/Proxy-runtime werkt (geen node:crypto). */
function safeEqual(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function credentials(header: string): { user: string; pass: string } | null {
  if (!header.startsWith("Basic ")) return null;
  try {
    const decoded = atob(header.slice(6));
    const i = decoded.indexOf(":");
    if (i < 0) return null;
    // Alleen de eerste dubbele punt scheidt gebruiker en wachtwoord; het wachtwoord mag er zelf een bevatten.
    return { user: decoded.slice(0, i), pass: decoded.slice(i + 1) };
  } catch {
    return null;
  }
}

/** Een schrijvend verzoek moet uit onze eigen pagina's komen (browser stuurt Basic-credentials anders ook vanaf andere sites mee). */
function crossSiteWrite(request: NextRequest): boolean {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site) return site !== "same-origin" && site !== "none";
  const origin = request.headers.get("origin");
  if (origin) return new URL(origin).host !== request.headers.get("host");
  return false; // geen browser (bijv. curl): alleen Basic Auth telt
}

/** Beschermt /admin en /api/admin met HTTP Basic Auth (ADMIN_USER / ADMIN_PASSWORD) en weert cross-site schrijfverzoeken. */
export function proxy(request: NextRequest) {
  const user = process.env.ADMIN_USER;
  const pass = process.env.ADMIN_PASSWORD;
  const given = credentials(request.headers.get("authorization") ?? "");
  if (user && pass && given && safeEqual(given.user, user) && safeEqual(given.pass, pass)) {
    if (crossSiteWrite(request)) return new NextResponse("Verzoek van een andere site geweigerd", { status: 403 });
    return NextResponse.next();
  }
  return new NextResponse("Inloggen vereist", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="beheer"' },
  });
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
