// @page or-transport or/transportation-problem Transportation Problem
(function () {
  const M = ['Bengaluru', 'Hyderabad', 'Pune'];
  const controls = [
    { id: 'a', label: 'Kalaburagi plant to Bengaluru (thousand tonnes a month)', min: 0, max: 60, step: 5, value: 20, grid: 13 },
    { id: 'b', label: 'Kalaburagi plant to Hyderabad (thousand tonnes a month)', min: 0, max: 60, step: 5, value: 20, grid: 13 }];
  // supply S = [K, N], demand D = [Blr, Hyd, Pune]; S total = D total
  function cells(v, c) {
    const x11 = v.a, x12 = v.b, x13 = c.S[0] - x11 - x12, x21 = c.D[0] - x11, x22 = c.D[1] - x12, x23 = c.D[2] - x13;
    return [[x11, x12, x13], [x21, x22, x23]];
  }
  function model(v, c) {
    const x = cells(v, c), valid = x.every(r => r.every(q => q >= -1e-9));
    const cost = x.reduce((a, r, i) => a + r.reduce((b, q, j) => b + q * c.C[i][j], 0), 0) / 100;   // INR lakh
    const used = x.flat().filter(q => q > 1e-9).length;
    return { metric: valid ? cost : 1e6, valid,
      kpis: [['Monthly freight cost (INR lakh)', valid ? cost.toFixed(1) : 'not feasible'], ['Kalaburagi ships', x[0].map((q, j) => M[j] + ' ' + q).join(', ')], ['Nalgonda ships', x[1].map((q, j) => M[j] + ' ' + q).join(', ')], ['Routes used (m + n - 1 = 4)', used]],
      chart: { type: 'bar', stacked: true, labels: M, y: 'Thousand tonnes', series: [{ name: 'From Kalaburagi', data: x[0].map(q => Math.max(0, q)), stack: 'a' }, { name: 'From Nalgonda', data: x[1].map(q => Math.max(0, q)), stack: 'a' }] },
      note: (valid ? '' : '<b style="color:var(--coral)">A route would carry a negative amount: change the plan.</b> ') + 'Supply: Kalaburagi ' + c.S[0] + ', Nalgonda ' + c.S[1] + '. Demand: ' + M.map((m, j) => m + ' ' + c.D[j]).join(', ') + ' (thousand tonnes). Freight in INR a tonne: from Kalaburagi ' + c.C[0].join(' / ') + '; from Nalgonda ' + c.C[1].join(' / ') + '. The other four routes follow from your two choices. ' + c.note };
  }
  const BASE = { S: [60, 40], D: [35, 40, 25], C: [[600, 500, 700], [900, 300, 1000]], note: 'Case: a cement maker with plants in north Karnataka and Telangana supplies three city markets. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-transport', course: 'OR', courseKey: 'or', module: 'M2', co: '', icon: '🚛', bloom: 'L3 to L4', minutes: 40,
    title: 'Transportation Problem', tagline: 'Ship cement from two plants to three cities at the lowest freight cost, using the logic of the transportation model.',
    concept: {
      idea: { title: 'Send each tonne by the route with the best opportunity cost.', html: `<p class="muted">The <b style="color:var(--ink)">transportation problem</b> moves goods from sources with fixed supply to destinations with fixed demand at least total cost. It is a special LP. With m sources and n destinations, a basic solution uses at most <b style="color:var(--ink)">m + n - 1</b> routes.</p>
        <p class="muted" style="margin-top:12px">Start with an initial plan: <b style="color:var(--ink)">North-West Corner</b> (simple, ignores cost), <b style="color:var(--ink)">Least Cost</b>, or <b style="color:var(--ink)">Vogel's Approximation (VAM)</b>, which uses penalties to protect cheap routes and is usually close to optimal. Then improve with the <b style="color:var(--ink)">MODI (u-v) method</b>: an unused route is worth using if its cost is lower than u + v. The cheapest route overall is not always used fully: what matters is each plant's comparative advantage.</p>` },
      formula: { kicker: 'Model and optimality test', f: 'Minimise Σ cᵢⱼ xᵢⱼ   subject to  Σⱼ xᵢⱼ = Sᵢ,  Σᵢ xᵢⱼ = Dⱼ,  xᵢⱼ ≥ 0\nMODI: for used routes uᵢ + vⱼ = cᵢⱼ; an unused route improves cost if cᵢⱼ - uᵢ - vⱼ < 0', note: 'If total supply and demand differ, add a dummy source or destination with zero cost.' },
      terms: [['Balanced problem', 'total supply equals total demand'], ['North-West Corner', 'an initial plan that ignores cost'], ['VAM', 'initial plan using penalty costs'], ['MODI', 'tests and improves a plan using u and v values'], ['Degeneracy', 'fewer than m + n - 1 routes are used']],
      cases: [['Cement', 'Freight is a large share of delivered cement cost in India, so plants serve nearby markets.'],
        ['Fertiliser', 'Fertiliser movement from plants and ports to districts follows transport models.'],
        ['Food grains', 'Moving grain from surplus to deficit states is a classic transportation problem.'],
        ['Coal', 'Coal linkage rationalisation in India reassigned mines to power plants to cut freight.'],
        ['Hitchcock (1941)', 'Frank Hitchcock first stated the transportation problem.'],
        ['E-commerce', 'Retailers assign orders from fulfilment centres to cities the same way.']],
      sources: 'Taha, Operations Research: An Introduction, transportation model; Hillier and Lieberman; Vohra, Operations Research',
      extra: [{ kicker: 'Initial solution methods', title: 'Compared', cols: 3, items: [['North-West Corner', 'Fast, often costly'], ['Least Cost', 'Better, can be myopic'], ['VAM', 'Usually near optimal']] }]
    },
    quiz: [
      { q: 'With 3 sources and 4 destinations, a basic solution uses at most how many routes?', o: ['6', '7', '12', '4'], a: 0 },
      { q: 'Supply is 500 and demand is 450. What do you add?', o: ['A dummy destination of 50 at zero cost', 'A dummy source of 50', 'Nothing', 'A penalty cost'], a: 0 },
      { q: 'In MODI, an unused route improves the plan when...', o: ['cᵢⱼ - uᵢ - vⱼ is negative', 'cᵢⱼ - uᵢ - vⱼ is positive', 'cᵢⱼ is the largest cost', 'uᵢ = vⱼ'], a: 0 }
    ],
    missions: [
      { type: 'sequence', level: 'Guided · Understand', title: 'Solve it step by step', bloom: 'L2', panel: 'Order the steps to solve a transportation problem',
        brief: 'Put the steps in order, from setting up the table to the optimal plan.',
        steps: [{ t: 'Check that total supply equals total demand; add a dummy if not', why: 'The model must be balanced.' },
          { t: 'Build the cost table with supply and demand on the edges', why: 'The standard layout.' },
          { t: 'Find an initial plan with VAM or Least Cost', why: 'A good start saves work.' },
          { t: 'Check that m + n - 1 routes are used', why: 'Otherwise handle degeneracy.' },
          { t: 'Compute u and v from the used routes', why: 'uᵢ + vⱼ = cᵢⱼ.' },
          { t: 'Compute cᵢⱼ - uᵢ - vⱼ for every unused route', why: 'The improvement test.' },
          { t: 'Shift goods round a closed loop into the best negative route', why: 'Repeat until no negatives remain.' }],
        debriefTitle: 'Initial plan, then improve', debrief: 'Balance, start with VAM, test with MODI and improve until no route can lower the cost.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Plan the cement flows', bloom: 'L4', panel: 'Your shipping plan', goal: 'min', sharp: 4, metricName: 'monthly freight cost (INR lakh)', metricDp: 1,
        brief: 'Dispatch splits each plant\'s cement evenly across cities. Choose how much Kalaburagi sends to Bengaluru and to Hyderabad; everything else follows from supply and demand.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Comparative advantage, not just the cheapest route', debrief: 'Nalgonda is far cheaper to Hyderabad (INR 300 against 500), so it should send all 40 there. Kalaburagi then serves Bengaluru (35) and Pune (25). Cost falls from INR 605 lakh to 505 lakh a month. This is what VAM and MODI find.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Beyond the model', bloom: 'L5',
        brief: 'The plan meets the real world. Four issues come up.',
        start: { cost: 50, service: 60, risk: 50 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'service', label: 'Service', suffix: '%' }, { key: 'risk', label: 'Supply risk', suffix: '%' }],
        rounds: [
          { title: 'Rail rakes', text: 'Rail is cheaper than road but needs full rakes of about 3,800 tonnes.', options: [
            { t: 'Add rail as extra routes with minimum lot sizes in the model', fx: { cost: -10 }, note: 'Real constraints sometimes need an integer model.' },
            { t: 'Ignore rail; road is simpler', fx: { cost: 6 }, note: 'You leave savings on the table.' }] },
          { title: 'One-plant dependence', text: 'Hyderabad now depends fully on Nalgonda.', options: [
            { t: 'Keep a small backup flow or plan for it in the event of a shutdown', fx: { risk: -12, cost: 2 }, note: 'The cheapest plan can be fragile.' },
            { t: 'Rely on Nalgonda alone', fx: { risk: 12 }, note: 'A plant shutdown would stop the market.' }] },
          { title: 'Demand change', text: 'Pune demand jumps 20% for a metro project.', options: [
            { t: 'Rerun the model with a dummy source for unmet demand', fx: { service: 10 }, note: 'Unbalanced problems need dummies.' },
            { t: 'Take it from Bengaluru\'s share', fx: { service: -10 }, note: 'You hurt another market.' }] },
          { title: 'Freight rates', text: 'Diesel prices rise 8%.', options: [
            { t: 'Update the cost table and check whether the plan changes', fx: { cost: -4 }, note: 'Equal percentage changes often leave the plan unchanged.' },
            { t: 'Assume the plan must change', fx: { cost: 4 }, note: 'Check before changing.' }] }],
        score: (s) => 0.35 * (100 - Math.max(0, s.cost - 30)) + 0.35 * Math.min(100, s.service) + 0.3 * (100 - s.risk),
        summary: (s) => 'Cost index ' + s.cost + ', service ' + s.service + '%, risk ' + s.risk + '%.',
        debriefTitle: 'Optimal and robust', debrief: 'Add real constraints like rakes, protect against single-plant dependence and rerun when demand or costs change.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Apply', title: 'Your network', minutes: 8, bloom: 'L4', panel: 'Your shipping plan', goal: 'min', sharp: 10, metricName: 'monthly freight cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes supply, demand and freight rates. Find the cheapest feasible plan within 8 minutes.',
      controls, model,
      setup: (r) => { const d = [Math.round(25 + r() * 15) / 5 * 5, 0, 0]; d[0] = Math.round(d[0] / 5) * 5; d[1] = Math.round((25 + r() * 20) / 5) * 5; d[2] = Math.round((20 + r() * 15) / 5) * 5; const tot = d[0] + d[1] + d[2]; const s1 = Math.max(Math.round(tot * 0.55 / 5) * 5, 40); return { S: [s1, tot - s1], D: d, C: [[0, 0, 0], [0, 0, 0]].map(row => row.map(() => Math.round((300 + r() * 650) / 10) * 10)), note: 'Compare cost differences between plants for each city.' }; },
      debrief: 'Give each plant the markets where its cost advantage is largest; that is the logic behind VAM penalties.' },
    reflect: { title: 'Moving goods at least cost', prompts: ['What plan did you choose in Mission 2, and why did Nalgonda serve only Hyderabad?', 'Why might the cheapest single route not be used to its full capacity?', 'Name a real flow in India (milk, cement, fertiliser, parcels) that fits the transportation model. What are its sources and destinations?'],
      rubric: [['Concepts', 'Correct use of balancing, initial plans and MODI', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real flow', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Assignment Problem.' }
  });
})();
