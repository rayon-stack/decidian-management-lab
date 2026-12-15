// @page bs-normal statistics/normal-distribution-at-work Normal Distribution at Work
(function () {
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const controls = [
    { id: 'mu', label: 'Target fill weight set on the machine (grams)', min: 995, max: 1045, step: 1, value: 1040, grid: 51 },
    { id: 'm', label: 'Filling machine', options: [['old', 'Current filler (std dev 12 g)'], ['cal', 'Recalibrate the current filler (std dev 9 g)'], ['servo', 'New servo filler (std dev 5 g)']], value: 'old' }];
  function model(v, c) {
    const sd = c.sd[v.m], fixed = c.fix[v.m];
    const pUnder = Phi((c.decl - c.tol - v.mu) / sd), pBelowDecl = Phi((c.decl - v.mu) / sd);
    const give = Math.max(0, v.mu - c.decl) * c.gram * c.n;                       // product given away above the declared weight
    const under = pUnder * c.n * c.pen;
    const avgShort = v.mu < c.decl ? c.avgPen : 0;                                 // the batch average must not be below the declared weight
    const total = (give + under + fixed + avgShort) / 1000;
    const xs = Array.from({ length: 13 }, (_, i) => c.decl - 30 + i * 5);
    return { metric: total,
      kpis: [['Cost per lakh packs (INR thousand)', total.toFixed(1)], ['Packs below the tolerance limit', (pUnder * 100).toFixed(2) + '% (z = ' + ((c.decl - c.tol - v.mu) / sd).toFixed(2) + ')'], ['Packs below the declared 1,000 g', (pBelowDecl * 100).toFixed(1) + '%'], ['Product given away', (give / 1000).toFixed(1) + ' thousand INR']],
      chart: { type: 'line', labels: xs.map(String), x: 'Pack weight (g)', y: 'Share of packs (%) per 5 g band', series: [{ name: 'Your fill distribution', data: xs.map(x => +((Phi((x + 2.5 - v.mu) / sd) - Phi((x - 2.5 - v.mu) / sd)) * 100).toFixed(1)) }] },
      note: 'Declared weight ' + c.decl + ' g. Packs below ' + (c.decl - c.tol) + ' g (the tolerance limit, simplified) cost INR ' + c.pen + ' each in rework and compliance risk. Each extra gram costs INR ' + c.gram + '. If the average falls below ' + c.decl + ' g the batch fails audit (INR ' + (c.avgPen / 1000) + 'k). Machine costs per lakh packs: recalibration INR ' + (c.fix.cal / 1000) + 'k, servo filler INR ' + (c.fix.servo / 1000) + 'k. ' + c.note };
  }
  const BASE = { decl: 1000, tol: 15, gram: 0.045, n: 100000, pen: 30, avgPen: 300000, sd: { old: 12, cal: 9, servo: 5 }, fix: { old: 0, cal: 15000, servo: 90000 }, note: 'Case: a flour mill in Madhya Pradesh packs 1 kg atta packs. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-normal', course: 'BS', courseKey: 'bs', module: 'M2', co: '', icon: '⚖️', bloom: 'L3 to L4', minutes: 35,
    title: 'Normal Distribution at Work', tagline: 'Set a filling machine so atta packs meet the declared weight without giving away too much flour, using z-scores.',
    concept: {
      idea: { title: 'Aim above the line by a few standard deviations, not more.', html: `<p class="muted">Many processes, such as fill weights, follow a <b style="color:var(--ink)">normal distribution</b>: a symmetric bell curve described by its mean (μ) and standard deviation (σ). About 68% of values lie within 1σ of the mean, 95% within 2σ and 99.7% within 3σ. The <b style="color:var(--ink)">z-score</b> converts any value into standard deviations from the mean, so you can read probabilities from the standard normal table.</p>
        <p class="muted" style="margin-top:12px">A packer must not sell short. If the target is exactly the declared weight, half the packs are light. Setting the target higher reduces short packs but gives product away. The best target sits a few σ above the limit, depending on costs. Cutting σ (a better machine) lets you move the target closer to the line and save a lot.</p>` },
      formula: { kicker: 'Normal probabilities', f: 'z = (x - μ) ÷ σ;   P(X < x) = Φ(z)\nTarget for at most p short: μ = limit + z₁₋ₚ × σ   (for 1%, z = 2.33)', note: 'Halving σ halves the safety margin you need above the limit.' },
      terms: [['Normal distribution', 'symmetric bell-shaped distribution'], ['Mean μ', 'centre of the distribution'], ['Standard deviation σ', 'spread around the mean'], ['z-score', 'distance from the mean in standard deviations'], ['Giveaway', 'product packed above the declared quantity']],
      cases: [['Packaged food in India', 'The Legal Metrology (Packaged Commodities) Rules set the declared quantity and permissible errors for packs.'],
        ['Cement bags', 'Plants control bag weight closely; giveaway on millions of bags adds up.'],
        ['Pharma tablets', 'Tablet weight variation must stay within set limits.'],
        ['Edible oil', 'Oil packers balance underfill risk against giveaway.'],
        ['Six Sigma', 'Reducing σ is the core aim of Six Sigma projects.'],
        ['Galton board', 'Shows how many small random effects create a normal curve.']],
      sources: 'Levin, Rubin, Rastogi and Siddiqui, Statistics for Management; Anderson, Sweeney and Williams; Legal Metrology (Packaged Commodities) Rules, 2011',
      extra: [{ kicker: 'The empirical rule', title: 'Normal coverage', cols: 3, items: [['μ ± 1σ', 'about 68%'], ['μ ± 2σ', 'about 95%'], ['μ ± 3σ', 'about 99.7%']] }]
    },
    quiz: [
      { q: 'μ = 1,020 g, σ = 10 g. What share of packs are below 1,000 g?', o: ['About 2.3%', 'About 16%', 'About 50%', 'About 0.1%'], a: 0 },
      { q: 'To have at most 1% below 985 g with σ = 6 g, the target should be about...', o: ['999 g', '985 g', '1,020 g', '991 g'], a: 0 },
      { q: 'What does reducing σ allow?', o: ['A target closer to the limit with the same risk', 'A higher target', 'No change', 'More short packs'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Normal or not?', bloom: 'L2', pick: 10, panel: 'Is a normal model reasonable?',
        brief: 'Decide whether each variable is likely to be roughly normal or clearly skewed.',
        buckets: [{ id: 'n', label: 'Roughly normal' }, { id: 's', label: 'Skewed or bounded' }],
        items: [{ t: 'Fill weight of 1 kg packs from one machine', b: 'n', why: 'Many small random effects.' },
          { t: 'Household incomes in a city', b: 's', why: 'Long right tail.' },
          { t: 'Heights of adult men in one region', b: 'n', why: 'Classic normal.' },
          { t: 'Delivery times of food orders', b: 's', why: 'Right-skewed.' },
          { t: 'Diameter of machined shafts', b: 'n', why: 'Process variation.' },
          { t: 'Number of insurance claims per customer', b: 's', why: 'Mostly zero, bounded below.' },
          { t: 'Average of 50 random daily sales figures', b: 'n', why: 'Central limit theorem.' },
          { t: 'Time between machine breakdowns', b: 's', why: 'Often exponential.' },
          { t: 'Errors in a well-calibrated measuring scale', b: 'n', why: 'Random measurement error.' },
          { t: 'Sizes of online orders in rupees', b: 's', why: 'A few very large orders.' },
          { t: 'Thickness of rolled steel sheets', b: 'n', why: 'Controlled process.' },
          { t: 'Customer waiting times at a bank', b: 's', why: 'Right-skewed.' }],
        debriefTitle: 'Check the shape first', debrief: 'Process measurements and averages are often normal; times, incomes and counts are usually skewed.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the filler', bloom: 'L4', panel: 'Your filling plan', goal: 'min', sharp: 3, metricName: 'cost per lakh packs (INR thousand)', metricDp: 1,
        brief: 'To be "safe", the plant sets the filler at 1,040 g on the old machine. Finance says too much flour is being given away. Choose the target weight and whether to recalibrate or buy a servo filler.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Cut the spread, then lower the target', debrief: 'At 1,040 g, the plant gives away about INR 1.8 lakh of flour per lakh packs. Recalibrating cuts σ to 9 g, so a target of about 1,008 g keeps packs below the tolerance limit near 0.5% and the average above 1,000 g. That is the cheapest plan here. The servo filler allows an even lower target, but its cost is higher than the extra saving at this volume.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Running the line', bloom: 'L4',
        brief: 'Four shop-floor questions follow.',
        start: { control: 50, comply: 60, cost: 50 },
        kpis: [{ key: 'control', label: 'Process control', suffix: '%' }, { key: 'comply', label: 'Compliance', suffix: '%' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'Drift', text: 'The mean weight drifts up during the shift as flour warms.', options: [
            { t: 'Use a check-weigher and control chart to adjust the mean', fx: { control: 14, cost: -4 }, note: 'Watch the mean, not just single packs.' },
            { t: 'Set high and leave it', fx: { cost: 10 }, note: 'Giveaway grows.' }] },
          { title: 'Is it normal?', text: 'The histogram has two peaks.', options: [
            { t: 'Check if two filling heads differ and treat them separately', fx: { control: 12 }, note: 'Two machines mixed make a two-peaked shape.' },
            { t: 'Assume normal anyway', fx: { comply: -8 }, note: 'Probabilities will be wrong.' }] },
          { title: 'Audit', text: 'An inspector weighs a sample of 20 packs.', options: [
            { t: 'Know that the sample average must not fall short, not just single packs', fx: { comply: 10 }, note: 'Rules cover individual packs and averages.' },
            { t: 'Hope the sample is lucky', fx: { comply: -12 }, note: 'Compliance by luck fails.' }] },
          { title: 'Investment', text: 'Volume will triple next year.', options: [
            { t: 'Re-run the servo filler case at the new volume', fx: { cost: -8 }, note: 'Savings scale with volume; fixed costs do not.' },
            { t: 'Decide on this year\'s volume', fx: { cost: 4 }, note: 'You miss the larger saving.' }] }],
        score: (s) => 0.35 * Math.min(100, s.control) + 0.35 * Math.min(100, s.comply) + 0.3 * (100 - Math.max(0, s.cost - 30)),
        summary: (s) => 'Control ' + s.control + '%, compliance ' + s.comply + '%, cost index ' + s.cost + '.',
        debriefTitle: 'Statistics on the shop floor', debrief: 'Track the mean, check the shape, know the rules for averages and revisit investments as volume grows.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Apply', title: 'Your product line', minutes: 8, bloom: 'L4', panel: 'Your filling plan', goal: 'min', sharp: 3, metricName: 'cost per lakh packs (INR thousand)', metricDp: 1,
      brief: 'Your team code changes the cost of product, penalties, machine spreads and machine costs. Set the filler within 8 minutes.',
      controls, model,
      setup: (r) => { const s0 = Math.round(9 + r() * 6); return { decl: 1000, tol: 15, gram: +(0.03 + r() * 0.08).toFixed(3), n: Math.round(60000 + r() * 200000), pen: Math.round(15 + r() * 40), avgPen: 300000, sd: { old: s0, cal: Math.round(s0 * 0.75), servo: 5 }, fix: { old: 0, cal: Math.round(8000 + r() * 20000), servo: Math.round(50000 + r() * 80000) }, note: 'Expensive products and high volumes make lower spread worth more.' }; },
      debrief: 'Cheaper spread first, then a target a little above where short-pack costs balance giveaway.' },
    reflect: { title: 'Living with variation', prompts: ['What target and machine did you choose in Mission 2, and what share of packs were short?', 'Explain how reducing σ saves money even when the declared weight is unchanged.', 'Pick a product you buy by weight or volume. How would you check whether its packs are filled fairly?'],
      rubric: [['Concepts', 'Correct use of z-scores and normal probabilities', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: Survey Sample Size.' }
  });
})();
