/**
 * One BookMyShow lookup per film, shared by every component on the page.
 *
 * The API route scrapes BookMyShow server-side, so a page that mounted three
 * panels would otherwise fire three identical (and slow) requests. This keeps
 * a short-lived promise cache: concurrent callers await the same in-flight
 * request and repeat callers within the TTL get the previous answer.
 */

export interface BmsSnapshot {
  listed: boolean;
  interested: number | null;
  source: "live" | "projected" | "unlisted";
  url: string | null;
  fetchedAt: string;
  note?: string;
}

const TTL_MS = 60_000;
const cache = new Map<string, { at: number; promise: Promise<BmsSnapshot | null> }>();

export function getBookMyShow(slug: string): Promise<BmsSnapshot | null> {
  const now = Date.now();
  const hit = cache.get(slug);
  if (hit && now - hit.at < TTL_MS) return hit.promise;

  const promise = fetch(`/api/bookmyshow/${slug}`, { cache: "no-store" })
    .then((res) => (res.ok ? (res.json() as Promise<BmsSnapshot>) : null))
    .catch(() => null);

  cache.set(slug, { at: now, promise });
  return promise;
}
