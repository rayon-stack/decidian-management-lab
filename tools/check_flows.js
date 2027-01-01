// Checks every diagram in assets/flows: ids, links, steps, grid, and links that cross other boxes.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'assets', 'flows'), specs = {};
const wrap = (t) => { t = String(t); if (t.includes('\n') || t.length <= 14) return t.split('\n'); const sp = [...t].map((ch, i) => ch === ' ' ? i : -1).filter(i => i > 0); if (!sp.length) return [t]; const cut = sp.reduce((a, b) => Math.abs(b - t.length / 2) < Math.abs(a - t.length / 2) ? b : a); return [t.slice(0, cut), t.slice(cut + 1)]; };
global.FLOW = { add: (id, s) => { if (specs[id]) console.log('DUPLICATE', id); specs[id] = s; } };
fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => eval(fs.readFileSync(path.join(dir, f), 'utf8')));
const NW = 160, NH = 74, GX = 64, GY = 64, PADX = 36, PADY = 40;
let problems = 0; const bad = (id, m) => { problems++; console.log(id + ': ' + m); };
for (const [id, s] of Object.entries(specs)) {
  const cols = s.cols || 4, rows = s.rows || 2, ids = new Set(), pos = {};
  s.nodes.forEach(n => { if (ids.has(n.id)) bad(id, 'duplicate node ' + n.id); ids.add(n.id);
    if (n.c >= cols || n.r >= rows || n.c < 0 || n.r < 0) bad(id, 'node off grid ' + n.id);
    const k = n.c + ',' + n.r; if (pos[k]) bad(id, 'two nodes at ' + k + ' ' + pos[k] + ' ' + n.id); pos[k] = n.id;
    const lines = wrap(n.label), longest = Math.max(...lines.map(x => x.length)); if (n.kind !== 'plot' && (longest > (n.icon ? 14 : 18) || lines.length > 2)) bad(id, 'label long ' + n.label);
    if (n.kind === 'plot' && n.label.length > 24) bad(id, 'plot label long ' + n.label);
    if (n.value && n.value.length > 22) bad(id, 'value long ' + n.value); });
  const C = {}; s.nodes.forEach(n => C[n.id] = [PADX + NW / 2 + n.c * (NW + GX), PADY + 10 + NH / 2 + n.r * (NH + GY)]);
  const links = new Set();
  (s.links || []).forEach(l => { if (!ids.has(l.from) || !ids.has(l.to)) return bad(id, 'link to missing node ' + l.from + '>' + l.to); links.add(l.from + '>' + l.to);
    if (l.label && l.label.length > 16) bad(id, 'link label long ' + l.label);
    const [x1, y1] = C[l.from], [x2, y2] = C[l.to], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), b = l.bend || 0, mx = (x1 + x2) / 2 - dy / len * b, my = (y1 + y2) / 2 + dx / len * b;
    for (const n of s.nodes) { if (n.id === l.from || n.id === l.to) continue; const [cx, cy] = C[n.id];
      for (let t = .08; t < .92; t += .02) { const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
        if (Math.abs(x - cx) < NW / 2 - 4 && Math.abs(y - cy) < NH / 2 - 4) { bad(id, 'link ' + l.from + '>' + l.to + ' crosses ' + n.id); break; } } } });
  if (!s.steps || s.steps.length < 3 || s.steps.length > 7) bad(id, 'steps ' + (s.steps || []).length);
  (s.steps || []).forEach((st, i) => { if (!st.say || st.say.length > 170) bad(id, 'step ' + (i + 1) + ' say length ' + (st.say || '').length);
    if (/—/.test(st.say)) bad(id, 'em dash');
    (st.focus || []).concat(st.show || []).forEach(x => { if (!ids.has(x)) bad(id, 'step ' + (i + 1) + ' unknown node ' + x); });
    (st.move || []).forEach(m => { if (!links.has(m[0] + '>' + m[1])) bad(id, 'step ' + (i + 1) + ' move without link ' + m[0] + '>' + m[1]); });
    Object.keys(st.set || {}).concat(Object.keys(st.mark || {})).forEach(x => { if (!ids.has(x)) bad(id, 'step ' + (i + 1) + ' set unknown ' + x); }); });
}
global.window = {}; eval(fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'catalogue.js'), 'utf8'));
const CAT = window.LAB_CATALOGUE.COURSES, want = new Set(); Object.values(CAT).forEach(c => c.modules.forEach(m => m.sims.forEach(x => { if (!x.x) want.add(x.id); })));
const missing = [...want].filter(x => !specs[x]);
console.log(Object.keys(specs).length + ' diagrams, ' + problems + ' problems, ' + missing.length + ' simulations without a diagram' + (missing.length && missing.length < 12 ? ': ' + missing.join(' ') : ''));
