// @page som-productivity som/productivity-tracker Productivity Tracker
(function () {
  const controls = [
    { id: 'auto', label: 'Automatic cutting machine', options: [['no', 'No: manual cutting'], ['yes', 'Yes: lease an automatic cutter (INR 5 lakh a month)']], value: 'yes' },
    { id: 'train', label: 'Operator skill training (hours per operator per year)', min: 0, max: 40, step: 5, value: 0 },
    { id: 'scrap', label: 'Fabric waste programme (marker planning and quality checks)', options: [['none', 'None'], ['basic', 'Basic: CAD markers'], ['full', 'Full: CAD markers plus inline quality checks']], value: 'none' },
    { id: 'staff', label: 'Sewing operators', min: 140, max: 220, step: 10, value: 220 }];
  function model(v, c) {
    const skill = 1 + 0.18 * (1 - Math.exp(-v.train / 18));
    const cutCap = v.auto === 'yes' ? 99999 : c.cutCap;                             // manual cutting limits output
    const sewCap = v.staff * c.perOp * skill;
    const waste = { none: 0.14, basic: 0.1, full: 0.075 }[v.scrap];
    const rework = { none: 0.06, basic: 0.05, full: 0.02 }[v.scrap];
    const out = Math.min(sewCap, cutCap, c.demand) * (1 - rework);
    const labour = (v.staff + (v.auto === 'yes' ? c.cutters - 6 : c.cutters)) * c.wage + v.staff * v.train * 120 / 12;
    const material = out / (1 - waste) * c.fabric;
    const energy = c.energy + (v.auto === 'yes' ? 1.2e5 : 0);
    const capital = c.capital + (v.auto === 'yes' ? 5e5 : 0) + ({ none: 0, basic: 1.5e5, full: 3.2e5 }[v.scrap]);
    const inputs = labour + material + energy + capital;
    const value = out * c.price;
    const mfp = value / inputs, lp = out / ((v.staff + c.cutters) * 208);
    const profit = (value - inputs) / 100000;
    return { metric: profit, kpis: [['Monthly profit (INR lakh)', profit.toFixed(2)], ['Multifactor productivity', mfp.toFixed(3)], ['Labour productivity', lp.toFixed(2) + ' shirts per hour'], ['Good shirts a month', Math.round(out).toLocaleString('en-IN')]],
      chart: { type: 'bar', horizontal: true, stacked: true, labels: ['Monthly inputs (INR lakh)'], series: [{ name: 'Labour', data: [+(labour / 1e5).toFixed(1)], stack: 'a' }, { name: 'Material', data: [+(material / 1e5).toFixed(1)], stack: 'a' }, { name: 'Energy', data: [+(energy / 1e5).toFixed(1)], stack: 'a' }, { name: 'Capital', data: [+(capital / 1e5).toFixed(1)], stack: 'a' }] },
      note: c.note };
  }
  const BASE = { demand: 60000, perOp: 330, cutCap: 48000, cutters: 18, wage: 14000, fabric: 165, energy: 3.5e5, capital: 6e5, price: 290, note: 'Case: a Tiruppur garment exporter makes cotton shirts. Buyers will take 60,000 shirts a month. Material is the largest input, so fabric waste matters a lot.' };

  SIMKIT.run({
    id: 'som-productivity', course: 'SOM', courseKey: 'som', module: 'M1', co: '', icon: '📈', bloom: 'L3', minutes: 35,
    title: 'Productivity Tracker', tagline: 'Measure single-factor and multifactor productivity at a Tiruppur garment unit, and find which changes really raise output per rupee of input.',
    concept: {
      idea: { title: 'Productivity is output per unit of input. Measure all the inputs.', html: `<p class="muted"><b style="color:var(--ink)">Productivity</b> is the ratio of outputs to inputs. <b style="color:var(--ink)">Single-factor</b> measures, such as shirts per labour hour, are easy to track but can mislead: a machine may raise labour productivity while total cost rises. <b style="color:var(--ink)">Multifactor productivity</b> divides output value by the cost of labour, materials, energy and capital together.</p>
        <p class="muted" style="margin-top:12px">In many factories, materials are the biggest input, so cutting waste can raise productivity more than cutting labour. Productivity also depends on balance: adding operators does nothing if another step, such as cutting, limits output. Stevenson and other texts stress measuring productivity over time to see trends, not just one month.</p>` },
      formula: { kicker: 'Productivity measures', f: 'Single-factor productivity = Output ÷ One input (for example labour hours)\nMultifactor productivity = Output value ÷ (Labour + Materials + Energy + Capital cost)', note: 'Productivity growth = (This period - Last period) ÷ Last period.' },
      terms: [['Productivity', 'output divided by input'], ['Labour productivity', 'output per labour hour'], ['Multifactor productivity', 'output per rupee of several inputs together'], ['Yield', 'share of good output from material used'], ['Rework', 'fixing defective items, which uses extra time']],
      cases: [['Tiruppur knitwear', 'Tiruppur in Tamil Nadu is a major cotton knitwear export hub where fabric cost dominates.'],
        ['CAD marker planning', 'Garment makers use computer-aided marker making to fit patterns tightly and cut fabric waste.'],
        ['Indian manufacturing', 'Labour productivity in Indian manufacturing has been studied widely as a gap to close for exports.'],
        ['Services', 'Banks measure transactions per employee; hospitals measure patients per doctor hour.'],
        ['Agriculture', 'Yield per hectare is a single-factor productivity measure for land.'],
        ['Energy', 'Energy productivity (output per unit of energy) is now tracked for cost and carbon reasons.']],
      sources: 'Stevenson, Operations Management, chapter on competitiveness and productivity; Heizer and Render, Operations Management',
      extra: [{ kicker: 'Why productivity matters', title: 'Three reasons', cols: 3, items: [['Competitiveness', 'Lower cost per unit'], ['Wages', 'Higher output per worker supports higher pay'], ['Growth', 'Economies grow mainly through productivity']] }]
    },
    quiz: [
      { q: '4,000 shirts made in 1,000 labour hours. Labour productivity?', o: ['4 shirts per hour', '0.25 shirts per hour', '4,000 shirts', '1,000 hours'], a: 0 },
      { q: 'Output INR 10 lakh; inputs INR 8 lakh. Multifactor productivity?', o: ['1.25', '0.8', '2', '18'], a: 0 },
      { q: 'Why can labour productivity mislead?', o: ['It ignores other inputs such as capital and materials', 'It is always zero', 'It counts materials twice', 'It cannot be measured'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which input does it save?', bloom: 'L2', pick: 10, panel: 'Which input does each improvement mainly save?',
        brief: 'Classify each improvement by the input it mainly saves.',
        buckets: [{ id: 'l', label: 'Labour' }, { id: 'm', label: 'Materials' }, { id: 'e', label: 'Energy' }, { id: 'k', label: 'Capital' }],
        items: [{ t: 'CAD markers that fit patterns tighter', b: 'm', why: 'Less fabric per shirt.' },
          { t: 'Training operators on faster methods', b: 'l', why: 'More output per hour.' },
          { t: 'LED lighting and efficient motors', b: 'e', why: 'Less electricity.' },
          { t: 'Running machines in two shifts', b: 'k', why: 'More output from the same machines.' },
          { t: 'Inline quality checks to cut rework', b: 'l', why: 'Less time spent fixing defects.' },
          { t: 'Reusing fabric off-cuts for small items', b: 'm', why: 'Better material yield.' },
          { t: 'Solar panels on the roof', b: 'e', why: 'Cheaper energy.' },
          { t: 'Selling idle machines', b: 'k', why: 'Less capital tied up.' },
          { t: 'Ergonomic workstations', b: 'l', why: 'Less fatigue, more output.' },
          { t: 'Better shade matching to cut dye rejects', b: 'm', why: 'Fewer rejected rolls.' },
          { t: 'Heat recovery in the dyeing unit', b: 'e', why: 'Less fuel.' },
          { t: 'Leasing instead of buying a new machine', b: 'k', why: 'Lower capital commitment.' }],
        debriefTitle: 'Look at every input', debrief: 'Productivity gains can come from any input. In garments, materials are often the biggest lever.' },
      { type: 'sliders', level: 'Applied · Apply', title: 'Raise productivity, not just output', bloom: 'L3', panel: 'Your improvement plan', goal: 'max', floorRatio: 0.4, metricName: 'monthly profit (INR lakh)', metricDp: 2,
        brief: 'The default plan leases an automatic cutter and runs 220 operators with no training or waste programme. Choose the plan that turns inputs into profit most efficiently.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Fix the bottleneck, cut waste, then right-size labour', debrief: 'Cutting limits output, so the cutter pays. The full waste programme saves more than it costs because fabric is the biggest input. Training lets fewer operators meet demand, which raises multifactor productivity.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Reading the numbers', bloom: 'L4',
        brief: 'The owner sees the productivity report. Four questions follow.',
        start: { insight: 50, cost: 50, morale: 60 },
        kpis: [{ key: 'insight', label: 'Insight' }, { key: 'cost', label: 'Cost index' }, { key: 'morale', label: 'Worker morale', suffix: '%' }],
        rounds: [
          { title: 'Labour productivity rose 20 percent', text: 'But total cost rose too.', options: [
            { t: 'Check multifactor productivity before celebrating', fx: { insight: 15 }, note: 'A machine can raise labour productivity while raising total cost.' },
            { t: 'Announce a record year', fx: { insight: -8 }, note: 'You may be celebrating a loss of efficiency.' }] },
          { title: 'Piece rates', text: 'Supervisors want to pay per piece to raise output.', options: [
            { t: 'Pay per good piece, with quality checks', fx: { cost: -3, morale: 4, insight: 4 }, note: 'Incentives must reward good output, not just output.' },
            { t: 'Pay per piece, no checks', fx: { cost: 6, morale: 2 }, note: 'Rework and rejects rise.' }] },
          { title: 'Benchmark', text: 'A competitor in Bangladesh makes more shirts per worker.', options: [
            { t: 'Compare full cost per shirt, including materials and logistics', fx: { insight: 10 }, note: 'Labour productivity alone is a partial picture.' },
            { t: 'Cut wages to compete', fx: { morale: -15 }, note: 'Lower morale often cuts productivity further.' }] },
          { title: 'Trend', text: 'How often should productivity be measured?', options: [
            { t: 'Monthly, with the same definitions, to see trends', fx: { insight: 8 }, note: 'Trends matter more than one number.' },
            { t: 'Once a year', fx: { insight: -4 }, note: 'Too slow to act.' }] }],
        score: (s) => 0.5 * Math.min(100, s.insight) + 0.25 * (100 - Math.max(0, s.cost - 20)) + 0.25 * s.morale,
        summary: (s) => 'Insight ' + s.insight + ', cost index ' + s.cost + ', morale ' + s.morale + '%.',
        debriefTitle: 'Measure the whole picture', debrief: 'Use multifactor measures, reward good output, compare full costs and track trends with consistent definitions.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your unit, your inputs', minutes: 8, bloom: 'L4', panel: 'Your improvement plan', goal: 'max', floorRatio: 0.4, metricName: 'monthly profit (INR lakh)', metricDp: 2,
      brief: 'Your team code changes demand, wages, fabric price and machine limits. Find the most productive plan within 8 minutes.',
      controls, model,
      setup: (r) => { const fabric = Math.round(120 + r() * 90); return { demand: Math.round(45000 + r() * 30000), perOp: Math.round(280 + r() * 100), cutCap: Math.round(40000 + r() * 30000), cutters: Math.round(14 + r() * 8), wage: Math.round(11000 + r() * 7000), fabric, energy: Math.round(2.5e5 + r() * 2e5), capital: Math.round(4e5 + r() * 4e5), price: Math.round(fabric * (1.5 + r() * 0.3) + 60), note: 'Your unit differs. Find the input that dominates, and the step that limits output.' }; },
      debrief: 'The biggest input and the binding constraint decide where productivity gains come from.' },
    reflect: { title: 'Where does productivity come from?', prompts: ['What plan did you choose in Mission 2, and what happened to multifactor productivity?', 'Give an example where labour productivity rises but the business is worse off.', 'Pick an organisation you know (a canteen, a hospital, a shop). Suggest one measure of its productivity and one way to raise it.'],
      rubric: [['Concepts', 'Correct single and multifactor measures', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific measure and improvement', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Product-Process Matrix matches process types to products.' }
  });
})();
