// @page or-montecarlo or/monte-carlo-simulation Monte Carlo Simulation
(function () {
  const N = 2000;
  function draws(seed, c) {                                 // fixed random draws so every plan is compared on the same 2,000 futures
    let a = seed; const u = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < 5; i++) u();
    const nrm = () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u());
    const F = [], M = [];
    for (let i = 0; i < N; i++) { F.push(Math.max(2, c.fMean + c.fSd * nrm())); M.push(c.mMean + c.mSd * nrm()); }
    return { F, M };
  }
  const controls = [
    { id: 'k', label: 'Plant capacity (crore litres of ethanol a year)', options: [[6, '6 crore litres (capex INR 150 crore)'], [9, '9 crore litres (capex INR 225 crore)'], [12, '12 crore litres (capex INR 300 crore)']], value: 12 },
    { id: 'c', label: 'Share of output sold on a fixed-price contract (%)', min: 0, max: 100, step: 10, value: 0, grid: 11 }];
  function model(v, c) {
    const d = c.d || (c.d = draws(c.seed, c));
    const K = +v.k, share = v.c / 100, capex = c.capex * K, fixed = c.fixed * K;
    const npv = []; let sum = 0, loss = 0;
    for (let i = 0; i < N; i++) {
      const out = Math.min(K, d.F[i]);
      const margin = share * c.mFix + (1 - share) * d.M[i];
      const x = c.af * (out * margin - fixed) - capex;
      npv.push(x); sum += x; if (x < 0) loss++;
    }
    const mean = sum / N, pLoss = loss / N;
    const avgCase = c.af * (Math.min(K, c.fMean) * (share * c.mFix + (1 - share) * c.mMean) - fixed) - capex;   // the "plan on averages" answer
    const metric = mean - c.pen * Math.max(0, pLoss - c.limit) * 100;
    npv.sort((x, y) => x - y);
    const lo = Math.floor(npv[0] / 50) * 50, bins = Array.from({ length: 12 }, (_, i) => lo + i * Math.max(50, Math.ceil((npv[N - 1] - lo) / 12 / 50) * 50));
    const counts = bins.map((b, i) => npv.filter(x => x >= b && (i === bins.length - 1 || x < bins[i + 1])).length);
    return { metric,
      kpis: [['Risk-adjusted value (INR crore)', metric.toFixed(0)], ['Average NPV over 2,000 runs', mean.toFixed(0) + ' crore'], ['Chance of losing money', (pLoss * 100).toFixed(1) + '% (limit ' + Math.round(c.limit * 100) + '%)'], ['NPV if you plan on averages', avgCase.toFixed(0) + ' crore'], ['5th to 95th percentile', npv[Math.floor(N * 0.05)].toFixed(0) + ' to ' + npv[Math.floor(N * 0.95)].toFixed(0)]],
      chart: { type: 'bar', labels: bins.map(b => String(b)), x: 'NPV (INR crore), bin start', y: 'Number of runs', series: [{ name: 'Simulated outcomes', data: counts }] },
      note: 'Each run draws feedstock available (average ' + c.fMean + ' crore litres, spread ' + c.fSd + ') and the spot margin (average INR ' + c.mMean + ' a litre, spread ' + c.mSd + '). The fixed contract pays INR ' + c.mFix + ' a litre. Fixed costs INR ' + c.fixed + ' crore per crore litres of capacity a year; NPV uses a 5-year annuity factor of ' + c.af + '. Plans that lose money more than ' + Math.round(c.limit * 100) + '% of the time are penalised. ' + c.note };
  }
  const BASE = { seed: 4242, fMean: 10.5, fSd: 4, mMean: 10, mSd: 3.5, mFix: 9, fixed: 2.8, capex: 25, af: 5, limit: 0.15, pen: 4, note: 'Case: a sugar mill in Uttar Pradesh plans an ethanol plant for India\'s blending programme. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-montecarlo', course: 'OR', courseKey: 'or', module: 'M4', co: '', icon: '🎰', bloom: 'L3 to L5', minutes: 45,
    title: 'Monte Carlo Simulation', tagline: 'Simulate 2,000 possible futures for an ethanol plant before choosing its size and how much output to sell on fixed contracts.',
    concept: {
      idea: { title: 'Plans built on averages are wrong on average.', html: `<p class="muted"><b style="color:var(--ink)">Monte Carlo simulation</b> replaces single "best guess" inputs with probability distributions. A computer draws random values for each uncertain input, computes the result, and repeats thousands of times. The output is a <b style="color:var(--ink)">distribution</b> of outcomes: the average, the spread and the chance of a loss.</p>
        <p class="muted" style="margin-top:12px">This exposes the <b style="color:var(--ink)">flaw of averages</b> (Sam Savage): when a capacity limit caps the upside, average inputs give a rosier answer than the true average output. A big plant looks best on averages, but in bad years the extra capacity sits idle. Simulation also shows how a <b style="color:var(--ink)">hedge</b>, such as a fixed-price contract, narrows the spread at a small cost to the average.</p>` },
      formula: { kicker: 'Monte Carlo steps', f: '1. Model: NPV = f(capacity, feedstock, margin)\n2. Draw inputs from their distributions;  3. Compute NPV;  4. Repeat N times\n5. Report mean, percentiles and P(NPV < 0)', note: 'Use the same random draws to compare plans fairly (common random numbers).' },
      terms: [['Random variable', 'an uncertain input with a distribution'], ['Run (iteration)', 'one simulated future'], ['Distribution of outcomes', 'the spread of results across runs'], ['Flaw of averages', 'f(average input) ≠ average of f(input)'], ['Hedge', 'a contract that reduces risk, often at some cost']],
      cases: [['Ethanol blending', 'India\'s oil marketing companies buy ethanol from distilleries under the blending programme.'],
        ['Project finance', 'Banks simulate cash flows for power and road projects before lending.'],
        ['Los Alamos', 'Ulam and von Neumann developed Monte Carlo methods in the 1940s.'],
        ['Retirement planning', 'Advisers simulate market returns to test savings plans.'],
        ['Pharma R&D', 'Firms simulate trial success and launch timing to value pipelines.'],
        ['Excel and @RISK', 'Spreadsheet add-ins run Monte Carlo models in business.']],
      sources: 'Taha, Operations Research: An Introduction, simulation modelling; Hillier and Lieberman; Savage, The Flaw of Averages',
      extra: [{ kicker: 'Reading the output', title: 'What to report', cols: 4, items: [['Mean', 'Expected value'], ['Percentiles', '5th and 95th show the range'], ['P(loss)', 'Chance of a bad outcome'], ['Shape', 'Skew and fat tails']] }]
    },
    quiz: [
      { q: 'Capacity 10, demand is 6 or 14 with equal chance. Average sales are...', o: ['8', '10', '14', '6'], a: 0 },
      { q: 'Why compare plans on the same random draws?', o: ['So differences come from the plans, not from luck', 'It is faster to type', 'It removes all risk', 'It makes the mean zero'], a: 0 },
      { q: 'A fixed-price contract usually...', o: ['Narrows the spread of outcomes, often lowering the mean a little', 'Raises the mean and the spread', 'Has no effect', 'Removes feedstock risk'], a: 0 }
    ],
    missions: [
      { type: 'sequence', level: 'Guided · Understand', title: 'Build a simulation', bloom: 'L2', panel: 'Order the steps of a Monte Carlo study',
        brief: 'Put the steps of a Monte Carlo study in order.',
        steps: [{ t: 'Define the decision and the output to judge it by (NPV)', why: 'Know what you are deciding.' },
          { t: 'Build the model linking inputs to the output', why: 'The calculation engine.' },
          { t: 'Choose distributions for the uncertain inputs from data', why: 'Feedstock and margin vary.' },
          { t: 'Run thousands of iterations with random draws', why: 'Generate possible futures.' },
          { t: 'Summarise mean, percentiles and chance of loss', why: 'Read the distribution.' },
          { t: 'Compare decisions on the same draws and test sensitivity', why: 'Fair comparison.' },
          { t: 'Decide, and plan hedges for the bad tail', why: 'Act on the risk picture.' }],
        debriefTitle: 'Decision first, distributions second', debrief: 'A simulation is only useful if it answers a clear decision with realistic input distributions.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Size the plant', bloom: 'L5', panel: 'Your plant decision', goal: 'max', floorRatio: 0, floor: -150, metricName: 'risk-adjusted value (INR crore)', metricDp: 0,
        brief: 'The promoter wants the 12 crore litre plant with no contracts, because "on average" cane supports 10.5 crore litres and margins are good. The board will not accept more than a 15% chance of losing money. Choose capacity and the contract share.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Simulate before you build', debrief: 'Planning on averages favours the 9 crore litre plant (NPV about INR 99 crore). Across 2,000 simulated years it loses money more than a third of the time, because in poor cane years its capacity sits idle. The 6 crore litre plant with about 70 to 80% of output on fixed contracts keeps the chance of loss within the limit and gives the best risk-adjusted value. The 12 crore litre plant loses money in about half the runs.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Trusting a simulation', bloom: 'L5',
        brief: 'Four questions come up before the board meeting.',
        start: { rigour: 50, trust: 50, risk: 50 },
        kpis: [{ key: 'rigour', label: 'Rigour', suffix: '%' }, { key: 'trust', label: 'Board trust', suffix: '%' }, { key: 'risk', label: 'Decision risk', suffix: '%' }],
        rounds: [
          { title: 'Distributions', text: 'The cane availability spread was guessed.', options: [
            { t: 'Fit it to ten years of cane data and rainfall records', fx: { rigour: 14, risk: -6 }, note: 'Inputs drive outputs.' },
            { t: 'Keep the guess', fx: { rigour: -10 }, note: 'Garbage in, garbage out.' }] },
          { title: 'Correlation', text: 'Bad rainfall years cut cane and raise spot margins together.', options: [
            { t: 'Model the correlation between inputs', fx: { rigour: 10, risk: -6 }, note: 'Ignoring correlation misstates risk.' },
            { t: 'Treat inputs as independent', fx: { risk: 8 }, note: 'Tails can be wrong.' }] },
          { title: 'Presentation', text: 'The board is used to one NPV number.', options: [
            { t: 'Show the histogram, the chance of loss and the average', fx: { trust: 14 }, note: 'Risk is a picture, not a number.' },
            { t: 'Report only the average', fx: { trust: -6, risk: 6 }, note: 'Hides the downside.' }] },
          { title: 'Runs', text: 'An analyst ran only 50 iterations to save time.', options: [
            { t: 'Run thousands so the estimates are stable', fx: { rigour: 10 }, note: 'Too few runs give noisy answers.' },
            { t: 'Accept 50 runs', fx: { rigour: -8 }, note: 'Results may change on a rerun.' }] }],
        score: (s) => 0.4 * Math.min(100, s.rigour) + 0.3 * Math.min(100, s.trust) + 0.3 * (100 - s.risk),
        summary: (s) => 'Rigour ' + s.rigour + '%, trust ' + s.trust + '%, risk ' + s.risk + '%.',
        debriefTitle: 'Good simulations are honest about inputs', debrief: 'Use data-based distributions, model correlations, show the full picture and run enough iterations.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your mill, your risks', minutes: 10, bloom: 'L5', panel: 'Your plant decision', goal: 'max', floorRatio: 0, floor: -150, metricName: 'risk-adjusted value (INR crore)', metricDp: 0,
      brief: 'Your team code changes feedstock, margins, the contract price and costs. Choose capacity and contract share within 10 minutes.',
      controls, model,
      setup: (r) => ({ seed: Math.floor(1 + r() * 2e9), fMean: +(8.5 + r() * 4).toFixed(1), fSd: +(2.5 + r() * 2).toFixed(1), mMean: +(9.5 + r() * 2).toFixed(1), mSd: +(2.5 + r() * 2).toFixed(1), mFix: +(8.5 + r() * 2).toFixed(1), fixed: +(2.5 + r() * 0.7).toFixed(1), capex: Math.round(23 + r() * 4), af: 5, limit: 0.15, pen: 4, note: 'Compare the simulated average with the plan-on-averages number.' }),
      debrief: 'Size capacity to the distribution of feedstock, not its average, and use contracts to keep the chance of loss within limits.' },
    reflect: { title: 'Beyond the average', prompts: ['What plant and contract share did you choose, and what was the chance of loss?', 'Explain the flaw of averages using your own Mission 2 numbers.', 'Pick a decision you face that depends on an uncertain input. How would a simulation change your view of it?'],
      rubric: [['Concepts', 'Correct use of distributions, runs and risk measures', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear personal or business decision', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Decision Trees, Queues and EOQ, shared from other courses, then Dynamic Programming.' }
  });
})();
