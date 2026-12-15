// @page me-prod economics/production-function Production Function
(function () {
  const controls = [
    { id: 'L', label: 'Tailors employed (L)', min: 20, max: 200, step: 5, value: 180, grid: 37 },
    { id: 'K', label: 'Sewing machines with automatic cutters (K)', min: 10, max: 120, step: 5, value: 20, grid: 23 }];
  const Q = (c, L, K) => c.A * Math.pow(L, c.a) * Math.pow(K, c.b);
  function model(v, c) {
    const q = Q(c, v.L, v.K), cost = c.w * v.L + c.r * v.K;
    const short = Math.max(0, c.target - q), pen = short * c.lost;
    const mpl = c.a * q / v.L, mpk = c.b * q / v.K;
    const total = (cost + pen) / 1e5;
    const Ls = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200];
    return { metric: total,
      kpis: [['Monthly cost incl. lost orders (INR lakh)', total.toFixed(2)], ['Output', Math.round(q).toLocaleString('en-IN') + ' shirts (target ' + c.target.toLocaleString('en-IN') + ')'], ['MPL ÷ wage vs MPK ÷ rent', (mpl / c.w * 1000).toFixed(2) + ' vs ' + (mpk / c.r * 1000).toFixed(2) + ' shirts per INR 1,000'], ['Marginal product of one more tailor', mpl.toFixed(0) + ' shirts']],
      chart: { type: 'line', labels: Ls.map(String), x: 'Tailors (L), machines fixed at your K', y: 'Shirts per month', series: [{ name: 'Total product', data: Ls.map(L => Math.round(Q(c, L, v.K))) }, { name: 'Target', data: Ls.map(() => c.target), dash: [4, 4] }] },
      note: 'Production function Q = ' + c.A + ' × L^' + c.a + ' × K^' + c.b + '. A tailor costs INR ' + c.w.toLocaleString('en-IN') + ' a month; a machine with cutter costs INR ' + c.r.toLocaleString('en-IN') + ' a month to lease. Each shirt short of the buyer\'s order costs INR ' + c.lost + ' in penalties. ' + c.note };
  }
  const BASE = { A: 426, a: 0.6, b: 0.35, w: 18000, r: 9000, target: 30000, lost: 250, note: 'Case: an export garment unit in Tiruppur must deliver 30,000 shirts a month to an overseas buyer. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-prod', course: 'ME', courseKey: 'me', module: 'M2', co: '', icon: '⚙️', bloom: 'L3 to L4', minutes: 40,
    title: 'Production Function', tagline: 'Mix tailors and machines to meet an export order at least cost, and see diminishing returns in action.',
    concept: {
      idea: { title: 'The last rupee spent on each input should produce the same.', html: `<p class="muted">A <b style="color:var(--ink)">production function</b> shows the most output possible from given inputs, such as labour (L) and capital (K). The <b style="color:var(--ink)">marginal product</b> of an input is the extra output from one more unit. With other inputs fixed, it eventually falls: the <b style="color:var(--ink)">law of diminishing returns</b>. Adding tailors to a fixed number of machines soon leaves them waiting.</p>
        <p class="muted" style="margin-top:12px">To produce a target output at least cost, choose the mix where <b style="color:var(--ink)">MPL ÷ w = MPK ÷ r</b>: the last rupee spent on each input adds the same output. Graphically, the <b style="color:var(--ink)">isoquant</b> (all mixes giving the same output) touches the lowest <b style="color:var(--ink)">isocost</b> line. When wages rise relative to machine costs, the best mix shifts towards machines.</p>` },
      formula: { kicker: 'Cobb-Douglas and least cost', f: 'Q = A Lᵅ Kᵝ;  MPL = αQ ÷ L;  MPK = βQ ÷ K\nLeast cost: MPL ÷ w = MPK ÷ r,  so  K ÷ L = (β ÷ α) × (w ÷ r)', note: 'α + β < 1 means decreasing returns to scale; = 1 constant; > 1 increasing.' },
      terms: [['Marginal product', 'extra output from one more unit of an input'], ['Diminishing returns', 'falling marginal product as one input rises'], ['Isoquant', 'input mixes that give the same output'], ['Isocost', 'input mixes with the same total cost'], ['Returns to scale', 'what happens to output when all inputs scale up']],
      cases: [['Tiruppur', 'A major knitwear export cluster in Tamil Nadu.'],
        ['Rising wages', 'As wages rise, garment units add automatic cutting and sewing.'],
        ['Indian agriculture', 'Too many workers on small farms show low marginal products.'],
        ['Cobb and Douglas (1928)', 'Estimated a production function for US manufacturing.'],
        ['Bangladesh and Vietnam', 'Low-wage garment hubs use more labour-intensive methods.'],
        ['Call centres', 'Software replaces some agent tasks as salaries rise.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy; Dwivedi, Managerial Economics; Pindyck and Rubinfeld, Microeconomics',
      extra: [{ kicker: 'Three stages of production', title: 'With one variable input', cols: 3, items: [['Stage I', 'Average product rising'], ['Stage II', 'Marginal product falling but positive: operate here'], ['Stage III', 'Marginal product negative']] }]
    },
    quiz: [
      { q: 'MPL = 40 shirts, wage INR 20,000; MPK = 30 shirts, rent INR 10,000. To cut cost for the same output...', o: ['Use more machines and fewer tailors', 'Use more tailors and fewer machines', 'Keep the mix', 'Cut both'], a: 0 },
      { q: 'Q = L^0.6 K^0.4. Doubling both inputs...', o: ['Doubles output (constant returns)', 'Triples output', 'Raises output by 40%', 'Leaves output unchanged'], a: 0 },
      { q: 'Diminishing returns means...', o: ['Each extra unit of one input adds less output, others fixed', 'Total output falls', 'Costs fall', 'All inputs become less useful'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the concept', bloom: 'L2', pick: 10, panel: 'Which idea does this show?',
        brief: 'Classify each observation from the garment unit.',
        buckets: [{ id: 'dr', label: 'Diminishing returns' }, { id: 'sub', label: 'Input substitution' }, { id: 'rts', label: 'Returns to scale' }, { id: 'lc', label: 'Least-cost rule' }],
        items: [{ t: 'The 15th tailor on 10 machines adds fewer shirts than the 5th', b: 'dr', why: 'Fixed machines.' },
          { t: 'Wages rose, so the unit leased automatic cutters', b: 'sub', why: 'Swap labour for capital.' },
          { t: 'Doubling the whole unit more than doubled output', b: 'rts', why: 'Increasing returns to scale.' },
          { t: 'Output per rupee is equal for the last tailor and the last machine', b: 'lc', why: 'MPL/w = MPK/r.' },
          { t: 'Extra workers in a crowded kitchen slow everyone down', b: 'dr', why: 'Overcrowding.' },
          { t: 'A bank installs ATMs as teller salaries rise', b: 'sub', why: 'Substitution.' },
          { t: 'A second plant of the same size doubles output exactly', b: 'rts', why: 'Constant returns.' },
          { t: 'Shift spending to the input with more output per rupee', b: 'lc', why: 'Rebalance.' },
          { t: 'Fertiliser beyond a point barely raises yield', b: 'dr', why: 'Diminishing returns.' },
          { t: 'Farmers switch to harvesters when labour becomes scarce', b: 'sub', why: 'Substitution.' },
          { t: 'A huge plant becomes hard to manage and output per input falls', b: 'rts', why: 'Decreasing returns.' },
          { t: 'Isoquant touches the lowest isocost line', b: 'lc', why: 'Least cost.' }],
        debriefTitle: 'Three ideas, one decision', debrief: 'Diminishing returns limit one input; substitution responds to prices; the least-cost rule balances them.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Staff the unit', bloom: 'L4', panel: 'Your input mix', goal: 'min', sharp: 4, metricName: 'monthly cost incl. lost orders (INR lakh)', metricDp: 2,
        brief: 'The unit runs 180 tailors on only 20 machines. Wages have risen. Choose the number of tailors and machines to deliver 30,000 shirts a month at the lowest cost.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Balance output per rupee', debrief: 'With 180 tailors and 20 machines, the last tailor adds far fewer shirts per rupee than the last machine. Moving to roughly 80 to 85 tailors and 95 to 105 machines meets the order at a much lower cost (about INR 24 lakh against 41 lakh), where MPL ÷ wage is close to MPK ÷ rent. Too few tailors misses the order and the penalties pile up.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Beyond the formula', bloom: 'L4',
        brief: 'Four practical issues arise.',
        start: { cost: 50, quality: 60, risk: 50 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'quality', label: 'Quality', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }],
        rounds: [
          { title: 'Skills', text: 'Machines need trained operators.', options: [
            { t: 'Train existing tailors to run the new machines', fx: { quality: 10, cost: 2, risk: -6 }, note: 'Capital needs complementary skills.' },
            { t: 'Hire new staff from outside', fx: { cost: 6 }, note: 'Slower and costlier.' }] },
          { title: 'Order swings', text: 'Orders vary a lot by season.', options: [
            { t: 'Keep a core of machines and flex labour with seasonal contracts', fx: { cost: -8, risk: -4 }, note: 'Labour is the more flexible input.' },
            { t: 'Buy machines for the peak', fx: { cost: 10 }, note: 'Idle capital in the off-season.' }] },
          { title: 'Buyer audit', text: 'The buyer audits working conditions.', options: [
            { t: 'Ensure legal hours and wages as the mix changes', fx: { risk: -12, quality: 4 }, note: 'Compliance protects the order.' },
            { t: 'Squeeze overtime to avoid hiring', fx: { risk: 14 }, note: 'Audit failure can lose the buyer.' }] },
          { title: 'Power cuts', text: 'Machines stop during power cuts.', options: [
            { t: 'Add a backup generator to the capital cost', fx: { risk: -8, cost: 2 }, note: 'True capital cost includes support.' },
            { t: 'Ignore it', fx: { risk: 8 }, note: 'Output falls on outage days.' }] }],
        score: (s) => 0.35 * (100 - Math.max(0, s.cost - 30)) + 0.3 * Math.min(100, s.quality) + 0.35 * (100 - s.risk),
        summary: (s) => 'Cost index ' + s.cost + ', quality ' + s.quality + '%, risk ' + s.risk + '%.',
        debriefTitle: 'Real costs of inputs', debrief: 'Pair capital with skills, flex the flexible input, stay compliant and include support costs.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Apply', title: 'Your factory', minutes: 8, bloom: 'L4', panel: 'Your input mix', goal: 'min', sharp: 4, metricName: 'monthly cost incl. lost orders (INR lakh)', metricDp: 2,
      brief: 'Your team code changes wages, machine rent, the production function and the order. Find the least-cost mix within 8 minutes.',
      controls, model,
      setup: (r) => ({ A: 426, a: +(0.5 + r() * 0.15).toFixed(2), b: +(0.3 + r() * 0.1).toFixed(2), w: Math.round(12000 + r() * 12000), r: Math.round(5000 + r() * 9000), target: Math.round((22000 + r() * 12000) / 1000) * 1000, lost: Math.round(200 + r() * 100), note: 'Check MPL ÷ w against MPK ÷ r and shift towards the input with more output per rupee.' }),
      debrief: 'Least cost comes from equal output per rupee at the margin, while still meeting the order.' },
    reflect: { title: 'Inputs and outputs', prompts: ['What mix did you choose in Mission 2, and how close were MPL ÷ w and MPK ÷ r?', 'Explain diminishing returns using the chart in Mission 2.', 'Think of a business you know that replaced labour with machines (or the reverse). What price change drove it?'],
      rubric: [['Concepts', 'Correct use of marginal product and the least-cost rule', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Cost Curves and Scale.' }
  });
})();
