/* Decidian Management Lab core: catalogue, profile, progress, scoring, seeded scenarios */
(function () {
  const SRC = document.currentScript.src;
  const ROOT = SRC.replace(/assets\/js\/lab\.js.*$/, '');
  const SCORE_URL = 'https://script.google.com/macros/s/AKfycby2252GBUyWD8m5-vhQIbZ-4-M_je3UyZqZrO_HD2FLZR01CuxIQPa1VjnNAP4LsaBK/exec';
  const KEY = 'lscmsom.v1';
  // ---------- day / night theme: follows the device unless the learner picks one ----------
  const THEME_KEY = 'lab.theme';
  const pickTheme = () => { let t = null; try { t = localStorage.getItem(THEME_KEY); } catch (e) {} return t || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); };
  const setTheme = (t) => { document.documentElement.dataset.theme = t; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'light' ? '#f4f7fb' : '#060f1f'; };
  setTheme(pickTheme());

  // ---------- catalogue (assets/js/catalogue.js) ----------
  const { COURSES, MODULE_OF } = window.LAB_CATALOGUE;

  // ---------- storage ----------
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  const state = load(); state.profile ||= {}; state.progress ||= {};
  const progress = (simId) => (state.progress[simId] ||= { done: {}, best: 0 });
  const markDone = (simId, tab, score) => {
    const before = snapshot(simId);
    const p = progress(simId); const first = !p.done[tab]; p.done[tab] = true; if (score != null && score !== '') { p.best = Math.max(p.best, score); p.scores = p.scores || {}; p.scores[tab] = Math.max(p.scores[tab] == null ? 0 : p.scores[tab], score); } save(state); if (first) track('complete', { tab, detail: score != null ? 'score ' + score : '' });
    try { celebrate(simId, tab, score, before); } catch (e) {}
  };
  const simPct = (simId) => { const p = state.progress[simId]; if (!p) return 0; return Math.round(Object.keys(p.done).length / 6 * 100); };
  const coursePct = (key) => { const sims = COURSES[key].modules.flatMap(m => m.sims); return Math.round(sims.reduce((a, s) => a + simPct(s.id), 0) / sims.length); };

  // ---------- seeded scenario (different numbers per team) ----------
  function hash(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return (h >>> 0); }
  function rng(seedStr) { let a = hash(seedStr); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- data to Google Sheet (scores and usage events) ----------
  let META = null; const T0 = Date.now();
  const device = () => (/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop');
  const who = () => { const p = state.profile; const ind = p.mode === 'ind'; return { roll: ind ? (p.email || '') : (p.roll || ''), name: p.name || '', section: ind ? 'Independent' : (p.section || ''), team: p.team || '', classCode: ind ? '' : (p.code || ''), institution: p.inst || '' }; };
  const secs = () => Math.round((Date.now() - T0) / 1000);
  function post(body, beacon) {
    const data = JSON.stringify(body);
    try {
      if (beacon && navigator.sendBeacon) return navigator.sendBeacon(SCORE_URL, new Blob([data], { type: 'text/plain;charset=utf-8' }));
      return fetch(SCORE_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: data }).catch(() => false);
    } catch (e) { return false; }
  }
  // ---------- registration and access ----------
  const isMember = () => state.profile.status === 'approved' && !!(state.profile.mode === 'ind' ? state.profile.email : state.profile.roll);
  const open = (mod) => isMember() || String(mod || '').toUpperCase() === 'M1';     // guests get Module 1 of each course
  const MSG = 'Register free to open every module.';
  async function verify() {
    const p = state.profile;
    const q = new URLSearchParams({ action: 'check', mode: p.mode === 'ind' ? 'ind' : 'class', name: p.name || '', roll: p.roll || '', code: p.code || '',
      email: p.email || '', inst: p.inst || '', prog: p.prog || '', country: p.country || '', consent: p.consent ? '1' : '0' });
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
    try { const r = await fetch(SCORE_URL + '?' + q, { signal: ctl.signal }); const d = await r.json(); clearTimeout(t); return d && d.status ? d : null; }
    catch (e) { clearTimeout(t); return null; }
  }
  function apply(d) {
    const p = state.profile; p.checkedAt = Date.now();
    if (d.status === 'approved') { p.status = 'approved'; if (d.section) p.section = String(d.section); if (d.inst) p.inst = d.inst; if (d.cls) p.cls = d.cls; }
    else p.status = d.status;
    save(state);
  }
  // quiet re-check: pending students every 5 minutes, approved students once a day
  async function recheck() {
    const p = state.profile; if (p.mode === 'ind' ? !p.email : (!p.roll || !p.code)) return;
    const age = Date.now() - (p.checkedAt || 0);
    if (p.status === 'pending' ? age < 5 * 60e3 : p.status === 'approved' ? age < 24 * 3600e3 : true) return;
    const was = p.status, d = await verify(); if (!d) return;
    if (was === 'approved' && d.status !== 'pending' && d.status !== 'rejected' && d.status !== 'approved') { p.checkedAt = Date.now(); save(state); return; }   // code changed or consent not yet given: registered students keep access
    apply(d);
    if (was !== 'approved' && p.status === 'approved') { toast('Your registration is approved. All modules are open.'); setTimeout(() => location.reload(), 1400); }
    else if (was === 'approved' && p.status !== 'approved') location.reload();
  }

  // usage event: open, complete, leave. Sent only for registered students.
  function track(event, extra = {}, beacon) {
    if (!META || !isMember()) return;
    post({ type: 'event', event, course: META.course, module: META.module, sim: META.sim, tab: '', seconds: secs(), device: device(), detail: '', ...who(), ...extra }, beacon);
  }
  async function submit(rec) {
    if (!isMember()) { toast('Guest mode: not recorded. ' + MSG); return false; }
    const body = { type: 'score', course: META && META.course, module: META && META.module, co: META && META.co, sim: META && META.sim, minutes: Math.round(secs() / 6) / 10, ...who(), ...rec };
    try { await post(body); toast(state.profile.mode === 'ind' ? 'Saved to your learning record' : 'Saved and shared with your faculty'); track('submit', { tab: rec.mission || '', detail: 'score ' + rec.score }); return true; }
    catch (e) { toast('Could not send. Check your connection and try again.'); return false; }
  }
  // call once on every simulation page
  function initSim(meta) {
    META = meta;
    const start = () => {
      const k = 'opened.' + meta.simId;
      if (!sessionStorage.getItem(k)) { try { sessionStorage.setItem(k, '1'); } catch (e) {} track('open'); }
      let sentLeave = false;
      const leave = () => { if (sentLeave) return; sentLeave = true; track('leave', {}, true); };
      addEventListener('pagehide', leave);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); else sentLeave = false; });
    };
    if (MODULE_OF[meta.simId]) meta.module = MODULE_OF[meta.simId];
    if (!open(meta.module)) { gate(); return; }
    if (isMember()) start();
    else { let seen = false; try { seen = sessionStorage.getItem('lab.guest') === '1'; } catch (e) {}
      if (!seen) profileModal(() => { if (isMember()) start(); }, true); }
  }
  function hubOf(code) { code = String(code || ''); if (/^(DT|SOM)/.test(code)) return 'som/'; const c = Object.values(COURSES).find(c => c.short === code); return c ? c.hub : ''; }
  function gate() {
    const g = document.createElement('div'); g.className = 'gate';
    g.innerHTML = `<div class="card"><div style="font-size:2rem">🔓</div><span class="kicker" style="margin-top:8px">Free registration</span>
      <h2 style="margin:8px 0 8px">${MSG}</h2>
      <p class="muted">Guests can play Module 1 of each course. Register in under a minute, as an independent learner or with the class code from your faculty, and every module opens. It is free.${state.profile.status === 'pending' ? '<br><b style="color:var(--gold)">Your class registration is waiting for your faculty\'s approval.</b>' : ''}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:18px"><button class="btn btn-p" id="gReg">Register free</button><a class="btn btn-g" href="${ROOT}${hubOf(META && META.course)}">Back to the course</a></div></div>`;
    document.body.appendChild(g); document.documentElement.style.overflow = 'hidden';
    g.querySelector('#gReg').onclick = () => profileModal();
  }

  // ---------- solo or multiplayer ----------
  const MODE_KEY = 'lab.mode';
  const mode = () => { try { return localStorage.getItem(MODE_KEY) === 'multi' ? 'multi' : 'solo'; } catch (e) { return 'solo'; } };
  const setMode = (m) => { try { localStorage.setItem(MODE_KEY, m); } catch (e) {} track('mode', { detail: m }); };
  const isoWeek = (d0) => { const d = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())); const day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return d.getUTCFullYear() + '-W' + String(Math.ceil(((d - y0) / 86400000 + 1) / 7)).padStart(2, '0'); };
  const inClass = () => state.profile.mode !== 'ind' && !!state.profile.code && isMember();
  async function getJSON(q, cacheSecs) {
    const key = 'lab.q.' + new URLSearchParams(q).toString();
    if (cacheSecs) { try { const c = JSON.parse(sessionStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < cacheSecs * 1000) return c.d; } catch (e) {} }
    const r = await fetch(SCORE_URL + '?' + new URLSearchParams(q)); const d = await r.json();
    if (cacheSecs) { try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch (e) {} }
    return d;
  }
  // which competition a challenge belongs to: an open class contest for this simulation, or this week's open arena
  async function contestFor(sim) {
    if (inClass()) { try { const d = await getJSON({ action: 'contests', code: state.profile.code }, 60); const c = (d.contests || []).find(x => x.sim === sim); if (c) return { kind: 'class', key: 'contest:' + c.id, title: c.title }; } catch (e) {} }
    const wk = isoWeek(new Date()); return { kind: 'arena', key: 'arena:' + sim + ':' + wk, title: 'Open Arena, week ' + wk.split('-W')[1] };
  }
  const boardUrl = (key) => ROOT + 'leaderboard/?key=' + encodeURIComponent(key);

  // ---------- grades, certificates and celebrations ----------
  // Grades use the same four levels as every rubric: A Excellent, B Good, C Developing, D Beginning.
  const GRADES = [[85, 'A', 'Excellent'], [70, 'B', 'Good'], [55, 'C', 'Developing'], [0, 'D', 'Beginning']];
  const gradeOf = (sc) => { const g = GRADES.find(x => sc >= x[0]); return { letter: g[1], label: g[2] }; };
  const SCORED = ['m1', 'm2', 'm3', 'ch'];
  const simDone = (id) => { const p = state.progress[id]; return !!p && ['concept', 'm1', 'm2', 'm3', 'ch', 'rf'].every(k => p.done[k]); };
  const simScore = (id) => { const p = state.progress[id]; if (!p || !p.scores) return 0; return Math.round(SCORED.reduce((a, k) => a + (p.scores[k] || 0), 0) / SCORED.length); };
  function moduleStatus(key, m) {
    const ids = m.sims.map(s => s.id), done = ids.filter(simDone);
    const score = done.length ? Math.round(done.reduce((a, id) => a + simScore(id), 0) / done.length) : 0;
    return { n: m.n, title: m.t, total: ids.length, done: done.length, complete: done.length === ids.length, score };
  }
  function courseStatus(key) {
    const c = COURSES[key], mods = c.modules.map(m => moduleStatus(key, m)), ids = [...new Set(c.modules.flatMap(m => m.sims.map(s => s.id)))];
    const doneIds = ids.filter(simDone), score = doneIds.length ? Math.round(doneIds.reduce((a, id) => a + simScore(id), 0) / doneIds.length) : 0;
    const complete = mods.every(m => m.complete);
    return { key, title: c.title, short: c.short, mods, completeMods: mods.filter(m => m.complete), complete, participation: mods.some(m => m.complete), score, grade: gradeOf(score), sims: ids.length, simsDone: doneIds.length };
  }
  const coursesOf = (id) => Object.keys(COURSES).filter(k => COURSES[k].modules.some(m => m.sims.some(s => s.id === id)));
  function snapshot(id) { return { sim: simDone(id), courses: coursesOf(id).map(k => { const c = courseStatus(k); return { k, mods: c.completeMods.map(m => m.n), complete: c.complete }; }) }; }
  const CHEER = {
    A: [['🏆', 'Outstanding!'], ['🚀', 'Top decision maker!'], ['🌟', 'Brilliant call!']],
    B: [['🎉', 'Great work!'], ['👏', 'Strong decisions!'], ['✨', 'Nicely done!']],
    C: [['👍', 'Good effort!'], ['📈', 'You are getting there!']],
    D: [['💪', 'Keep going!'], ['🌱', 'Every expert started here.']] };
  const TIP = { A: 'Grade A · Excellent. You found the best plan.', B: 'Grade B · Good. A small tweak gets you to A.', C: 'Grade C · Developing. Read the debrief, then try once more.', D: 'Grade D · Beginning. Replay with the hints: you will climb fast.' };
  const TABNAME = { m1: 'Mission 1', m2: 'Mission 2', m3: 'Mission 3', ch: 'Challenge', rf: 'Reflect', concept: 'Concept Clarity' };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function confetti(n) {
    if (calm()) return;
    const cv = document.createElement('canvas'); cv.className = 'confetti'; document.body.appendChild(cv);
    const W = cv.width = innerWidth, H = cv.height = innerHeight, x = cv.getContext('2d');
    const cols = ['#19c3b2', '#5aa9ff', '#f5b72e', '#ff6b5b', '#8b7bff', '#e9f0fb'];
    const P = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 10, r: 4 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, c: cols[Math.floor(Math.random() * cols.length)] }));
    let t = 0; (function f() { t++; x.clearRect(0, 0, W, H);
      P.forEach(p => { p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - t / 150); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); });
      if (t < 150) requestAnimationFrame(f); else cv.remove(); })();
  }
  function cheer(emoji, title, sub, link, big) {
    document.querySelectorAll('.cheer').forEach(e => e.remove());
    const c = document.createElement('div'); c.className = 'cheer' + (big ? ' big' : ''); c.setAttribute('role', 'status');
    c.innerHTML = `<span class="em">${emoji}</span><div><b>${title}</b><span>${sub}</span>${link ? `<a href="${link[0]}">${link[1]}</a>` : ''}</div><button aria-label="Close">×</button>`;
    document.body.appendChild(c); requestAnimationFrame(() => c.classList.add('on'));
    const close = () => { c.classList.remove('on'); setTimeout(() => c.remove(), 400); };
    c.querySelector('button').onclick = close; setTimeout(close, big ? 7000 : 4200);
  }
  function celebrate(id, tab, score, before) {
    const after = snapshot(id), certUrl = ROOT + 'certificates/';
    for (const c of after.courses) {   // biggest milestone first
      const b = before.courses.find(x => x.k === c.k) || { mods: [], complete: false };
      if (c.complete && !b.complete) { const cs = courseStatus(c.k); confetti(260); cheer('🎓', 'Course complete: ' + COURSES[c.k].title, 'Grade ' + cs.grade.letter + ' · ' + cs.grade.label + ' (' + cs.score + '/100). Your completion certificate is ready.', [certUrl, 'Get your certificate →'], true); return; }
      const nm = c.mods.filter(n => b.mods.indexOf(n) < 0);
      if (nm.length) { confetti(200); cheer('🏅', 'Module ' + nm[0] + ' complete!', b.mods.length ? 'Your participation certificate now lists this module.' : 'You have earned a participation certificate for ' + COURSES[c.k].title + '.', isMember() ? [certUrl, 'See your certificates →'] : null, true); return; }
    }
    if (after.sim && !before.sim) { const sc = simScore(id), g = gradeOf(sc); confetti(160); cheer('✅', 'Simulation complete!', 'All six tabs done. Average score ' + sc + '/100 · Grade ' + g.letter + '.', null, true); return; }
    if (SCORED.indexOf(tab) < 0 || score == null || score === '') return;
    const g = gradeOf(score), pick = CHEER[g.letter][Math.floor(Math.random() * CHEER[g.letter].length)];
    if (g.letter === 'A') confetti(140); else if (g.letter === 'B') confetti(70);
    cheer(pick[0], pick[1] + ' ' + TABNAME[tab] + ': ' + score + '/100', TIP[g.letter]);
    benchLine(id, tab, score);
    skillLine(id);
  }
  // the competency framework loads on demand, so simulation pages stay light
  let SKP = null;
  const loadSkills = () => SKP ||= (window.DECIDIAN_SKILLS ? Promise.resolve(window.DECIDIAN_SKILLS) : new Promise(res => { const sc = document.createElement('script'); sc.src = ROOT + 'assets/js/skills.js'; sc.onload = () => res(window.DECIDIAN_SKILLS || null); sc.onerror = () => res(null); document.head.appendChild(sc); }));
  async function skillLine(id) {
    const K = await loadSkills(); if (!K) return; const t = K.tagsOf(id), el = document.querySelector('.cheer div'); if (!t.length || !el) return;
    const b = document.createElement('span'); b.className = 'bm'; b.innerHTML = '🧠 Skills grown: ' + t.map(x => K.SK[x].t.replace(/ \(.*\)/, '')).join(', ') + ` · <a href="${ROOT}skills/" style="color:inherit;text-decoration:underline">My skills</a>`; el.appendChild(b);
  }
  // count team play for the Team decision-making skill
  function teamPlay(kind) { state.mp ||= { plays: 0, decisions: 0 }; state.mp[kind] = (state.mp[kind] || 0) + 1; save(state); }
  // benchmark: how this score compares with the class and with everyone in the lab
  async function benchLine(id, tab, score) {
    try {
      const d = await getJSON({ action: 'bench', sim: (META && META.sim) || id, code: inClass() ? state.profile.code : '' }, 300), m = TABNAME[tab];
      const a = d.all && d.all[m], c = d.cls && d.cls[m], el = document.querySelector('.cheer div'); if (!el || (!a && !c)) return;
      const parts = []; if (c && c.n >= 3) parts.push('Class average ' + Math.round(c.avg)); if (a && a.n >= 5) parts.push('All learners ' + Math.round(a.avg));
      if (!parts.length) return; const b = document.createElement('span'); b.className = 'bm'; b.textContent = '📊 ' + parts.join(' · ') + ' · You ' + score; el.appendChild(b);
    } catch (e) {}
  }
  // certificate identity: same learner, course and type always give the same ID
  function certId(key, type) {
    const p = state.profile, idn = (p.mode === 'ind' ? p.email : (p.code + ':' + p.roll)) || '';
    const h = hash(idn.toLowerCase() + '|' + key + '|' + type).toString(36).toUpperCase().padStart(7, '0') + hash(type + idn + key).toString(36).toUpperCase().slice(0, 3);
    return 'DML-' + COURSES[key].short + '-' + (type === 'completion' ? 'C' : 'P') + '-' + h;
  }
  function issueCert(key, type) {
    const cs = courseStatus(key), id = certId(key, type), p = state.profile;
    const mods = (type === 'completion' ? cs.mods : cs.completeMods).map(m => m.n), sig = type + '|' + mods.join(',') + '|' + (type === 'completion' ? cs.grade.letter + cs.score : '');
    state.certs ||= {}; const prev = state.certs[id];
    if (!prev || prev.sig !== sig) { state.certs[id] = { date: new Date().toISOString().slice(0, 10), sig, sent: false }; save(state); }
    const rec = state.certs[id];
    if (!rec.sent && isMember()) { post({ type: 'cert', id, certType: type, course: COURSES[key].short, grade: type === 'completion' ? cs.grade.letter : '', score: type === 'completion' ? cs.score : '', detail: 'Modules ' + mods.join(', ') + ' of ' + cs.mods.length, date: rec.date, ...who() }); rec.sent = true; save(state); }
    return { id, type, date: rec.date, status: cs, name: p.name, inst: p.inst || '', mods };
  }
  // ---------- UI helpers ----------
  function toast(msg) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }
  const whoLabel = () => { const p = state.profile; return isMember() ? p.name.split(' ')[0] : p.status === 'pending' ? 'Pending' : 'Register'; };
  const initials = (n) => (n || 'Guest').split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();

  function header(active) {
    const p = state.profile;
    const h = document.createElement('header'); h.className = 'topbar';
    h.innerHTML = `<div class="wrap">
      <a class="brand" href="${ROOT}"><span class="logo"><span>DM</span></span><span class="bname">Decidian<span class="bfull"> Management Lab</span></span></a>
      <nav class="nav">
        <a href="${ROOT}" class="${active === 'home' ? 'on' : ''}">Home</a>
        <a href="${ROOT}#courses">All courses</a>${mode() === 'multi' ? `<a href="${ROOT}arena/" class="${active === 'arena' ? 'on' : ''}">Arena</a>` : ''}<a href="${ROOT}skills/" class="${active === 'skills' ? 'on' : ''}">My skills</a><a href="${ROOT}certificates/" class="${active === 'certs' ? 'on' : ''}">Certificates</a>${COURSES[active] ? `<a href="${ROOT}${COURSES[active].hub}" class="on">${COURSES[active].short}</a>` : ''}
      </nav>
      <button class="modebtn" id="modeBtn" title="Switch between solo play and multiplayer contests"></button>
      <button class="themebtn" id="themeBtn" aria-label="Switch day or night theme" title="Day or night theme"></button>
      <button class="btn btn-g install" id="instBtn" style="display:none;padding:8px 12px;font-size:.82rem" title="Install app" aria-label="Install app">⬇<span> Install app</span></button>
      <button class="who" id="whoBtn"><span class="av">${initials(p.name)}</span><span class="nm">${whoLabel()}</span></button>
      <button class="menubtn" id="menuBtn" aria-label="Menu" aria-expanded="false">☰</button>
    </div>`;
    document.body.prepend(h);
    h.querySelector('#whoBtn').onclick = () => profileModal();
    const nav = h.querySelector('.nav'), mbtn = h.querySelector('#menuBtn');
    mbtn.onclick = () => { const o = nav.classList.toggle('open'); mbtn.textContent = o ? '✕' : '☰'; mbtn.setAttribute('aria-expanded', o); };
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); mbtn.textContent = '☰'; } });
    const mb = h.querySelector('#modeBtn'), mIcon = () => { const m = mode(); mb.innerHTML = m === 'multi' ? '👥 <span>Multiplayer</span>' : '👤 <span>Solo</span>'; mb.classList.toggle('on', m === 'multi'); };
    mIcon(); mb.onclick = () => { const m = mode() === 'multi' ? 'solo' : 'multi'; setMode(m); mIcon(); toast(m === 'multi' ? 'Multiplayer on: Challenges join your class contest or this week\'s Open Arena. Find live games in the Arena.' : 'Solo mode: Challenges use your own team numbers.'); setTimeout(() => location.reload(), 900); };
    const tb = h.querySelector('#themeBtn'), icon = () => { tb.textContent = document.documentElement.dataset.theme === 'light' ? '🌙' : '☀️'; };
    icon(); tb.onclick = () => { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; try { localStorage.setItem(THEME_KEY, t); } catch (e) {} setTheme(t); icon(); if (window.Chart && document.querySelector('canvas')) location.reload(); };
    recheck();
    const ib = h.querySelector('#instBtn');
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (!standalone && /iPhone|iPad/i.test(navigator.userAgent)) { ib.style.display = ''; ib.onclick = () => toast('On iPhone: tap Share, then Add to Home Screen'); }
    addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ib.style.display = ''; ib.onclick = async () => { e.prompt(); await e.userChoice; ib.style.display = 'none'; }; });
  }

  function profileModal(onDone, required) {
    let m = document.getElementById('profModal');
    if (!m) {
      m = document.createElement('div'); m.className = 'modal'; m.id = 'profModal';
      m.innerHTML = `<div class="card"><span class="kicker">Your lab identity</span><h3 style="margin:8px 0 6px">Who is playing?</h3>
        <div class="seg" role="tablist"><button type="button" data-mode="ind">Independent learner</button><button type="button" data-mode="class">I have a class code</button></div>
        <div class="field"><label class="tiny" for="pfName">Full name</label><input id="pfName" autocomplete="name"></div>
        <div data-for="ind">
          <div class="field"><label class="tiny" for="pfEmail">Email</label><input id="pfEmail" type="email" autocomplete="email"></div>
          <div class="field"><label class="tiny" for="pfInst">University or institution</label><input id="pfInst" autocomplete="organization"></div>
          <div class="grid g2"><div class="field"><label class="tiny" for="pfProg">Programme</label><input id="pfProg" placeholder="e.g. MBA, PGDM, BBA"></div>
          <div class="field"><label class="tiny" for="pfCountry">Country</label><input id="pfCountry" placeholder="e.g. India"></div></div>
        </div>
        <div data-for="class">
          <div class="grid g2"><div class="field"><label class="tiny" for="pfRoll">Roll or registration number</label><input id="pfRoll"></div>
          <div class="field"><label class="tiny" for="pfCode">Class code (from faculty)</label><input id="pfCode" autocomplete="off"></div></div>
        </div>
        <div class="field"><label class="tiny" for="pfTeam">Team code (optional, gives your team its own challenge numbers)</label><input id="pfTeam" placeholder="e.g. T07"></div>
        <label class="consent tiny"><input type="checkbox" id="pfOk2"><span>I agree that my name, institution, scores and reflections are stored to track my learning and, if I join a class, shared with my faculty. <a href="${ROOT}privacy/" target="_blank" rel="noopener">Privacy notice</a></span></label>
        <p class="tiny" id="pfMsg" style="min-height:1.2em;margin:6px 0 10px"></p>
        <div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap"><button class="btn btn-g" id="pfX">Later</button><button class="btn btn-p" id="pfOk">Register</button></div></div>`;
      document.body.appendChild(m);
    }
    const p = state.profile, $m = (id) => m.querySelector(id);
    let mode = p.mode || (p.code ? 'class' : 'ind');
    const setMode = (md) => { mode = md; m.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.mode === md));
      m.querySelectorAll('[data-for]').forEach(d => d.style.display = d.dataset.for === md ? '' : 'none'); };
    m.querySelectorAll('.seg button').forEach(b => b.onclick = () => setMode(b.dataset.mode)); setMode(mode);
    $m('#pfName').value = p.name || ''; $m('#pfEmail').value = p.email || ''; $m('#pfInst').value = p.inst || ''; $m('#pfProg').value = p.prog || '';
    $m('#pfCountry').value = p.country || ''; $m('#pfRoll').value = p.roll || ''; $m('#pfCode').value = p.code || ''; $m('#pfTeam').value = p.team || '';
    $m('#pfOk2').checked = !!p.consent;
    const msg = $m('#pfMsg');
    const say = (t, c) => { msg.innerHTML = t; msg.style.color = c || 'var(--ink-2)'; };
    say(isMember() ? '<b style="color:var(--teal)">Registered.</b> All modules are open. You can update your team code here.' : p.status === 'pending' ? '<b style="color:var(--gold)">Registration sent.</b> Your faculty will approve it. Module 1 of each course is open meanwhile.' : p.status === 'badcode' ? 'That class code was not found. Check it with your faculty, or register as an independent learner.' : '');
    $m('#pfOk').textContent = isMember() ? 'Save' : p.status === 'pending' ? 'Check again' : 'Register';
    m.classList.add('on');
    const x = $m('#pfX'); x.textContent = required ? 'Continue as guest (Module 1 only)' : 'Close';
    x.onclick = () => { m.classList.remove('on'); if (required) { try { sessionStorage.setItem('lab.guest', '1'); } catch (e) {} } };
    const refreshWho = () => { const w = document.querySelector('#whoBtn'); if (w) w.innerHTML = `<span class="av">${initials(p.name)}</span><span class="nm">${whoLabel()}</span>`; };
    $m('#pfOk').onclick = async () => {
      const v = (id) => $m(id).value.trim();
      const f = { mode, name: v('#pfName'), email: v('#pfEmail').toLowerCase(), inst: v('#pfInst'), prog: v('#pfProg'), country: v('#pfCountry'), roll: v('#pfRoll'), code: v('#pfCode').toUpperCase() };
      const consent = $m('#pfOk2').checked;
      if (!f.name) { say('Please enter your name.', 'var(--coral)'); return; }
      if (mode === 'ind' && (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email) || !f.inst)) { say('Please enter a valid email and your university or institution.', 'var(--coral)'); return; }
      if (mode === 'class' && (!f.roll || !f.code)) { say('Please enter your roll number and the class code from your faculty.', 'var(--coral)'); return; }
      if (!consent) { say('Please tick the consent box to register.', 'var(--coral)'); return; }
      const keys = mode === 'ind' ? ['name', 'email', 'inst', 'prog', 'country'] : ['name', 'roll', 'code'];
      const changed = mode !== p.mode || keys.some(k => f[k] !== (p[k] || ''));
      p.team = v('#pfTeam').toUpperCase();
      if (isMember() && !changed) { p.consent = true; save(state); m.classList.remove('on'); toast('Saved'); refreshWho(); onDone && onDone(); return; }
      Object.assign(p, f, { consent: true }); if (mode === 'ind') { p.section = 'Independent'; p.code = ''; } else { p.email = ''; }
      const btn = $m('#pfOk'); btn.disabled = true; btn.textContent = 'Checking...'; say('Checking your registration...');
      const d = await verify(); btn.disabled = false;
      if (!d) { btn.textContent = 'Register'; save(state); say('Could not reach the server. Check your connection and try again.', 'var(--coral)'); return; }
      const was = isMember(); apply(d); refreshWho();
      if (d.status === 'approved') { m.classList.remove('on'); toast('Registered. Welcome, ' + f.name.split(' ')[0]); if (!was && document.querySelector('.gate')) location.reload(); else onDone && onDone(); return; }
      btn.textContent = d.status === 'pending' ? 'Check again' : 'Register';
      if (d.status === 'pending') say('<b style="color:var(--gold)">Registration sent.</b> Your faculty will approve it. Module 1 of each course is open meanwhile.');
      else if (d.status === 'badcode') say('That class code was not found. Check it with your faculty, or register as an independent learner.', 'var(--coral)');
      else if (d.status === 'rejected') say('Your faculty did not approve this registration. Please contact your faculty.', 'var(--coral)');
      else say('Please check your details and try again.', 'var(--coral)');
    };
  }

  function footer() {
    const f = document.createElement('footer');
    f.innerHTML = `<div class="wrap"><span>Decidian Management Lab · Prepared by <b style="color:var(--ink-2)">Dr Ravishankar S Ulle</b></span><span>Free for learning · <a href="${ROOT}#faq" style="text-decoration:underline">FAQs</a> · <a href="${ROOT}#contact" style="text-decoration:underline">Contact</a> · <a href="${ROOT}privacy/" style="text-decoration:underline">Privacy</a> · <a href="${ROOT}faculty/" style="text-decoration:underline">For faculty</a></span></div>`;
    document.body.appendChild(f);
    socialBar(); feedbackTab();
  }

  // ---------- like and share: one floating pill on public pages ----------
  function socialBar() {
    if (document.querySelector('.social') || /\/(faculty|leaderboard|test|verify)\//.test(location.pathname)) return;
    const base = new URL(ROOT, location.href).pathname, page = (location.pathname.slice(base.length).replace(/index\.html$/, '').replace(/\/+$/, '') || 'home').toLowerCase();
    const url = location.origin + location.pathname.replace(/index\.html$/, ''), name = document.title.replace(/\s*\|\s*Decidian Management Lab\s*$/, '').replace(/:\s*Free [^|]*$/i, '');
    const text = name === document.title || page === 'home' ? 'Free business simulations for management students and faculty: Decidian Management Lab' : name + ': a free business simulation on Decidian Management Lab';
    const mine = () => { try { return JSON.parse(localStorage.getItem('lab.likes') || '{}'); } catch (e) { return {}; } };
    const el = document.createElement('div'); el.className = 'social';
    el.innerHTML = `<button class="like" aria-pressed="false" title="Like this page"><span class="hrt">♡</span><b>Like</b></button><button class="shr" title="Share this page" aria-haspopup="true">↗ <b>Share</b></button>
      <div class="shmenu" role="menu" hidden><button data-s="copy">🔗 Copy link</button><a data-s="wa" target="_blank" rel="noopener">🟢 WhatsApp</a><a data-s="li" target="_blank" rel="noopener">💼 LinkedIn</a><a data-s="x" target="_blank" rel="noopener">✖ X</a><button data-s="ig">📸 Instagram</button><a data-s="gm" target="_blank" rel="noopener">📧 Gmail</a><a data-s="mail">✉️ Other email app</a></div>`;
    document.body.appendChild(el);
    const like = el.querySelector('.like'), menu = el.querySelector('.shmenu'); let count = null;
    const draw = () => { const on = !!mine()[page]; like.classList.toggle('on', on); like.setAttribute('aria-pressed', on); like.querySelector('.hrt').textContent = on ? '♥' : '♡';
      like.querySelector('b').textContent = count == null || count < 1 ? (on ? 'Liked' : 'Like') : count.toLocaleString('en-IN'); };
    draw();
    getJSON({ action: 'likes', page }, 120).then(d => { if (d && d.ok && typeof d.likes === 'number') { count = d.likes; const m = mine(); if (m[page] && count < 1) count = 1; draw(); } }).catch(() => {});
    like.onclick = () => { const m = mine(), on = !m[page]; if (on) m[page] = 1; else delete m[page];
      try { localStorage.setItem('lab.likes', JSON.stringify(m)); sessionStorage.removeItem('lab.q.' + new URLSearchParams({ action: 'likes', page })); } catch (e) {}
      if (count != null) count = Math.max(0, count + (on ? 1 : -1)); draw(); post({ type: 'like', page, delta: on ? 1 : -1 });
      if (on) { like.classList.add('pop'); setTimeout(() => like.classList.remove('pop'), 450); } };
    const links = { wa: 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), li: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url),
      x: 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url), mail: 'mailto:?subject=' + encodeURIComponent(name) + '&body=' + encodeURIComponent(text + '\n\n' + url),
      gm: 'https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(name) + '&body=' + encodeURIComponent(text + '\n\n' + url) };
    menu.querySelectorAll('a[data-s]').forEach(a => { a.href = links[a.dataset.s]; a.onclick = () => { menu.hidden = true; }; });
    // Instagram has no web share link: copy the caption and link, then open Instagram to paste it
    menu.querySelector('[data-s="ig"]').onclick = async () => { menu.hidden = true;
      if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: name, text, url }); return; } catch (x) { if (x && x.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(text + ' ' + url); } catch (e) {}
      toast('Caption and link copied. Paste them in your Instagram story, post or message.'); setTimeout(() => window.open('https://www.instagram.com/', '_blank', 'noopener'), 600); };
    menu.querySelector('[data-s="copy"]').onclick = async () => { try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { prompt('Copy this link', url); } menu.hidden = true; };
    el.querySelector('.shr').onclick = async (e) => { e.stopPropagation();
      if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: name, text, url }); return; } catch (x) { if (x && x.name === 'AbortError') return; } }
      menu.hidden = !menu.hidden; };
    document.addEventListener('click', (e) => { if (!el.contains(e.target)) menu.hidden = true; });
  }

  // ---------- feedback: a side tab on every page ----------
  let openFb = null;
  function feedbackTab() {
    const esc = (v) => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    if (document.querySelector('.fbtab') || /\/leaderboard\//.test(location.pathname)) return;
    const base = new URL(ROOT, location.href).pathname, page = (location.pathname.slice(base.length).replace(/index\.html$/, '').replace(/\/+$/, '') || 'home').toLowerCase();
    const title = document.title.replace(/\s*\|\s*Decidian Management Lab\s*$/, '').replace(/:\s*Free [^|]*$/i, '');
    const tab = document.createElement('button'); tab.className = 'fbtab'; tab.innerHTML = '<span>💬</span><b>Feedback</b>'; tab.setAttribute('aria-label', 'Send feedback');
    const dr = document.createElement('div'); dr.className = 'fbdrawer'; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-label', 'Feedback'); dr.hidden = true;
    const types = [['Suggestion', '💡'], ['Problem', '🐞'], ['Content error', '📚'], ['Praise', '👍'], ['Other', '💬']], faces = ['😞', '🙁', '😐', '🙂', '😍'];
    dr.innerHTML = `<div class="fbhead"><div><b>Share your feedback</b><span>Help us make Decidian better. It takes 30 seconds.</span></div><button class="fbx" aria-label="Close">✕</button></div>
      <div class="fbbody"><p class="fbabout">About: <b>${esc(title)}</b></p>
        <label class="fblab">What is it about?</label><div class="fbtypes">${types.map(([t, i], k) => `<button type="button" data-t="${t}" class="${k ? '' : 'on'}">${i} ${t}</button>`).join('')}</div>
        <label class="fblab">How useful is this page? <span>(optional)</span></label><div class="fbfaces">${faces.map((f, k) => `<button type="button" data-r="${k + 1}" aria-label="${k + 1} of 5">${f}</button>`).join('')}</div>
        <label class="fblab" for="fbMsg">Your message</label><textarea id="fbMsg" maxlength="1000" rows="5" placeholder="What worked, what did not, or what should we add?"></textarea><div class="fbcount"><span id="fbCount">0</span>/1000</div>
        <label class="fblab" for="fbMail">Email, if you would like a reply <span>(optional)</span></label><input id="fbMail" type="email" placeholder="you@example.com" autocomplete="email">
        <p class="fbnote">Only the site owner reads feedback. Your email is used only to reply.</p>
        <button class="fbsend" type="button">Send feedback</button></div>
      <div class="fbdone" hidden><div class="fbok">✓</div><b>Thank you!</b><p>Your feedback reached us. We read every message.</p><button class="fbclose" type="button">Close</button></div>`;
    document.body.appendChild(tab); document.body.appendChild(dr);
    const p = state.profile || {}; if (p.email) dr.querySelector('#fbMail').value = p.email;
    let type = 'Suggestion', rating = '';
    const open = (o) => { dr.hidden = !o; tab.classList.toggle('on', o); if (o) setTimeout(() => dr.querySelector('#fbMsg').focus(), 60); };
    tab.onclick = () => open(dr.hidden);
    // other buttons (Suggest a course, Report a problem) open the panel with a type and starter text
    openFb = (t, pre) => { const b = dr.querySelector(`.fbtypes button[data-t="${t}"]`); if (b) b.click(); dr.querySelector('.fbbody').hidden = false; dr.querySelector('.fbdone').hidden = true;
      const m = dr.querySelector('#fbMsg'); if (pre && !m.value) { m.value = pre; dr.querySelector('#fbCount').textContent = pre.length; } open(true); setTimeout(() => { m.focus(); m.setSelectionRange(m.value.length, m.value.length); }, 80); }; dr.querySelector('.fbx').onclick = () => open(false); dr.querySelector('.fbclose').onclick = () => open(false);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dr.hidden) open(false); });
    dr.querySelectorAll('.fbtypes button').forEach(b => b.onclick = () => { type = b.dataset.t; dr.querySelectorAll('.fbtypes button').forEach(x => x.classList.toggle('on', x === b)); });
    dr.querySelectorAll('.fbfaces button').forEach(b => b.onclick = () => { rating = rating === b.dataset.r ? '' : b.dataset.r; dr.querySelectorAll('.fbfaces button').forEach(x => x.classList.toggle('on', x.dataset.r === rating)); });
    const msg = dr.querySelector('#fbMsg'); msg.oninput = () => { dr.querySelector('#fbCount').textContent = msg.value.length; msg.classList.remove('bad'); };
    dr.querySelector('.fbsend').onclick = () => {
      const m = msg.value.trim(), mail = dr.querySelector('#fbMail').value.trim();
      if (m.length < 5) { msg.classList.add('bad'); toast('Please write a few words first.'); return; }
      if (mail && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)) { toast('That email does not look right. Leave it blank if you prefer.'); return; }
      const last = Number(localStorage.getItem('lab.fbAt') || 0); if (Date.now() - last < 60000) { toast('Thanks! Please wait a minute before sending more.'); return; }
      post(Object.assign({ type: 'feedback', page, ftype: type, rating, message: m, email: mail }, p.name ? { name: p.name, roll: p.roll || p.email || '', classCode: p.code || '' } : {}));
      try { localStorage.setItem('lab.fbAt', Date.now()); } catch (e) {}
      dr.querySelector('.fbbody').hidden = true; dr.querySelector('.fbdone').hidden = false; msg.value = '';
      setTimeout(() => { dr.querySelector('.fbbody').hidden = false; dr.querySelector('.fbdone').hidden = true; }, 60000);
    };
  }

  function reveal() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }

  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => {}));
  // add manifest and icons to every page
  (function () { const h = document.head; const add = (tag, a) => { const e = document.createElement(tag); Object.assign(e, a); h.appendChild(e); };
    add('link', { rel: 'manifest', href: ROOT + 'manifest.webmanifest' }); if (!document.querySelector('link[rel="icon"]')) add('link', { rel: 'icon', type: 'image/png', href: ROOT + 'assets/icons/icon-192.png' }); add('link', { rel: 'apple-touch-icon', href: ROOT + 'assets/icons/icon-192.png' });
    add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }); add('meta', { name: 'mobile-web-app-capable', content: 'yes' }); })();

  window.LAB = { openFeedback: (t, pre) => openFb ? openFb(t || 'Suggestion', pre || '') : null, loadSkills, teamPlay, ROOT, SCORE_URL, COURSES, state, save, progress, markDone, post, who, mode, setMode, isoWeek, inClass, getJSON, contestFor, boardUrl, simPct, coursePct, gradeOf, simDone, simScore, courseStatus, issueCert, celebrate, cheer, confetti, rng, submit, track, initSim, toast, header, footer, reveal, profileModal, isMember, open, MSG, MODULE_OF };
})();
