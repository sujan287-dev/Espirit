"""Re-capture v2. Site code untouched. Before capture, on the capture copy of the DOM only:
  every <img> -> plain static URL (/capture-assets/<name>.jpg, orb -> .png with the CSS mask baked into alpha),
  srcset/sizes/lazy removed, decoded. Audits that every img is complete, naturalWidth>0, plain URL.
Usage: python3 scripts-figma-capture2.py dry|live [captureId ...]"""
import asyncio, json, sys, re, os, base64
from playwright.async_api import async_playwright
MODE = sys.argv[1]; ONLY = sys.argv[2:]
PROMPT = "dac02223-2e96-4663-a206-5d37019895db"
ASSETS = "/workspace/esprit-spa/capture-assets"
JOBS = [("/",1440,900,"92174f8d-f2c6-4c74-9a3c-6d8b6bc2552d"),("/",390,844,"c636300b-f077-42cd-91c3-8f7cf31fb857"),
 ("/services",1440,900,"02d35da7-8712-40e4-8e6a-38cf8801f85c"),("/services",390,844,"aee3cf47-2a36-40ab-8c92-8621f023bf79"),
 ("/about",1440,900,"68098149-7d0d-48ca-9a0a-cb176c55c618"),("/about",390,844,"9e9945d2-d15b-4eb0-b44e-c604890d1c0f"),
 ("/your-visit",1440,900,"a8c8d5a5-9cb1-4403-af4c-3f3a6d4db790"),("/your-visit",390,844,"3fdbc9d3-423a-4c12-b65d-25cbaa7efe47"),
 ("/contact",1440,900,"3448623d-282b-4d84-ad3c-6f4c3cbc791e"),("/contact",390,844,"35de61b3-e8d9-4279-8895-8f2d30917022")]
PREP = """async () => {
  const out=[];
  for (const img of document.querySelectorAll('img')) {
    const cur = img.currentSrc || img.src; let name;
    if (cur.includes('esprit-orb-fallback')) name='orb.png';
    else { const m = decodeURIComponent(cur).match(/\\/images\\/b\\/([a-z0-9-]+)\\.webp/); name = m ? m[1]+'.jpg' : null; }
    if (!name) { out.push({bad:cur}); continue; }
    img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.loading='eager'; img.decoding='sync';
    img.src = '/capture-assets/'+name;
    if (name==='orb.png') { img.style.maskImage='none'; img.style.webkitMaskImage='none'; img.style.mixBlendMode='normal'; }
  }
  await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
  await new Promise(r=>setTimeout(r,500));
  return [...document.images].map(i=>({src:i.currentSrc, ok:i.complete&&i.naturalWidth>0, nw:i.naturalWidth, plain:!/_next\\/image|srcset/.test(i.currentSrc)&&/^http:\\/\\/localhost:3123\\/(capture-assets)\\//.test(i.currentSrc), rect:i.getBoundingClientRect().width, hasSrcset:i.hasAttribute('srcset')}));
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for path,w,h,cid in JOBS:
            if ONLY and cid not in ONLY: continue
            ctx = await b.new_context(viewport={"width":w,"height":h}, reduced_motion="reduce")
            pg = await ctx.new_page(); got={}
            async def serve(route):
                f = route.request.url.split('/capture-assets/')[1]
                await route.fulfill(path=os.path.join(ASSETS,f), headers={'content-type':'image/png' if f.endswith('png') else 'image/jpeg'})
            await pg.route("**/capture-assets/*", serve)
            if MODE=="dry":
                async def cap(route):
                    got['body']=route.request.post_data_buffer or b''
                    await route.fulfill(status=200, body='{}', headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'})
                await pg.route("**/mcp.figma.com/mcp/capture/**", cap)
            await pg.goto("http://localhost:3123"+path, wait_until="load"); await pg.wait_for_timeout(1500)
            total = await pg.evaluate("document.documentElement.scrollHeight"); y=0
            while y<total:
                y+=int(h*0.6); await pg.evaluate(f"scrollTo(0,{y})"); await pg.wait_for_timeout(250)
            await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(1000)
            audit = await pg.evaluate(PREP)
            bad=[a for a in audit if 'bad' in a or not a.get('ok') or not a.get('plain') or a.get('hasSrcset')]
            steps = await pg.evaluate("[...document.querySelectorAll('main ol > li')].map(li=>{const h=li.querySelector('h2');const r=h.getBoundingClientRect();return {t:h.textContent.slice(0,24),op:getComputedStyle(h).opacity,h:Math.round(r.height)}})") if path=="/your-visit" else None
            line=f"{path} {w} {cid[:8]} imgs={len(audit)} allComplete={all(a.get('ok') for a in audit)} allPlain={all(a.get('plain') for a in audit)} bad={len(bad)}"
            if steps is not None: line+=f" visitSteps={len(steps)} allVisible={all(s['op']=='1' and s['h']>0 for s in steps)}"
            js = await (await ctx.request.get("https://mcp.figma.com/mcp/html-to-design/capture.js")).text()
            await pg.evaluate("s=>{const e=document.createElement('script');e.textContent=s;document.head.appendChild(e)}", js)
            await pg.wait_for_timeout(500)
            fid = "00000000-0000-0000-0000-000000000000" if MODE=="dry" else cid
            q = "" if MODE=="dry" else f"&promptId={PROMPT}"
            try:
                await asyncio.wait_for(pg.evaluate("""(a)=>window.figma.captureForDesign({captureId:a.c,endpoint:`https://mcp.figma.com/mcp/capture/${a.c}/submit?bindVariables=true${a.q}`,selector:'body'})""", {"c":fid,"q":q}), timeout=30 if MODE=="live" else 12)
                line+=" submit=returned"
            except asyncio.TimeoutError: line+=" submit=no-return(poll)"
            if MODE=="dry" and got.get('body'):
                pl=json.loads(json.loads(got['body'])['payload']); A=pl['assets']
                line+=f" payloadKB={len(got['body'])//1024} assets={len(A)} types={sorted({v['blob']['type'] for v in A.values() if v.get('blob')})} noBlob={sum(1 for v in A.values() if not v.get('blob'))}"
            print(line, flush=True)
            if bad: print("  BAD:", bad[:3], flush=True)
            await ctx.close()
        await b.close()
asyncio.run(main())
