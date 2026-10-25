import { NextResponse } from "next/server";

/**
 * Receives the beacons sent by `src/components/WebVitals.tsx`.
 *
 * Deliberately storage-free: one structured line per metric goes to the
 * platform's log stream (Vercel, Docker, `next start`). Nothing is persisted
 * by the app, no IP or user agent is read, and malformed payloads are dropped
 * with a 204 so a bad beacon can never surface as a console error.
 */
const METRICS = new Set(["CLS", "FCP", "FID", "INP", "LCP", "TTFB"]);
const RATINGS = new Set(["good", "needs-improvement", "poor"]);

function noContent() {
  return new NextResponse(null, {
    status: 204,
    headers: { "cache-control": "no-store" },
  });
}

export async function POST(request: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return noContent();
  }

  const name = typeof payload.name === "string" ? payload.name : "";
  const value = typeof payload.value === "number" ? payload.value : NaN;
  if (!METRICS.has(name) || !Number.isFinite(value) || value < 0) {
    return noContent();
  }

  const rating =
    typeof payload.rating === "string" && RATINGS.has(payload.rating)
      ? payload.rating
      : "unknown";
  const path =
    typeof payload.path === "string" && payload.path.startsWith("/")
      ? payload.path.slice(0, 120)
      : "/";

  // 1 decimal is plenty for a 0-100 score and keeps the log line scannable.
  console.log(`[vitals] ${path} ${name}=${value.toFixed(1)} (${rating})`);

  return noContent();
}
