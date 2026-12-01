"""Capture the 5 pages x (1440, 390) into Figma via generate_figma_design capture IDs.
Reduced-motion emulation => no hidden reveals, hero shows still orb. Scrolls first so lazy images load."""
import asyncio, json, sys
from playwright.async_api import async_playwright
PROMPT = "e63d1bd5-62a6-4c10-a183-35480e2cdf60"
JOBS = [  # (path, width, height, captureId)
 ("/", 1440, 900, "24244ead-add6-4b03-85d7-30f4bbb1e47b"),
 ("/", 390, 844, "569968dc-8de1-436f-b940-a437f6dacffb"),
 ("/services", 1440, 900, "12a52faa-1f1c-4f4e-a3cc-ae6b249b8536"),
 ("/services", 390, 844, "729cbf35-e6bb-481d-b240-cbb1e0a78324"),
 ("/about", 1440, 900, "e2d01e61-2286-4e18-a64e-e87769dce28a"),
 ("/about", 390, 844, "241db559-12b9-4f12-b554-103aba87c953"),
 ("/your-visit", 1440, 900, "b1d23590-b852-49de-a082-3eca4ea1ca85"),
 ("/your-visit", 390, 844, "93b3024f-e302-42be-8120-87124f8f11f3"),
 ("/contact", 1440, 900, "dad5b3a8-db54-4430-a253-007d9d0cd7f3"),
 ("/contact", 390, 844, "7f63f348-79fd-48a8-b37c-2de1969569f6"),
]
async def main():
    only = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for path, w, h, cid in JOBS:
            if only and cid not in only: continue
            ctx = await b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
            pg = await ctx.new_page()
            await pg.goto("http://localhost:3123" + path, wait_until="load")
            await pg.wait_for_timeout(1500)
            total = await pg.evaluate("document.documentElement.scrollHeight"); y = 0
            while y < total:
                y += int(h*0.6); await pg.evaluate(f"window.scrollTo(0,{y})"); await pg.wait_for_timeout(350)
            await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(1500)
            unloaded = await pg.evaluate("[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length")
            hidden = await pg.evaluate("[...document.querySelectorAll('[data-animate],[data-mask]')].filter(e=>getComputedStyle(e).opacity==='0'||getComputedStyle(e).clipPath.startsWith('inset(100%')).length")
            js = await ctx.request.get("https://mcp.figma.com/mcp/html-to-design/capture.js")
            await pg.evaluate("s=>{const el=document.createElement('script');el.textContent=s;document.head.appendChild(el)}", await js.text())
            await pg.wait_for_timeout(500)
            try:
                r = await asyncio.wait_for(pg.evaluate("""(a)=>window.figma.captureForDesign({captureId:a.cid,endpoint:`https://mcp.figma.com/mcp/capture/${a.cid}/submit?bindVariables=true&promptId=${a.pid}`,selector:'body'})""", {"cid": cid, "pid": PROMPT}), timeout=25)
                print(path, w, cid, "unloadedImgs", unloaded, "hidden", hidden, "->", json.dumps(r)[:300])
            except asyncio.TimeoutError:
                print(path, w, cid, "unloadedImgs", unloaded, "hidden", hidden, "-> no return in 25s (poll to confirm)")
            except Exception as e:
                print(path, w, cid, "ERROR", str(e)[:400])
            await pg.wait_for_timeout(1500)
            await ctx.close()
        await b.close()
asyncio.run(main())
