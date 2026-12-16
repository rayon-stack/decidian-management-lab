// @page me-risk economics/risk-analysis Risk Analysis: Expansion under Uncertainty
(function () {
  const controls = [
    { id: 's', label: 'New plant size', options: [['S', 'Small (2 MTPA)'], ['M', 'Medium (4 MTPA)'], ['L', 'Large (6 MTPA)']], value: 'L' },
    { id: 'h', label: 'Share of coal and fuel cost hedged (%)', min: 0, max: 100, step: 10, value: 0, grid: 11 }];
  function dist(v, c) {
    const npv = c.npv[v.s], E = c.exp[v.s], h = v.h / 100, out = [];
    c.pd.forEach((pd, i) => c.pc.forEach((pc, j) => out.push({ p: pd * pc, x: npv[i] + (j === 0 ? -1 : 1) * E * (1 - h) - c.hc * E * h })));
    const m = out.reduce((s, o) => s + o.p * o.x, 0), vr = out.reduce((s, o) => s + o.p * (o.x - m) ** 2, 0);
    return { out, m, sd: Math.sqrt(vr), vr };
  }
  function model(v, c) {
    const d = dist(v, c), ce = d.m - c.ra / 2 * d.vr, worst = Math.min(...d.out.map(o => o.x));
    return { metric: ce,
      kpis: [['Certainty equivalent (INR crore)', ce.toFixed(0)], ['Expected NPV / SD (INR crore)', d.m.toFixed(0) + ' / ' + d.sd.toFixed(0)], ['Coefficient of variation', (d.sd / Math.max(1, d.m)).toFixed(2)], ['Worst case NPV (INR crore)', worst.toFixed(0)]],
      chart: { type: 'bar', labels: ['High demand, coal up', 'High demand, coal down', 'Normal, coal up', 'Normal, coal down', 'Slump, coal up', 'Slump, coal down'], y: 'NPV INR crore', series: [{ name: 'NPV in each scenario', data: d.out.map(o => Math.round(o.x)) }] },
      note: 'Demand: high ' + c.pd[0] * 100 + '%, normal ' + c.pd[1] * 100 + '%, slump ' + c.pd[2] * 100 + '%. Coal price up or down, 50:50. Hedging removes coal risk for a premium of ' + Math.round(c.hc * 100) + '% of the exposure. The board is risk averse: certainty equivalent = expected NPV - ' + c.ra / 2 + ' × variance. ' + c.note };
  }
  const BASE = { pd: [0.3, 0.5, 0.2], pc: [0.5, 0.5], npv: { S: [60, 50, 30], M: [125, 85, 5], L: [185, 95, -80] }, exp: { S: 20, M: 40, L: 60 }, hc: 0.1, ra: 0.01, note: 'Case: a cement maker planning a new grinding and clinker unit. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-risk', course: 'ME', courseKey: 'me', module: 'M5', co: '', icon: '🎲', bloom: 'L4 to L5', minutes: 40,
    title: 'Risk Analysis: Expansion under Uncertainty', tagline: 'Choose a plant size and a hedge when demand and coal prices are uncertain and the board dislikes risk.',
    concept: {
      idea: { title: 'Expected value is not enough when outcomes are spread out.', html: `<p class="muted">Under <b style="color:var(--ink)">risk</b>, outcomes are uncertain but their probabilities are known or can be estimated. The <b style="color:var(--ink)">expected value</b> is the probability-weighted average outcome. The <b style="color:var(--ink)">standard deviation</b> measures absolute risk; the <b style="color:var(--ink)">coefficient of variation</b> (SD ÷ mean) compares risk per rupee of return.</p>
        <p class="muted" style="margin-top:12px">Most managers and boards are <b style="color:var(--ink)">risk averse</b>: a sure INR 50 crore is worth more to them than a 50:50 gamble on 0 or 100. Salvatore shows two ways to adjust: a <b style="color:var(--ink)">risk-adjusted discount rate</b>, or the <b style="color:var(--ink)">certainty equivalent</b>, the sure amount the decision maker would accept instead of the risky prospect. Firms also cut risk directly by hedging input prices or choosing flexible capacity.</p>` },
      formula: { kicker: 'Measuring and pricing risk', f: 'E(X) = Σ pᵢ Xᵢ\nσ = √[ Σ pᵢ (Xᵢ - E(X))² ],   CV = σ ÷ E(X)\nCertainty equivalent ≈ E(X) - (a ÷ 2) σ²', note: 'a measures risk aversion; a = 0 is risk neutral.' },
      terms: [['Risk', 'outcomes uncertain, probabilities known'], ['Uncertainty', 'probabilities unknown'], ['Coefficient of variation', 'risk per unit of expected return'], ['Certainty equivalent', 'sure sum valued the same as the gamble'], ['Hedging', 'locking in a price to remove a risk']],
      cases: [['Cement capacity', 'Indian cement makers add capacity in waves and face demand slumps and fuel price swings.'],
        ['Coca-Cola (1985)', 'Salvatore\'s example of a risky product decision that misread demand.'],
        ['Airlines', 'Carriers hedge jet fuel to steady costs.'],
        ['Commodity futures', 'MCX and NCDEX contracts let firms hedge.'],
        ['RiskMetrics', 'Banks measure portfolio risk with standard deviations.'],
        ['Insurance', 'Firms pay a premium to swap a risky loss for a sure cost.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy, Risk Analysis (probability distributions, standard deviation, coefficient of variation, utility theory, risk-adjusted discount rates, certainty equivalents)'
    },
    quiz: [
      { q: 'Project X: expected NPV 100, SD 60. Project Y: expected NPV 50, SD 20. Which has less risk per rupee?', o: ['Y (CV 0.4 against 0.6)', 'X', 'They are equal', 'Cannot tell'], a: 0 },
      { q: 'A risk-averse board values a risky project at...', o: ['Less than its expected value', 'More than its expected value', 'Exactly its expected value', 'Its best case'], a: 0 },
      { q: 'Hedging coal prices mainly...', o: ['Lowers the spread of outcomes, for a small cost', 'Raises expected profit a lot', 'Removes demand risk', 'Has no cost'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Risk or uncertainty?', bloom: 'L2', pick: 10, panel: 'Which kind of unknown?',
        brief: 'Classify each unknown the cement maker faces.',
        buckets: [{ id: 'r', label: 'Risk (probabilities can be estimated)' }, { id: 'u', label: 'Uncertainty (probabilities unknown)' }],
        items: [{ t: 'Monsoon effect on construction, with 30 years of data', b: 'r', why: 'History gives probabilities.' },
          { t: 'A brand-new building technology that may replace cement', b: 'u', why: 'No history.' },
          { t: 'Coal price moves, with futures and past data', b: 'r', why: 'Estimable.' },
          { t: 'A sudden ban on a key raw material', b: 'u', why: 'Unknown likelihood.' },
          { t: 'Plant breakdowns per year', b: 'r', why: 'Engineering data.' },
          { t: 'A first-of-its-kind carbon border tax design', b: 'u', why: 'Unknown form.' },
          { t: 'Demand growth band based on housing data', b: 'r', why: 'Estimable.' },
          { t: 'A new rival with unknown strategy', b: 'u', why: 'Little basis for probabilities.' },
          { t: 'Freight rate changes from rail tariff history', b: 'r', why: 'Estimable.' },
          { t: 'A pandemic of unknown length', b: 'u', why: 'Deep uncertainty.' },
          { t: 'Customer default rates on dealer credit', b: 'r', why: 'Past data.' },
          { t: 'Long-run effect of AI on construction', b: 'u', why: 'Unknown.' }],
        debriefTitle: 'Measure risk; plan for uncertainty', debrief: 'With probabilities, use expected value, SD and certainty equivalents. Without them, use criteria such as maximin or minimax regret, and keep options open.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Size the plant, set the hedge', bloom: 'L5', panel: 'Plant size and hedge', goal: 'max', floorRatio: 0, floor: -20, metricName: 'certainty equivalent (INR crore)', metricDp: 0,
        brief: 'The project team proposes the large plant because it has the highest expected NPV, with no hedge because hedging "costs money". The board is risk averse. Choose the plant size and hedge with the highest certainty equivalent.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Trade a little expected value for much less risk', debrief: 'The best plan is the medium plant with about 80% of coal cost hedged: certainty equivalent about INR 69 crore. The unhedged large plant has the highest expected NPV (about INR 87 crore) but an SD of about 110 and a worst case near minus 140, so its certainty equivalent is only about INR 27 crore. Hedging costs 10% of the exposure but removes most of the coal variance; the last 20% is not worth its premium.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Living with risk', bloom: 'L5',
        brief: 'Four decisions as the project moves ahead.',
        start: { value: 50, risk: 50, flex: 50 },
        kpis: [{ key: 'value', label: 'Value index' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'flex', label: 'Flexibility', suffix: '%' }],
        rounds: [
          { title: 'Staged build', text: 'Engineers say the plant can be built in two phases.', options: [
            { t: 'Build medium now with the option to expand if demand is high', fx: { flex: 14, value: 6 }, note: 'A real option has value under risk.' },
            { t: 'Build large at once for scale economies', fx: { risk: 10 }, note: 'Locks in risk.' }] },
          { title: 'Discount rate', text: 'Finance wants one rate for all projects.', options: [
            { t: 'Use a higher, risk-adjusted rate for riskier projects', fx: { value: 6, risk: -6 }, note: 'Salvatore\'s risk-adjusted discount rate.' },
            { t: 'Use one rate', fx: { risk: 6 }, note: 'Favours risky projects.' }] },
          { title: 'Unknown probabilities', text: 'A new carbon rule could arrive, with no basis for odds.', options: [
            { t: 'Check the plan under maximin and minimax regret too', fx: { risk: -8, flex: 4 }, note: 'Tools for uncertainty.' },
            { t: 'Assume it will not happen', fx: { risk: 10 }, note: 'Ignores a real threat.' }] },
          { title: 'Hedge horizon', text: 'Hedges are available only for one year at a time.', options: [
            { t: 'Roll hedges and add fuel-flexible kilns for later years', fx: { flex: 8, risk: -4 }, note: 'Combine financial and operating hedges.' },
            { t: 'Hedge year one only and forget it', fx: { risk: 6 }, note: 'Risk returns in year two.' }] }],
        score: (s) => 0.35 * Math.min(100, s.value) + 0.35 * (100 - s.risk) + 0.3 * Math.min(100, s.flex),
        summary: (s) => 'Value ' + s.value + ', risk ' + s.risk + '%, flexibility ' + s.flex + '%.',
        debriefTitle: 'Measure, price and reduce risk', debrief: 'Use SD and CV to see risk, certainty equivalents or risk-adjusted rates to price it, and hedges and staged options to cut it.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your markets, your board', minutes: 8, bloom: 'L5', panel: 'Plant size and hedge', goal: 'max', floorRatio: 0, floor: -20, metricName: 'certainty equivalent (INR crore)', metricDp: 0,
      brief: 'Your team code changes the probabilities, the hedge premium and how risk averse the board is. Decide in 8 minutes.',
      controls, model,
      setup: (r) => { const ph = +(0.2 + r() * 0.2).toFixed(2), ps = +(0.1 + r() * 0.2).toFixed(2); return { pd: [ph, +(1 - ph - ps).toFixed(2), ps], pc: [0.5, 0.5], npv: BASE.npv, exp: BASE.exp, hc: +(0.05 + r() * 0.3).toFixed(2), ra: +(0.001 + r() * 0.009).toFixed(3), note: 'A less risk-averse board may prefer the larger plant.' }; },
      debrief: 'Compute expected NPV and variance for each size, then compare certainty equivalents. Hedge when the premium is small next to the variance it removes.' },
    reflect: { title: 'Pricing risk', prompts: ['Which plant and hedge did you choose in Mission 2, and what did you give up in expected NPV?', 'Explain the certainty equivalent with an example from your own life.', 'Name a risky decision in a firm you know. How could it be hedged or staged?'],
      rubric: [['Concepts', 'Correct use of SD, CV and certainty equivalent', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Regulating a Natural Monopoly.' }
  });
})();
