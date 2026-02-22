// ─────────────────────────────────────────────────────────────────────────────
// Health Check Endpoint — GET /health
// Used for Vercel deployment verification and uptime monitoring.
// ─────────────────────────────────────────────────────────────────────────────

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "cloud-engineering-workstation-frontend",
      version: process.env.NEXT_PUBLIC_APP_VERSION ?? "0.1.0",
      authMode: process.env.NEXT_PUBLIC_AUTH_MODE ?? "mock",
      ts: new Date().toISOString(),
    },
    { status: 200 }
  );
}
