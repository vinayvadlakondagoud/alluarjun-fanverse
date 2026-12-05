/**
 * Per-route JavaScript budget gate — zero dependencies, reads the build output.
 *
 *   npm run build
 *   npm run check:js
 *
 * Why this exists alongside `check-lighthouse.mjs`: Lighthouse measures one
 * route in one environment, in software rendering, and only tells you about
 * the bytes it happened to request. This script reads every prerendered page
 * in `.next/server/app` and sums the exact `<script src>` chunks that page
 * references, gzipped. That is the number the visitor's phone actually pays,
 * and it is stable enough to gate a pull request on.
 *
 * Two things it deliberately does that a naive byte count does not:
 *
 *  1. Skips `noModule` scripts. Next emits the 110 KB core-js/fetch polyfill
 *     bundle as `<script noModule>`, which every browser released since 2018
 *     ignores. Counting it makes the site look 39 KB gz heavier than it is
 *     and hides real regressions inside the noise.
 *  2. Groups routes by template. `/filmography/arya` and `/filmography/bunny`
 *     share a bundle graph; reporting 21 identical rows hides the two routes
 *     that are actually expensive.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join, relative, sep } from "node:path";

const APP_DIR = join(".next", "server", "app");
const CHUNK_PREFIX = "/_next/";

/**
 * Budgets in KB gzipped, per route template.
 *
 * These are set from measured M1 output plus ~5% headroom, not from ambition.
 * The floor for any route here is the framework itself: React DOM (~71 KB gz),
 * the RSC flight client and app router (~49 KB gz), Next's error boundary and
 * process shims (~18 KB gz). That is ~140 KB gz before a single line of site
 * code runs, so a sub-100 KB budget is not reachable on the App Router.
 *
 * The useful signal is the gap above the floor. `/privacy` renders no
 * interactive content at all and sits at 159 KB gz — 12 KB of app shell. If
 * that number moves, something new joined the shared graph.
 */
const BUDGETS = [
  // No page-level client island at all: shell only.
  { match: /^\/(privacy|_not-found)$/, kb: 170 },
  // Static archive pages: shell + a small client island.
  { match: /^\/fan-pulse(\/[^/]+)?$/, kb: 180 },
  // The homepage carries the heaviest page-level islands.
  { match: /^\/$/, kb: 280 },
  // Server page with a large client island.
  { match: /^\/movies\/\[slug\]$/, kb: 240 },
  { match: /^\//, kb: 225 },
];

/** Warn a little before failing, so a drift is visible but not fatal. */
const WARN_RATIO = 0.95;

if (!existsSync(APP_DIR)) {
  console.error(
    `No build found at ${APP_DIR}.\n\n  npm run build\n  npm run check:js\n`
  );
  process.exit(1);
}

/** Every `.html` file the build prerendered, recursively. */
function htmlFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) htmlFiles(path, out);
    else if (entry.name.endsWith(".html")) out.push(path);
  }
  return out;
}

/** `/about.html` → `/about`, `/filmography/arya.html` → `/filmography/arya`. */
function routeOf(file) {
  const rel = relative(APP_DIR, file).split(sep).join("/");
  return "/" + rel.replace(/\.html$/, "").replace(/(^|\/)index$/, "");
}

/**
 * Collapse dynamic routes into their template so the report is readable.
 * `/filmography/arya`, `/filmography/bunny`, … all become `/filmography/[slug]`.
 */
function templateOf(route) {
  if (/^\/filmography\/[^/]+$/.test(route)) return "/filmography/[slug]";
  if (/^\/movies\/[^/]+$/.test(route)) return "/movies/[slug]";
  if (/^\/fan-pulse\/[^/]+$/.test(route)) return "/fan-pulse/[slug]";
  return route;
}

/** Sum the gzipped size of every chunk this page references. */
function measure(file) {
  const html = readFileSync(file, "utf8");
  const sizes = new Map();

  for (const [tag] of html.matchAll(/<script\b[^>]*>/g)) {
    // Modern browsers skip `noModule` chunks entirely — see the header.
    if (/\bnoModule\b|\bnomodule\b/.test(tag)) continue;

    const src = /\bsrc="([^"]+)"/.exec(tag)?.[1];
    if (!src?.startsWith(CHUNK_PREFIX)) continue;

    const diskPath = join(".next", src.replace(CHUNK_PREFIX, ""));
    if (!existsSync(diskPath)) continue;

    sizes.set(src, gzipSync(readFileSync(diskPath), { level: 9 }).length);
  }

  const raw = [...sizes.keys()].reduce(
    (sum, src) => sum + statSync(join(".next", src.replace(CHUNK_PREFIX, ""))).size,
    0
  );

  return {
    kb: [...sizes.values()].reduce((sum, n) => sum + n, 0) / 1024,
    rawKb: raw / 1024,
    chunks: sizes.size,
  };
}

const templates = new Map();
for (const file of htmlFiles(APP_DIR)) {
  const route = routeOf(file);
  const template = templateOf(route);
  const result = measure(file);

  const previous = templates.get(template);
  if (!previous || result.kb > previous.kb) {
    templates.set(template, { ...result, sample: route });
  }
}

const rows = [...templates.entries()]
  .map(([template, data]) => ({ template, ...data }))
  .sort((a, b) => b.kb - a.kb);

const budgetFor = (template) =>
  BUDGETS.find(({ match }) => match.test(template))?.kb ?? Infinity;

let failed = 0;
let warned = 0;

console.log("Route template".padEnd(34) + "JS gz".padStart(9) + "raw".padStart(9) + "  chunks  budget");
console.log("-".repeat(76));

for (const row of rows) {
  const budget = budgetFor(row.template);
  const over = row.kb > budget;
  const warn = !over && row.kb > budget * WARN_RATIO;

  if (over) failed++;
  else if (warn) warned++;

  const mark = over ? "FAIL" : warn ? "warn" : "ok";
  console.log(
    row.template.padEnd(34) +
      `${row.kb.toFixed(0)} KB`.padStart(9) +
      `${row.rawKb.toFixed(0)} KB`.padStart(9) +
      String(row.chunks).padStart(8) +
      `${Number.isFinite(budget) ? `  ${budget} KB ${mark}` : "  —"}`
  );
}

console.log("-".repeat(76));

if (failed > 0) {
  console.error(
    `\n${failed} route template${failed === 1 ? "" : "s"} over the JavaScript budget.` +
      `\nA new client component in the shared shell, or a new dependency in a` +
      ` page-level island, is the usual cause. Check the largest chunk first.\n`
  );
  process.exit(1);
}

if (warned > 0) {
  console.log(
    `\n${warned} route template${warned === 1 ? "" : "s"} within 5% of budget.`
  );
}

console.log(`\nAll ${rows.length} route templates within budget.`);
