import { expect, test } from "@playwright/test";

/**
 * Lab LCP, CLS and blocking time with the CPU slowed 4×, reported in the test output so trends show up. The numbers
 * never fail the run (field p75 on real phones is what counts; see HANDOFF.md), but a page that records no LCP at
 * all does: that happens when everything above the fold starts hidden, and Lighthouse and Search Console then
 * have nothing to measure.
 */
for (const route of ["/", "/contact"]) {
  test(`perf report ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      const w = window as unknown as { __perf: { lcp: number; el: string; cls: number; tbt: number } };
      w.__perf = { lcp: 0, el: "", cls: 0, tbt: 0 };
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => {
          const el = (e as PerformanceEntry & { element?: Element | null }).element;
          w.__perf.lcp = e.startTime;
          w.__perf.el = el ? `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 40)}"` : "(removed)";
        }),
      ).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => {
          const s = e as PerformanceEntry & { value: number; hadRecentInput: boolean };
          if (!s.hadRecentInput) w.__perf.cls += s.value;
        }),
      ).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (w.__perf.tbt += Math.max(0, e.duration - 50)))).observe({ type: "longtask", buffered: true });
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto(route);
    await page.waitForTimeout(8000); // long enough to catch content that only shows once scripts have run
    const perf = await page.evaluate(() => (window as unknown as { __perf: { lcp: number; el: string; cls: number; tbt: number } }).__perf);
    const line = `${route}: LCP ${Math.round(perf.lcp)}ms (${perf.el || "none"}), CLS ${perf.cls.toFixed(3)}, TBT ${Math.round(perf.tbt)}ms (4x CPU, no network throttle)`;
    test.info().annotations.push({ type: "perf", description: line });
    console.log(line);
    expect(perf.lcp, "the page recorded no Largest Contentful Paint").toBeGreaterThan(0);
  });
}
