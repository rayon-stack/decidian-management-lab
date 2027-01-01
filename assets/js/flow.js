/* Decidian step-through diagrams.
   A diagram is plain data: nodes on a small grid, links between them, and steps.
   Each step shows a caption, highlights some nodes, moves tokens along links and can change node values.
   FLOW.render(element, spec). Specs live in assets/flows/<course>.js and register with FLOW.add(id, spec).

   spec = {
     title: 'How a supply chain responds',
     cols: 4, rows: 2,                              grid size (default 4 x 2)
     nodes: [{ id, label, icon, c, r, kind, value, plot }]
        kind: 'node' (default) | 'actor' | 'store' | 'decision' | 'plot' | 'note'
        plot: { gen: 'saw'|'bell'|'ucurve'|'scurve'|'decay'|'rise'|'bars'|'control'|'bullwhip'|'line'|'steps', data: [..], mark: x }
     links: [{ from, to, label, dash, bend }]
     steps: [{ say, focus: [ids], move: [[from, to, token]], set: { id: 'new value' }, show: [ids], hide: [ids], mark: { id: x } }]
   }
*/
(function () {
  const FLOWS = {}, NS = 'http://www.w3.org/2000/svg';
  const PADX = 36, PADY = 40, NW = 160, NH = 74, GX = 64, GY = 64, DX = 14, DY = 10;   // DX, DY: depth of the 3D blocks
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // split a long label into two lines at the space nearest the middle
  const wrap = (t) => { t = String(t); if (t.includes('\n') || t.length <= 14) return t.split('\n'); const sp = [...t].map((ch, i) => ch === ' ' ? i : -1).filter(i => i > 0);
    if (!sp.length) return [t]; const cut = sp.reduce((a, b) => Math.abs(b - t.length / 2) < Math.abs(a - t.length / 2) ? b : a); return [t.slice(0, cut), t.slice(cut + 1)]; };
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // small chart shapes drawn inside a plot node (0..1 coordinates)
  function series(p) {
    const n = 40, g = p.gen, out = [];
    if (p.data && (g === 'bars' || g === 'line' || g === 'control')) { const mx = Math.max(...p.data, 1); return p.data.map((v, i) => [p.data.length < 2 ? .5 : i / (p.data.length - 1), v / mx]); }
    for (let i = 0; i <= n; i++) {
      const x = i / n; let y;
      if (g === 'saw') y = 1 - ((x * 4) % 1);
      else if (g === 'bell') y = Math.exp(-Math.pow((x - .5) / .16, 2) / 2);
      else if (g === 'ucurve') y = .15 + Math.pow(x - (p.min ?? .45), 2) * 3.2;
      else if (g === 'scurve') y = 1 / (1 + Math.exp(-12 * (x - .5)));
      else if (g === 'decay') y = Math.exp(-3.2 * x);
      else if (g === 'rise') y = 1 - Math.exp(-3.2 * x);
      else if (g === 'bullwhip') y = .5 + Math.sin(x * 18) * (.08 + x * .42);
      else if (g === 'steps') y = Math.floor(x * 5) / 5 + .1;
      else if (g === 'control') y = .5 + Math.sin(i * 2.3) * .16 + (i === 30 ? .38 : 0);
      else y = x;
      out.push([x, Math.max(0, Math.min(1, y))]);
    }
    return out;
  }
  function plotSVG(p, w, h) {
    const pts = series(p), x = (v) => 10 + v * (w - 20), y = (v) => h - 12 - v * (h - 26);
    let s = `<line x1="10" y1="${h - 12}" x2="${w - 10}" y2="${h - 12}" class="fl-axis"/>`;
    if (p.gen === 'bars') { const bw = (w - 20) / pts.length * .62; pts.forEach(([a, b]) => { s += `<rect x="${x(a) - bw / 2}" y="${y(b)}" width="${bw}" height="${h - 12 - y(b)}" rx="2" class="fl-bar"/>`; }); }
    else {
      if (p.gen === 'control') s += `<line x1="10" x2="${w - 10}" y1="${y(.82)}" y2="${y(.82)}" class="fl-ref"/><line x1="10" x2="${w - 10}" y1="${y(.18)}" y2="${y(.18)}" class="fl-ref"/>`;
      s += `<polyline points="${pts.map(([a, b]) => x(a).toFixed(1) + ',' + y(b).toFixed(1)).join(' ')}" class="fl-line"/>`;
      if (p.gen === 'control') pts.forEach(([a, b], i) => { if (i % 3 === 0 || b > .82) s += `<circle cx="${x(a)}" cy="${y(b)}" r="${b > .82 ? 3.6 : 2.2}" class="${b > .82 ? 'fl-out' : 'fl-dot'}"/>`; });
    }
    if (p.mark != null) s += `<line x1="${x(p.mark)}" x2="${x(p.mark)}" y1="8" y2="${h - 12}" class="fl-mark"/>`;
    return s;
  }

  function render(host, spec) {
    if (!host || !spec) return;
    const cols = spec.cols || 4, rows = spec.rows || 2, W = PADX * 2 + cols * NW + (cols - 1) * GX, H = PADY * 2 + rows * NH + (rows - 1) * GY + (spec.nodes.some(n => n.kind === 'plot') ? 20 : 0);
    const cx = (c) => PADX + NW / 2 + c * (NW + GX);
    const cy = (r) => PADY + 10 + NH / 2 + r * (NH + GY);
    const N = {}; spec.nodes.forEach(n => N[n.id] = Object.assign({ x: cx(n.c ?? 0), y: cy(n.r ?? 0) }, n));
    const hiddenAtStart = new Set(); (spec.steps || []).forEach(s => (s.show || []).forEach(id => hiddenAtStart.add(id)));
    const reached = new Set(); spec.steps.forEach((s, i) => { if (i === 0) (s.show || []).forEach(id => reached.add(id)); });

    host.classList.add('fl');
    host.innerHTML = `<div class="fl-head"><span class="fl-kick">See it in motion</span><b class="fl-title">${esc(spec.title || '')}</b><span class="fl-keys">Use ← → keys</span></div>
      <div class="fl-stage"><svg viewBox="0 0 ${W} ${H}" style="min-width:${Math.round(W * .68)}px" role="img" aria-label="${esc(spec.title || 'Diagram')}"><defs><marker id="fl-arr-${spec._id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="fl-arrow"/></marker><filter id="fl-sh-${spec._id}" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-opacity=".28"/></filter><pattern id="fl-iso-${spec._id}" width="40" height="23" patternUnits="userSpaceOnUse"><path d="M0 23 L40 0 M0 0 L40 23" class="fl-isoline"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#fl-iso-${spec._id})" class="fl-floor"/><g class="fl-links"></g><g class="fl-nodes"></g><g class="fl-tokens"></g></svg></div>
      <div class="fl-swipe">↔ Swipe to see the whole diagram</div><div class="fl-foot"><div class="fl-say" aria-live="polite"></div>
      <div class="fl-ctl"><button class="fl-prev" aria-label="Previous step">‹</button><div class="fl-dots"></div><button class="fl-play" aria-label="Play">▶</button><button class="fl-next" aria-label="Next step">Next ›</button></div></div>`;
    const svg = host.querySelector('svg'), gL = svg.querySelector('.fl-links'), gN = svg.querySelector('.fl-nodes'), gT = svg.querySelector('.fl-tokens');
    const path = (l) => { const a = N[l.from], b = N[l.to]; if (!a || !b) return '';
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ox = NW / 2 + 8, oy = NH / 2 + 16;
      const t = Math.min(ox / Math.abs(dx || 1e-6), oy / Math.abs(dy || 1e-6)), sx = a.x + dx * t, sy = a.y + dy * t, ex = b.x - dx * t, ey = b.y - dy * t;
      const bend = l.bend || 0, mx = (sx + ex) / 2 - dy / len * bend, my = (sy + ey) / 2 + dx / len * bend;
      return `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`; };
    const linkKey = (f, t) => f + '>' + t;
    const LP = {};
    (spec.links || []).forEach(l => { const d = path(l); if (!d) return; LP[linkKey(l.from, l.to)] = d;
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'fl-link'); g.dataset.from = l.from; g.dataset.to = l.to;
      g.innerHTML = `<path d="${d}" class="fl-rail${l.dash ? ' dash' : ''}"/><path d="${d}" class="fl-path${l.dash ? ' dash' : ''}" marker-end="url(#fl-arr-${spec._id})"/>`;
      gL.appendChild(g);
      if (l.label) { const pe = g.querySelector('.fl-path'), mid = pe.getPointAtLength(pe.getTotalLength() / 2), a = N[l.from], b = N[l.to], vert = Math.abs(b.x - a.x) < 20;
        const t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'fl-ltext'); t.setAttribute('x', mid.x + (vert ? 8 : 0)); t.setAttribute('y', mid.y + (vert ? 4 : -9)); t.setAttribute('text-anchor', vert ? 'start' : 'middle'); t.textContent = l.label; g.appendChild(t); } });
    Object.values(N).forEach(n => {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'fl-node k-' + (n.kind || 'node')); g.dataset.id = n.id;
      g.setAttribute('transform', `translate(${n.x - NW / 2} ${n.y - NH / 2})`);
      const big = n.kind === 'plot';
      const w = NW, h = big ? NH + 20 : NH;
      // a 3D block: top face, side face, then the readable front face
      const y0 = big ? -10 : 0, r = n.kind === 'actor' ? 18 : 8;
      let inner = `<ellipse cx="${w / 2 + DX / 2}" cy="${y0 + h + 9}" rx="${w / 2 + 6}" ry="9" class="fl-ground"/>
        <path d="M${r} ${y0} L${r + DX} ${y0 - DY} L${w + DX} ${y0 - DY} L${w} ${y0} Z" class="fl-top"/>
        <path d="M${w} ${y0} L${w + DX} ${y0 - DY} L${w + DX} ${y0 + h - DY - r / 2} L${w} ${y0 + h - r / 2} Z" class="fl-side"/>
        <rect x="0" y="${y0}" width="${w}" height="${h}" rx="${r}" class="fl-box"/><path d="M${r} ${y0 + 1.2} L${w - 2} ${y0 + 1.2}" class="fl-edge"/>`;
      if (big) inner += `<g class="fl-plot" transform="translate(0 ${-6})">${plotSVG(n.plot || {}, w, 62)}</g><text x="${w / 2}" y="${h - 17}" class="fl-label sm" text-anchor="middle">${esc(n.label)}</text>`;
      else {
        inner += `<text x="14" y="30" class="fl-icon">${esc(n.icon || '')}</text>`;
        const parts = wrap(n.label);
        inner += `<text x="${n.icon ? 46 : 14}" y="${parts.length > 1 ? 27 : 34}" class="fl-label">${parts.map((p, i) => `<tspan x="${n.icon ? 46 : 14}" dy="${i ? 15 : 0}">${esc(p)}</tspan>`).join('')}</text>`;
        inner += `<text x="14" y="${h - 12}" class="fl-val">${esc(n.value || '')}</text>`;
      }
      g.innerHTML = `<g class="fl-blk">${inner}</g>`; if (hiddenAtStart.has(n.id) && !reached.has(n.id)) g.classList.add('off'); gN.appendChild(g);
    });

    let i = 0, timer = null, tokenTimer = null;
    const dots = host.querySelector('.fl-dots');
    dots.innerHTML = spec.steps.map((_, k) => `<button aria-label="Step ${k + 1}"></button>`).join('');
    function tokens(moves) {
      gT.innerHTML = ''; clearInterval(tokenTimer); if (!moves || !moves.length) return;
      const spawn = () => moves.forEach(([f, t, tok], k) => {
        const d = LP[linkKey(f, t)]; if (!d) return;
        const el = document.createElementNS(NS, 'g'); el.setAttribute('class', 'fl-tok');
        el.innerHTML = `<ellipse cy="15" rx="10" ry="3" class="fl-tokshadow"/><circle r="13" class="fl-tokbg"/><text text-anchor="middle" dy="5">${esc(tok || '●')}</text>`;
        gT.appendChild(el);
        const tmp = gL.querySelector(`[data-from="${f}"][data-to="${t}"] .fl-path`), len = tmp.getTotalLength(), t0 = performance.now() + k * 180, dur = 1500;
        const step = (now) => { const q = Math.min(1, Math.max(0, (now - t0) / dur)); const pt = tmp.getPointAtLength(q * len); el.setAttribute('transform', `translate(${pt.x} ${pt.y})`); el.style.opacity = q <= 0 ? 0 : q > .9 ? (1 - q) * 10 : 1; if (q < 1 && el.isConnected) requestAnimationFrame(step); else el.remove(); };
        requestAnimationFrame(step);
      });
      if (reduce()) { moves.forEach(([f, t]) => { const tmp = gL.querySelector(`[data-from="${f}"][data-to="${t}"] .fl-path`); if (tmp) tmp.classList.add('on'); }); return; }
      spawn(); tokenTimer = setInterval(spawn, 1900);
    }
    function go(k) {
      i = Math.max(0, Math.min(spec.steps.length - 1, k));
      const st = spec.steps[i], vis = new Set();
      for (let j = 0; j <= i; j++) { (spec.steps[j].show || []).forEach(id => vis.add(id)); (spec.steps[j].hide || []).forEach(id => vis.delete(id)); }
      const vals = {}; spec.nodes.forEach(n => vals[n.id] = n.value || ''); for (let j = 0; j <= i; j++) Object.assign(vals, spec.steps[j].set || {});
      const marks = {}; for (let j = 0; j <= i; j++) Object.assign(marks, spec.steps[j].mark || {});
      gN.querySelectorAll('.fl-node').forEach(g => { const id = g.dataset.id;
        g.classList.toggle('off', hiddenAtStart.has(id) && !vis.has(id));
        g.classList.toggle('hot', (st.focus || []).includes(id));
        g.classList.toggle('dim', !!(st.focus && st.focus.length) && !(st.focus || []).includes(id));
        const v = g.querySelector('.fl-val'); if (v) v.textContent = vals[id];
        if (marks[id] != null) { const n = N[id]; const gp = g.querySelector('.fl-plot'); if (gp) gp.innerHTML = plotSVG(Object.assign({}, n.plot, { mark: marks[id] }), NW, 62); } });
      const active = new Set((st.move || []).map(m => linkKey(m[0], m[1])));
      gL.querySelectorAll('.fl-link').forEach(g => { const key = linkKey(g.dataset.from, g.dataset.to), off = (hiddenAtStart.has(g.dataset.from) && !vis.has(g.dataset.from)) || (hiddenAtStart.has(g.dataset.to) && !vis.has(g.dataset.to));
        g.classList.toggle('off', off); g.classList.toggle('on', active.has(key)); });
      host.querySelector('.fl-say').innerHTML = `<span class="fl-n">${i + 1}/${spec.steps.length}</span> ${esc(st.say)}`;
      dots.querySelectorAll('button').forEach((b, k2) => b.classList.toggle('on', k2 === i));
      host.querySelector('.fl-prev').disabled = i === 0;
      host.querySelector('.fl-next').textContent = i === spec.steps.length - 1 ? 'Replay ↺' : 'Next ›';
      tokens(st.move);
      const stage = host.querySelector('.fl-stage'), f = (st.focus || [])[0];
      if (stage.scrollWidth > stage.clientWidth + 4) { host.classList.add('wide'); if (f && N[f]) stage.scrollTo({ left: N[f].x / W * stage.scrollWidth - stage.clientWidth / 2, behavior: reduce() ? 'auto' : 'smooth' }); }
    }
    const stop = () => { clearInterval(timer); timer = null; host.querySelector('.fl-play').textContent = '▶'; };
    host.querySelector('.fl-next').onclick = () => { stop(); go(i === spec.steps.length - 1 ? 0 : i + 1); };
    host.querySelector('.fl-prev').onclick = () => { stop(); go(i - 1); };
    dots.querySelectorAll('button').forEach((b, k) => b.onclick = () => { stop(); go(k); });
    host.querySelector('.fl-play').onclick = () => { if (timer) return stop(); host.querySelector('.fl-play').textContent = '❚❚';
      timer = setInterval(() => { if (i >= spec.steps.length - 1) return stop(); go(i + 1); }, 4200); };
    // pause animation when the diagram is off screen, to save battery
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) { clearInterval(tokenTimer); stop(); } else tokens(spec.steps[i].move); })).observe(host);
    let seen = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { seen = e.intersectionRatio > .5; }), { threshold: [0, .5, 1] }).observe(host);
    document.addEventListener('keydown', (e) => { if (!seen || /input|textarea|select/i.test((e.target.tagName || ''))) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); host.querySelector('.fl-next').click(); } else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); host.querySelector('.fl-prev').click(); } });
    go(0);
  }

  let n = 0;
  window.FLOW = {
    wrap,
    add(id, spec) { spec._id = 'f' + (++n); FLOWS[id] = spec; },
    get: (id) => FLOWS[id],
    render,
    // load the course file that holds this simulation's diagram, then draw it
    mount(host, simId, root) {
      if (!host || !simId) return Promise.resolve(false);
      const course = simId.split('-')[0];
      const draw = () => { const s = FLOWS[simId]; if (s) { host.hidden = false; render(host, s); return true; } return false; };
      if (FLOWS[simId]) return Promise.resolve(draw());
      return new Promise(res => { const sc = document.createElement('script'); sc.src = (root || '') + 'assets/flows/' + course + '.js'; sc.onload = () => res(draw()); sc.onerror = () => res(false); document.head.appendChild(sc); });
    }
  };
})();
