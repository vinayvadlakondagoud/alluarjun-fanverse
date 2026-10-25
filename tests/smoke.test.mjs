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

      if (!/<h1[\s>]/.test(body)) failures.push(`${path}: no <h1>`);
    })
  );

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
});
