import { NextResponse, type NextRequest } from "next/server";

/** Beschermt /admin en /api/admin met HTTP Basic Auth (ADMIN_USER / ADMIN_PASSWORD). */
export function proxy(request: NextRequest) {
  const user = process.env.ADMIN_USER;
  const pass = process.env.ADMIN_PASSWORD;
  const header = request.headers.get("authorization") ?? "";
  if (user && pass && header.startsWith("Basic ")) {
    const [u, p] = atob(header.slice(6)).split(":");
    if (u === user && p === pass) return NextResponse.next();
  }
  return new NextResponse("Inloggen vereist", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="beheer"' },
  });
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
