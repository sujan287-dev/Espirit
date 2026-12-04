import { expect, test, type Page } from "@playwright/test";

// software WebGL (its own worker: launch options apply to the whole file)
test.use({ launchOptions: { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });

/** Lets the software renderer pass for a GPU (no caveat flag, a hardware name), so the live orb can be driven headless. */
const pretendGpu = (page: Page) =>
  page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, attrs?: Record<string, unknown>) {
      return getContext.call(this, type, attrs ? { ...attrs, failIfMajorPerformanceCaveat: false } : attrs);
    } as typeof getContext;
    const UNMASKED_RENDERER = 0x9246;
    for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
      const getParameter = proto.getParameter;
      proto.getParameter = function (this: WebGLRenderingContext, p: number) {
        return p === UNMASKED_RENDERER || p === this.RENDERER ? "Test GPU" : getParameter.call(this, p);
      };
    }
  });

test("software rendering still runs the live orb (software tier), so the hero keeps moving", async ({ page }) => {
  test.slow(); // software WebGL is slow to compile the glass shader
  await page.goto("/");
  await expect(page.locator("#hero canvas")).toHaveCount(1, { timeout: 20_000 });
  await expect(page.locator(".hm-orb-still")).toHaveCSS("opacity", "0", { timeout: 30_000 });
});

test("the live orb takes over from the still, and a lost GPU context hands back to it", async ({ page }) => {
  test.slow(); // software WebGL is slow to compile the glass shader
  await pretendGpu(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const canvas = page.locator("#hero canvas");
  const still = page.locator(".hm-orb-still");
  await expect(canvas).toHaveCount(1, { timeout: 20_000 });
  await expect(still).toHaveCSS("opacity", "0", { timeout: 30_000 });

  await page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>("#hero canvas")!;
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  await expect(canvas).toHaveCount(0);
  await expect(still).toHaveCSS("opacity", "1");
  await expect(page.locator("h1")).toBeVisible();
});
