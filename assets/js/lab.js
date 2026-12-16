/* Decidian Management Lab core: catalogue, profile, progress, scoring, seeded scenarios */
(function () {
  const SRC = document.currentScript.src;
  const ROOT = SRC.replace(/assets\/js\/lab\.js.*$/, '');
  const SCORE_URL = 'https://script.google.com/macros/s/AKfycby2252GBUyWD8m5-vhQIbZ-4-M_je3UyZqZrO_HD2FLZR01CuxIQPa1VjnNAP4LsaBK/exec';
  const KEY = 'lscmsom.v1';

  // ---------- catalogue (assets/js/catalogue.js) ----------
  const { COURSES, MODULE_OF } = window.LAB_CATALOGUE;

  // ---------- storage ----------
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  const state = load(); state.profile ||= {}; state.progress ||= {};
  const progress = (simId) => (state.progress[simId] ||= { done: {}, best: 0 });
  const markDone = (simId, tab, score) => { const p = progress(simId); const first = !p.done[tab]; p.done[tab] = true; if (score != null && score !== '') { p.best = Math.max(p.best, score); p.scores = p.scores || {}; p.scores[tab] = Math.max(p.scores[tab] == null ? 0 : p.scores[tab], score); } save(state); if (first) track('complete', { tab, detail: score != null ? 'score ' + score : '' }); };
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
      return fetch(SCORE_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: data });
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
  // ---------- UI helpers ----------
  function toast(msg) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }
  const whoLabel = () => { const p = state.profile; return isMember() ? p.name.split(' ')[0] : p.status === 'pending' ? 'Pending' : 'Register'; };
  const initials = (n) => (n || 'Guest').split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();

  function header(active) {
    const p = state.profile;
    const h = document.createElement('header'); h.className = 'topbar';
    h.innerHTML = `<div class="wrap">
      <a class="brand" href="${ROOT}"><span class="logo"><span>DM</span></span>Decidian Management Lab</a>
      <nav class="nav">
        <a href="${ROOT}" class="${active === 'home' ? 'on' : ''}">Home</a>
        <a href="${ROOT}#courses">All courses</a>${COURSES[active] ? `<a href="${ROOT}${COURSES[active].hub}" class="on">${COURSES[active].short}</a>` : ''}
      </nav>
      <button class="btn btn-g install" id="instBtn" style="display:none;padding:8px 12px;font-size:.82rem">⬇ Install app</button>
      <button class="who" id="whoBtn"><span class="av">${initials(p.name)}</span><span class="nm">${whoLabel()}</span></button>
    </div>`;
    document.body.prepend(h);
    h.querySelector('#whoBtn').onclick = () => profileModal();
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
    f.innerHTML = `<div class="wrap"><span>Decidian Management Lab · Prepared by <b style="color:var(--ink-2)">Dr Ravishankar S Ulle</b></span><span>Free for learning · <a href="${ROOT}privacy/" style="text-decoration:underline">Privacy</a> · <a href="${ROOT}faculty/" style="text-decoration:underline">For faculty</a></span></div>`;
    document.body.appendChild(f);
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

  window.LAB = { ROOT, SCORE_URL, COURSES, state, save, progress, markDone, simPct, coursePct, rng, submit, track, initSim, toast, header, footer, reveal, profileModal, isMember, open, MSG, MODULE_OF };
})();
