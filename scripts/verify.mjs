// Production build / server for verification, isolated from `next dev`.
//   node scripts/verify.mjs build          → next build into .next-verify
//   node scripts/verify.mjs start [port]   → next start from .next-verify (default port 3123)
// `next dev` and `next build` share .next by default, and a build there breaks a running dev server.
// next build also rewrites next-env.d.ts to point at its distDir; this restores the file afterwards.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const [cmd = "build", port = "3123"] = process.argv.slice(2);
if (cmd !== "build" && cmd !== "start") {
  console.error(`Unknown command "${cmd}". Use "build" or "start".`);
  process.exit(2);
}

const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
const env = { ...process.env, NEXT_DIST_DIR: process.env.NEXT_DIST_DIR || ".next-verify" };
const envFile = new URL("../next-env.d.ts", import.meta.url);
const before = readFileSync(envFile, "utf8");

const args = cmd === "build" ? ["build"] : ["start", "-p", port];
const run = spawnSync(process.execPath, [nextBin, ...args], { stdio: "inherit", env });

if (readFileSync(envFile, "utf8") !== before) writeFileSync(envFile, before);
process.exit(run.status ?? 1);
