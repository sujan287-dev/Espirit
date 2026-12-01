"""Render every page (desktop 1440, mobile 390, reduced motion) as full-page PNGs.
Scrolls through each page first so scroll reveals fire, then returns to top."""
import asyncio, sys
from playwright.async_api import async_playwright

BASE = "http://localhost:3123"
PAGES = [("home", "/"), ("services", "/services"), ("about", "/about"), ("your-visit", "/your-visit"), ("contact", "/contact")]
OUT = "/workspace/esprit-spa/renders"
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]

async def shoot(browser, slug, path, w, h, tag, reduced=False):
    ctx = await browser.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce" if reduced else "no-preference")
    pg = await ctx.new_page()
    issues = []
    pg.on("pageerror", lambda e: issues.append(f"pageerror: {e}"))
    pg.on("console", lambda m: issues.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    pg.on("response", lambda r: issues.append(f"HTTP {r.status} {r.url}") if r.status >= 400 else None)
    await pg.goto(BASE + path, wait_until="load")
    await pg.wait_for_timeout(2500)
    total = await pg.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < total:
        y += int(h * 0.6)
        await pg.evaluate(f"window.scrollTo(0,{y})")
        await pg.wait_for_timeout(450)
        total = await pg.evaluate("document.documentElement.scrollHeight")
    await pg.wait_for_timeout(1500)
    await pg.evaluate("window.scrollTo(0,0)")
    await pg.wait_for_timeout(2500)
    hidden = await pg.evaluate("""[...document.querySelectorAll('[data-animate],[data-mask]')].filter(e=>{const s=getComputedStyle(e);return s.opacity==='0'||s.clipPath.startsWith('inset(100%')}).length""")
    file = f"{OUT}/{slug}-{tag}.png"
    await pg.screenshot(path=file, full_page=True)
    print(f"{file} h={total} hiddenAfterScroll={hidden} issues={issues[:6]}")
    await ctx.close()

async def main():
    only = sys.argv[1:] or None
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=ARGS)
        for slug, path in PAGES:
            if only and slug not in only: continue
            await shoot(b, slug, path, 1440, 900, "desktop")
            await shoot(b, slug, path, 390, 844, "mobile")
            await shoot(b, slug, path, 1440, 900, "desktop-reduced", reduced=True)
        await b.close()
asyncio.run(main())
