/* Course hub renderer */
function renderHub(key) {
  const c = LAB.COURSES[key];
  LAB.header(key);
  const n = c.modules.reduce((a, m) => a + m.sims.length, 0);
  const main = document.querySelector('main');
  main.innerHTML = `
  <section class="sim-hero"><div class="wrap">
    <div class="crumb"><a href="${LAB.ROOT}">Home</a><span>/</span><span>${c.short}</span></div>
    <div class="sec-head" style="margin-bottom:0">
      <div><span class="kicker">${c.tag}</span><h1 style="font-size:clamp(1.8rem,4.5vw,3rem);margin-top:10px;max-width:800px">${c.title}</h1>
      <p class="muted" style="margin-top:12px">${c.modules.length} modules · ${n} simulations · each with Concept Clarity, three Missions, a Challenge and Reflect</p></div>
      <div class="ring" style="--p:${LAB.coursePct(key)};width:84px;height:84px"><span style="width:70px;height:70px;font-size:1rem">${LAB.coursePct(key)}%</span></div>
    </div>${LAB.isMember() ? '' : `<div class="card gbanner"><div><span class="kicker">${LAB.state.profile.status === 'pending' ? 'Waiting for faculty approval' : 'Guest mode'}</span><p class="muted" style="margin-top:6px">Module 1 is open to everyone. Register free, as an independent learner or with your faculty's class code, to open every module.</p></div><button class="btn btn-p" id="hubReg">Register</button></div>`}</div></section>
  <section style="padding-top:20px"><div class="wrap">${certStrip(key)}<div id="skillStrip"></div><div id="mods"></div></div></section>`;
  const box = main.querySelector('#mods');
  c.modules.forEach((m, i) => {
    const el = document.createElement('div'); el.className = 'card mod reveal' + (i === 0 ? ' open' : '');
    el.innerHTML = `<div class="mod-h"><div class="num" style="background:${m.c}22;color:${m.c};border:1px solid ${m.c}55">M${m.n}</div>
      <div class="meta"><h3>${m.t}</h3><span class="tiny">Module ${m.n} · ${m.sims.length} simulations${LAB.open('M' + m.n) ? '' : ' · 🔒 Register free to open'}</span></div><span class="arrow">▾</span></div>
      <div class="mod-b"><div><div class="sims">${m.sims.map(s => simCard(s, m)).join('')}</div>
        <a class="card testlink" href="${LAB.ROOT}test/?c=${key}&m=${m.n}" style="display:flex;gap:12px;align-items:center;margin-top:14px;padding:12px 16px"><span style="font-size:1.5rem">📝</span><span style="flex:1"><b>Module ${m.n} test</b><span class="tiny" style="display:block;color:var(--ink-2)">Individual, timed, about 12 questions on this module. Your first attempt is your official score.</span></span><span class="tiny" style="color:var(--teal);font-weight:600">Take the test →</span></a></div></div></div>`;
    el.querySelector('.mod-h').onclick = () => el.classList.toggle('open');
    box.appendChild(el);
  });
  const hr = main.querySelector('#hubReg'); if (hr) hr.onclick = () => LAB.profileModal();
  LAB.footer(); LAB.reveal();
}
function simCard(s, m) {
  const mod = s.x ? (LAB.MODULE_OF[s.id] || 'M' + m.n) : 'M' + m.n;
  const live = s.status !== 'soon', pct = LAB.simPct(s.id), done = Math.round(pct / 100 * 6);
  const tag = !LAB.open(mod) ? '<span class="chip">🔒 Register</span>' : s.status === 'preview' ? '<span class="chip g">Design preview</span>' : s.status === 'live' ? '<span class="chip t">Live</span>' : '<span class="chip">Coming soon</span>';
  const inner = `<div style="display:flex;justify-content:space-between;align-items:center"><div class="ico" style="background:${m.c}22">${s.ico}</div>${tag}</div>
    <h3 style="font-size:1.02rem">${s.t}</h3><p class="tiny" style="color:var(--ink-2)">${s.blurb}</p>
    <div class="dots">${Array.from({ length: 6 }, (_, k) => `<i class="${k < done ? 'd' : ''}"></i>`).join('')}</div>
    <div class="row">${s.x ? `<span class="chip">Shared from ${s.from}</span>` : `<span class="chip">Module ${m.n}</span>`}<span class="chip">Bloom ${s.bloom}</span></div>`;
  return live ? `<a class="sim" href="${LAB.ROOT}${s.url}">${inner}</a>` : `<div class="sim locked">${inner}</div>`;
}
function certStrip(key) {
  const s = LAB.courseStatus(key), n = s.completeMods.length, N = s.mods.length;
  const msg = s.complete ? `Course complete · Grade ${s.grade.letter} (${s.grade.label}). Your completion certificate is ready.`
    : n ? `${n} of ${N} modules complete. Your participation certificate is ready; finish all ${N} for a graded completion certificate.`
    : `Complete any one module for a participation certificate, and all ${N} for a graded completion certificate (A to D).`;
  return `<a class="card certstrip" href="${LAB.ROOT}certificates/" style="display:flex;gap:14px;align-items:center;margin-bottom:16px;padding:14px 18px">
    <span style="font-size:1.8rem">${s.complete ? '🎓' : n ? '🏅' : '🎯'}</span><span style="flex:1"><span class="kicker">Certificates</span><span class="tiny" style="display:block;color:var(--ink-2);margin-top:4px">${msg}</span></span>
    <span class="tiny" style="color:var(--teal);font-weight:600;white-space:nowrap">View →</span></a>`;
}

// skills this course builds, shown above the modules
document.addEventListener('DOMContentLoaded', () => setTimeout(() => {
  const box = document.getElementById('skillStrip'); if (!box || !window.LAB) return;
  const key = Object.keys(LAB.COURSES).find(k => location.pathname.replace(/\/+$/, '/').endsWith('/' + LAB.COURSES[k].hub)); if (!key) return;
  LAB.loadSkills().then(K => { if (!K) return; const cnt = {};
    LAB.COURSES[key].modules.forEach(m => m.sims.forEach(s => K.tagsOf(s.id).forEach(t => cnt[t] = (cnt[t] || 0) + 1)));
    const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 8), comps = [...new Set(Object.keys(cnt).map(t => K.SK[t].comp))];
    box.innerHTML = `<div class="card" style="margin-bottom:18px"><div class="sec-head" style="align-items:center;gap:14px;flex-wrap:wrap"><div><span class="kicker">Skills this course builds</span><p class="tiny" style="margin:4px 0 10px">${comps.length} of the 7 Decidian competencies and ${Object.keys(cnt).length} of 30 skills.</p><div style="display:flex;flex-wrap:wrap;gap:8px">${top.map(t => `<span class="chip">${K.COMPETENCIES.find(c => c.id === K.SK[t].comp).ico} ${K.SK[t].t}</span>`).join('')}</div></div><a class="btn btn-g" href="${LAB.ROOT}skills/">My skills and learning path →</a></div></div>`; });
}, 0));
