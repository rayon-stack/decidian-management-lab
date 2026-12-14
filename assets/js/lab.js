/* LSCM&SOM Lab core: catalogue, profile, progress, scoring, seeded scenarios */
(function () {
  const SRC = document.currentScript.src;
  const ROOT = SRC.replace(/assets\/js\/lab\.js.*$/, '');
  const SCORE_URL = 'https://script.google.com/macros/s/AKfycby2252GBUyWD8m5-vhQIbZ-4-M_je3UyZqZrO_HD2FLZR01CuxIQPa1VjnNAP4LsaBK/exec';
  const KEY = 'lscmsom.v1';

  // ---------- catalogue ----------
  const LIVE = {"dt-m1-maturity": "som/maturity-diagnostic/", "dt-m1-servitize": "som/product-to-service/", "dt-m1-sorter": "som/digitize-digitalize-transform/", "dt-m2-ai": "som/ai-forecast-duel/", "dt-m2-oee": "som/smart-factory-oee/", "dt-m2-pdm": "som/predictive-maintenance/", "dt-m2-twin": "som/digital-twin-what-if/", "dt-m3-adoption": "som/adoption-curve/", "dt-m3-portfolio": "som/use-case-portfolio/", "dt-m3-roadmap": "som/roadmap-builder/", "dt-m4-cyber": "som/cyber-incident-response/", "dt-m4-data": "som/data-quality-cleanup/", "dt-m4-legacy": "som/legacy-integration/", "dt-m4-reskill": "som/reskilling-planner/", "dt-m5-agent": "som/human-or-ai-agent/", "dt-m5-scenario": "som/industry-5-scenarios/", "scm-contract": "scm/supply-contracts/", "scm-eoq": "scm/eoq-quantity-discounts/", "scm-fc": "scm/forecasting-studio/", "scm-m1-drivers": "scm/six-drivers/", "scm-m1-fit": "scm/strategic-fit/", "scm-m1-spice": "scm/spice-route/", "scm-m2-cog": "scm/centre-of-gravity/", "scm-m2-network": "scm/network-designer/", "scm-m2-omni": "scm/omni-channel/", "scm-m3-3pl": "scm/3pl-contract/", "scm-m3-mode": "scm/mode-choice/", "scm-m3-monsoon": "scm/monsoon-trade/", "scm-m3-route": "scm/route-builder/", "scm-m4-auction": "scm/auction-scorecard/", "scm-m4-kraljic": "scm/kraljic-sorter/", "scm-m4-tlc": "scm/landed-cost/", "scm-m4-toc": "scm/bottleneck-factory/", "scm-m5-carbon": "scm/carbon-cut-planner/", "scm-m5-case": "scm/tech-business-case/", "scm-m5-resilience": "scm/disruption-resilience/", "scm-m5-tower": "scm/control-tower/", "scm-nego": "scm/supplier-negotiation/", "scm-nv": "scm/newsvendor-festival-stock/", "scm-pool": "scm/risk-pooling/", "scm-reverse": "scm/returns-reverse-logistics/", "scm-rm": "scm/revenue-management/", "scm-scor": "scm/scor-scorecard/", "scm-sop": "scm/sop-aggregate-planning/", "scm-ss": "scm/safety-stock-service-level/", "scm-wh": "scm/warehouse-slotting/", "som-balance": "som/line-balancing/", "som-blueprint": "som/service-blueprint/", "som-capability": "som/process-capability-six-sigma/", "som-capacity": "som/capacity-decision-trees/", "som-lean": "som/lean-flow-kanban/", "som-learning": "som/learning-curve-work-study/", "som-location": "som/location-break-even/", "som-mrp": "som/mrp-explosion/", "som-ppm": "som/product-process-matrix/", "som-priorities": "som/competitive-priorities/", "som-productivity": "som/productivity-tracker/", "som-project": "som/project-planner-cpm/", "som-queue": "som/queue-lab/", "som-schedule": "som/shop-floor-scheduling/", "som-spc": "som/spc-control-room/"};
  const S = (id, t, ico, blurb, bloom, extra = {}) => ({ id, t, ico, blurb, bloom, status: LIVE[id] ? 'live' : 'soon', url: LIVE[id], ...extra });
  const COURSES = {
    scm: {
      code: 'Supply Chain Management', title: 'Supply Chain Management', short: 'SCM', color: '#19c3b2', glow: '#19c3b2',
      tag: 'For learners in any university · MBA, PGDM, BBA, MCom, MSc', hub: 'scm/',
      modules: [
        { n: 1, t: 'Foundations and Strategic Fit', c: '#19c3b2', sims: [
          S('scm-m1-beer', 'The Beer Game', '🍺', 'Run one stage of a four-stage chain and tame the bullwhip effect.', 'L2-L4', { status: 'live', url: 'scm/beer-game/' }),
          S('scm-m1-fit', 'Strategic Fit Lab', '🎯', 'Match efficient or responsive chains to functional and innovative products.', 'L2-L4'),
          S('scm-m1-drivers', 'Six Drivers Mixer', '🎛️', 'Tune facilities, inventory, transport, information, sourcing and pricing.', 'L3-L4'),
          S('scm-scor', 'SCOR Scorecard', '📏', 'Build a balanced scorecard of reliability, speed, agility, cost and assets.', 'L2-L4'),
          S('scm-m1-spice', 'Spice Route Trader', '🐪', 'Indian knowledge lens: caravans, hundi credit and shared risk on ancient routes.', 'L2-L4') ] },
        { n: 2, t: 'Network and Facility Design', c: '#5aa9ff', sims: [
          S('scm-m2-network', 'India Network Designer', '🗺️', 'Place one to four warehouses on an India map and watch cost and service.', 'L3-L5'),
          S('scm-m2-cog', 'Centre of Gravity Lab', '📍', 'Drag markets, change volumes and find the best first site.', 'L3'),
          S('scm-pool', 'Risk Pooling', '🧺', 'Centralise or decentralise stock and watch safety stock shrink.', 'L3-L4'),
          S('scm-wh', 'Warehouse Slotting', '🏬', 'Lay out a distribution centre and slot fast movers to cut picking time.', 'L3-L4'),
          S('scm-m2-omni', 'Omni-channel Order Router', '🛍️', 'Route orders to warehouse, store or dark store under live demand.', 'L3-L4') ] },
        { n: 3, t: 'Demand and Supply Planning', c: '#8b7bff', sims: [
          S('scm-fc', 'Forecasting Studio', '🔮', 'Moving average, smoothing, trend and seasonality, judged by error and tracking signal.', 'L3-L4'),
          S('scm-sop', 'S&OP Planning Room', '🗓️', 'Chase, level or mixed: balance hiring, overtime and stock across a year.', 'L3-L5'),
          S('scm-rm', 'Revenue Management Desk', '💺', 'Protect seats and rooms for high fares without leaving them empty.', 'L3-L5') ] },
        { n: 4, t: 'Inventory Management', c: '#f5b72e', sims: [
          S('scm-eoq', 'EOQ and Quantity Discounts', '📦', 'Find the order size that balances ordering and holding cost.', 'L3-L4'),
          S('scm-ss', 'Safety Stock and Service Level', '🛟', 'Set reorder points under uncertain demand and lead time.', 'L3-L4'),
          S('scm-nv', 'Newsvendor: Festival Stock', '🪔', 'How much to stock for a one-season product?', 'L3-L5'),
          S('scm-contract', 'Supply Contracts', '📝', 'Buyback and revenue sharing to make the whole chain earn more.', 'L4-L5') ] },
        { n: 5, t: 'Transportation and Logistics', c: '#ff6b5b', sims: [
          S('scm-m3-mode', 'Mode Choice Lane Game', '🚆', 'Road, rail or waterway: landed cost, stock in transit and carbon.', 'L3-L4'),
          S('scm-m3-route', 'Route Builder', '🛣️', 'Direct, milk run or hub and spoke for a growing delivery map.', 'L3-L4'),
          S('scm-m3-3pl', '3PL Contract and SLA', '🤝', 'Negotiate rates, penalties and data sharing with a logistics partner.', 'L4-L5'),
          S('scm-reverse', 'Returns and Reverse Logistics', '↩️', 'Design a returns network for e-commerce: refurbish, resell or recycle.', 'L3-L5'),
          S('scm-m3-monsoon', 'Monsoon Maritime Trade', '⛵', 'Indian knowledge lens: sail with the trade winds from Muziris.', 'L2-L4') ] },
        { n: 6, t: 'Sourcing, Procurement and Production', c: '#19c3b2', sims: [
          S('scm-m4-kraljic', 'Kraljic Sorter', '🧩', 'Segment a buying portfolio by impact and supply risk.', 'L2-L4'),
          S('scm-m4-tlc', 'Total Landed Cost Challenge', '🧮', 'Three quotes, hidden costs, one decision.', 'L3-L5'),
          S('scm-m4-auction', 'Reverse Auction and Scorecard', '🔨', 'Run a live auction, then weigh price against quality and risk.', 'L3-L5'),
          S('scm-nego', 'Supplier Negotiation', '🤝', 'Prepare BATNA and walk-away points, then trade concessions.', 'L3-L5'),
          S('scm-m4-toc', 'Bottleneck Factory', '🏭', 'Find the constraint, raise OEE and lift plant output.', 'L3-L4') ] },
        { n: 7, t: 'Technology, Sustainability and Risk', c: '#5aa9ff', sims: [
          S('scm-m5-case', 'Tech Business Case', '💻', 'NPV with adoption risk: should you buy the system?', 'L3-L5'),
          S('scm-m5-tower', 'Control Tower Exceptions', '🛰️', 'Triage live delays, shortages and port holds.', 'L3-L4'),
          S('scm-m5-carbon', 'Carbon Cut Planner', '🌱', 'Rank levers by cost per tonne and close the Scope 3 gap.', 'L4-L6'),
          S('scm-m5-resilience', 'Disruption and Resilience', '⚡', 'Triple-A choices before and after a shock.', 'L4-L5') ] }
      ]
    },
    som: {
      code: 'Systems and Operations Management', title: 'Systems and Operations Management', short: 'SOM', color: '#5aa9ff', glow: '#8b7bff',
      tag: 'For learners in any university · MBA, PGDM, BBA, BTech, MSc', hub: 'som/',
      modules: [
        { n: 1, t: 'Operations Strategy and Productivity', c: '#5aa9ff', sims: [
          S('som-priorities', 'Competitive Priorities', '🏁', 'Order winners and qualifiers: what should operations be best at?', 'L2-L4'),
          S('som-productivity', 'Productivity Tracker', '📈', 'Measure single and multifactor productivity and find the real gain.', 'L3'),
          S('som-ppm', 'Product-Process Matrix', '🧭', 'Match job shop, batch, line or continuous flow to the product.', 'L2-L4'),
          S('som-blueprint', 'Service Blueprint', '🗺️', 'Map a hospital OPD visit and fix the fail points.', 'L3-L5') ] },
        { n: 2, t: 'Process and Capacity Design', c: '#19c3b2', sims: [
          S('som-balance', 'Line Balancing', '⚖️', 'Assign tasks to stations to meet takt time with the fewest workers.', 'L3-L4'),
          S('som-capacity', 'Capacity and Decision Trees', '🌳', 'Expand now, later or never? Value the options under uncertain demand.', 'L3-L5'),
          S('som-location', 'Location Break-even', '📍', 'Compare sites on fixed and variable cost, then score the factors.', 'L3-L4'),
          S('som-learning', 'Learning Curve and Work Study', '⏱️', 'Time study, standard time and how cost falls with experience.', 'L3') ] },
        { n: 3, t: 'Quality and Lean Operations', c: '#f5b72e', sims: [
          S('som-spc', 'SPC Control Room', '📉', 'Read X-bar, R and p charts and decide when to stop the line.', 'L3-L4'),
          S('som-capability', 'Process Capability and Six Sigma', '🎯', 'Cp, Cpk and DMAIC: is the process fit for the specification?', 'L3-L5'),
          S('som-lean', 'Lean Flow and Kanban', '🔁', 'Cut waste, size kanbans and shrink lead time on a value stream.', 'L3-L5') ] },
        { n: 4, t: 'Planning, Scheduling and Projects', c: '#ff6b5b', sims: [
          S('som-mrp', 'MRP Explosion', '🧱', 'Bill of materials, lead times and lot sizes: plan every part.', 'L3'),
          S('som-schedule', 'Shop Floor Scheduling', '📋', 'Sequence jobs with SPT, EDD and Johnson\'s rule.', 'L3-L4'),
          S('som-project', 'Project Planner: CPM and Crashing', '🛠️', 'Find the critical path and crash it at the lowest cost.', 'L3-L5'),
          S('som-queue', 'Queue Lab', '⏳', 'Staff a bank branch or clinic so customers do not wait too long.', 'L3-L5') ] },
        { n: 5, t: 'Digital Operations and Industry 4.0', c: '#8b7bff', sims: [
          S('dt-m1-sorter', 'Digitize, Digitalize or Transform?', '🔀', 'Sort real initiatives into the three levels of change.', 'L2'),
          S('dt-m1-maturity', 'Maturity Diagnostic', '📊', 'Score a plant on six dimensions and pick the first moves.', 'L3-L4'),
          S('dt-m1-servitize', 'Product to Service', '⚙️', 'Price pump-as-a-service and test the business model.', 'L3-L5'),
          S('dt-m2-oee', 'Smart Factory OEE', '📡', 'Add IoT sensors and see where losses hide.', 'L3-L4'),
          S('dt-m2-pdm', 'Predictive Maintenance', '🔧', 'Repair now or run on? Read the signals and decide.', 'L3-L5'),
          S('dt-m2-twin', 'Digital Twin What-if', '🪞', 'Test a line change on the twin before the floor.', 'L3-L4'),
          S('dt-m2-ai', 'AI Forecast Duel', '🤖', 'Pit a learning model against a naive forecast.', 'L3-L4') ] },
        { n: 6, t: 'Leading Digital Transformation', c: '#19c3b2', sims: [
          S('dt-m3-portfolio', 'Use-case Portfolio', '🗂️', 'Fund the right projects within a fixed budget.', 'L4-L5'),
          S('dt-m3-roadmap', 'Roadmap Builder', '🧭', 'Sequence projects across three years with dependencies.', 'L5-L6'),
          S('dt-m3-adoption', 'Adoption Curve', '📈', 'Training, champions and go-live timing decide who uses the system.', 'L3-L4'),
          S('dt-m4-cyber', 'Cyber Incident Response', '🛡️', 'A ransomware alert at 2 am. Make the calls.', 'L3-L5'),
          S('dt-m4-data', 'Data Quality Clean-up', '🧹', 'Fix master data before the system goes live.', 'L3'),
          S('dt-m4-legacy', 'Legacy Integration', '🔌', 'Connect old machines and ERP without stopping the plant.', 'L4'),
          S('dt-m4-reskill', 'Reskilling Planner', '🎓', 'Close the skills gap with a fixed training budget.', 'L4-L5'),
          S('dt-m5-scenario', 'Industry 5.0 Scenarios', '🔭', 'Explore autonomous chains, humans in the loop and green factories.', 'L4-L6'),
          S('dt-m5-agent', 'Human or AI Agent?', '🧠', 'Decide which control-room calls an AI agent can take.', 'L4-L5') ] }
      ]
    }
  };
  // module of each simulation, used for access control
  const MODULE_OF = {}; Object.values(COURSES).forEach(c => c.modules.forEach(m => m.sims.forEach(x => MODULE_OF[x.id] = 'M' + m.n)));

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
  function gate() {
    const g = document.createElement('div'); g.className = 'gate';
    g.innerHTML = `<div class="card"><div style="font-size:2rem">🔓</div><span class="kicker" style="margin-top:8px">Free registration</span>
      <h2 style="margin:8px 0 8px">${MSG}</h2>
      <p class="muted">Guests can play Module 1 of each course. Register in under a minute, as an independent learner or with the class code from your faculty, and every module opens. It is free.${state.profile.status === 'pending' ? '<br><b style="color:var(--gold)">Your class registration is waiting for your faculty\'s approval.</b>' : ''}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:18px"><button class="btn btn-p" id="gReg">Register free</button><a class="btn btn-g" href="${ROOT}${META && /^(DT|SOM)/.test(META.course) ? 'som/' : 'scm/'}">Back to the course</a></div></div>`;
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
      <a class="brand" href="${ROOT}"><span class="logo"><span>LS</span></span>LSCM&amp;SOM Lab</a>
      <nav class="nav">
        <a href="${ROOT}" class="${active === 'home' ? 'on' : ''}">Home</a>
        <a href="${ROOT}scm/" class="${active === 'scm' ? 'on' : ''}">Supply Chain Mgmt</a>
        <a href="${ROOT}som/" class="${active === 'som' ? 'on' : ''}">Operations Mgmt</a>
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
    f.innerHTML = `<div class="wrap"><span>LSCM&amp;SOM Lab · Prepared by <b style="color:var(--ink-2)">Dr Ravishankar S Ulle</b></span><span>Free for learning · <a href="${ROOT}privacy/" style="text-decoration:underline">Privacy</a> · <a href="${ROOT}faculty/" style="text-decoration:underline">For faculty</a></span></div>`;
    document.body.appendChild(f);
  }

  function reveal() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }

  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => {}));
  // add manifest and icons to every page
  (function () { const h = document.head; const add = (tag, a) => { const e = document.createElement(tag); Object.assign(e, a); h.appendChild(e); };
    add('link', { rel: 'manifest', href: ROOT + 'manifest.webmanifest' }); add('link', { rel: 'apple-touch-icon', href: ROOT + 'assets/icons/icon-192.png' });
    add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }); add('meta', { name: 'mobile-web-app-capable', content: 'yes' }); })();

  window.LAB = { ROOT, SCORE_URL, COURSES, state, save, progress, markDone, simPct, coursePct, rng, submit, track, initSim, toast, header, footer, reveal, profileModal, isMember, open, MSG, MODULE_OF };
})();
