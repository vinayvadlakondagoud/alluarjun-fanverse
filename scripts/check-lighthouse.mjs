/**
 * Budget gate for a Lighthouse JSON report — zero dependencies.
 *
 *   npm run build && npm start
 *   npx --yes lighthouse@12.2.1 http://localhost:3000 \
 *     --chrome-flags="--headless=new --no-sandbox" \
 *     --budget-path=lighthouse-budget.json \
 *     --output=json --output-path=./lh-home.json
 *   npm run check:lighthouse
 *
 * Why not `@lhci/cli`: it pulls a large dependency tree for what is a handful
 * of assertions. Why not gate performance: headless Chrome renders the WebGL
 * headings in software, so TBT/LCP here measure SwiftShader, not the site.
 * The gates below are the ones that are stable in that environment.
 *
 * The size budgets live in `lighthouse-budget.json` and are read from there
 * rather than duplicated here, so there is one number to change and the file
 * the Lighthouse CLI consumes is the file this script enforces.
 *
 * Where the numbers come from — measured M1 cold load of `/`:
 *
 *   script 427 KB · stylesheet 31 KB · image 75 KB · font 60 KB · total 740 KB
 *
 * Budgets add ~10% headroom. Script dominates because the framework floor is
 * ~145 KB gzip on every route: react-dom (71), the RSC flight client and app
 * router (49), Next's error/process shims (18). The rest is page-level client
 * islands — the M1b work.
 */
import { readFileSync } from "node:fs";

const reportPath = process.argv[2] ?? "lh-home.json";
const budgetPath = "lighthouse-budget.json";

function die(message) {
  console.error(message);
  process.exit(1);
}

let report;
try {
  report = JSON.parse(readFileSync(reportPath, "utf8"));
} catch {
  die(
    `Could not read ${reportPath}. Generate a report first:\n\n` +
      "  npx --yes lighthouse@12.2.1 http://localhost:3000 \\\n" +
      '    --chrome-flags="--headless=new --no-sandbox" \\\n' +
      "    --budget-path=lighthouse-budget.json \\\n" +
      "    --output=json --output-path=./lh-home.json --quiet\n"
  );
}

let budget;
try {
  budget = JSON.parse(readFileSync(budgetPath, "utf8"))[0];
} catch {
  die(`Could not read ${budgetPath}. It ships with the repo — restore it.`);
}

const { categories, audits } = report;

const failures = [];
const warnings = [];

const score = (id) => Math.round((categories[id]?.score ?? 0) * 100);

for (const [id, label] of [
  ["accessibility", "Accessibility"],
  ["best-practices", "Best practices"],
  ["seo", "SEO"],
]) {
  const value = score(id);
  if (value < 100) failures.push(`${label} is ${value}, expected 100`);
}

const cls = audits["cumulative-layout-shift"]?.numericValue ?? 0;
if (cls > 0.05) failures.push(`CLS is ${cls.toFixed(3)}, budget 0.05`);

const dom = audits["dom-size"]?.numericValue ?? 0;
if (dom > 3000) failures.push(`DOM is ${dom} nodes, budget 3000`);

const items = audits["network-requests"]?.details?.items ?? [];

/** Lighthouse's `resourceType` values, lowercased, summed in KB. */
const bytesByType = new Map();
for (const item of items) {
  const type = (item.resourceType ?? "Other").toLowerCase();
  bytesByType.set(type, (bytesByType.get(type) ?? 0) + (item.transferSize ?? 0));
}
const kbOf = (type) =>
  type === "total"
    ? Math.round([...bytesByType.values()].reduce((a, b) => a + b, 0) / 1024)
    : Math.round((bytesByType.get(type) ?? 0) / 1024);

const countByType = new Map();
for (const item of items) {
  const type = (item.resourceType ?? "Other").toLowerCase();
  countByType.set(type, (countByType.get(type) ?? 0) + 1);
}

for (const { resourceType, budget: limit } of budget.resourceSizes ?? []) {
  const actual = kbOf(resourceType);
  if (actual > limit) {
    failures.push(`${resourceType} is ${actual} KB, budget ${limit} KB`);
  } else if (actual > limit * 0.9) {
    warnings.push(`${resourceType} is ${actual} KB, within 10% of ${limit} KB`);
  }
}

for (const { resourceType, budget: limit } of budget.resourceCounts ?? []) {
  const actual = countByType.get(resourceType) ?? 0;
  if (actual > limit) {
    failures.push(`${resourceType} count is ${actual}, budget ${limit}`);
  }
}

const perf = score("performance");
const lcp = audits["largest-contentful-paint"]?.numericValue ?? 0;
const tbt = audits["total-blocking-time"]?.numericValue ?? 0;

const sizes = ["script", "stylesheet", "image", "font"]
  .map((type) => `${type} ${kbOf(type)} KB`)
  .join(" · ");

console.log(`report       ${reportPath}`);
console.log(
  `scores       perf ${perf} · a11y ${score("accessibility")} · bp ${score(
    "best-practices"
  )} · seo ${score("seo")}`
);
console.log(`weight       total ${kbOf("total")} KB · ${sizes} · dom ${dom}`);
console.log(
  `lab vitals   LCP ${(lcp / 1000).toFixed(1)}s · CLS ${cls.toFixed(
    3
  )} · TBT ${Math.round(tbt)}ms (software WebGL)`
);

for (const warning of warnings) console.warn(`warning: ${warning}`);

if (failures.length) {
  console.error("\nfailed:");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log("\nbudget gate passed");
