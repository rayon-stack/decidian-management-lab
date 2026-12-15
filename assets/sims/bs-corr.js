// @page bs-corr statistics/correlation-or-causation Correlation or Causation?
(function () {
  const EV = [['raw', 'Raw correlation across all 120 stores (free)'], ['strat', 'Compare stores of similar size and footfall (analyst time, INR 2 lakh)'], ['pilot', 'Randomised pilot: train staff in 15 random stores, compare with 15 controls (INR 15 lakh)']];
  const controls = [
    { id: 'ev', label: 'Evidence you rely on', options: EV, value: 'raw' },
    { id: 'h', label: 'Training hours per employee per year', min: 0, max: 40, step: 2, value: 30, grid: 21 }];
  const gain = (a, h) => a * (1 - Math.exp(-h / 10));                    // INR lakh per store per year
  function model(v, c) {
    const aEst = c.est[v.ev], cost = c.evCost[v.ev];
    const netEst = (h) => gain(aEst, h) - c.hc * h, netTrue = (h) => gain(c.aTrue, h) - c.hc * h;
    const projected = c.stores * netEst(v.h) - cost;
    const actual = c.stores * netTrue(v.h) - cost;
    const hs = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40];
    return { metric: actual,
      kpis: [['Projected yearly gain from your evidence (INR lakh)', projected.toFixed(0)], ['Effect your evidence suggests at 10 hours', 'INR ' + gain(aEst, 10).toFixed(1) + ' lakh a store'], ['Evidence cost', 'INR ' + cost + ' lakh'], ['What the evidence controls for', { raw: 'Nothing: big stores both train more and sell more', strat: 'Store size and footfall (but not manager quality)', pilot: 'Everything, through random assignment' }[v.ev]]],
      chart: { type: 'line', labels: hs.map(String), x: 'Training hours per employee', y: 'Net gain per store (INR lakh)', series: [{ name: 'Projected by your evidence', data: hs.map(h => +netEst(h).toFixed(2)) }] },
      note: 'Training costs INR ' + c.hc + ' lakh per store for each hour per employee per year. Larger, busier stores both run more training and sell more, so the raw correlation mixes the training effect with store size. Your score is based on the true effect, which is revealed when you lock in. ' + c.note };
  }
  const BASE = { stores: 120, aTrue: 8, est: { raw: 24, strat: 12, pilot: 8.3 }, evCost: { raw: 0, strat: 2, pilot: 15 }, hc: 0.25, note: 'Case: an apparel retail chain in South India sees that stores with more staff training have higher sales. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-corr', course: 'BS', courseKey: 'bs', module: 'M5', co: '', icon: '🔗', bloom: 'L3 to L5', minutes: 40,
    title: 'Correlation or Causation?', tagline: 'A retail chain sees that training and sales go together. Before spending, find out how much of that link is real.',
    concept: {
      idea: { title: 'Correlation measures association, not cause.', html: `<p class="muted">The <b style="color:var(--ink)">correlation coefficient</b> r (from -1 to +1) measures how strongly two variables move together in a straight line. It does not say which causes which, or whether a third factor drives both. A <b style="color:var(--ink)">confounder</b> is a variable linked to both: big stores train more and sell more, so training and sales correlate even if training does little.</p>
        <p class="muted" style="margin-top:12px">To estimate a cause, control for confounders. You can compare like with like (<b style="color:var(--ink)">stratify</b>), add controls in a <b style="color:var(--ink)">multiple regression</b>, or, best of all, run a <b style="color:var(--ink)">randomised experiment</b>, where chance decides who gets the treatment, so confounders balance out. Other traps include reverse causality and selection effects.</p>` },
      formula: { kicker: 'Pearson correlation', f: 'r = Σ(x - x̄)(y - ȳ) ÷ √[Σ(x - x̄)² × Σ(y - ȳ)²]\nr² = share of the variation in y that moves with x', note: 'r = 0.8 means a strong linear link. It does not mean x causes 80% of y.' },
      terms: [['Correlation r', 'strength and direction of a linear relationship'], ['Confounder', 'a third variable that affects both x and y'], ['Reverse causality', 'y may cause x instead'], ['Randomised controlled trial', 'random assignment to treatment and control'], ['Spurious correlation', 'a link with no causal meaning']],
      cases: [['Retail training', 'Chains test training programmes in pilot stores before rolling out.'],
        ['Ice cream and drownings', 'Both rise in summer; heat is the confounder.'],
        ['Hormone therapy', 'Observational studies suggested benefits that randomised trials did not confirm.'],
        ['Advertising', 'Ads shown to people already likely to buy look effective; experiments show the true lift.'],
        ['Nobel Prize 2019', 'Banerjee, Duflo and Kremer won for field experiments on poverty, many in India.'],
        ['Tyler Vigen', 'Collected funny spurious correlations, such as cheese eaten and bedsheet deaths.']],
      sources: 'Levin, Rubin, Rastogi and Siddiqui, Statistics for Management; Anderson, Sweeney and Williams; Angrist and Pischke, Mastering Metrics',
      extra: [{ kicker: 'Strength of evidence', title: 'From weak to strong', cols: 4, items: [['Raw correlation', 'Association only'], ['Stratified comparison', 'Controls known confounders'], ['Regression with controls', 'Controls measured confounders'], ['Randomised trial', 'Controls all confounders on average']] }]
    },
    quiz: [
      { q: 'Cities with more hospitals have more deaths. The most likely explanation is...', o: ['Population size drives both', 'Hospitals cause deaths', 'Deaths cause hospitals', 'Pure chance'], a: 0 },
      { q: 'r = -0.9 means...', o: ['A strong negative linear relationship', 'No relationship', 'A weak positive relationship', 'x causes y to fall'], a: 0 },
      { q: 'Why does randomisation help establish cause?', o: ['It balances confounders, known and unknown, across groups', 'It increases r', 'It removes the need for data', 'It makes samples smaller'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Spot the explanation', bloom: 'L2', pick: 10, panel: 'What best explains the correlation?',
        brief: 'For each observed correlation, choose the most likely explanation.',
        buckets: [{ id: 'conf', label: 'Confounder' }, { id: 'rev', label: 'Reverse causality' }, { id: 'cause', label: 'Plausibly causal' }, { id: 'chance', label: 'Coincidence' }],
        items: [{ t: 'Stores with more staff training sell more', b: 'conf', why: 'Store size drives both.' },
          { t: 'Firms with high stock prices give more stock options', b: 'rev', why: 'Success may drive the options.' },
          { t: 'Fertiliser applied in a controlled trial raises yield', b: 'cause', why: 'Randomised evidence.' },
          { t: 'A cricket team wins more when its captain wears a blue watch', b: 'chance', why: 'Coincidence.' },
          { t: 'Areas with more police have more crime', b: 'rev', why: 'Crime brings police.' },
          { t: 'Students with tutors score lower', b: 'rev', why: 'Weak students seek tutors.' },
          { t: 'Ice cream sales and AC sales rise together', b: 'conf', why: 'Summer heat.' },
          { t: 'Randomly offered discounts raise purchase rates', b: 'cause', why: 'Randomised.' },
          { t: 'Customers who use the app more are more loyal', b: 'conf', why: 'Engaged customers do both.' },
          { t: 'Smoking and lung cancer, across many study types', b: 'cause', why: 'Strong, consistent evidence.' },
          { t: 'A share index rises on days a film star posts online', b: 'chance', why: 'Spurious.' },
          { t: 'Hospitals with more doctors per bed have higher death rates', b: 'conf', why: 'They treat sicker patients.' }],
        debriefTitle: 'Always ask "what else?"', debrief: 'Before acting on a correlation, look for confounders, reverse causality and chance.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'How much training?', bloom: 'L5', panel: 'Your evidence and decision', goal: 'max', floorRatio: 0.5, metricName: 'actual yearly gain (INR lakh)', metricDp: 0,
        brief: 'The HR head shows a strong correlation between training hours and store sales, and proposes 30 hours a year for every employee. Choose what evidence to rely on, then set training hours. You are scored on what training really delivers.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Pay for evidence, then decide', debrief: 'The raw correlation suggests training is worth about three times what it really is, because big stores both train more and sell more. Acting on it leads to around 22 to 30 hours and wastes money. The randomised pilot costs INR 15 lakh but reveals the true effect, so you choose about 12 hours and earn much more overall.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Evidence in the boardroom', bloom: 'L5',
        brief: 'Four claims reach the board.',
        start: { rigour: 50, value: 50, trust: 50 },
        kpis: [{ key: 'rigour', label: 'Rigour', suffix: '%' }, { key: 'value', label: 'Value index' }, { key: 'trust', label: 'Trust in analytics', suffix: '%' }],
        rounds: [
          { title: 'Loyalty app', text: '"App users spend 40% more, so push everyone to the app."', options: [
            { t: 'Ask whether heavy spenders simply adopt the app; test with random nudges', fx: { rigour: 14, value: 6 }, note: 'Self-selection is a confounder.' },
            { t: 'Spend on app downloads at once', fx: { value: -8 }, note: 'The app may not cause the spending.' }] },
          { title: 'Store colour', text: 'Stores painted blue sell more.', options: [
            { t: 'Check if blue stores are the newer, bigger ones', fx: { rigour: 10 }, note: 'Look for the confounder.' },
            { t: 'Repaint all stores blue', fx: { value: -10, trust: -6 }, note: 'Likely spurious.' }] },
          { title: 'Regression output', text: 'A regression with store size as a control still shows training matters.', options: [
            { t: 'Accept it as better evidence, but note unmeasured factors like manager quality', fx: { rigour: 10, trust: 6 }, note: 'Controls help but cannot catch everything.' },
            { t: 'Call it proof', fx: { rigour: -4 }, note: 'Unmeasured confounders remain.' }] },
          { title: 'Pilot result', text: 'The pilot shows a smaller effect than the correlation.', options: [
            { t: 'Report it honestly and resize the programme', fx: { trust: 14, value: 8 }, note: 'Experiments correct optimism.' },
            { t: 'Bury it because it disappoints', fx: { trust: -16 }, note: 'Analytics loses credibility.' }] }],
        score: (s) => 0.4 * Math.min(100, s.rigour) + 0.3 * Math.min(100, s.value) + 0.3 * Math.min(100, s.trust),
        summary: (s) => 'Rigour ' + s.rigour + '%, value ' + s.value + ', trust ' + s.trust + '%.',
        debriefTitle: 'Causal thinking pays', debrief: 'Look for self-selection and confounders, value controls but respect their limits, and act on honest experiments.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your chain', minutes: 8, bloom: 'L5', panel: 'Your evidence and decision', goal: 'max', floorRatio: 0.5, metricName: 'actual yearly gain (INR lakh)', metricDp: 0,
      brief: 'Your team code changes the true effect, how biased each kind of evidence is, the cost of training and the number of stores. Decide within 8 minutes.',
      controls, model,
      setup: (r) => { const a = +(5 + r() * 6).toFixed(1); return { stores: Math.round(40 + r() * 160), aTrue: a, est: { raw: +(a * (1.8 + r() * 1.6)).toFixed(1), strat: +(a * (1.1 + r() * 0.5)).toFixed(1), pilot: +(a * (0.95 + r() * 0.1)).toFixed(1) }, evCost: { raw: 0, strat: 2, pilot: Math.round(8 + r() * 15) }, hc: +(0.18 + r() * 0.15).toFixed(2), note: 'With few stores, an expensive pilot may not pay; with many, it usually does.' }; },
      debrief: 'The value of good evidence grows with the size of the decision it informs.' },
    reflect: { title: 'What really causes what?', prompts: ['Which evidence did you rely on in Mission 2, and how many training hours did you choose?', 'Explain the confounder in the training example and how randomisation removes it.', 'Find a claim in the news that "X is linked to Y". What confounder or reverse causality might explain it?'],
      rubric: [['Concepts', 'Correct use of correlation, confounding and experiments', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real claim analysed', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Price Elasticity Regression.' }
  });
})();
