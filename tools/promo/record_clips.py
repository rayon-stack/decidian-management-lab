import asyncio, json, random, shutil, os, sys
from playwright.async_api import async_playwright
ids=json.load(open('/tmp/simids.json')); random.seed(7)
prog={i:{'done':{k:True for k in ['concept','m1','m2','m3','ch','rf']},'best':0,'scores':{k:random.randint(62,96) for k in ['m1','m2','m3','ch']}} for i in ids[:70]}
for k in ['scm-eoq','som-queue']: prog[k]={'done':{'concept':True},'best':0,'scores':{}}
PROFILE=json.dumps({'profile':{'mode':'ind','name':'Riya Sharma','email':'riya@example.com','inst':'Demo','status':'approved','checkedAt':9e15},'progress':prog})
GUEST=json.dumps({'profile':{},'progress':{}})
B='http://localhost:8766/'
async def clip(b, name, size, fn, state=PROFILE, theme='dark'):
    d=f'/tmp/rec/raw_{name}_{size[0]}x{size[1]}'; shutil.rmtree(d, ignore_errors=True)
    ctx=await b.new_context(viewport={'width':size[0],'height':size[1]}, record_video_dir=d, record_video_size={'width':size[0],'height':size[1]}, device_scale_factor=1)
    for pat in ['https://fonts.googleapis.com/**','https://script.google.com/**']: await ctx.route(pat, lambda r: r.abort())
    await ctx.add_init_script(f"localStorage.setItem('lscmsom.v1',{json.dumps(state)});localStorage.setItem('lab.theme','{theme}');localStorage.setItem('theme','{theme}')")
    pg=await ctx.new_page()
    await fn(pg)
    await ctx.close()
    f=[x for x in os.listdir(d) if x.endswith('.webm')][0]
    out=f'/tmp/rec/{name}_{"v" if size[1]>size[0] else "h"}.webm'; shutil.move(os.path.join(d,f), out); print('saved',out)
async def smooth(pg, dy, steps=40, ms=30):
    for _ in range(steps): await pg.mouse.wheel(0, dy/steps); await pg.wait_for_timeout(ms)
async def home(pg):
    await pg.goto(B); await pg.wait_for_timeout(3500); await smooth(pg, 900, 60, 40); await pg.wait_for_timeout(1500); await smooth(pg, 900, 60, 40); await pg.wait_for_timeout(1500)
async def diagram(path):
    async def f(pg):
        await pg.goto(B+path); await pg.wait_for_timeout(1500)
        t=pg.locator('.tab', has_text='Concept')
        if await t.count(): await t.first.click(); await pg.wait_for_timeout(800)
        await pg.locator('.fl').first.scroll_into_view_if_needed(); await pg.evaluate("window.scrollBy(0,-70)"); await pg.wait_for_timeout(1800)
        for _ in range(6):
            n=pg.locator('.fl-next').first
            if await n.count(): await n.click()
            await pg.wait_for_timeout(2600)
    return f
async def mission(pg):
    await pg.goto(B+'scm/eoq-quantity-discounts/'); await pg.wait_for_timeout(1200)
    await pg.locator('.tab', has_text='Mission 2').click(); await pg.wait_for_timeout(1800)
    r=pg.locator('.panel[data-tab="m2"] input[type=range]').first
    await r.scroll_into_view_if_needed(); await pg.evaluate("window.scrollBy(0,-120)"); await pg.wait_for_timeout(800)
    mn,mx,v=await r.evaluate("e=>[+e.min,+e.max,+e.value]")
    for t in [x/40 for x in range(41)]+[1-x/60 for x in range(31)]:
        val=mn+(mx-mn)*t
        await r.evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}", val); await pg.wait_for_timeout(70)
    await pg.wait_for_timeout(800)
    for sel in ['.panel[data-tab="m2"] .run','.panel[data-tab="m2"] .lock']:
        el=pg.locator(sel).first
        if await el.count() and await el.is_enabled(): await el.click(); await pg.wait_for_timeout(1500)
    await smooth(pg, 500, 30, 40); await pg.wait_for_timeout(2500)
async def skills(pg):
    await pg.goto(B+'skills/'); await pg.wait_for_timeout(3500); await smooth(pg, 700, 50, 40); await pg.wait_for_timeout(2000); await smooth(pg, 700, 50, 40); await pg.wait_for_timeout(2000)
async def page(path, scroll=800):
    async def f(pg):
        await pg.goto(B+path); await pg.wait_for_timeout(3000); await smooth(pg, scroll, 50, 40); await pg.wait_for_timeout(2500)
    return f
async def beer(pg):
    await pg.goto(B+'scm/beer-game/'); await pg.wait_for_timeout(2000)
    btns=await pg.evaluate("[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).filter(Boolean).slice(0,40)")
    print('beer buttons', btns)
    await smooth(pg, 600, 40, 40); await pg.wait_for_timeout(3000)
async def main():
    which=sys.argv[1:] or None
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        jobs=[('01-home-hero',home,GUEST),('02-beer-diagram',await diagram('scm/beer-game/'),PROFILE),('03-eoq-diagram',await diagram('scm/eoq-quantity-discounts/'),PROFILE),
              ('04-mission-slider',mission,PROFILE),('05-queue-diagram',await diagram('som/queue-lab/'),PROFILE),('06-skills',skills,PROFILE),
              ('07-faculty',await page('faculty/',900),GUEST),('08-certificate',await page('certificates/',900),PROFILE),('09-beer-game',beer,PROFILE)]
        for name,fn,st in jobs:
            if which and name not in which: continue
            for size in [(720,1280),(1280,720)]:
                try: await clip(b,name,size,fn,st)
                except Exception as e: print('FAIL',name,size,e)
        await b.close()
asyncio.run(main())
