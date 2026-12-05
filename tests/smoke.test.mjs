/**
 * Crawl-level smoke tests — no dependencies beyond Node 18+.
 *
 *   npm run build && npm start     # in one terminal
 *   npm run test:smoke             # in another
 *
 * Every URL in the sitemap is fetched and checked for the things that silently
 * break in a Next app: a 5xx, a missing title, a canonical that points at the
 * wrong route, a duplicated <main>, or an empty page. BASE_URL overrides the
 * target so the same suite can run against a preview deployment.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

const get = async (path, init) => {
  const res = await fetch(BASE + path, init);
  const body = await res.text();
  return { res, body };
};

const locs = async () => {
  const { res, body } = await get("/sitemap.xml");
  assert.equal(res.status, 200, "sitemap.xml should return 200");
  return [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
};

const pathOf = (url) => {
  const { pathname } = new URL(url);
  return pathname === "/" ? "/" : pathname.replace(/\/$/, "");
};

test("sitemap lists the whole site", async () => {
  const urls = await locs();
  assert.ok(urls.length >= 40, `expected 40+ URLs, found ${urls.length}`);

  // Routes added in Phase 2 must be indexed, not just linked.
  for (const route of [
    "/quotes",
    "/collaborators",
    "/pushpa",
    "/videos",
    "/fan-pulse",
    "/explore",
    "/privacy",
  ]) {
    assert.ok(
      urls.some((u) => pathOf(u) === route),
      `${route} is missing from the sitemap`
    );
  }

  // Every film in the data file should have a detail page.
  assert.equal(
    urls.filter((u) => u.includes("/filmography/")).length,
    21,
    "expected 21 filmography detail pages"
  );
  assert.equal(
    urls.filter((u) => u.includes("/movies/")).length,
    5,
    "expected 5 upcoming-project pages"
  );
  assert.ok(
    urls.filter((u) => u.includes("/fan-pulse/")).length >= 12,
    "expected at least 12 archived update pages"
  );
});

test("the update archive links to every entry it ships", async () => {
  const { body: hub } = await get("/fan-pulse");
  const { body: sitemap } = await get("/sitemap.xml");

  const fromSitemap = [...sitemap.matchAll(/<loc>[^<]*\/fan-pulse\/([^<]+)<\/loc>/g)].map(
    (match) => match[1]
  );
  assert.ok(fromSitemap.length > 0, "sitemap has no update entries");

  const failures = [];
  for (const slug of fromSitemap) {
    if (!hub.includes(`/fan-pulse/${slug}`)) {
      failures.push(`${slug}: not linked from /fan-pulse`);
    }
    const { res, body } = await get(`/fan-pulse/${slug}`);
    if (res.status !== 200) {
      failures.push(`${slug}: status ${res.status}`);
      continue;
    }
    if (!body.includes(`/fan-pulse/${slug}`)) {
      failures.push(`${slug}: page does not claim its own canonical path`);
    }
    if (!/<time dateTime="/.test(body) && !/<time datetime="/.test(body)) {
      failures.push(`${slug}: no machine-readable <time>`);
    }
    if (!/application\/ld\+json/.test(body)) {
      failures.push(`${slug}: no JSON-LD`);
    }
  }

  assert.deepEqual(failures, [], failures.join("\n"));
});

test("an unknown update slug 404s", async () => {
  const { res } = await get("/fan-pulse/this-update-does-not-exist");
  assert.equal(res.status, 404);
});

test("every sitemap URL renders with metadata", async () => {
  const urls = await locs();
  const failures = [];

  await Promise.all(
    urls.map(async (url) => {
      const path = pathOf(url);
      const { res, body } = await get(path);
      if (res.status !== 200) {
        failures.push(`${path}: status ${res.status}`);
        return;
      }

      const title = body.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
      if (title.trim().length < 8) failures.push(`${path}: no <title>`);

      const description =
        body.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
      if (description.trim().length < 40) {
        failures.push(`${path}: description too short`);
      }

      const canonical =
        body.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? "";
      if (!canonical) {
        failures.push(`${path}: no canonical`);
      } else if (canonical !== url) {
        failures.push(`${path}: canonical points at ${canonical}`);
      }

      const mains = (body.match(/id="main-content"/g) ?? []).length;
      if (mains !== 1) failures.push(`${path}: ${mains} main landmarks`);

      const h1Count = (body.match(/<h1[\s>]/g) ?? []).length;
      if (h1Count === 0) failures.push(`${path}: no <h1>`);
      else if (h1Count > 1) failures.push(`${path}: ${h1Count} <h1> elements`);
    })
  );

  assert.deepEqual(failures, [], failures.join("\n"));
});

test("movie pages point at poster files that exist", async () => {
  const expected = {
    raaka: "/thumbnail/raaka.jpg",
    aa23: "/thumbnail/aa23.webp",
    "pushpa-3": "/thumbnail/pushpa3.jpg",
    aa24: "/thumbnail/aa24.jpg",
    aa25: "/thumbnail/aa25.jpg",
  };
  const failures = [];

  for (const [slug, poster] of Object.entries(expected)) {
    const { res, body } = await get(`/movies/${slug}`);
    if (res.status !== 200) failures.push(`/movies/${slug}: ${res.status}`);
    if (body.includes("/upcoming/")) {
      failures.push(`/movies/${slug}: references /upcoming/ (no such directory)`);
    }
    if (!body.includes(encodeURIComponent(poster))) {
      failures.push(`/movies/${slug}: does not render ${poster}`);
    }
    const head = await fetch(BASE + poster, { method: "HEAD" });
    if (head.status !== 200) failures.push(`${poster}: ${head.status}`);
  }

  assert.deepEqual(failures, [], failures.join("\n"));
});

test("homepage is nine chapters with working anchors", async () => {
  const { body } = await get("/");
  const chapters = [
    "hero",
    "name-wall",
    "about",
    "upcoming",
    "filmography",
    "boxoffice",
    "awards",
    "timeline",
    "countdown",
  ];

  for (const id of chapters) {
    assert.ok(body.includes(`id="${id}"`), `homepage is missing #${id}`);
  }

  // Sections that moved to their own routes must not linger on the homepage.
  for (const id of ["quotes", "gallery", "collaborators", "pushpa", "social", "fanpulse"]) {
    assert.ok(
      !body.includes(`id="${id}"`),
      `#${id} should live on its own route, not the homepage`
    );
  }

  const ctas = (body.match(/Explore /g) ?? []).length;
  assert.ok(ctas >= 8, `expected 8+ "Explore" CTAs, found ${ctas}`);
});

test("navigation is sourced from one list", async () => {
  const { body } = await get("/");
  const navLinks = new Set(
    [...body.matchAll(/<a[^>]+href="(\/[^"]*)"/g)].map((m) => m[1])
  );

  for (const href of ["/videos", "/explore", "/fan-wall", "/gallery"]) {
    assert.ok(navLinks.has(href), `${href} is not reachable from the homepage`);
  }
});

test("robots and manifest are valid", async () => {
  const robots = await get("/robots.txt");
  assert.equal(robots.res.status, 200);
  assert.match(robots.body, /sitemap/i);
  assert.match(robots.body, /disallow: *\/api/i);

  const manifest = await get("/manifest.webmanifest");
  assert.equal(manifest.res.status, 200);
  const json = JSON.parse(manifest.body);
  assert.ok(json.name && json.icons?.length, "manifest needs a name and icons");
});

test("unknown routes 404 cleanly", async () => {
  const { res } = await get("/this-route-does-not-exist");
  assert.equal(res.status, 404);

  // Dynamic detail routes must 404 for unknown slugs instead of streaming a
  // shell with a 200 status (a soft 404).
  for (const path of [
    "/movies/not-a-film",
    "/filmography/not-a-film",
    "/fan-pulse/not-an-update",
  ]) {
    const { res: detail } = await get(path);
    assert.equal(detail.status, 404, `${path} should be 404, got ${detail.status}`);
  }
});
