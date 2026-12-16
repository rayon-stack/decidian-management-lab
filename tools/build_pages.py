# Generates one page per simulation config found in assets/sims/*.js and marks them live in the catalogue.
import os, re, json, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
live = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'assets/sims/*.js'))):
    src = open(f, encoding='utf-8').read()
    m = re.search(r"//\s*@page\s+(\S+)\s+(\S+)\s+(.+)", src)
    if not m: continue
    sim_id, path, title = m.group(1), m.group(2).strip('/'), m.group(3).strip()
    live[sim_id] = path + '/'
    os.makedirs(os.path.join(ROOT, path), exist_ok=True)
    name = os.path.basename(f)
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title} | Decidian Management Lab</title>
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
