import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end checks against a production build, served from .next-verify on its own port so a running
 * `next dev` (which owns .next) is never disturbed. See scripts/verify.mjs.
 */
const PORT = Number(process.env.E2E_PORT ?? 3123);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // No GPU in headless runs, so pages get the still orb; tests/e2e/webgl.spec.ts turns software WebGL on itself.
  },
  webServer: {
    command: `node scripts/verify.mjs build && node scripts/verify.mjs start ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    stdout: "ignore",
    stderr: "pipe",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
