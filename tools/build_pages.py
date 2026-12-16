# Generates one page per simulation config found in assets/sims/*.js and marks them live in the catalogue.
import os, re, json, glob, subprocess, html as H
BASE = 'https://rayon-stack.github.io/decidian-management-lab/'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAT = json.loads(subprocess.run(['node', '-e', "global.window={};eval(require('fs').readFileSync(process.argv[1],'utf8'));const C=window.LAB_CATALOGUE.COURSES,o={};for(const k in C)for(const m of C[k].modules)for(const s of m.sims)if(!s.x&&!o[s.id])o[s.id]={blurb:s.blurb,course:C[k].title,short:C[k].short,module:m.n,mt:m.t};console.log(JSON.stringify({sims:o,courses:Object.fromEntries(Object.entries(C).map(([k,c])=>[k,{title:c.title,hub:c.hub,short:c.short,n:new Set(c.modules.flatMap(m=>m.sims.map(s=>s.id))).size}]))}))", os.path.join(ROOT, 'assets/js/catalogue.js')], capture_output=True, text=True, check=True).stdout)
def seo(title, desc, url, extra=''):
    t, d = H.escape(title), H.escape(desc)
    return f'''<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Decidian Management Lab">
<meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/icons/icon-512.png"><meta name="twitter:card" content="summary">{extra}'''
live = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'assets/sims/*.js'))):
    src = open(f, encoding='utf-8').read()
    m = re.search(r"//\s*@page\s+(\S+)\s+(\S+)\s+(.+)", src)
    if not m: continue
    sim_id, path, title = m.group(1), m.group(2).strip('/'), m.group(3).strip()
    live[sim_id] = path + '/'
    os.makedirs(os.path.join(ROOT, path), exist_ok=True)
    name = os.path.basename(f)
    info = CAT['sims'].get(sim_id, {})
    desc = (info.get('blurb', '') + ' A free ' + info.get('course', 'management') + ' business simulation: concept check, three decision missions, a timed challenge and a reflection, built on real company cases.').strip()
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'LearningResource', 'name': title, 'description': desc, 'url': BASE + path + '/', 'learningResourceType': 'Business simulation', 'isAccessibleForFree': True, 'inLanguage': 'en', 'educationalLevel': 'Undergraduate and postgraduate management', 'about': info.get('course', ''), 'teaches': info.get('mt', ''), 'provider': {'@type': 'Organization', 'name': 'Decidian Management Lab', 'url': BASE}})
    head = seo(f'{title}: Free Business Simulation | Decidian Management Lab', desc, BASE + path + '/', '\n<script type="application/ld+json">' + ld + '</script>')
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{head}
<meta name="theme-color" content="#060f1f">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/css/lab.css">
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
</head>
<body>
<main></main>
<script src="../../assets/js/catalogue.js"></script>
<script src="../../assets/js/lab.js"></script>
<script src="../../assets/js/sim.js"></script>
<script src="../../assets/sims/{name}"></script>
</body>
</html>
'''
    open(os.path.join(ROOT, path, 'index.html'), 'w', encoding='utf-8').write(html)
lab = os.path.join(ROOT, 'assets/js/catalogue.js')
s = open(lab, encoding='utf-8').read()
line = 'const LIVE = ' + json.dumps(live) + ';'
if 'const LIVE = ' in s:
    s = re.sub(r'const LIVE = \{.*?\};', line, s, flags=re.S)
else:
    s = s.replace("  // ---------- catalogue ----------", "  // ---------- catalogue ----------\n  " + line)
    s = s.replace("({ id, t, ico, blurb, bloom, status: 'soon', ...extra })", "({ id, t, ico, blurb, bloom, status: LIVE[id] ? 'live' : 'soon', url: LIVE[id], ...extra })")
open(lab, 'w', encoding='utf-8').write(s)
print(len(live), 'simulation pages:', ', '.join(live.values()))

# course hubs: titles and descriptions for search
for k, c in CAT['courses'].items():
    fp = os.path.join(ROOT, c['hub'], 'index.html'); src = open(fp, encoding='utf-8').read()
    desc = f"Free {c['title']} business simulations for MBA, PGDM, BBA and management students in any university: {c['n']} interactive simulations on real company cases, with missions, timed challenges, module tests and certificates."
    head = seo(f"{c['title']} Business Simulations | Decidian Management Lab", desc, BASE + c['hub'])
    src = re.sub(r'<title>.*?</title>(\n<meta name="description".*?<meta name="twitter:card" content="summary">)?', lambda m: head, src, count=1, flags=re.S)
    open(fp, 'w', encoding='utf-8').write(src)

# sitemap for search engines (submit it in Google Search Console)
pages = [''] + [c['hub'] for c in CAT['courses'].values()] + sorted(live.values()) + ['skills/', 'certificates/', 'verify/', 'arena/', 'privacy/']
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{BASE}{p}</loc></url>\n' for p in pages) + '</urlset>\n')
print('sitemap:', len(pages), 'pages')
