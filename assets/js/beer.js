/* Beer Game rounds 2 to 4 and Reflect. Engine shared by all rounds. */
(function () {
  const $ = (id) => document.getElementById(id);
  let CTX = null; // { SIM, show, drawTabs }

  // ---------- engine ----------
  // Four stages (0 = most downstream). Orders reach the stage above next week. Shipments take 2 weeks.
  function make(o) {
    const b = o.base;
    return { o, w: 0, curD: b, st: [0, 1, 2, 3].map(() => ({ inv: o.initInv != null ? o.initInv : b * 3, back: 0, ship: [b, b], inOrd: b, nextOrd: b, onOrder: b * 3, cost: 0 })),
      hist: { d: [], o: [[], [], [], []], f: [] } };
  }
  // inventory position = on hand + everything ordered but not yet received - backlog
const ipos = (G, s) => { const x = G.st[s]; return x.inv + x.onOrder - x.back; };
  // computer partners: blind ones react to the orders they see and forget the pipeline; visible ones follow real sales and count the pipeline
  function computerOrder(G, s, dem) {
    const b = G.o.base, x = G.st[s];
    if (G.o.partner === 'smooth') return Math.max(0, Math.round(dem + 0.25 * (4.5 * dem - ipos(G, s))));
    if (G.o.vis) { const dc = G.curD; return Math.max(0, Math.round(dc + 0.4 * (3 * dc + b - ipos(G, s)))); }
    return Math.max(0, Math.round(dem + 0.6 * (3.5 * b - (x.inv - x.back))));
  }
  function step(G, player) {
    const o = G.o, d = o.demand[G.w], st = G.st, orders = [];
    G.curD = d;
    st.forEach(x => { const r = x.ship.shift(); x.inv += r; x.onOrder -= r; });
    for (let s = 0; s < 4; s++) {
      const x = st[s], dem = s === 0 ? d : x.inOrd;
      const need = dem + x.back, sent = Math.min(x.inv, need); x.inv -= sent; x.back = need - sent;
      if (s > 0) st[s - 1].ship.push(sent);
      let ord = s === o.player ? (typeof player === 'function' ? player(G, s, dem) : player) : computerOrder(G, s, dem);
      ord = Math.max(0, Math.round(ord)); orders.push(ord); x.onOrder += ord;
      if (s < 3) st[s + 1].nextOrd = ord; else { const cap = o.cap ? o.cap(G.w) : Infinity, made = Math.min(ord, cap); x.ship.push(made); x.onOrder -= (ord - made); }
      x.cost += o.h * x.inv + o.b * x.back;
    }
    for (let s = 1; s < 4; s++) st[s].inOrd = st[s].nextOrd;
    G.hist.d.push(d); orders.forEach((v, s) => G.hist.o[s].push(v)); G.w++;
  }
  const chainCost = (G) => G.st.reduce((a, x) => a + x.cost, 0);
  const variance = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length; };
  const bullwhip = (G, s) => { const v = variance(G.hist.d); return v ? variance(G.hist.o[s]) / v : 0; };
  function runAll(o, player) { const G = make(o); while (G.w < o.demand.length) step(G, player); return G; }

  // forecasting used by Round 3 and the autopilot
  function forecast(hist, method, n, alpha) {
    if (!hist.length) return null;
    if (method === 'ma') { const k = Math.min(n, hist.length); return hist.slice(-k).reduce((a, b) => a + b, 0) / k; }
    let f = hist[0]; for (let i = 1; i < hist.length; i++) f = alpha * hist[i] + (1 - alpha) * f; return f;
  }
  // order-up-to player with forecast; returns a function usable by step()
  function policyPlayer(method, n, alpha, z, base, log) {
    const L = 4; const errs = []; let lastF = null; // 3 weeks pipeline plus 1 week review
    return (G, s) => {
      const h = G.hist.d.concat([G.curD]);
      if (lastF != null) errs.push(G.curD - lastF);
      const f = forecast(h, method, n, alpha);
      const sigma = Math.max(base * 0.15, errs.length > 1 ? Math.sqrt(variance(errs)) : base * 0.25);
      const target = f * L + z * sigma * Math.sqrt(L);
      lastF = f; if (log) log.push(f);
      return Math.max(0, f + (target - ipos(G, s)) / 3); // smoothed order-up-to: close one third of the gap each week
    };
  }

  // seeded demand patterns (new hidden demand per round and per team)
  const seed = (tag) => LAB.rng((LAB.state.profile.team || LAB.state.profile.roll || 'guest') + '|' + tag + '|' + (LAB.state._salt || ''));
  function steadyDemand(r, weeks, base) {
    const stepAt = 4 + Math.floor(r() * 6), lift = 1.3 + r() * 0.4;
    return Array.from({ length: weeks }, (_, w) => Math.max(0, Math.round((w >= stepAt ? base * lift : base) + (r() - 0.5) * base * 0.3)));
  }

  // ---------- shared UI helpers ----------
  const COLORS = ['#19c3b2', '#5aa9ff', '#8b7bff', '#ff6b5b'];
  function chart(canvas, names, G, extra) {
    if (canvas._c) canvas._c.destroy();
    Chart.defaults.color = document.documentElement.dataset.theme === 'light' ? '#3d4f6b' : '#a9b8d0'; Chart.defaults.font.family = 'Inter';
    const ds = [{ label: 'Real demand', data: G.hist.d, borderColor: '#f5b72e', borderWidth: 3, borderDash: [6, 4] },
      ...names.map((n, s) => ({ label: n + ' orders', data: G.hist.o[s], borderColor: COLORS[s], borderWidth: 2.2 })), ...(extra || [])];
    canvas._c = new Chart(canvas, { type: 'line', data: { labels: G.hist.d.map((_, i) => 'W' + (i + 1)), datasets: ds },
      options: { responsive: true, maintainAspectRatio: false, animation: { duration: 400 }, elements: { point: { radius: 2 }, line: { tension: .3 } },
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } },
        scales: { x: { grid: { color: document.documentElement.dataset.theme === 'light' ? 'rgba(10,26,51,.08)' : 'rgba(255,255,255,.06)' } }, y: { beginAtZero: true, grid: { color: document.documentElement.dataset.theme === 'light' ? 'rgba(10,26,51,.08)' : 'rgba(255,255,255,.06)' } } } } });
  }
  function chainView(el, G, names, icons, me, visible) {
    el.innerHTML = G.st.map((x, s) => {
      const show = visible || s === me;
      const val = show ? (x.back ? '-' + x.back : x.inv) : '?';
      return `<div class="node ${s === me ? 'me' : ''}"><div class="em">${icons[s]}</div><div class="tiny">${names[s]}${s === me ? ' (you)' : ''}</div>
        <div class="inv" style="color:${show && x.back ? 'var(--coral)' : 'var(--ink)'}">${val}</div>
        <div class="tiny">${show ? (x.back ? 'backlog' : 'on hand') + ' · in transit ' + (x.ship[0] + x.ship[1]) : 'not visible'}</div></div>`;
    }).join('');
  }
  function steppers() {
    document.querySelectorAll('[data-step]').forEach(b => { if (b._w) return; b._w = 1; b.onclick = () => { const i = $(b.dataset.for); i.value = Math.max(0, (+i.value || 0) + (+b.dataset.step)); }; });
  }
  const kpi = (pairs) => pairs.map(([a, b]) => `<div class="kpi"><b>${b}</b><span>${a}</span></div>`).join('');
  const scoreOf = (bench, cost, top = 100) => Math.max(0, Math.min(100, Math.round(top * bench / Math.max(cost, 1))));

  // ---------- Mission 2: Barilla, blind vs visible ----------
  const M2N = ['Grocery store', 'Distributor', 'Barilla depot', 'Barilla plant'], M2I = ['🛒', '🏬', '🚚', '🏭'];
  let M2 = null;
  function m2() {
    window._m2 = true; steppers();
    M2 = { run: 'A', res: {} };
    m2start();
    $('m2go').onclick = () => {
      step(M2.G, +$('m2ord').value || 0);
      m2draw();
      if (M2.G.w >= 20) m2end();
    };
  }
  function m2start() {
    const vis = M2.run === 'B', base = 8;
    const demand = steadyDemand(seed('m2' + M2.run), 20, base);
    M2.G = make({ base, demand, player: 1, h: 0.5, b: 1.0, vis });
    $('m2run').textContent = vis ? 'Run B · Visibility (JITD)' : 'Run A · Blind';
    $('m2hint').textContent = vis ? 'You can now see real store sales and every stage. A steady rule: order = store sales + (target 3 x sales - your inventory position) / 2.'
      : 'You see only the grocery store\'s orders. Watch out: the store also panics and batches. Count what is already on the way to you.';
    $('m2go').disabled = false; $('m2ord').value = base;
    m2draw();
  }
  function m2draw() {
    const G = M2.G, vis = G.o.vis, w = Math.min(G.w, 19);
    chainView($('m2chain'), G, M2N, M2I, 1, vis);
    $('m2wk').textContent = Math.min(G.w + 1, 20) + ' / 20';
    $('m2in').textContent = G.st[1].inOrd;
    $('m2pos').textContent = vis ? G.o.demand[w] : 'hidden';
    $('m2ipos').textContent = ipos(G, 1);
    $('m2cost').textContent = chainCost(G).toFixed(0);
    chart($('m2chart'), M2N, G);
  }
  function m2end() {
    const G = M2.G; $('m2go').disabled = true;
    const bench = chainCost(runAll({ ...G.o }, (g, s) => computerOrder(g, s, g.st[s].inOrd)));
    M2.res[M2.run] = { cost: chainCost(G), bench, bw: bullwhip(G, 3) };
    const box = $('m2done'); box.style.display = 'block';
    if (M2.run === 'A') {
      box.innerHTML = `<span class="kicker">Run A finished</span><h3 style="margin:8px 0 12px">Blind play: chain cost ${M2.res.A.cost.toFixed(0)}</h3>
        <p class="muted">Now replay as Barilla did with Just-in-Time Distribution. Everyone sees real store sales. The demand pattern is new, so memory will not help.</p>
        <button class="btn btn-p" id="m2b" style="margin-top:14px">Start Run B with visibility →</button>`;
      $('m2b').onclick = () => { box.style.display = 'none'; M2.run = 'B'; m2start(); window.scrollTo({ top: $('m2chain').offsetTop - 140, behavior: 'smooth' }); };
    } else {
      const A = M2.res.A, B = M2.res.B, score = scoreOf(B.bench, B.cost);
      const cut = A.cost ? Math.round((1 - B.cost / A.cost) * 100) : 0;
      LAB.markDone(CTX.SIM, 'm2', score); CTX.drawTabs('m2');
      box.innerHTML = `<span class="kicker">Mission 2 debrief</span><h2 style="margin:8px 0 14px">What visibility changed</h2>
        <div class="kpis">${kpi([['Chain cost, blind', A.cost.toFixed(0)], ['Chain cost, visible', B.cost.toFixed(0)], ['Plant bullwhip, blind', A.bw.toFixed(1)], ['Plant bullwhip, visible', B.bw.toFixed(1)]])}</div>
        <p class="muted" style="margin-top:14px">Sharing real sales ${cut > 0 ? 'cut the chain cost by about ' + cut + ' percent' : 'did not cut cost this time, which usually means orders still overreacted'}. This is the logic behind Barilla's JITD, Walmart's Retail Link and every ERP control tower. Visibility removes the delay in information. It does not remove human overreaction, which is why Round 3 hands ordering to a rule.</p>
        <div class="kpis" style="margin-top:12px;grid-template-columns:repeat(2,1fr)">${kpi([['Your Mission 2 score', score + ' / 100'], ['Benchmark chain cost (visible)', B.bench.toFixed(0)]])}</div>
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-gold" id="m2send">Save my result</button><button class="btn btn-p" id="m2next">Go to Mission 3 →</button></div>`;
      $('m2send').onclick = () => LAB.submit({ bloom: 'L4', mission: 'Mission 2', score, max: 100, attempt: 1, detail: 'blind ' + A.cost.toFixed(0) + ', visible ' + B.cost.toFixed(0) + ', benchmark ' + B.bench.toFixed(0) });
      $('m2next').onclick = () => CTX.show('m3');
    }
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- Mission 3: toilet paper panic, forecasting and policy ----------
  const M3N = ['Supermarket', 'Distributor', 'Regional depot', 'Paper mill'];
  let M3 = null;
  function m3demand() {
    const r = seed('m3'), base = 10, start = 5 + Math.floor(r() * 3);
    return { base, start, demand: Array.from({ length: 20 }, (_, w) => {
      let m = 1; if (w >= start && w < start + 3) m = 2.6 + r() * 0.8; else if (w >= start + 3 && w < start + 7) m = 0.55;
      return Math.max(0, Math.round(base * m + (r() - 0.5) * base * 0.2)); }) };
  }
  function m3opts() { const D = M3.D; return { base: D.base, initInv: D.base * 1.5, partner: 'smooth', demand: D.demand, player: 0, h: 0.5, b: 1.0, vis: false, cap: (w) => (w >= D.start + 1 && w < D.start + 7 ? Math.round(D.base * 1.3) : Infinity) }; }
  function m3sim(method, n, a, z, log) { return runAll(m3opts(), policyPlayer(method, n, a, z, M3.D.base, log)); }
  function m3() {
    window._m3 = true; M3 = { D: m3demand(), tries: 0, last: null };
    const upd = () => {
      const m = $('m3method').value; $('m3nBox').style.display = m === 'ma' ? '' : 'none'; $('m3aBox').style.display = m === 'es' ? '' : 'none';
      $('m3nV').textContent = $('m3n').value; $('m3aV').textContent = (+$('m3a').value).toFixed(2); $('m3zV').textContent = (+$('m3z').value).toFixed(2);
      const z = +$('m3z').value, sl = 0.5 * (1 + erf(z / Math.SQRT2)); $('m3sl').textContent = Math.round(sl * 100);
    };
    ['m3method', 'm3n', 'm3a', 'm3z'].forEach(id => $(id).addEventListener('input', upd)); upd();
    // best plan by grid search (benchmark)
    let best = Infinity;
    for (const z of [0, 0.5, 1, 1.5, 2, 2.5, 3]) { for (let n = 2; n <= 8; n++) best = Math.min(best, chainCost(m3sim('ma', n, 0, z))); for (const a of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) best = Math.min(best, chainCost(m3sim('es', 0, a, z))); }
    M3.best = best;
    $('m3kpis').innerHTML = '<p class="tiny">Set your plan and press Run the season.</p>';
    $('m3run').onclick = () => {
      const method = $('m3method').value, n = +$('m3n').value, a = +$('m3a').value, z = +$('m3z').value, log = [];
      const G = m3sim(method, n, a, z, log);
      const G2 = make(m3opts()); const pl = policyPlayer(method, n, a, z, M3.D.base); let short = 0, dem = 0;
      while (G2.w < 20) { const b0 = G2.st[0].back; step(G2, pl); dem += G2.hist.d[G2.w - 1]; short += Math.max(0, G2.st[0].back - b0); }
      const fill = dem ? Math.max(0, 1 - short / dem) : 1;
      const mape = log.length ? log.slice(0, -1).reduce((acc, f, i) => acc + Math.abs(G.hist.d[i + 1] - f) / Math.max(1, G.hist.d[i + 1]), 0) / (log.length - 1) * 100 : 0;
      M3.tries++; M3.last = { method, n, a, z, cost: chainCost(G), mine: G.st[0].cost, fill, mape };
      $('m3tries').textContent = 'Plans tried: ' + M3.tries;
      $('m3kpis').innerHTML = kpi([['Chain cost', M3.last.cost.toFixed(0)], ['Your fill rate', Math.round(fill * 100) + '%'], ['Forecast error (MAPE)', mape.toFixed(0) + '%'], ['Distributor bullwhip', bullwhip(G, 1).toFixed(1)]]);
      chart($('m3chart'), M3N, G, [{ label: 'Your forecast', data: log.map(v => Math.round(v * 10) / 10), borderColor: document.documentElement.dataset.theme === 'light' ? '#0b1a33' : '#e9f0fb', borderWidth: 1.5, borderDash: [2, 3] }]);
      $('m3lock').disabled = false;
    };
    $('m3lock').onclick = () => {
      const L = M3.last, score = scoreOf(M3.best, L.cost);
      LAB.markDone(CTX.SIM, 'm3', score); CTX.drawTabs('m3');
      const plan = L.method === 'ma' ? L.n + '-week moving average' : 'exponential smoothing, alpha ' + L.a.toFixed(2);
      const box = $('m3done'); box.style.display = 'block';
      box.innerHTML = `<span class="kicker">Mission 3 debrief</span><h2 style="margin:8px 0 14px">Your plan: ${plan}, z = ${L.z.toFixed(2)}</h2>
        <div class="kpis">${kpi([['Your score', score + ' / 100'], ['Your chain cost', L.cost.toFixed(0)], ['Best possible plan', M3.best.toFixed(0)], ['Plans tried', M3.tries]])}</div>
        <p class="muted" style="margin-top:14px">A fast-reacting forecast (short average or high alpha) chases the panic up and then overshoots when homes are full. A slow forecast misses the spike. Safety stock buys service, but every unit of z costs holding. In March 2020 retailers faced exactly this trade-off, and the mills could not add capacity fast. A rule does not panic, but it is only as good as the forecast and the limits you give it.</p>
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-gold" id="m3send">Save my result</button><button class="btn btn-p" id="m3next">Go to the Challenge →</button></div>`;
      $('m3send').onclick = () => LAB.submit({ bloom: 'L4', mission: 'Mission 3', score, max: 100, attempt: M3.tries, detail: plan + ', z ' + L.z + ', chain cost ' + L.cost.toFixed(0) + ' vs best ' + M3.best.toFixed(0) + ', fill ' + Math.round(L.fill * 100) + '%, MAPE ' + L.mape.toFixed(0) + '%' });
      $('m3next').onclick = () => CTX.show('ch');
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  }
  function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }

  // ---------- Challenge: chip shortage, autopilot and override ----------
  const CHN = ['Carmaker', 'Tier-1 supplier', 'Chip distributor', 'Foundry'], CHI = ['🚗', '⚙️', '🚚', '🔬'];
  let CH = null;
  function chScenario() {
    const r = seed('ch' + (LAB.progress(CTX.SIM).chAttempts || 0)), base = 10, crash = 3 + Math.floor(r() * 3), back = crash + 4 + Math.floor(r() * 2);
    const capFrom = back + 1, capTo = capFrom + 6 + Math.floor(r() * 3);
    const demand = Array.from({ length: 24 }, (_, w) => { let m = 1; if (w >= crash && w < back) m = 0.4; else if (w >= back) m = 1.45; return Math.max(0, Math.round(base * m + (r() - 0.5) * base * 0.2)); });
    return { base, crash, back, capFrom, capTo, demand };
  }
  // autopilot: exponential smoothing (alpha 0.3) with a smoothed order-up-to rule
  function autoOrder(G, s, base, d, pos) {
    const f = forecast(G.hist.d.concat([d]), 'es', 0, 0.3), L = 4, target = f * L + 1.0 * base * 0.25 * Math.sqrt(L);
    return Math.max(0, Math.round(f + (target - pos) / 3));
  }
  function chOpts(S) { return { base: S.base, initInv: S.base * 1.5, demand: S.demand, player: 0, h: 0.5, b: 2.0, vis: false, partner: 'smooth', cap: (w) => (w >= S.capFrom && w < S.capTo ? Math.round(S.base * 0.9) : Infinity) }; }
  function ch() {
    window._ch = true; steppers();
    $('chTeam').textContent = LAB.state.profile.team || 'Not set';
    $('chGo').onclick = chBegin;
  }
  function chBegin() {
    const S = chScenario();
    const autoG = runAll(chOpts(S), (G, s) => autoOrder(G, s, S.base, G.curD, ipos(G, s)));
    CH = { S, G: make(chOpts(S)), autoCost: chainCost(autoG), ov: 0, t0: Date.now(), done: false };
    $('chStart').style.display = 'none'; $('chPlay').style.display = 'block'; $('chDone').style.display = 'none';
    $('chOv').textContent = '0';
    CH.timer = setInterval(() => { const left = Math.max(0, 900 - Math.round((Date.now() - CH.t0) / 1000)); $('chTimer').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if (!left) chFinish(true); }, 1000);
    $('chAccept').onclick = () => chStep(null);
    $('chOverride').onclick = () => chStep(+$('chOrd').value || 0);
    chDraw();
  }
  function chRecommend() { // what the autopilot would order this week, without changing state
    const G = CH.G, d = CH.S.demand[G.w], x = G.st[0];
    const inv = x.inv + x.ship[0], need = d + x.back, sent = Math.min(inv, need);
    const pos = (inv - sent) + (x.onOrder - x.ship[0]) - (need - sent);
    return autoOrder(G, 0, CH.S.base, d, pos);
  }
  function chStep(mine) {
    if (CH.done) return;
    const rec = chRecommend();
    if (mine != null && mine !== rec) { CH.ov++; $('chOv').textContent = CH.ov; }
    step(CH.G, mine == null ? rec : mine);
    if (CH.G.w >= 24) return chFinish(false);
    chDraw();
  }
  function chDraw() {
    const G = CH.G, S = CH.S, w = G.w;
    chainView($('chChain'), G, CHN, CHI, 0, false);
    $('chWeek').textContent = (w + 1) + ' / 24';
    $('chDem').textContent = S.demand[w];
    const rec = chRecommend(); $('chRec').textContent = rec; $('chOrd').value = rec;
    $('chIpos').textContent = ipos(G, 0); $('chCost').textContent = chainCost(G).toFixed(0);
    const news = w === S.crash ? 'Lockdowns hit car showrooms. Dealers cancel orders.' : w === S.back ? 'Car demand is rebounding fast. Waiting lists are growing.' : w === S.capFrom - 2 ? 'Foundry warns: capacity is moving to laptops and phones. Supply will be capped from two weeks from now, for several weeks.' : w === S.capFrom ? 'Foundry supply is now capped.' : w === S.capTo ? 'Foundry capacity is back to normal.' : (w > S.capFrom && w < S.capTo ? 'Foundry supply is still capped.' : 'No major news this week.');
    $('chNews').textContent = news;
    chart($('chChart'), CHN, G);
  }
  function chFinish(timeout) {
    if (CH.done) return; CH.done = true; clearInterval(CH.timer);
    if (timeout) { while (CH.G.w < 24) step(CH.G, chRecommend()); }
    const G = CH.G, cost = chainCost(G), score = scoreOf(CH.autoCost, cost, 80), mins = Math.round((Date.now() - CH.t0) / 6000) / 10;
    const p = LAB.progress(CTX.SIM); p.chAttempts = (p.chAttempts || 0) + 1; LAB.save(LAB.state);
    LAB.markDone(CTX.SIM, 'ch', score); CTX.drawTabs('ch');
    chart($('chChart'), CHN, G);
    const box = $('chDone'); box.style.display = 'block';
    box.innerHTML = `<span class="kicker">Challenge result${timeout ? ' (time ran out, autopilot finished the weeks)' : ''}</span><h2 style="margin:8px 0 14px">Score ${score} / 100</h2>
      <div class="kpis">${kpi([['Your chain cost', cost.toFixed(0)], ['Autopilot alone', CH.autoCost.toFixed(0)], ['Your overrides', CH.ov], ['Time used', mins + ' min']])}</div>
      <p class="muted" style="margin-top:14px">Following the autopilot every week scores 80. Beating it scores more, and overriding badly scores less. In 2021 many buyers placed extra orders during the shortage. When capacity returned, those phantom orders became excess stock. Good overrides use information the rule cannot see, such as the foundry warning. Bad overrides are panic.</p>
      <p class="tiny" style="margin-top:8px">Your score is saved to your record. You may try again; each attempt gets a new demand pattern and is recorded.</p>
      <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-g" id="chAgain">Try again</button><button class="btn btn-p" id="chNext">Go to Reflect →</button></div>`;
    LAB.submit({ bloom: 'L5', mission: 'Challenge', score, max: 100, attempt: p.chAttempts, minutes: mins, detail: 'chain cost ' + cost.toFixed(0) + ' vs autopilot ' + CH.autoCost.toFixed(0) + ', overrides ' + CH.ov + (timeout ? ', timed out' : '') });
    $('chAgain').onclick = () => { box.style.display = 'none'; $('chPlay').style.display = 'none'; $('chStart').style.display = 'block'; $('chTimer').textContent = '15:00'; $('chWeek').textContent = '-'; };
    $('chNext').onclick = () => CTX.show('rf');
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- Reflect ----------
  const RUBRIC = [
    ['Criterion', 'Excellent (4)', 'Good (3)', 'Developing (2)', 'Beginning (1)'],
    ['Diagnosis of own behaviour', 'Names the costly decisions and links them to the bullwhip causes', 'Names the costly round with a clear cause', 'Describes what happened without a cause', 'Blames demand or luck'],
    ['Use of evidence', 'Uses own numbers from all rounds', 'Uses numbers from two rounds', 'Uses one number', 'No numbers'],
    ['Technology insight', 'Explains what visibility, rules and override each fixed and did not fix', 'Explains two of the three', 'Mentions technology in general', 'Missing'],
    ['Redesign for an Indian chain', 'Two specific, workable changes with an override rule', 'Two changes, one specific', 'One general change', 'Missing']
  ];
  function rf() {
    window._rf = true;
    const p = LAB.progress(CTX.SIM), sc = p.scores || {};
    $('rfScores').innerHTML = kpi([['Round 1 · Blind (Pampers)', sc.m1 != null ? sc.m1 : '-'], ['Round 2 · Visibility (Barilla)', sc.m2 != null ? sc.m2 : '-'], ['Round 3 · Forecast rule (2020)', sc.m3 != null ? sc.m3 : '-'], ['Round 4 · Autopilot (2021)', sc.ch != null ? sc.ch : '-']]);
    $('rfNote').textContent = 'Best score in each round on this device, out of 100.';
    $('rubric').innerHTML = RUBRIC.map((r, i) => '<tr>' + r.map(c => i ? `<td style="padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top">${c}</td>` : `<th style="text-align:left;padding:8px 6px;color:var(--ink-3);font-size:.72rem;border-bottom:1px solid var(--line)">${c}</th>`).join('') + '</tr>').join('');
    const t = $('rfText');
    try { t.value = localStorage.getItem('lscmsom.rf.' + CTX.SIM) || ''; } catch (e) {}
    const count = () => { const n = (t.value.trim().match(/\S+/g) || []).length; $('rfCount').textContent = n + ' words' + (n < 150 ? ' (minimum 150)' : n > 250 ? ' (maximum 250)' : ''); $('rfSend').disabled = n < 150 || n > 250; try { localStorage.setItem('lscmsom.rf.' + CTX.SIM, t.value); } catch (e) {} return n; };
    t.addEventListener('input', count); count();
    $('rfSend').onclick = async () => {
      const n = count();
      const ok = await LAB.submit({ bloom: 'L6', mission: 'Reflect', score: '', max: '', attempt: 1, reflection: t.value.trim(), detail: n + ' words; rounds ' + ['m1', 'm2', 'm3', 'ch'].map(k => (sc[k] != null ? sc[k] : '-')).join('/') });
      if (ok) { LAB.markDone(CTX.SIM, 'rf'); CTX.drawTabs('rf'); $('rfSend').textContent = 'Submitted ✓'; $('rfSend').disabled = true; }
    };
  }

  window.BEER = { init(ctx) { CTX = ctx; }, m2, m3, ch, rf };
})();
