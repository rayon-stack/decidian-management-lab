/* SIMKIT: shared six-tab simulation framework for Decidian Management Lab
   Tabs: Concept Clarity, Mission 1, Mission 2, Mission 3, Challenge, Reflect.
   Each simulation is a config object passed to SIMKIT.run(cfg). */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kpiHTML = (pairs) => pairs.map(([a, b]) => `<div class="kpi"><b>${b}</b><span>${a}</span></div>`).join('');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (v, d = 0) => (typeof v === 'number' ? v.toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d }) : v);
  const COLORS = ['#19c3b2', '#5aa9ff', '#f5b72e', '#ff6b5b', '#8b7bff', document.documentElement.dataset.theme === 'light' ? '#0b1a33' : '#e9f0fb'];
  const TABS = [['concept', 'Concept Clarity'], ['m1', 'Mission 1'], ['m2', 'Mission 2'], ['m3', 'Mission 3'], ['ch', 'Challenge'], ['rf', 'Reflect']];
  const BADGE = { m1: ['M1', 'var(--sky)', '90,169,255'], m2: ['M2', 'var(--sky)', '90,169,255'], m3: ['M3', 'var(--gold)', '245,183,46'], ch: ['⚑', 'var(--coral)', '255,107,91'], rf: ['✎', 'var(--violet)', '139,123,255'] };

  function chart(canvas, c) {
    if (!window.Chart) return;
    if (canvas._c) canvas._c.destroy();
    Chart.defaults.color = document.documentElement.dataset.theme === 'light' ? '#3d4f6b' : '#a9b8d0'; Chart.defaults.font.family = 'Inter';
    const type = c.type || 'line';
    canvas._c = new Chart(canvas, {
      type, data: { labels: c.labels, datasets: c.series.map((s, i) => ({ label: s.name, data: s.data, borderColor: s.color || COLORS[i % 6], backgroundColor: type === 'line' ? 'transparent' : (s.color && !/^#[0-9a-f]{6}$/i.test(s.color) ? s.color : (s.color || COLORS[i % 6]) + 'cc'), borderWidth: type === 'line' ? 2.4 : 0, borderDash: s.dash || [], borderRadius: 6, tension: .3, pointRadius: s.r || (type === 'line' ? 2 : type === 'scatter' ? 6 : 0), pointStyle: s.shape || 'circle', showLine: type !== 'scatter', stack: s.stack })) },
      options: { responsive: true, maintainAspectRatio: false, animation: { duration: 450 }, indexAxis: c.horizontal ? 'y' : 'x',
        plugins: { legend: { display: c.series.length > 1, position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } },
        scales: { x: { ...(type === 'scatter' ? { type: 'linear' } : c.horizontal ? { type: 'linear', beginAtZero: true } : {}), min: c.xmin, max: c.xmax, stacked: !!c.stacked, grid: { color: document.documentElement.dataset.theme === 'light' ? 'rgba(10,26,51,.08)' : 'rgba(255,255,255,.06)' }, title: { display: !!c.x, text: c.x } }, y: { ...(c.horizontal ? { type: 'category' } : { beginAtZero: true }), min: c.ymin, max: c.ymax, stacked: !!c.stacked, grid: { color: document.documentElement.dataset.theme === 'light' ? 'rgba(10,26,51,.08)' : 'rgba(255,255,255,.06)' }, title: { display: !!c.y, text: c.y } } } }
    });
  }

  // ---------- mechanics ----------
  // each mechanic: (el, spec, api) -> { finish() } ; api: { rng, done(score, detail, summaryHTML), seeded }
  const M = {};

  // SLIDERS: tune parameters of a model; score against the best setting found by grid search
  M.sliders = (el, sp, api) => {
    const vals = {}; sp.controls.forEach(c => vals[c.id] = c.value);
    const ctx = sp.setup ? sp.setup(api.rng) : {};
    let tries = 0, last = null;
    el.innerHTML = `<div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:18px">
      <div class="card"><span class="kicker">${esc(sp.panel || 'Your decisions')}</span><div style="margin-top:12px" class="ctl"></div>
        ${sp.formula ? `<div class="formula" style="font-size:.85rem">${sp.formula}</div>` : ''}
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn btn-p run">▶ ${esc(sp.runLabel || 'Run it')}</button><button class="btn btn-gold lock" disabled>${esc(sp.lockLabel || 'Lock in this plan')}</button></div>
        <p class="tiny tries" style="margin-top:10px">Plans tried: 0</p></div>
      <div class="card"><span class="kicker">Result</span><div class="kpis res" style="margin-top:12px"><p class="tiny">Set your decisions and press run.</p></div>
        ${sp.chart !== false ? '<div style="position:relative;height:270px;margin-top:14px"><canvas></canvas></div>' : ''}<p class="muted note" style="margin-top:12px"></p></div></div>`;
    const ctl = $('.ctl', el);
    ctl.innerHTML = sp.controls.map(c => c.options
      ? `<div class="field"><label class="tiny" for="${api.uid}_${c.id}">${esc(c.label)}</label><select id="${api.uid}_${c.id}">${c.options.map(o => `<option value="${esc(o[0])}"${o[0] == c.value ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select></div>`
      : `<div class="field"><label class="tiny" for="${api.uid}_${c.id}">${esc(c.label)}: <b id="${api.uid}_${c.id}_v"></b></label><input type="range" id="${api.uid}_${c.id}" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.value}"></div>`).join('');
    const read = () => sp.controls.forEach(c => { const e = document.getElementById(api.uid + '_' + c.id); vals[c.id] = c.options ? (isNaN(+e.value) ? e.value : +e.value) : +e.value; const v = document.getElementById(api.uid + '_' + c.id + '_v'); if (v) v.textContent = c.fmt ? c.fmt(vals[c.id]) : vals[c.id]; });
    ctl.addEventListener('input', read); read();
    const evalV = (v) => sp.model(v, ctx);
    // best by grid search
    const grids = sp.controls.map(c => c.options ? c.options.map(o => isNaN(+o[0]) ? o[0] : +o[0]) : (() => { const n = Math.min(c.grid || 9, Math.round((c.max - c.min) / (c.step || 1)) + 1); return Array.from({ length: n }, (_, i) => +(c.min + (c.max - c.min) * i / Math.max(1, n - 1)).toFixed(4)); })());
    let best = null;
    (function rec(i, cur) { if (i === grids.length) { const r = evalV(cur); if (r.valid !== false && (best == null || (sp.goal === 'max' ? r.metric > best : r.metric < best))) best = r.metric; return; } for (const g of grids[i]) { cur[sp.controls[i].id] = g; rec(i + 1, cur); } })(0, {});
    const run = () => {
      read(); tries++; last = { v: { ...vals }, r: evalV(vals) };
      $('.tries', el).textContent = 'Plans tried: ' + tries;
      $('.res', el).innerHTML = kpiHTML(last.r.kpis);
      if (last.r.chart && $('canvas', el)) chart($('canvas', el), last.r.chart);
      $('.note', el).innerHTML = last.r.note || '';
      $('.lock', el).disabled = last.r.valid === false;
    };
    $('.run', el).onclick = run;
    const finish = () => {
      if (!last) run();
      const r = last.r; if (r.valid === false) return api.done(0, 'invalid plan', '<p class="muted">Your plan broke a constraint, so it scores 0.</p>');
      const fl = sp.floorRatio ? best * sp.floorRatio : (sp.floor || 0); const score = sp.goal === 'max' ? clamp(Math.round(100 * (r.metric - fl) / Math.max(best - fl, 1e-9)), 0, 100) : clamp(Math.round(100 * Math.pow(best / Math.max(r.metric, 1e-9), sp.sharp || 2)), 0, 100);
      const detail = sp.controls.map(c => c.id + '=' + last.v[c.id]).join(', ') + '; ' + (sp.metricName || 'metric') + ' ' + fmt(r.metric, 1) + ' vs best ' + fmt(best, 1) + '; tries ' + tries;
      api.done(score, detail, kpiHTML([['Your score', score + ' / 100'], ['Your ' + (sp.metricName || 'result'), fmt(r.metric, sp.metricDp || 0)], ['Best possible', fmt(best, sp.metricDp || 0)], ['Plans tried', tries]]));
    };
    $('.lock', el).onclick = finish;
    return { finish };
  };

  // SORT: place each item in the right bucket; feedback explains why
  M.sort = (el, sp, api) => {
    const items = sp.items.map((x, i) => ({ ...x, i })).sort(() => api.rng() - .5).slice(0, sp.pick || sp.items.length);
    const pick = {};
    el.innerHTML = `<div class="card"><span class="kicker">${esc(sp.panel || 'Classify each case')}</span>
      <div style="display:grid;gap:10px;margin-top:14px" class="its">${items.map(x => `<div class="quiz-q" data-i="${x.i}"><b>${esc(x.t)}</b>
        <div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${sp.buckets.map(b => `<button class="opt" data-b="${esc(b.id)}">${esc(b.label)}</button>`).join('')}</div><p class="tiny fb" style="margin-top:8px"></p></div>`).join('')}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;flex-wrap:wrap"><span class="tiny cnt">0 of ${items.length} answered</span><button class="btn btn-gold chk" disabled>Check my answers</button></div></div>`;
    el.querySelectorAll('.quiz-q').forEach(q => q.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (q._locked) return; q.querySelectorAll('.opt').forEach(o => o.style.borderColor = ''); b.style.borderColor = 'var(--sky)'; pick[q.dataset.i] = b.dataset.b;
      const n = Object.keys(pick).length; $('.cnt', el).textContent = n + ' of ' + items.length + ' answered'; $('.chk', el).disabled = n < items.length;
    }));
    const finish = () => {
      let ok = 0;
      el.querySelectorAll('.quiz-q').forEach(q => {
        q._locked = true; const x = sp.items[q.dataset.i], mine = pick[q.dataset.i];
        q.querySelectorAll('.opt').forEach(o => { if (o.dataset.b === x.b) o.classList.add('ok'); else if (o.dataset.b === mine) o.classList.add('no'); });
        if (mine === x.b) ok++;
        $('.fb', q).textContent = (mine === x.b ? 'Correct. ' : 'Not quite. ') + (x.why || '');
      });
      const score = Math.round(ok / items.length * 100);
      $('.chk', el).disabled = true;
      api.done(score, ok + ' of ' + items.length + ' correct', kpiHTML([['Your score', score + ' / 100'], ['Correct', ok + ' of ' + items.length]]));
    };
    $('.chk', el).onclick = finish;
    return { finish };
  };

  // CHOICE: a sequence of decision rounds; each option moves KPIs
  M.choice = (el, sp, api) => {
    const st = { ...sp.start }; let r = 0; const log = [];
    const rounds = (typeof sp.rounds === 'function' ? sp.rounds(api.rng) : sp.rounds).map(R => ({ ...R, options: R.options.map(o => o).sort(() => api.rng() - .5) }));
    const kp = () => kpiHTML(sp.kpis.map(k => [k.label, (k.prefix || '') + fmt(st[k.key], k.dp || 0) + (k.suffix || '')]));
    el.innerHTML = `<div class="kpis kp" style="margin-bottom:14px"></div><div class="card rd"></div><div class="card lg" style="margin-top:14px;display:none"><span class="kicker">Your decision log</span><ol class="tiny" style="margin:10px 0 0 18px;display:grid;gap:6px"></ol></div>`;
    const draw = () => {
      $('.kp', el).innerHTML = kp();
      if (r >= rounds.length) return end();
      const R = rounds[r];
      $('.rd', el).innerHTML = `<span class="kicker">Decision ${r + 1} of ${rounds.length}${R.when ? ' · ' + esc(R.when) : ''}</span><h3 style="margin:8px 0 8px">${esc(R.title)}</h3><p class="muted" style="margin-bottom:14px">${R.text}</p>
        <div class="opts">${R.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.t)}</button>`).join('')}</div><div class="fbk" style="margin-top:12px"></div>`;
      $('.rd', el).querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (b.parentNode._done) return; b.parentNode._done = 1;
        const o = R.options[+b.dataset.i];
        Object.entries(o.fx || {}).forEach(([k, v]) => st[k] = (st[k] || 0) + (typeof v === 'function' ? v(st, api.rng) : v));
        if (sp.after) sp.after(st);
        b.classList.add(o.good === false ? 'no' : o.good ? 'ok' : 'ok');
        log.push(R.title + ': ' + o.t); const li = document.createElement('li'); li.textContent = R.title + ': ' + o.t; $('.lg ol', el).appendChild(li); $('.lg', el).style.display = '';
        $('.fbk', el).innerHTML = `<div class="hint">${o.note || ''}</div><button class="btn btn-p nx" style="margin-top:12px">${r + 1 < rounds.length ? 'Next decision →' : 'See the result →'}</button>`;
        $('.kp', el).innerHTML = kp();
        $('.nx', el).onclick = () => { r++; draw(); };
      });
    };
    const end = () => {
      const score = clamp(Math.round(sp.score(st)), 0, 100);
      $('.rd', el).innerHTML = `<span class="kicker">All decisions made</span><p class="muted" style="margin-top:8px">${sp.summary ? sp.summary(st) : ''}</p>`;
      api.done(score, log.map((x, i) => (i + 1) + ') ' + x).join(' | ').slice(0, 290), kpiHTML([['Your score', score + ' / 100']]) );
    };
    const finish = () => { while (r < rounds.length) { const R = rounds[r]; const o = R.options[R.options.length - 1]; Object.entries(o.fx || {}).forEach(([k, v]) => st[k] = (st[k] || 0) + (typeof v === 'function' ? v(st, api.rng) : v)); log.push(R.title + ': (timed out) ' + o.t); r++; } draw(); };
    draw();
    return { finish };
  };

  // ALLOCATE: choose projects or levers within a budget; score against the best feasible set
  M.allocate = (el, sp, api) => {
    const items = typeof sp.items === 'function' ? sp.items(api.rng) : sp.items;
    const sel = items.map(() => 0);
    el.innerHTML = `<div class="grid" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px">
      <div class="card"><span class="kicker">${esc(sp.panel || 'Choose within budget')}</span><div style="display:grid;gap:10px;margin-top:12px">${items.map((x, i) => `
        <label class="term" style="display:flex;gap:12px;align-items:flex-start;cursor:pointer"><input type="checkbox" data-i="${i}" style="width:22px;height:22px;margin-top:2px;accent-color:var(--teal)">
        <span><b>${esc(x.t)}</b><br><span class="tiny" style="color:var(--ink-2)">${esc(x.d || '')}</span><br><span class="chip" style="margin-top:6px">${esc(sp.costLabel || 'Cost')} ${fmt(x.cost)} ${esc(sp.unit || '')}</span>${(x.tags || []).map(t => ` <span class="chip">${esc(t)}</span>`).join('')}</span></label>`).join('')}</div></div>
      <div class="card"><span class="kicker">Your portfolio</span><div class="kpis res" style="margin-top:12px;grid-template-columns:repeat(2,1fr)"></div><p class="muted note" style="margin-top:12px"></p>
        <button class="btn btn-gold lock" style="margin-top:14px">Lock in my portfolio</button></div></div>`;
    const evalS = (s) => { const cost = s.reduce((a, v, i) => a + v * items[i].cost, 0); const r = sp.model(s, items); return { ...r, cost, valid: cost <= sp.budget && r.valid !== false }; };
    const upd = () => { const r = evalS(sel); $('.res', el).innerHTML = kpiHTML([[(sp.costLabel || 'Cost') + ' used', fmt(r.cost) + ' / ' + fmt(sp.budget)], ...r.kpis]); $('.note', el).innerHTML = (r.cost > sp.budget ? '<b style="color:var(--coral)">Over budget.</b> ' : '') + (r.note || ''); $('.lock', el).disabled = !r.valid; };
    el.querySelectorAll('input[type=checkbox]').forEach(c => c.onchange = () => { sel[+c.dataset.i] = c.checked ? 1 : 0; upd(); });
    upd();
    let best = -Infinity; const n = items.length;
    for (let m = 0; m < (1 << n); m++) { const s = items.map((_, i) => (m >> i) & 1); const r = evalS(s); if (r.valid && r.metric > best) best = r.metric; }
    const finish = () => {
      const r = evalS(sel); const score = r.valid ? clamp(Math.round(100 * Math.pow(Math.max(0, r.metric) / Math.max(best, 1e-9), sp.sharp || 1)), 0, 100) : 0;
      el.querySelectorAll('input').forEach(c => c.disabled = true); $('.lock', el).disabled = true;
      api.done(score, 'chose ' + items.filter((_, i) => sel[i]).map(x => x.t).join('; ').slice(0, 200) + '; value ' + fmt(r.metric, 1) + ' vs best ' + fmt(best, 1),
        kpiHTML([['Your score', score + ' / 100'], [sp.metricName || 'Value', fmt(r.metric, 1)], ['Best possible', fmt(best, 1)]]));
    };
    $('.lock', el).onclick = finish;
    return { finish };
  };

  // SEQUENCE: put steps in the right order
  M.sequence = (el, sp, api) => {
    const order = sp.steps.map((_, i) => i).sort(() => api.rng() - .5);
    el.innerHTML = `<div class="card"><span class="kicker">${esc(sp.panel || 'Put the steps in order')}</span><p class="tiny" style="margin:6px 0 12px">Use the arrows to move a step up or down.</p><div class="lst" style="display:grid;gap:8px"></div>
      <button class="btn btn-gold chk" style="margin-top:14px">Check my order</button></div>`;
    let locked = false;
    const draw = () => { $('.lst', el).innerHTML = order.map((k, p) => `<div class="term" style="display:flex;gap:10px;align-items:center"><span class="chip">${p + 1}</span><span style="flex:1">${esc(sp.steps[k].t)}</span>
      <button class="btn btn-g up" data-p="${p}" style="padding:6px 12px" aria-label="Move up">↑</button><button class="btn btn-g dn" data-p="${p}" style="padding:6px 12px" aria-label="Move down">↓</button></div>`).join('');
      el.querySelectorAll('.up').forEach(b => b.onclick = () => { if (locked) return; const p = +b.dataset.p; if (p > 0) { [order[p - 1], order[p]] = [order[p], order[p - 1]]; draw(); } });
      el.querySelectorAll('.dn').forEach(b => b.onclick = () => { if (locked) return; const p = +b.dataset.p; if (p < order.length - 1) { [order[p + 1], order[p]] = [order[p], order[p + 1]]; draw(); } }); };
    draw();
    const finish = () => {
      locked = true; let ok = 0, tot = 0;
      for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) { tot++; if (order[i] < order[j]) ok++; }
      const score = Math.round(ok / tot * 100);
      $('.lst', el).innerHTML = sp.steps.map((s, k) => `<div class="term"><b>${k + 1}. ${esc(s.t)}</b>${s.why ? '<br><span class="tiny" style="color:var(--ink-2)">' + esc(s.why) + '</span>' : ''}</div>`).join('');
      $('.chk', el).disabled = true;
      api.done(score, ok + ' of ' + tot + ' pairs in the right order', kpiHTML([['Your score', score + ' / 100'], ['Pairs in order', ok + ' of ' + tot]]) + '<p class="tiny" style="margin-top:10px">The list now shows the recommended order with reasons.</p>');
    };
    $('.chk', el).onclick = finish;
    return { finish };
  };

  // MAP: choose sites on a map of markets; model returns cost; score against the best set of sites
  M.map = (el, sp, api) => {
    const D = sp.setup ? sp.setup(api.rng) : sp;
    const on = new Set(D.start || []);
    el.innerHTML = `<div class="grid" style="grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px">
      <div class="card"><span class="kicker">${esc(sp.panel || 'Tap sites to open or close them')}</span><svg viewBox="0 0 100 ${D.h || 100}" style="width:100%;margin-top:10px;background:rgba(255,255,255,.03);border-radius:12px" class="mp"></svg>
        <p class="tiny" style="margin-top:8px">${esc(sp.legend || 'Circles are markets (size = demand). Squares are candidate sites. Lit squares are open.')}</p></div>
      <div class="card"><span class="kicker">Network result</span><div class="kpis res" style="margin-top:12px;grid-template-columns:repeat(2,1fr)"></div><p class="muted note" style="margin-top:10px"></p>
        <button class="btn btn-gold lock" style="margin-top:14px">Lock in my network</button></div></div>`;
    const svg = $('.mp', el);
    const draw = () => {
      const r = sp.model([...on], D);
      const lines = (r.assign || []).map(([m, s]) => `<line x1="${D.markets[m].x}" y1="${D.markets[m].y}" x2="${D.sites[s].x}" y2="${D.sites[s].y}" stroke="rgba(25,195,178,.45)" stroke-width=".4"/>`).join('');
      svg.innerHTML = (D.outline || '') + lines +
        D.markets.map(m => `<circle cx="${m.x}" cy="${m.y}" r="${1.2 + Math.sqrt(m.vol) * .5}" fill="rgba(245,183,46,.55)"/><text x="${m.x}" y="${m.y - 2.6}" font-size="2.4" fill="#a9b8d0" text-anchor="middle">${esc(m.name)}</text>`).join('') +
        D.sites.map((s, i) => `<g data-i="${i}" style="cursor:pointer"><rect x="${s.x - 2.2}" y="${s.y - 2.2}" width="4.4" height="4.4" rx="1" fill="${on.has(i) ? '#19c3b2' : 'rgba(255,255,255,.12)'}" stroke="${on.has(i) ? '#e9f0fb' : '#6f82a3'}" stroke-width=".4"/><text x="${s.x}" y="${s.y + 5.4}" font-size="2.3" fill="${on.has(i) ? '#e9f0fb' : '#6f82a3'}" text-anchor="middle">${esc(s.name)}</text></g>`).join('');
      svg.querySelectorAll('g[data-i]').forEach(g => g.onclick = () => { if (svg._locked) return; const i = +g.dataset.i; on.has(i) ? on.delete(i) : on.add(i); draw(); });
      $('.res', el).innerHTML = kpiHTML(r.kpis); $('.note', el).innerHTML = r.note || '';
      $('.lock', el).disabled = !on.size || r.valid === false;
    };
    draw();
    let best = Infinity; const n = D.sites.length;
    for (let m = 1; m < (1 << n); m++) { const s = []; for (let i = 0; i < n; i++) if ((m >> i) & 1) s.push(i); if (sp.maxSites && s.length > sp.maxSites) continue; const r = sp.model(s, D); if (r.valid !== false && r.metric < best) best = r.metric; }
    const finish = () => {
      svg._locked = true; const r = sp.model([...on], D); const score = on.size && r.valid !== false ? clamp(Math.round(100 * Math.pow(best / r.metric, sp.sharp || 2)), 0, 100) : 0;
      $('.lock', el).disabled = true;
      api.done(score, 'sites ' + [...on].map(i => D.sites[i].name).join(', ') + '; cost ' + fmt(r.metric, 1) + ' vs best ' + fmt(best, 1), kpiHTML([['Your score', score + ' / 100'], [sp.metricName || 'Total cost', fmt(r.metric, 1)], ['Best network', fmt(best, 1)]]));
    };
    $('.lock', el).onclick = finish;
    return { finish };
  };

  // ROUNDS: period-by-period decisions with a state model (custom per simulation)
  M.rounds = (el, sp, api) => sp.mount(el, api, { chart, kpiHTML, fmt, esc, clamp });

  // ---------- page ----------
  function run(cfg) {
    const SIM = cfg.id; const prog = LAB.progress(SIM);
    LAB.header(cfg.courseKey); LAB.footer();
    LAB.initSim({ simId: SIM, course: cfg.course, module: cfg.module, co: cfg.co, sim: cfg.title });
    const main = document.querySelector('main');
    const hubName = (LAB.COURSES[cfg.courseKey] || {}).title || 'Course';
    const modNo = (LAB.MODULE_OF[SIM] || cfg.module).replace('M', '');
    const C = cfg.concept;
    main.innerHTML = `
    <section class="sim-hero"><div class="wrap">
      <div class="crumb"><a href="../../">Home</a><span>/</span><a href="../">${hubName}</a><span>/</span><span>Module ${cfg.module.replace('M', '')}</span></div>
      <div class="sec-head" style="margin-bottom:0;align-items:center"><div style="display:flex;gap:16px;align-items:center">
        <div class="badge" style="background:rgba(25,195,178,.15);border:1px solid rgba(25,195,178,.5);font-size:1.8rem">${cfg.icon}</div>
        <div><span class="kicker">${hubName} · Module ${modNo}</span><h1 style="font-size:clamp(1.7rem,4vw,2.6rem);margin-top:6px">${esc(cfg.title)}</h1><p class="muted">${cfg.tagline}</p></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip">Bloom ${esc(cfg.bloom)}</span><span class="chip">About ${cfg.minutes || 60} min</span><span class="chip t">Live</span></div></div></div></section>
    <nav class="tabs"><div class="wrap tabbar"></div></nav>
    <div class="wrap" style="padding-top:26px">
      <section class="panel" data-tab="concept" style="padding:0">
        <div class="flowbox" hidden></div>
        <div class="concept-grid">
          <div class="card"><span class="kicker">The idea in one minute</span><h2 style="margin:10px 0 12px">${C.idea.title}</h2>${C.idea.html}</div>
          <div style="display:grid;gap:18px;align-content:start">
            ${C.formula ? `<div class="card"><span class="kicker">${esc(C.formula.kicker || 'Measure it')}</span><div class="formula" style="margin-top:12px">${C.formula.f}</div><p class="tiny" style="margin-top:10px">${C.formula.note || ''}</p></div>` : ''}
            <div class="card"><span class="kicker">Key terms</span><div style="display:grid;gap:8px;margin-top:12px">${C.terms.map(([t, d]) => `<div class="term"><b>${t}</b>: ${d}</div>`).join('')}</div></div>
          </div></div>
        ${C.cases ? `<div class="card" style="margin-top:18px"><span class="kicker">It happened for real</span><h3 style="margin:8px 0 14px">${esc(C.casesTitle || 'Real companies, real decisions')}</h3>
          <div class="grid g3">${C.cases.map(([t, d]) => `<div class="term"><b>${t}.</b> ${d}</div>`).join('')}</div>${C.sources ? `<p class="tiny" style="margin-top:12px">Sources: ${C.sources}. Game numbers are simplified for learning.</p>` : ''}</div>` : ''}
        ${(C.extra || []).map(x => `<div class="card" style="margin-top:18px"><span class="kicker">${esc(x.kicker)}</span><h3 style="margin:8px 0 14px">${x.title}</h3>${x.html || `<div class="grid ${x.cols === 2 ? 'g2' : 'g3'}">${x.items.map(([b, t]) => `<div class="term"><b>${b}.</b> ${t}</div>`).join('')}</div>`}</div>`).join('')}
        <div class="card skillcard" style="margin-top:18px;display:none"></div>
        <div class="card" style="margin-top:18px"><div class="sec-head" style="margin-bottom:12px"><div><span class="kicker">Entry check</span><h3 style="margin-top:6px">Answer all three correctly to unlock Mission 1</h3></div><span class="chip qsc">0 of 3</span></div><div class="quiz"></div></div>
      </section>
      ${['m1', 'm2', 'm3', 'ch'].map((k, i) => { const X = k === 'ch' ? cfg.challenge : cfg.missions[i]; const [b, col, rgb] = BADGE[k];
        return `<section class="panel" data-tab="${k}" style="padding:0">
          <div class="mission-head"><div class="badge" style="background:rgba(${rgb},.15);color:${col};border:1px solid rgba(${rgb},.45)">${b}</div>
          <div style="flex:1;min-width:240px"><span class="kicker">${k === 'ch' ? 'Challenge' : 'Mission ' + (i + 1)} · ${esc(X.level)}</span><h2 style="margin-top:6px">${esc(X.title)}</h2><p class="muted">${X.brief}</p></div></div>
          ${k === 'ch' ? `<div class="kpis" style="margin-bottom:14px"><div class="kpi"><b class="tmr">${X.minutes || 15}:00</b><span>Time left</span></div><div class="kpi"><b>${esc(LAB.state.profile.team || 'Not set')}</b><span>Team code (sets your own numbers)</span></div><div class="kpi"><b class="att">${(prog.att || {}).ch || 0}</b><span>Attempts so far</span></div><div class="kpi"><b>100</b><span>Maximum score</span></div></div>
            <div class="card mpbar" style="margin-bottom:14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="seg mpseg" style="min-width:220px"><button data-m="solo">👤 Solo</button><button data-m="multi">👥 Multiplayer</button></div><div class="tiny mpinfo" style="flex:1;min-width:220px"></div></div>
            <div class="card start" style="text-align:center;padding:30px"><h3>The clock starts when you press start.</h3><p class="muted" style="margin:10px auto 16px;max-width:560px">Your team code gives you your own numbers. Your score is saved automatically (and shared with your faculty if you joined a class). You may try again; each attempt is recorded.</p><button class="btn btn-p go">Start the Challenge</button></div>` : ''}
          ${X.hint ? `<div class="hint" style="margin-bottom:14px">${X.hint}</div>` : ''}
          <div class="body"></div><div class="card dn" style="display:none;margin-top:18px"></div></section>`; }).join('')}
      <section class="panel" data-tab="rf" style="padding:0">
        <div class="mission-head"><div class="badge" style="background:rgba(139,123,255,.15);color:var(--violet);border:1px solid rgba(139,123,255,.45)">✎</div>
        <div><span class="kicker">Reflect · Evaluate and Create</span><h2 style="margin-top:6px">${esc(cfg.reflect.title || 'What did you learn?')}</h2><p class="muted">${cfg.reflect.intro || 'Compare your missions, then apply the idea to a real Indian business.'}</p></div></div>
        <div class="card"><span class="kicker">Your results</span><div class="kpis rfs" style="margin-top:12px"></div></div>
        <div class="grid" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px;margin-top:18px">
          <div class="card"><span class="kicker">Write your reflection (150 to 250 words)</span>
            <ol style="margin:12px 0 12px 18px;color:var(--ink-2);display:grid;gap:6px;font-size:.95rem">${cfg.reflect.prompts.map(p => `<li>${p}</li>`).join('')}</ol>
            <div class="field"><textarea class="rft" placeholder="Write in your own words. If you joined a class, your faculty will read this."></textarea></div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span class="tiny rfc">0 words</span><button class="btn btn-p rfsend" disabled>Submit reflection</button></div></div>
          <div class="card"><span class="kicker">How it is assessed (rubric)</span><div class="scroll" style="margin-top:10px"><table style="width:100%;border-collapse:collapse;font-size:.82rem" class="rub"></table></div>
            ${cfg.reflect.next ? `<div class="callout tiny" style="margin-top:14px">${cfg.reflect.next}</div>` : ''}</div></div>
      </section>
    </div>`;

    const unlocked = (k) => k === 'concept' || prog.done.concept;
    const drawTabs = (active) => {
      const bar = $('.tabbar'); bar.innerHTML = '';
      TABS.forEach(([k, label], i) => { const b = document.createElement('button');
        b.className = 'tab' + (k === active ? ' on' : '') + (prog.done[k] ? ' done' : '') + (unlocked(k) ? '' : ' lock');
        b.innerHTML = `<span class="st">${prog.done[k] ? '✓' : unlocked(k) ? i + 1 : '🔒'}</span>${label}`;
        b.onclick = () => { if (!unlocked(k)) return LAB.toast('Pass the Concept Clarity check first'); show(k); }; bar.appendChild(b); });
    };
    const mounted = {};
    function show(k) {
      document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.dataset.tab === k));
      drawTabs(k); window.scrollTo({ top: $('.tabs').offsetTop - 62, behavior: 'smooth' });
      if (!mounted[k]) { mounted[k] = 1; if (['m1', 'm2', 'm3'].includes(k)) mountMission(k); if (k === 'ch') mountChallenge(); if (k === 'rf') mountReflect(); }
    }
    const rngFor = (tab, att) => LAB.rng((LAB.state.profile.team || LAB.state.profile.roll || 'guest') + '|' + SIM + '|' + tab + '|' + (att || 0));
    const NEXT = { m1: 'm2', m2: 'm3', m3: 'ch', ch: 'rf' };
    const NEXTL = { m2: 'Mission 2', m3: 'Mission 3', ch: 'the Challenge', rf: 'Reflect' };

    function mountMission(k) {
      const i = +k[1] - 1, X = cfg.missions[i], P = document.querySelector(`.panel[data-tab="${k}"]`);
      const api = { uid: SIM.replace(/\W/g, '') + k, rng: rngFor(k), done: (score, detail, html) => {
        LAB.markDone(SIM, k, score); drawTabs(k);
        const box = $('.dn', P); box.style.display = 'block';
        box.innerHTML = `<span class="kicker">${esc('Mission ' + (i + 1))} debrief</span><h2 style="margin:8px 0 14px">${esc(X.debriefTitle || 'What this mission showed')}</h2><div class="kpis">${html}</div>
          <p class="muted" style="margin-top:14px">${X.debrief || ''}</p>
          <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-gold snd">Save my result</button><button class="btn btn-p nxt">Go to ${NEXTL[NEXT[k]]} →</button></div>`;
        $('.snd', box).onclick = (e) => { e.target.disabled = true; LAB.submit({ bloom: X.bloom || cfg.bloom, mission: 'Mission ' + (i + 1), score, max: 100, attempt: 1, detail }); };
        $('.nxt', box).onclick = () => show(NEXT[k]);
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } };
      M[X.type]($('.body', P), X, api);
    }

    let MP = null;   // multiplayer context for the challenge: { kind, key, title }
    function mountChallenge() {
      const X = cfg.challenge, P = document.querySelector('.panel[data-tab="ch"]');
      const info = $('.mpinfo', P), seg = $('.mpseg', P), multi = LAB.mode() === 'multi';
      seg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.m === LAB.mode()); b.onclick = () => { if (b.dataset.m === LAB.mode()) return; LAB.setMode(b.dataset.m); location.reload(); }; });
      if (!multi) info.innerHTML = 'Solo: your team code gives you your own numbers. Switch to <b>Multiplayer</b> to play the same numbers as your class or the whole lab and appear on a leaderboard.';
      else { info.textContent = 'Finding your contest...'; LAB.contestFor(SIM).then(c => { MP = c;
        info.innerHTML = (c.kind === 'class' ? `<b>Class contest: ${esc(c.title)}.</b> Every team in your class gets the same numbers.` : `<b>${esc(c.title)}.</b> Everyone in the lab plays the same numbers this week.`) +
          (LAB.isMember() ? '' : ' Register free to appear on the leaderboard.') + ` <a href="${LAB.boardUrl(c.key)}" target="_blank" rel="noopener" style="color:var(--teal);text-decoration:underline">Live leaderboard →</a>`;
        $('.start p', P).textContent = 'Multiplayer: everyone in this contest gets the same numbers. Your best score counts on the leaderboard. You may try again; each attempt is recorded.'; }); }
      $('.go', P).onclick = () => {
        prog.att = prog.att || {}; const att = (prog.att.ch || 0); const t0 = Date.now(); let fin = false, ctl = null;
        $('.start', P).style.display = 'none'; $('.dn', P).style.display = 'none';
        const tmr = setInterval(() => { const left = Math.max(0, (X.minutes || 15) * 60 - Math.round((Date.now() - t0) / 1000)); $('.tmr', P).textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if (!left && ctl && !fin) ctl.finish(); }, 1000);
        const mp = LAB.mode() === 'multi' ? MP : null;
        const api = { uid: SIM.replace(/\W/g, '') + 'ch' + att, rng: mp ? LAB.rng(mp.key + '|' + SIM) : rngFor('ch', att), seeded: true, done: (score, detail, html) => {
          if (fin) return; fin = true; clearInterval(tmr);
          prog.att.ch = att + 1; LAB.save(LAB.state); $('.att', P).textContent = prog.att.ch;
          LAB.markDone(SIM, 'ch', score); drawTabs('ch');
          const mins = Math.round((Date.now() - t0) / 6000) / 10;
          LAB.submit({ bloom: X.bloom || 'L5', mission: 'Challenge', score, max: 100, attempt: att + 1, minutes: mins, detail: (mp ? mp.key + ' ' : '') + (detail || '') }); if (mp && LAB.isMember()) LAB.teamPlay('plays');
          const box = $('.dn', P); box.style.display = 'block';
          box.innerHTML = `<span class="kicker">Challenge result</span><h2 style="margin:8px 0 14px">Score ${score} / 100</h2><div class="kpis">${html}</div>
            <p class="muted" style="margin-top:14px">${X.debrief || ''}</p><p class="tiny" style="margin-top:8px">Your score is saved to your record. Time used: ${mins} min.</p>
            <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">${mp ? `<a class="btn btn-gold" href="${LAB.boardUrl(mp.key)}" target="_blank" rel="noopener">🏆 See the leaderboard</a>` : ''}<button class="btn btn-g again">${mp ? 'Try again (same numbers)' : 'Try again with new numbers'}</button><button class="btn btn-p nxt">Go to Reflect →</button></div>`;
          $('.again', box).onclick = () => { $('.body', P).innerHTML = ''; box.style.display = 'none'; $('.start', P).style.display = ''; $('.tmr', P).textContent = (X.minutes || 15) + ':00'; };
          $('.nxt', box).onclick = () => show('rf');
          box.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } };
        ctl = M[X.type]($('.body', P), X, api);
      };
    }

    function mountReflect() {
      const P = document.querySelector('.panel[data-tab="rf"]'), sc = prog.scores || {};
      $('.rfs', P).innerHTML = kpiHTML([['Mission 1', sc.m1 != null ? sc.m1 : '-'], ['Mission 2', sc.m2 != null ? sc.m2 : '-'], ['Mission 3', sc.m3 != null ? sc.m3 : '-'], ['Challenge', sc.ch != null ? sc.ch : '-']]);
      const rub = [['Criterion', 'Excellent (4)', 'Good (3)', 'Developing (2)', 'Beginning (1)'], ...cfg.reflect.rubric];
      $('.rub', P).innerHTML = rub.map((r, i) => '<tr>' + r.map(c => i ? `<td style="padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top">${c}</td>` : `<th style="text-align:left;padding:8px 6px;color:var(--ink-3);font-size:.72rem;border-bottom:1px solid var(--line)">${c}</th>`).join('') + '</tr>').join('');
      const t = $('.rft', P), key = 'lscmsom.rf.' + SIM;
      try { t.value = localStorage.getItem(key) || ''; } catch (e) {}
      const count = () => { const n = (t.value.trim().match(/\S+/g) || []).length; $('.rfc', P).textContent = n + ' words' + (n < 150 ? ' (minimum 150)' : n > 250 ? ' (maximum 250)' : ''); $('.rfsend', P).disabled = n < 150 || n > 250; try { localStorage.setItem(key, t.value); } catch (e) {} return n; };
      t.addEventListener('input', count); count();
      $('.rfsend', P).onclick = async () => { const n = count(); const ok = await LAB.submit({ bloom: 'L6', mission: 'Reflect', score: '', max: '', attempt: 1, reflection: t.value.trim(), detail: n + ' words; missions ' + ['m1', 'm2', 'm3', 'ch'].map(k => sc[k] != null ? sc[k] : '-').join('/') });
        if (ok) { LAB.markDone(SIM, 'rf'); drawTabs('rf'); $('.rfsend', P).textContent = 'Submitted ✓'; $('.rfsend', P).disabled = true; } };
    }

    // quiz gate
    const Q = cfg.quiz.map((x, i) => { const r = LAB.rng('q' + SIM + i); const idx = x.o.map((_, j) => j).sort(() => r() - .5); return { q: x.q, o: idx.map(j => x.o[j]), a: idx.indexOf(x.a || 0) }; });
    const solved = new Set(), qz = $('.quiz');
    Q.forEach((x, i) => { const d = document.createElement('div'); d.className = 'quiz-q';
      d.innerHTML = `<b>${i + 1}. ${esc(x.q)}</b><div class="opts">${x.o.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div><p class="tiny fb" style="margin-top:8px"></p>`;
      d.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (solved.has(i)) return; const ok = +b.dataset.j === x.a; b.classList.add(ok ? 'ok' : 'no');
        $('.fb', d).textContent = ok ? 'Correct.' : 'Not quite. Read the concept above and try another option.';
        if (ok) { solved.add(i); $('.qsc').textContent = solved.size + ' of 3'; }
        if (solved.size === Q.length) { LAB.markDone(SIM, 'concept'); LAB.toast('Mission 1 unlocked'); drawTabs('concept'); setTimeout(() => show('m1'), 900); } });
      qz.appendChild(d); });
    if (prog.done.concept) $('.qsc').textContent = 'Passed';
    window.SIMSHOW = show;
    show(prog.done.concept ? 'm1' : 'concept');
    // step-through animated diagram for this simulation's core idea
    (function () { const box = document.querySelector('.flowbox'); if (!box) return; const go = () => window.FLOW.mount(box, SIM, LAB.ROOT);
      if (window.FLOW) go(); else { const sc = document.createElement('script'); sc.src = LAB.ROOT + 'assets/js/flow.js'; sc.onload = go; document.head.appendChild(sc); } })();
    // skills this simulation builds, linked to the learner's competency profile
    LAB.loadSkills().then(K => { const t = K && K.tagsOf(SIM); const box = document.querySelector('.skillcard'); if (!t || !t.length || !box) return;
      const comp = (sid) => K.COMPETENCIES.find(c => c.id === K.SK[sid].comp);
      box.innerHTML = `<div class="sec-head" style="align-items:center"><div><span class="kicker">Skills you build here</span><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">${t.map(x => `<span class="chip" title="${esc(comp(x).t)}">${comp(x).ico} ${esc(K.SK[x].t)}</span>`).join('')}<span class="chip">🤝 Written decision justification</span></div></div><a class="btn btn-g" href="${LAB.ROOT}skills/">My skills profile →</a></div>`;
      box.style.display = ''; });
  }

  window.SIMKIT = { run, chart, kpiHTML, fmt, clamp, esc };
})();
