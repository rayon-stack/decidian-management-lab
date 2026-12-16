// @page or-portfolio or/portfolio-nonlinear Portfolio Choice (Nonlinear Programming)
(function () {
  const controls = [
    { id: 'e', label: 'Equity index fund (%)', min: 0, max: 100, step: 5, value: 60, grid: 21 },
    { id: 'g', label: 'Gold ETF (%)', min: 0, max: 100, step: 5, value: 0, grid: 21 }];
  function stats(w, c) {
    let mu = 0, v = 0;
    for (let i = 0; i < 3; i++) { mu += w[i] * c.mu[i]; for (let j = 0; j < 3; j++) v += w[i] * w[j] * c.rho[i][j] * c.sd[i] * c.sd[j]; }
    return { mu, sd: Math.sqrt(Math.max(v, 0)) };
  }
  function model(v, c) {
    const b = 100 - v.e - v.g, w = [v.e / 100, v.g / 100, b / 100];
    const s = stats(w, c), ok = b >= 0 && s.mu >= c.T - 1e-9;
    // frontier for the chart: lowest risk at each equity share with no gold vs with gold
    const lab = [], noG = [], withG = [];
    for (let e = 0; e <= 100; e += 10) { lab.push(e + '% eq'); noG.push(+stats([e / 100, 0, 1 - e / 100], c).sd.toFixed(2)); let m = 99; for (let g = 0; g <= 100 - e; g += 5) m = Math.min(m, stats([e / 100, g / 100, 1 - e / 100 - g / 100], c).sd); withG.push(+m.toFixed(2)); }
    return { metric: ok ? s.sd : 99, valid: ok,
      kpis: [['Portfolio risk (SD, % a year)', s.sd.toFixed(2)], ['Expected return (% a year)', s.mu.toFixed(2) + ' vs target ' + c.T], ['Mix: equity / gold / bonds', v.e + ' / ' + v.g + ' / ' + b]],
      chart: { type: 'line', labels: lab, y: 'lowest risk, SD %', series: [{ name: 'Equity and bonds only', data: noG }, { name: 'Best with some gold', data: withG }] },
      note: (b < 0 ? '<b style="color:var(--coral)">Equity and gold add up to more than 100%.</b> ' : (s.mu < c.T ? '<b style="color:var(--coral)">Expected return is below the ' + c.T + '% target.</b> ' : '')) + 'Expected return and risk (SD): equity ' + c.mu[0] + '% and ' + c.sd[0] + '%, gold ' + c.mu[1] + '% and ' + c.sd[1] + '%, government bonds ' + c.mu[2] + '% and ' + c.sd[2] + '%. Correlation of equity with gold ' + c.rho[0][1] + ', with bonds ' + c.rho[0][2] + ', gold with bonds ' + c.rho[1][2] + '. ' + c.note };
  }
  const R = (a, b, d) => [[1, a, b], [a, 1, d], [b, d, 1]];
  const BASE = { mu: [12, 9, 7], sd: [18, 15, 4], rho: R(-0.1, 0.1, 0), T: 9.5, note: 'Case: a retirement fund in India. Figures are long-run style assumptions, simplified for teaching. Not investment advice.' };

  SIMKIT.run({
    id: 'or-portfolio', course: 'OR', courseKey: 'or', module: 'M5', co: '', icon: '📈', bloom: 'L3 to L5', minutes: 40,
    title: 'Portfolio Choice (Nonlinear Programming)', tagline: 'Meet a retirement fund\'s return target with the least risk, using equity, gold and bonds.',
    concept: {
      idea: { title: 'When risk is squared, the model is no longer linear.', html: `<p class="muted">LP needs a straight-line objective. Portfolio risk is not linear: variance has squares and cross terms of the weights. Choosing weights to minimise variance for a target return is a <b style="color:var(--ink)">quadratic program</b>, a common type of <b style="color:var(--ink)">nonlinear programming (NLP)</b>. Harry Markowitz set it out in 1952.</p>
        <p class="muted" style="margin-top:12px">The key insight is <b style="color:var(--ink)">diversification</b>. An asset with low or negative correlation to the rest can lower total risk even if it is risky on its own. That is why gold, which tends to move differently from shares, often earns a place. The best portfolios for each target return form the <b style="color:var(--ink)">efficient frontier</b>. Solvers use methods such as the KKT conditions or gradient search.</p>` },
      formula: { kicker: 'Markowitz quadratic program', f: 'Minimise  σ² = Σᵢ Σⱼ wᵢ wⱼ ρᵢⱼ σᵢ σⱼ\nsubject to  Σ wᵢ μᵢ ≥ Target,  Σ wᵢ = 1,  wᵢ ≥ 0', note: 'Risk depends on correlations, not only on each asset\'s own risk.' },
      terms: [['Nonlinear program', 'an optimisation with a curved objective or constraint'], ['Quadratic program', 'a quadratic objective with linear constraints'], ['Correlation', 'how two returns move together, from -1 to 1'], ['Efficient frontier', 'lowest risk for each level of return'], ['KKT conditions', 'optimality conditions for nonlinear programs']],
      cases: [['Retirement funds', 'Indian pension and provident fund managers set asset mixes within rules on equity share.'],
        ['Mutual funds', 'Balanced advantage funds shift between equity and debt.'],
        ['Reserve management', 'Central banks, including the RBI, hold gold to diversify reserves.'],
        ['Markowitz (1952)', 'Portfolio selection; Nobel Prize 1990.'],
        ['Robo-advisers', 'Apps build mixes from the same mathematics.'],
        ['Product portfolios', 'Firms balance risky and stable business lines the same way.']],
      sources: 'Hillier and Lieberman, Introduction to Operations Research, nonlinear programming (portfolio selection); Taha, Operations Research: An Introduction, nonlinear programming; Carter, Price and Rabadi, Operations Research: A Practical Approach'
    },
    quiz: [
      { q: 'Why is portfolio risk a nonlinear objective?', o: ['Variance has squared and cross terms of the weights', 'Returns are always negative', 'Weights must be integers', 'It has no constraints'], a: 0 },
      { q: 'Adding an asset with negative correlation to equity usually...', o: ['Lowers total risk', 'Raises total risk', 'Has no effect', 'Makes the model linear'], a: 0 },
      { q: 'The efficient frontier shows...', o: ['The lowest risk for each target return', 'The highest risk portfolios', 'Only single-asset portfolios', 'Past prices'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Linear or nonlinear?', bloom: 'L2', pick: 10, panel: 'Can plain LP handle this?',
        brief: 'Classify each business model.',
        buckets: [{ id: 'l', label: 'Linear (LP works)' }, { id: 'n', label: 'Nonlinear (needs NLP)' }],
        items: [{ t: 'Minimise portfolio variance', b: 'n', why: 'Squares and cross terms.' },
          { t: 'Maximise contribution with fixed margins per unit', b: 'l', why: 'Straight lines.' },
          { t: 'Revenue = price × demand, where demand falls with price', b: 'n', why: 'Price times a function of price.' },
          { t: 'Blend crude oils to meet a sulphur limit at least cost', b: 'l', why: 'Linear blending.' },
          { t: 'EOQ: ordering cost D/Q plus holding cost Q/2', b: 'n', why: 'D/Q is a curve.' },
          { t: 'Ship from plants to markets at a fixed cost per tonne', b: 'l', why: 'Transportation LP.' },
          { t: 'Advertising with diminishing returns', b: 'n', why: 'Curved response.' },
          { t: 'Staff shifts to cover hourly demand', b: 'l', why: 'Linear (integer) cover.' },
          { t: 'Cost with quantity discounts that rise smoothly', b: 'n', why: 'Unit cost changes with volume.' },
          { t: 'Diet that meets nutrients at least cost', b: 'l', why: 'Classic LP.' },
          { t: 'Queue waiting cost against number of servers', b: 'n', why: 'Waiting time is a curve.' },
          { t: 'Assign workers to jobs', b: 'l', why: 'Assignment LP.' }],
        debriefTitle: 'Curves need NLP', debrief: 'Whenever an objective or constraint bends (products of variables, squares, ratios), LP is not enough.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Build the fund mix', bloom: 'L4', panel: 'Asset mix (bonds take the rest)', goal: 'min', sharp: 2, metricName: 'risk, SD % a year', metricDp: 2,
        brief: 'The fund must expect at least 9.5% a year. The trustees hold 60% equity and 40% bonds and see gold as "risky and unproductive". Find the mix that meets the target with the lowest risk.',
        controls, setup: () => BASE, model,
        debriefTitle: 'A risky asset can lower risk', debrief: 'The least-risk mix is 40% equity, 25% gold and 35% bonds. It meets the 9.5% target exactly with risk of about 8.0%. The trustees\' 60/40 mix earns a little more than needed but carries risk of about 11.1%. Gold is risky alone, but it moves differently from shares, so a slice of it lets you hold less equity for the same return.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Models and markets', bloom: 'L5',
        brief: 'Four questions from the trustees.',
        start: { insight: 50, risk: 50, trust: 50 },
        kpis: [{ key: 'insight', label: 'Insight', suffix: '%' }, { key: 'risk', label: 'Model risk', suffix: '%' }, { key: 'trust', label: 'Trustee confidence', suffix: '%' }],
        rounds: [
          { title: 'Inputs', text: 'Where do the return and correlation figures come from?', options: [
            { t: 'Use long-run data, test other values and show how the mix changes', fx: { insight: 10, risk: -10 }, note: 'Optimisers magnify input errors.' },
            { t: 'Use last year\'s returns', fx: { risk: 12 }, note: 'One year is noise.' }] },
          { title: 'Correlations in a crisis', text: 'In crashes, correlations can jump.', options: [
            { t: 'Stress-test with higher correlations and keep limits on any one asset', fx: { risk: -8, trust: 6 }, note: 'Diversification can weaken when you need it.' },
            { t: 'Trust the average correlation', fx: { risk: 8 }, note: 'Crisis behaviour differs.' }] },
          { title: 'Rules', text: 'Regulations cap equity for this fund.', options: [
            { t: 'Add the cap as a constraint and re-solve', fx: { insight: 8, trust: 8 }, note: 'Constraints are easy to add.' },
            { t: 'Ignore it if the model says more equity', fx: { trust: -12 }, note: 'Breaks the law.' }] },
          { title: 'Rebalancing', text: 'Markets have moved the mix away from target.', options: [
            { t: 'Rebalance within bands to control cost', fx: { insight: 6, risk: -4 }, note: 'Practical policy.' },
            { t: 'Rebalance daily', fx: { risk: 4 }, note: 'Costs eat returns.' }] }],
        score: (s) => 0.35 * Math.min(100, s.insight) + 0.3 * (100 - s.risk) + 0.35 * Math.min(100, s.trust),
        summary: (s) => 'Insight ' + s.insight + '%, model risk ' + s.risk + '%, confidence ' + s.trust + '%.',
        debriefTitle: 'Optimise, then stress-test', debrief: 'NLP finds the efficient mix for given inputs. Good practice tests the inputs, adds the rules and plans rebalancing.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your markets, your target', minutes: 8, bloom: 'L5', panel: 'Asset mix (bonds take the rest)', goal: 'min', sharp: 2, metricName: 'risk, SD % a year', metricDp: 2,
      brief: 'Your team code changes returns, risks, correlations and the target. Find the least-risk mix in 8 minutes.',
      controls, model,
      setup: (r) => ({ mu: [+(11 + r() * 3).toFixed(1), +(7.5 + r() * 3).toFixed(1), +(6.5 + r() * 1.5).toFixed(1)], sd: [Math.round(15 + r() * 7), Math.round(12 + r() * 6), +(3 + r() * 3).toFixed(1)], rho: R(+(-0.3 + r() * 0.5).toFixed(2), +(0 + r() * 0.3).toFixed(2), +(-0.1 + r() * 0.3).toFixed(2)), T: +(8.5 + r() * 1.5).toFixed(1), note: 'Meet the target first, then cut risk.' }),
      debrief: 'Hold just enough return to meet the target, and use the asset with the lowest correlation to cut risk.' },
    reflect: { title: 'Diversification', prompts: ['What mix did you choose in Mission 2, and why did gold enter it?', 'Explain why this problem cannot be solved with plain LP.', 'Where else do you see a "risky alone, safe in a mix" effect, for example in a product range or a team?'],
      rubric: [['Concepts', 'Correct use of variance, correlation and NLP', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'You have finished the Operations Research course.' }
  });
})();
