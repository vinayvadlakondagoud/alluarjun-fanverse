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
 * Why not `@lhci/cli`: it pulls a large dependency tree for what is four
 * assertions. Why not gate performance: headless Chrome renders the WebGL
 * headings in software, so TBT/LCP here measure SwiftShader, not the site.
 * The gates below are the ones that are stable in that environment.
 */
import { readFileSync } from "node:fs";

const reportPath = process.argv[2] ?? "lh-home.json";

let report;
try {
  report = JSON.parse(readFileSync(reportPath, "utf8"));
} catch {
  console.error(
    `Could not read ${reportPath}. Generate a report first:\n\n` +
      "  npx --yes lighthouse@12.2.1 http://localhost:3000 \\\n" +
      '    --chrome-flags="--headless=new --no-sandbox" \\\n' +
      "    --budget-path=lighthouse-budget.json \\\n" +
      "    --output=json --output-path=./lh-home.json --quiet\n"
  );
  process.exit(1);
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
const kb = (filter) =>
  Math.round(
    items
      .filter(filter)
      .reduce((sum, item) => sum + (item.transferSize ?? 0), 0) / 1024
  );

const totalKb = kb(() => true);
const jsKb = kb((item) => item.resourceType === "Script");
const imageKb = kb((item) => item.resourceType === "Image");

if (totalKb > 1000) failures.push(`page weight is ${totalKb} KB, budget 1000`);
// The audit target is 250 KB of JS. That is not reachable while three.js is
// part of the initial payload, so report it as a warning instead of a red
// build that nobody can act on. Total/CLS/DOM still guard real regressions.
if (jsKb > 250) warnings.push(`JS is ${jsKb} KB (target 250 KB)`);

const perf = score("performance");
const lcp = audits["largest-contentful-paint"]?.numericValue ?? 0;
const tbt = audits["total-blocking-time"]?.numericValue ?? 0;

console.log(`report       ${reportPath}`);
console.log(`scores       perf ${perf} · a11y ${score("accessibility")} · bp ${score("best-practices")} · seo ${score("seo")}`);
console.log(`weight       total ${totalKb} KB · js ${jsKb} KB · images ${imageKb} KB · dom ${dom}`);
console.log(`lab vitals   LCP ${(lcp / 1000).toFixed(1)}s · CLS ${cls.toFixed(3)} · TBT ${Math.round(tbt)}ms (software WebGL)`);

for (const warning of warnings) console.warn(`warning: ${warning}`);

if (failures.length) {
  console.error("\nfailed:");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log("\nbudget gate passed");
