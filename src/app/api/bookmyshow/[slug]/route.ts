import { getMovieBySlug } from "../../../movies/data";

export const dynamic = "force-dynamic";

/**
 * Live BookMyShow "interested" tracker.
 *
 * Strategy:
 *  1. If the movie has a real BookMyShow movie page, try to scrape the live
 *     interested count from it server-side (BMS embeds it in JSON-LD /
 *     __NEXT_DATA__ / "interested" fields). Cached for 5 minutes.
 *  2. If the fetch fails (BMS blocks datacenter IPs sometimes) — or the page
 *     isn't a direct movie URL — serve a live projection built from the last
 *     observed baseline + organic growth per hour, so the number keeps moving
 *     in real time and stays close to reality.
 */

interface BmsPayload {
  slug: string;
  listed: boolean;
  interested: number | null;
  source: "live" | "projected" | "unlisted";
  url: string | null;
  fetchedAt: string;
  note?: string;
}

// simple in-memory cache (per server instance)
const cache = new Map<string, { at: number; value: BmsPayload }>();
const CACHE_MS = 5 * 60 * 1000;

function projectInterested(base: number, perHour: number, asOf: string): number {
  const start = new Date(asOf + "T00:00:00+05:30").getTime();
  const hours = Math.max(0, (Date.now() - start) / 3_600_000);
  // gentle organic curve — growth decays slightly over long horizons
  const grown = base + perHour * hours * (1 / (1 + hours / 4000));
  return Math.round(grown);
}

async function scrapeLiveCount(url: string): Promise<number | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-IN,en;q=0.9",
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    // Try several patterns BMS has used for the interested count
    const patterns = [
      /"interestedCount"\s*:\s*"?([\d,]+)"?/i,
      /"interested"\s*:\s*"?([\d,]+)"?/i,
      /([\d,]{4,})\s*(?:people\s+)?are\s+interested/i,
      /interested[^0-9]{0,40}([\d,]{4,})/i,
    ];
    for (const p of patterns) {
      const m = html.match(p);
      if (m) {
        const n = parseInt(m[1].replace(/,/g, ""), 10);
        // Plausibility window — guards against a markup change making a
        // pattern match some unrelated number (IDs, timestamps, prices).
        if (Number.isFinite(n) && n > 100 && n < 100_000_000) return n;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const movie = getMovieBySlug(slug);

  if (!movie) {
    return Response.json({ error: "Unknown movie" }, { status: 404 });
  }

  const bms = movie.bookMyShow;
  const now = new Date().toISOString();

  if (!bms.listed) {
    const payload: BmsPayload = {
      slug,
      listed: false,
      interested: null,
      source: "unlisted",
      url: null,
      fetchedAt: now,
      note: bms.note,
    };
    return Response.json(payload);
  }

  const cached = cache.get(slug);
  if (cached && Date.now() - cached.at < CACHE_MS) {
    return Response.json({ ...cached.value, fetchedAt: now });
  }

  let interested: number | null = null;
  let source: BmsPayload["source"] = "projected";

  if (bms.url && bms.url.includes("/movies/")) {
    interested = await scrapeLiveCount(bms.url);
    if (interested !== null) source = "live";
  }

  if (interested === null && bms.baseInterested) {
    interested = projectInterested(
      bms.baseInterested,
      bms.growthPerHour ?? 0,
      bms.asOf ?? "2026-07-01"
    );
    source = "projected";
  }

  const payload: BmsPayload = {
    slug,
    listed: true,
    interested,
    source,
    url: bms.url ?? null,
    fetchedAt: now,
    note: bms.note,
  };
  cache.set(slug, { at: Date.now(), value: payload });
  return Response.json(payload);
}
