// ─────────────────────────────────────────────────────────────────────────────
// Next.js Middleware — Route Protection
//
// AUTH_MODE=mock  → All routes pass through; mock session is set client-side.
//                   No cookie check needed — mock data is in AuthContext.
// AUTH_MODE=saml  → Protected routes require `cew_session` cookie.
//                   Redirects to /login if missing.
// ─────────────────────────────────────────────────────────────────────────────

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_MODE = process.env.NEXT_PUBLIC_AUTH_MODE ?? "mock";

// Routes that are always accessible (no auth required)
const PUBLIC_PATHS = ["/login", "/health", "/api/auth/saml", "/api/health"];

function isPublic(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname.startsWith(p));
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // Static assets + Next internals — always allow
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/static") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Public paths — always allow
  if (isPublic(pathname)) return NextResponse.next();

  // In mock mode — no cookie enforcement; AuthContext handles user state
  if (AUTH_MODE === "mock") return NextResponse.next();

  // SAML mode — enforce session cookie
  const sessionCookie = request.cookies.get("cew_session");
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Run on all routes except Next internals + static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
