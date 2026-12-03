// Lists every [placeholder] still in src/content/copy.ts, grouped by section.
// These are hidden on the live site by src/lib/live.ts; fill them in copy.ts and they appear on their own.
// Usage: npm run placeholders
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/content/copy.ts", import.meta.url), "utf8").split(/\r?\n/);
let section = "(top)";
const found = new Map();
src.forEach((line, i) => {
  const head = line.match(/^export const (\w+)/);
  if (head) section = head[1];
  if (/^\s*(\/\/|\*|\/\*)/.test(line)) return; // comments
  const hits = line.match(/\[[^\]]+\]/g);
  if (!hits) return;
  if (!found.has(section)) found.set(section, []);
  found.get(section).push(`  copy.ts:${i + 1}  ${[...new Set(hits)].join("  ")}`);
});
let total = 0;
for (const [s, rows] of found) {
  console.log(`\n${s}`);
  rows.forEach((r) => console.log(r));
  total += rows.length;
}
console.log(`\n${total} line(s) with placeholders. Each is hidden on the live site until filled.`);
