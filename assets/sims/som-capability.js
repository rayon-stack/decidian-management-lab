// @page som-capability som/process-capability-six-sigma Process Capability and Six Sigma
(function () {
  const controls = [
    { id: 'centre', label: 'Recentre the process (offset fixed, INR 2 lakh)', options: [['no', 'Leave the mean where it is'], ['yes', 'Recentre on the target']], value: 'no' },
    { id: 'fixture', label: 'Spend on a better fixture (INR lakh, cuts sigma)', min: 0, max: 30, step: 2, value: 0 },
    { id: 'train', label: 'Operator training and standard work (INR lakh)', min: 0, max: 10, step: 1, value: 0 },
    { id: 'insp', label: 'Inspection strategy', options: [['none', 'No final inspection'], ['sample', 'Sampling inspection (catches 60% of defects, INR 6 lakh)'], ['full', '100% inspection (catches 95% of defects, INR 22 lakh)']], value: 'full' }];
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  function model(v, c) {
    const mean = v.centre === 'yes' ? c.target : c.mean;
    const sigma = c.sigma * (0.45 + 0.55 * Math.exp(-v.fixture / 12)) * (1 - 0.25 * (1 - Math.exp(-v.train / 3)));
    const pOut = Phi((c.LSL - mean) / sigma) + (1 - Phi((c.USL - mean) / sigma));
    const Cp = (c.USL - c.LSL) / (6 * sigma), Cpk = Math.min(c.USL - mean, mean - c.LSL) / (3 * sigma);
    const catchR = v.insp === 'full' ? 0.95 : v.insp === 'sample' ? 0.6 : 0, inspCost = v.insp === 'full' ? 22 : v.insp === 'sample' ? 6 : 0;
    const defects = pOut * c.vol;
    const internal = defects * catchR * c.scrap / 1e5, external = defects * (1 - catchR) * c.field / 1e5;
    const invest = (v.centre === 'yes' ? 2 : 0) + v.fixture + v.train + inspCost;
    const total = internal + external + invest;
    return { metric: total, kpis: [['Cost of quality (INR lakh a year)', total.toFixed(1)], ['Cp / Cpk', Cp.toFixed(2) + ' / ' + Cpk.toFixed(2)], ['Defects per million', Math.round(pOut * 1e6).toLocaleString('en-IN')], ['Defects reaching customers a year', Math.round(defects * (1 - catchR)).toLocaleString('en-IN')]],
      chart: { type: 'bar', stacked: true, labels: ['Your plan'], y: 'INR lakh a year', series: [{ name: 'Prevention and appraisal', data: [+invest.toFixed(1)], stack: 'a' }, { name: 'Internal failure (scrap)', data: [+internal.toFixed(1)], stack: 'a' }, { name: 'External failure (field)', data: [+external.toFixed(1)], stack: 'a' }] },
      note: 'Specification ' + c.LSL + ' to ' + c.USL + ' ' + c.unit + ', target ' + c.target + '. Current mean ' + c.mean + ', sigma ' + c.sigma + '. Volume ' + c.vol.toLocaleString('en-IN') + ' a year. Scrap costs INR ' + c.scrap + ' a piece; a defect in the field costs INR ' + c.field.toLocaleString('en-IN') + '. ' + c.note };
  }
  const BASE = { LSL: 9.95, USL: 10.05, target: 10, mean: 10.02, sigma: 0.02, unit: 'mm', vol: 2000000, scrap: 40, field: 2500, note: 'Case: a supplier makes fuel injector pins for a two-wheeler maker. The pin diameter must hold tight tolerances.' };

  SIMKIT.run({
    id: 'som-capability', course: 'SOM', courseKey: 'som', module: 'M3', co: '', icon: '🎯', bloom: 'L3 to L5', minutes: 40,
    title: 'Process Capability and Six Sigma', tagline: 'Measure Cp and Cpk for injector pins, then choose between recentring, cutting variation and inspecting to minimise the cost of quality.',
    concept: {
      idea: { title: 'Capability compares the process spread with the specification.', html: `<p class="muted">A process can be in control and still produce defects if its natural spread is wider than the specification. <b style="color:var(--ink)">Process capability</b> measures this. <b style="color:var(--ink)">Cp</b> compares the specification width with six sigma of the process. <b style="color:var(--ink)">Cpk</b> also accounts for how far the mean is from the centre. Many customers ask for Cpk of at least 1.33.</p>
        <p class="muted" style="margin-top:12px"><b style="color:var(--ink)">Six Sigma</b>, made famous by Motorola and GE, aims for so little variation that defects are about 3.4 per million. It uses the <b style="color:var(--ink)">DMAIC</b> cycle: Define, Measure, Analyze, Improve, Control. The <b style="color:var(--ink)">cost of quality</b> splits into prevention, appraisal, internal failure and external failure. Money spent on prevention usually saves much more on failures.</p>` },
      formula: { kicker: 'Capability indices', f: 'Cp = (USL - LSL) ÷ 6σ\nCpk = min(USL - μ, μ - LSL) ÷ 3σ', note: 'Cp shows potential; Cpk shows what you actually get. If Cpk is well below Cp, centre the process first.' },
      terms: [['USL, LSL', 'upper and lower specification limits'], ['Cp', 'potential capability if centred'], ['Cpk', 'actual capability with the current mean'], ['DPMO', 'defects per million opportunities'], ['Cost of quality', 'prevention + appraisal + internal failure + external failure']],
      cases: [['Motorola', 'Launched Six Sigma in 1986.'],
        ['GE', 'Spread Six Sigma across the company under Jack Welch in the 1990s.'],
        ['Indian auto suppliers', 'Customers often require Cpk of 1.33 or more on critical features.'],
        ['Mumbai dabbawalas', 'Often cited for very low error rates in lunchbox delivery, though the exact figures are debated.'],
        ['Juran', 'Explained the cost of poor quality and the quality trilogy.'],
        ['Crosby', 'Argued that "quality is free" because prevention costs less than failure.']],
      sources: 'Stevenson, Operations Management, quality chapters; Jacobs and Chase, OSCM, Six Sigma and capability; Montgomery, Statistical Quality Control',
      extra: [{ kicker: 'Cpk guide', title: 'How capable is capable?', cols: 4, items: [['Below 1.0', 'Not capable'], ['1.0 to 1.33', 'Barely capable'], ['1.33 to 1.67', 'Capable'], ['2.0', 'Six Sigma level']] }]
    },
    quiz: [
      { q: 'Spec 9.95 to 10.05, sigma 0.01. Cp?', o: ['1.67', '1.0', '3.33', '0.6'], a: 0 },
      { q: 'Cp is 1.6 but Cpk is 0.9. First action?', o: ['Recentre the process', 'Buy a new machine', 'Widen the specification', 'Stop measuring'], a: 0 },
      { q: 'Which cost of quality category is a warranty claim?', o: ['External failure', 'Prevention', 'Appraisal', 'Internal failure'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Cost of quality categories', bloom: 'L2', pick: 10, panel: 'Which category is each cost?',
        brief: 'Classify each cost into the four cost of quality categories.',
        buckets: [{ id: 'p', label: 'Prevention' }, { id: 'a', label: 'Appraisal' }, { id: 'i', label: 'Internal failure' }, { id: 'e', label: 'External failure' }],
        items: [{ t: 'Training operators on standard work', b: 'p', why: 'Stops defects happening.' },
          { t: 'Final inspection of pins', b: 'a', why: 'Checks for defects.' },
          { t: 'Scrapped pins found at the plant', b: 'i', why: 'Caught before shipping.' },
          { t: 'Warranty claims from the vehicle maker', b: 'e', why: 'Found by the customer.' },
          { t: 'Designing a mistake-proof fixture', b: 'p', why: 'Prevention.' },
          { t: 'Calibrating gauges', b: 'a', why: 'Appraisal.' },
          { t: 'Rework of out-of-spec batches', b: 'i', why: 'Internal.' },
          { t: 'Recall of vehicles', b: 'e', why: 'External.' },
          { t: 'Supplier quality audits', b: 'p', why: 'Prevention at the source.' },
          { t: 'Lab testing of incoming steel', b: 'a', why: 'Appraisal.' },
          { t: 'Lost customer goodwill', b: 'e', why: 'External.' },
          { t: 'Machine downtime to sort bad parts', b: 'i', why: 'Internal.' }],
        debriefTitle: 'Shift spending to prevention', debrief: 'Failures, especially external ones, cost the most. Prevention costs the least per defect avoided.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Make the process capable', bloom: 'L4', panel: 'Your improvement plan', goal: 'min', sharp: 3, metricName: 'cost of quality (INR lakh a year)', metricDp: 1,
        brief: 'The plant relies on 100% inspection because Cpk is poor. Choose whether to recentre, how much to spend on the fixture and training, and what inspection to keep. Minimise the total cost of quality.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Centre first, then reduce variation', debrief: 'Recentring is cheap and lifts Cpk at once. A better fixture and training cut sigma further, so heavy inspection is no longer needed. Once Cpk is high, light sampling or none is the cheapest plan.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'A DMAIC project', bloom: 'L5',
        brief: 'You lead a Six Sigma project on a second feature. Four phases follow.',
        start: { sigma: 50, buyin: 50, cost: 50 },
        kpis: [{ key: 'sigma', label: 'Sigma level index' }, { key: 'buyin', label: 'Team buy-in', suffix: '%' }, { key: 'cost', label: 'Project cost index' }],
        rounds: [
          { title: 'Define', text: 'The scope is unclear.', options: [
            { t: 'Write a charter with a measurable goal and the customer\'s CTQ', fx: { sigma: 6, buyin: 8 }, note: 'Clear CTQs keep the project focused.' },
            { t: 'Fix "all quality problems"', fx: { buyin: -8, cost: 8 }, note: 'Scope creep.' }] },
          { title: 'Measure', text: 'The gauge itself may be noisy.', options: [
            { t: 'Run a gauge R&R study first', fx: { sigma: 10 }, note: 'If the measurement is noisy, the data mislead.' },
            { t: 'Use the current gauge', fx: { sigma: -6 }, note: 'You may chase measurement noise.' }] },
          { title: 'Analyze and Improve', text: 'Several causes are suspected.', options: [
            { t: 'Run a designed experiment to find which factors matter', fx: { sigma: 12, cost: 4 }, note: 'DOE finds the vital few.' },
            { t: 'Change everything at once', fx: { sigma: 2, cost: 8 }, note: 'You will not know what worked.' }] },
          { title: 'Control', text: 'The project is closing.', options: [
            { t: 'Hand over a control plan and SPC charts to the owners', fx: { sigma: 8, buyin: 6 }, note: 'Control keeps the gains.' },
            { t: 'Close and move on', fx: { sigma: -10 }, note: 'Gains fade.' }] }],
        score: (s) => 0.45 * Math.min(100, s.sigma) + 0.3 * Math.min(100, s.buyin) + 0.25 * (100 - Math.max(0, s.cost - 30)),
        summary: (s) => 'Sigma index ' + s.sigma + ', buy-in ' + s.buyin + '%, cost index ' + s.cost + '.',
        debriefTitle: 'DMAIC is disciplined', debrief: 'A tight charter, trusted measurement, experiments and a control plan deliver lasting gains.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your feature, your costs', minutes: 8, bloom: 'L5', panel: 'Your improvement plan', goal: 'min', sharp: 3, metricName: 'cost of quality (INR lakh a year)', metricDp: 1,
      brief: 'Your team code changes the mean offset, spread, volume and failure costs. Find the cheapest plan within 8 minutes.',
      controls, model,
      setup: (r) => { const sigma = +(0.012 + r() * 0.014).toFixed(3), off = +((r() - 0.5) * 0.04).toFixed(3); return { LSL: 9.95, USL: 10.05, target: 10, mean: +(10 + off).toFixed(3), sigma, unit: 'mm', vol: Math.round(8e5 + r() * 2e6), scrap: Math.round(20 + r() * 60), field: Math.round(1000 + r() * 3000), note: 'Check whether the mean is off centre before spending on variation.' }; },
      debrief: 'The best plan depends on how far the mean is off and how costly field failures are. Prevention usually beats inspection.' },
    reflect: { title: 'Capability and the cost of quality', prompts: ['What Cpk did you reach in Mission 2, and at what cost?', 'Why is relying on inspection usually more costly than improving the process?', 'Name a product you use whose quality depends on tight tolerances. What would a defect cost the maker?'],
      rubric: [['Concepts', 'Correct Cp, Cpk and cost of quality', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real product example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Lean Flow and Kanban.' }
  });
})();
