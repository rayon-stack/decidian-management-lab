/* Decidian competency framework: 7 competencies, 30 skills, and the skills each simulation builds.
   Scores come only from this learner's own results on this device. It is a practice profile, not a certification.
   To tag a new simulation: add its id to TAGS with 1 to 3 skill ids. Reflection, team and peer skills are added automatically. */
(function () {
  const COMPETENCIES = [
    { id: 'Q', short: 'Modelling', t: 'Quantitative Modelling', ico: '📐', d: 'Builds and uses models such as LP, EOQ, queues or NPV to find a good decision.' },
    { id: 'D', short: 'Data', t: 'Data and Statistical Reasoning', ico: '📊', d: 'Reads data, handles variation and tests claims before acting.' },
    { id: 'E', short: 'Economics', t: 'Economic and Market Judgement', ico: '💹', d: 'Reasons about cost, price, demand and competitors.' },
    { id: 'S', short: 'Systems', t: 'Systems and Process Thinking', ico: '🔄', d: 'Sees flows, bottlenecks and trade-offs across a whole system.' },
    { id: 'R', short: 'Risk', t: 'Risk and Uncertainty Management', ico: '🛡️', d: 'Plans for what can go wrong and puts a value on safety margins.' },
    { id: 'P', short: 'Responsibility', t: 'Responsible and Sustainable Judgement', ico: '🌱', d: 'Weighs ethics, sustainability, regulation and people impact.' },
    { id: 'C', short: 'Communication', t: 'Reflective Communication and Teamwork', ico: '🤝', d: 'Explains decisions, learns from results and works in teams.' }
  ];
  const SKILLS = [
    ['q-lp', 'Q', 'Linear programming and optimisation'], ['q-inv', 'Q', 'Inventory models (EOQ, newsvendor, safety stock)'], ['q-net', 'Q', 'Transport and network models'],
    ['q-queue', 'Q', 'Queueing and capacity models'], ['q-proj', 'Q', 'Project scheduling (CPM/PERT)'], ['q-fin', 'Q', 'Financial evaluation (NPV, break-even)'],
    ['d-desc', 'D', 'Descriptive analytics'], ['d-prob', 'D', 'Probability and distributions'], ['d-test', 'D', 'Hypothesis testing'], ['d-reg', 'D', 'Regression and forecasting'], ['d-qc', 'D', 'Quality control (SPC, capability)'],
    ['e-demand', 'E', 'Demand and elasticity'], ['e-price', 'E', 'Pricing and revenue management'], ['e-cost', 'E', 'Cost and scale analysis'], ['e-strat', 'E', 'Competitive strategy and game theory'], ['e-nego', 'E', 'Negotiation and contracting'],
    ['s-flow', 'S', 'Process and flow analysis (bottlenecks, lean, line balancing)'], ['s-design', 'S', 'Network and facility design'], ['s-plan', 'S', 'Planning and scheduling (S&OP, MRP)'], ['s-tech', 'S', 'Technology and digital adoption'],
    ['r-sim', 'R', 'Simulation and scenario analysis'], ['r-resil', 'R', 'Resilience and disruption planning'], ['r-tree', 'R', 'Decision trees and expected value'], ['r-buffer', 'R', 'Buffering and risk pooling'],
    ['p-sust', 'P', 'Sustainability and carbon decisions'], ['p-ethics', 'P', 'Ethics and regulation'], ['p-people', 'P', 'People and workforce impact'],
    ['c-write', 'C', 'Written decision justification'], ['c-team', 'C', 'Team decision-making'], ['c-peer', 'C', 'Peer feedback']
  ].map(([id, comp, t]) => ({ id, comp, t, practice: comp === 'C' }));
  const SK = Object.fromEntries(SKILLS.map(s => [s.id, s]));

  // skills each simulation builds (scored skills only)
  const TAGS = {
    'scm-m1-beer': ['s-flow', 's-plan', 'r-buffer'], 'scm-m1-fit': ['e-strat', 's-design'], 'scm-m1-drivers': ['s-design', 'e-strat'], 'scm-scor': ['d-desc', 's-flow'],
    'scm-m1-spice': ['r-resil', 'e-nego'], 'scm-m2-network': ['q-net', 's-design'], 'scm-m2-cog': ['q-net', 's-design'], 'scm-pool': ['r-buffer', 'q-inv'],
    'scm-wh': ['s-flow', 's-design'], 'scm-m2-omni': ['s-flow', 'q-net'], 'scm-fc': ['d-reg', 'd-desc'], 'scm-sop': ['s-plan', 'e-cost'], 'scm-rm': ['e-price', 'd-prob'],
    'scm-eoq': ['q-inv', 'e-cost'], 'scm-ss': ['q-inv', 'r-buffer', 'd-prob'], 'scm-nv': ['q-inv', 'd-prob'], 'scm-contract': ['e-nego', 'e-strat'],
    'scm-m3-mode': ['q-net', 'p-sust', 'e-cost'], 'scm-m3-route': ['q-net', 's-design'], 'scm-m3-3pl': ['e-nego', 'e-cost'], 'scm-reverse': ['s-design', 'p-sust'],
    'scm-m3-monsoon': ['r-resil', 's-plan'], 'scm-m4-kraljic': ['e-strat', 'r-resil'], 'scm-m4-tlc': ['e-cost', 'q-fin'], 'scm-m4-auction': ['e-nego', 'e-strat'],
    'scm-nego': ['e-nego'], 'scm-m5-case': ['q-fin', 's-tech', 'r-tree'], 'scm-m5-tower': ['s-tech', 'r-resil'], 'scm-m5-carbon': ['p-sust', 'e-cost'], 'scm-m5-resilience': ['r-resil', 'r-buffer', 'r-sim'],
    'som-priorities': ['e-strat', 's-design'], 'som-productivity': ['d-desc', 's-flow'], 'som-ppm': ['s-design', 'e-strat'], 'som-blueprint': ['s-flow', 'p-people'],
    'som-layout': ['s-design', 's-flow'], 'scm-m4-toc': ['s-flow', 'q-queue'], 'som-balance': ['s-flow', 's-plan'], 'som-capacity': ['r-tree', 'q-fin', 'q-queue'],
    'som-location': ['e-cost', 's-design', 'q-fin'], 'som-learning': ['e-cost', 'p-people'], 'som-spc': ['d-qc', 'd-prob'], 'som-capability': ['d-qc'],
    'som-lean': ['s-flow', 'r-buffer'], 'som-mrp': ['s-plan', 'q-inv'], 'som-schedule': ['s-plan'], 'som-project': ['q-proj', 'e-cost'], 'som-queue': ['q-queue', 'd-prob'],
    'dt-m1-sorter': ['s-tech'], 'dt-m1-maturity': ['s-tech', 'd-desc'], 'dt-m1-servitize': ['s-tech', 'e-price'], 'dt-m2-oee': ['s-tech', 's-flow'],
    'dt-m2-pdm': ['r-tree', 's-tech'], 'dt-m2-twin': ['r-sim', 's-tech'], 'dt-m2-ai': ['d-reg', 's-tech'], 'dt-m3-portfolio': ['q-fin', 's-tech'],
    'dt-m3-roadmap': ['q-proj', 's-tech'], 'dt-m3-adoption': ['p-people', 's-tech'], 'dt-m4-cyber': ['r-resil', 'p-ethics'], 'dt-m4-data': ['d-desc', 's-tech'],
    'dt-m4-legacy': ['s-tech', 'r-resil'], 'dt-m4-reskill': ['p-people'], 'dt-m5-scenario': ['s-tech', 'p-sust', 'p-people'], 'dt-m5-agent': ['p-ethics', 's-tech'],
    'or-lp': ['q-lp'], 'or-sens': ['q-lp', 'e-cost'], 'or-goal': ['q-lp', 'p-people'], 'or-transport': ['q-net', 'q-lp'], 'or-assign': ['q-lp', 's-plan'],
    'or-ip': ['q-lp', 'q-fin'], 'or-sequence': ['s-plan'], 'or-markov': ['d-prob', 'e-demand'], 'or-game': ['e-strat'], 'or-montecarlo': ['r-sim', 'd-prob'],
    'or-dp': ['q-lp', 's-plan'], 'or-replace': ['q-fin', 'p-sust'], 'or-portfolio': ['q-lp', 'q-fin', 'r-buffer'],
    'bs-describe': ['d-desc'], 'bs-bayes': ['d-prob', 'r-tree'], 'bs-discrete': ['d-prob', 'q-inv'], 'bs-normal': ['d-prob', 'd-qc'], 'bs-ci': ['d-test', 'd-prob'],
    'bs-sample': ['d-test'], 'bs-test': ['d-test', 'r-tree'], 'bs-abtest': ['d-test'], 'bs-chisq': ['d-test', 'p-ethics'], 'bs-anova': ['d-test'],
    'bs-corr': ['d-reg', 'd-desc'], 'bs-regress': ['d-reg', 'e-demand'], 'bs-multireg': ['d-reg'], 'bs-logistic': ['d-reg', 'r-tree'],
    'me-utility': ['e-demand'], 'me-elastic': ['e-demand', 'e-price'], 'me-prod': ['e-cost'], 'me-cost': ['e-cost', 's-design'], 'me-market': ['e-price', 'e-strat'],
    'me-oligo': ['e-strat', 'e-price'], 'me-discrim': ['e-price'], 'me-transfer': ['e-price', 'e-strat'], 'me-macro': ['r-resil', 'e-demand', 'r-sim'],
    'me-capital': ['q-fin'], 'me-risk': ['r-tree', 'r-buffer'], 'me-regulate': ['p-ethics', 'e-price']
  };

  // job-role paths: the skills each role relies on most
  const ROLES = [
    { id: 'sca', t: 'Supply Chain Analyst', ico: '📦', skills: ['q-inv', 'd-reg', 'q-net', 'r-buffer', 'e-cost'] },
    { id: 'dp', t: 'Demand Planner', ico: '📈', skills: ['d-reg', 'd-desc', 's-plan', 'e-demand'] },
    { id: 'proc', t: 'Procurement Executive', ico: '🤝', skills: ['e-nego', 'e-strat', 'e-cost', 'r-resil'] },
    { id: 'ops', t: 'Operations and Plant Manager', ico: '🏭', skills: ['s-flow', 'd-qc', 's-plan', 'q-queue', 'p-people'] },
    { id: 'log', t: 'Logistics Manager', ico: '🚚', skills: ['q-net', 's-design', 'p-sust', 'e-cost'] },
    { id: 'ba', t: 'Business Analyst', ico: '🧮', skills: ['d-desc', 'd-test', 'd-reg', 'q-lp', 'r-sim'] },
    { id: 'price', t: 'Pricing and Revenue Analyst', ico: '🏷️', skills: ['e-price', 'e-demand', 'd-reg', 'd-prob'] },
    { id: 'dtl', t: 'Digital Transformation Lead', ico: '🖥️', skills: ['s-tech', 'p-people', 'q-fin', 'r-resil'] },
    { id: 'risk', t: 'Risk Analyst', ico: '🛡️', skills: ['r-tree', 'r-sim', 'd-prob', 'r-buffer', 'q-fin'] }
  ];

  const SCORED = ['m1', 'm2', 'm3', 'ch'], W = { m1: 1, m2: 1, m3: 1, ch: 2, test: 2 };
  const GR = [[85, 'A', 'Excellent'], [70, 'B', 'Good'], [55, 'C', 'Developing'], [0, 'D', 'Beginning']];
  const grade = (v) => { const g = GR.find(x => v >= x[0]); return { letter: g[1], label: g[2] }; };
  const tagsOf = (id) => TAGS[id] || [];

  // every unique simulation in catalogue order, with its course and module
  function simList(COURSES) {
    const out = [], seen = {};
    Object.keys(COURSES).forEach(k => COURSES[k].modules.forEach(m => m.sims.forEach(s => { if (s.x || seen[s.id]) return; seen[s.id] = 1; out.push({ id: s.id, t: s.t, ico: s.ico, url: s.url, course: k, short: COURSES[k].short, module: m.n, live: !!s.url }); })));
    return out;
  }

  // the learner's profile from their own saved results
  function profile(state, COURSES, only) {   // only = { ids: Set of sim ids, course: key } limits the profile to one course
    const ev = {}; SKILLS.forEach(s => ev[s.id] = { n: 0, sum: 0, w: 0, sims: {} });
    const add = (sid, v, w, simId) => { const e = ev[sid]; if (!e || v == null || isNaN(v)) return; e.n++; e.sum += v * w; e.w += w; if (simId) e.sims[simId] = 1; };
    const P = state.progress || {}; let reflections = 0, simsTouched = 0;
    Object.keys(P).forEach(id => { const p = P[id]; if (!p || (only && !only.ids.has(id))) return; let any = false;
      SCORED.forEach(k => { const v = p.scores && p.scores[k]; if (v == null) return; any = true; tagsOf(id).forEach(sid => add(sid, Number(v), W[k], id)); });
      if (p.done && p.done.rf) reflections++; if (any) simsTouched++; });
    // module tests count towards the skills of every simulation in that module
    Object.keys(state.tests || {}).forEach(key => { const m = /^test:([a-z]+):M(\d+)$/.exec(key), t = state.tests[key]; if (!m || !t || t.best == null || !COURSES[m[1]] || (only && m[1] !== only.course)) return;
      const mod = COURSES[m[1]].modules.find(x => x.n === Number(m[2])); if (!mod) return;
      const sk = new Set(mod.sims.flatMap(s => tagsOf(s.id))); sk.forEach(sid => add(sid, t.best, W.test)); });
    // practice skills: counted, not graded
    const team = only ? 0 : (state.mp && state.mp.plays || 0) + (state.mp && state.mp.decisions || 0), peers = only ? 0 : Object.keys(state.peerDone || {}).length;
    const practice = { 'c-write': reflections, 'c-team': team, 'c-peer': peers };
    const level = (n, steps) => n >= steps[3] ? 90 : n >= steps[2] ? 75 : n >= steps[1] ? 60 : n >= steps[0] ? 45 : null;
    const pSteps = { 'c-write': [1, 3, 6, 10], 'c-team': [1, 3, 6, 10], 'c-peer': [1, 2, 3, 5] };
    const skills = SKILLS.map(s => {
      if (s.practice) { const n = practice[s.id], v = level(n, pSteps[s.id]); return Object.assign({}, s, { n, score: v, evidenced: n >= (s.id === 'c-peer' ? 1 : 2), practiceCount: n }); }
      const e = ev[s.id], score = e.w ? Math.round(e.sum / e.w) : null;
      return Object.assign({}, s, { n: e.n, score, evidenced: e.n >= 2, sims: Object.keys(e.sims) });
    });
    const comps = COMPETENCIES.map(c => { const ss = skills.filter(s => s.comp === c.id), ok = ss.filter(s => s.evidenced);
      const wsum = ok.reduce((a, s) => a + Math.min(s.n, 8), 0), score = ok.length ? Math.round(ok.reduce((a, s) => a + s.score * Math.min(s.n, 8), 0) / wsum) : null;
      return Object.assign({}, c, { score, skills: ss, evidenced: ok.length, total: ss.length, grade: score == null ? null : grade(score) }); });
    return { comps, skills, evidenced: skills.filter(s => s.evidenced).length, total: SKILLS.length, simsTouched, reflections };
  }

  // the next simulations to play, with a reason
  function nextFor(skillIds, ctx, limit, why) {
    const { sims, done, canOpen } = ctx, want = new Set(skillIds);
    return sims.filter(s => s.live && !done(s.id) && tagsOf(s.id).some(t => want.has(t)))
      .map(s => ({ s, hit: tagsOf(s.id).filter(t => want.has(t)), open: canOpen(s), started: ctx.started(s.id) }))
      .sort((a, b) => (b.open - a.open) || (b.started - a.started) || (b.hit.length - a.hit.length))
      .slice(0, limit || 3).map(x => Object.assign(x, { why: why(x) }));
  }

  window.DECIDIAN_SKILLS = { COMPETENCIES, SKILLS, SK, TAGS, ROLES, tagsOf, simList, profile, nextFor, grade };
})();
