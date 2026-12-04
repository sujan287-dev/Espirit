// Initial JavaScript per route (gzip), from a production build's app-build-manifest.json.
// A route loads its own entry files plus every layout above it; lazy chunks (the 3D orb, GSAP on inner pages)
// are listed separately because they never block first paint.
//   node scripts/bundle-report.mjs [distDir]      (default .next-verify)
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const dist = process.argv[2] || ".next-verify";
const manifestPath = join(dist, "app-build-manifest.json");
if (!existsSync(manifestPath)) {
  console.error(`No ${manifestPath}. Run "npm run build:verify" first.`);
  process.exit(1);
}
const BUDGET_KB = 170; // initial JS per route, gzip (HANDOFF.md › Performance budget)
const LAZY_BUDGET_KB = 300; // all lazy chunks of the 3D orb together

const pages = JSON.parse(readFileSync(manifestPath, "utf8")).pages;
const gz = (file) => gzipSync(readFileSync(join(dist, file))).length / 1024;
const routes = Object.keys(pages).filter((k) => k.endsWith("/page") && !k.startsWith("/_"));

const initial = new Set();
let failed = false;
console.log(`Initial JS per route (gzip), budget ${BUDGET_KB} KB`);
for (const route of routes.sort()) {
  const files = new Set();
  const segments = route.replace(/\/page$/, "").split("/").filter(Boolean);
  for (let i = 0; i <= segments.length; i++) {
    const layout = `/${segments.slice(0, i).join("/")}${i ? "/" : ""}layout`.replace("//", "/");
    for (const f of pages[layout] ?? []) files.add(f);
  }
  for (const f of pages[route]) files.add(f);
  const js = [...files].filter((f) => f.endsWith(".js"));
  js.forEach((f) => initial.add(f));
  const kb = js.reduce((sum, f) => sum + gz(f), 0);
  const over = kb > BUDGET_KB;
  failed ||= over;
  console.log(`  ${route.replace(/\/page$/, "") || "/"}`.padEnd(22), `${kb.toFixed(1)} KB`.padStart(10), over ? "  OVER BUDGET" : "");
}

const chunkDir = join(dist, "static", "chunks");
const THREE_D = /WebGLRenderer|BufferGeometry|MeshTransmissionMaterial|webglcontextlost|__r3f/;
const lazy = readdirSync(chunkDir)
  .filter((f) => f.endsWith(".js") && !initial.has(`static/chunks/${f}`) && !/^(polyfills|main|framework|webpack)-/.test(f))
  .map((f) => {
    const path = `static/chunks/${f}`;
    return { f, kb: gz(path), is3d: THREE_D.test(readFileSync(join(dist, path), "utf8")) };
  })
  .sort((a, b) => b.kb - a.kb);
const sum = (list) => list.reduce((s, c) => s + c.kb, 0);
const lazy3d = lazy.filter((c) => c.is3d);
const total3d = sum(lazy3d);
const over3d = total3d > LAZY_BUDGET_KB;
failed ||= over3d;
console.log(`
Lazy chunks (gzip), loaded on demand, never blocking first paint: ${sum(lazy).toFixed(1)} KB in all`);
console.log(`  3D orb (three, fiber, drei, GlassOrb): ${total3d.toFixed(1)} KB, budget ${LAZY_BUDGET_KB} KB${over3d ? "  OVER BUDGET" : ""}`);
lazy.slice(0, 10).forEach((c) => console.log(`  ${c.f}`.padEnd(40), `${c.kb.toFixed(1)} KB`.padStart(10), c.is3d ? "  3D" : ""));
process.exit(failed ? 1 : 0);
