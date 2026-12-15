// @page bs-test statistics/hypothesis-test-room Hypothesis Test Room
(function () {
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const Z = { 0.01: 2.326, 0.05: 1.645, 0.10: 1.282, 0.20: 0.842 };
  const controls = [
    { id: 'a', label: 'Significance level α (chance of rejecting a good batch)', options: [[0.01, '1%'], [0.05, '5%'], [0.10, '10%'], [0.20, '20%']], value: 0.01 },
    { id: 'n', label: 'Tablets tested from each batch (n)', min: 2, max: 30, step: 1, value: 4, grid: 29 }];
  function model(v, c) {
    const a = +v.a, se = c.sd / Math.sqrt(v.n), cut = c.mu0 - Z[a] * se;                   // reject H0 (batch good) if sample mean < cut
    const beta = 1 - Phi((cut - c.mu1) / se);                                               // accept a bad batch
    const power = 1 - beta;
    const cost = ((1 - c.pBad) * a * c.c1 + c.pBad * beta * c.c2 + v.n * c.test) / 1000;     // INR thousand per batch
    const ns = [2, 4, 6, 8, 10, 15, 20, 25, 30];
    return { metric: cost,
      kpis: [['Expected cost per batch (INR thousand)', cost.toFixed(1)], ['Reject the batch if the sample mean is below', cut.toFixed(2) + '%'], ['Type I error α (reject good)', (a * 100) + '%'], ['Type II error β (accept bad) / power', (beta * 100).toFixed(1) + '% / ' + (power * 100).toFixed(1) + '%']],
      chart: { type: 'line', labels: ns.map(String), x: 'Tablets tested (n)', y: 'Power (%)', series: [{ name: 'Power at your α', data: ns.map(n => { const s = c.sd / Math.sqrt(n), k = c.mu0 - Z[a] * s; return +(Phi((k - c.mu1) / s) * 100).toFixed(1); }) }] },
      note: 'H₀: batch potency mean = ' + c.mu0 + '% (good). H₁: mean = ' + c.mu1 + '% (bad). Tablet-to-tablet std dev ' + c.sd + '%. About ' + Math.round(c.pBad * 100) + '% of this supplier\'s batches are bad. Rejecting a good batch costs INR ' + (c.c1 / 1000) + 'k; releasing a bad one costs INR ' + (c.c2 / 1e5) + ' lakh in recalls. Each assay costs INR ' + c.test + '. ' + c.note };
  }
  const BASE = { mu0: 100, mu1: 98.5, sd: 2, pBad: 0.15, c1: 200000, c2: 2500000, test: 2500, note: 'Case: a generic drug maker in Hyderabad tests incoming batches from a new supplier. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-test', course: 'BS', courseKey: 'bs', module: 'M4', co: '', icon: '🧪', bloom: 'L3 to L5', minutes: 40,
    title: 'Hypothesis Test Room', tagline: 'Set the significance level and sample size for a batch acceptance test when both kinds of error cost money.',
    concept: {
      idea: { title: 'α is a business choice, not a ritual.', html: `<p class="muted">A <b style="color:var(--ink)">hypothesis test</b> decides between a <b style="color:var(--ink)">null hypothesis</b> H₀ (here, the batch is good) and an <b style="color:var(--ink)">alternative</b> H₁ (the batch is weak). We reject H₀ if the sample is unlikely under it. Two errors are possible. A <b style="color:var(--ink)">Type I error</b> (probability α) rejects a good batch. A <b style="color:var(--ink)">Type II error</b> (probability β) accepts a bad one. <b style="color:var(--ink)">Power</b> = 1 - β.</p>
        <p class="muted" style="margin-top:12px">With a fixed sample, lowering α raises β. The 5% convention is arbitrary: when releasing a bad batch is far more costly than rejecting a good one, a larger α is sensible. Increasing the sample size n cuts both errors, at a testing cost. Good test design balances all three.</p>` },
      formula: { kicker: 'One-sided test of a mean', f: 'Reject H₀ if  x̄ < μ₀ - z_α × σ ÷ √n\nβ = P(x̄ ≥ cut-off | μ = μ₁);   Expected cost = P(good)·α·C₁ + P(bad)·β·C₂ + n·c', note: 'p-value: the chance of a result this extreme if H₀ were true. Reject when p < α.' },
      terms: [['Null hypothesis H₀', 'the default claim being tested'], ['Significance level α', 'P(reject H₀ | H₀ true)'], ['Type II error β', 'P(accept H₀ | H₁ true)'], ['Power', '1 - β, the chance of catching a real problem'], ['p-value', 'probability of the observed result, or more extreme, under H₀']],
      cases: [['Pharma quality', 'Drug makers test assay potency of incoming batches against specifications.'],
        ['Clinical trials', 'Regulators set α and power before trials begin.'],
        ['Guinness', 'William Gosset developed the t-test at the Guinness brewery in 1908.'],
        ['Legal analogy', '"Innocent until proven guilty" is a null hypothesis; wrongful convictions are Type I errors.'],
        ['A/B tests', 'Online firms test whether a change really lifts conversion.'],
        ['Replication crisis', 'Many published results with p just below 0.05 failed to replicate.']],
      sources: 'Levin, Rubin, Rastogi and Siddiqui, Statistics for Management; Anderson, Sweeney and Williams, Statistics for Business and Economics; Montgomery, Applied Statistics',
      extra: [{ kicker: 'Four outcomes', title: 'Decision table', cols: 2, items: [['Good batch, accepted', 'Correct'], ['Good batch, rejected', 'Type I error (α)'], ['Bad batch, rejected', 'Correct (power)'], ['Bad batch, accepted', 'Type II error (β)']] }]
    },
    quiz: [
      { q: 'σ = 2, n = 16, μ₀ = 100, α = 5% one-sided (z = 1.645). Reject if x̄ is below...', o: ['99.18', '98.36', '99.59', '96.71'], a: 0 },
      { q: 'With n fixed, lowering α from 5% to 1%...', o: ['Raises β', 'Lowers β', 'Has no effect on β', 'Raises power'], a: 0 },
      { q: 'A p-value of 0.03 means...', o: ['If H₀ were true, a result this extreme would occur 3% of the time', 'H₀ is 3% likely to be true', 'H₁ is 97% likely', 'The effect is large'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which error is it?', bloom: 'L2', pick: 10, panel: 'Classify the outcome',
        brief: 'H₀ in each case is "nothing is wrong" or "no effect". Classify each outcome.',
        buckets: [{ id: 't1', label: 'Type I error' }, { id: 't2', label: 'Type II error' }, { id: 'ok', label: 'Correct decision' }],
        items: [{ t: 'A good batch is rejected', b: 't1', why: 'Rejected a true H₀.' },
          { t: 'A weak batch is released', b: 't2', why: 'Accepted a false H₀.' },
          { t: 'A weak batch is caught', b: 'ok', why: 'Correct rejection.' },
          { t: 'A smoke alarm rings with no fire', b: 't1', why: 'False alarm.' },
          { t: 'A fraud passes the bank\'s checks', b: 't2', why: 'Missed.' },
          { t: 'An honest customer\'s card is not blocked', b: 'ok', why: 'Correct acceptance.' },
          { t: 'A new ad is declared better when it is not', b: 't1', why: 'False positive.' },
          { t: 'A genuinely better process is rejected as "no difference"', b: 't2', why: 'Missed effect.' },
          { t: 'A defective machine is stopped for repair', b: 'ok', why: 'Correct.' },
          { t: 'An innocent person is convicted', b: 't1', why: 'Rejected innocence.' },
          { t: 'A disease goes undetected in a screening test', b: 't2', why: 'False negative.' },
          { t: 'A good supplier is approved', b: 'ok', why: 'Correct.' }],
        debriefTitle: 'Two ways to be wrong', debrief: 'Type I rejects something true; Type II misses something real. Which is worse depends on the business.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the acceptance test', bloom: 'L5', panel: 'Your test design', goal: 'min', sharp: 2, metricName: 'expected cost per batch (INR thousand)', metricDp: 1,
        brief: 'The lab tests 4 tablets per batch at α = 1% "to be strict". Releasing a weak batch costs over ten times more than rejecting a good one. Choose α and the sample size.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Strict α is not strict quality', debrief: 'At α = 1% with 4 tablets, the test misses most weak batches, because power is low. Testing about 15 to 20 tablets at α = 10% catches almost every weak batch and cuts the expected cost by about three quarters. The real protection comes from power, not from a tiny α.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Interpreting results', bloom: 'L5',
        brief: 'Four results come back from the lab.',
        start: { rigour: 50, cost: 50, trust: 50 },
        kpis: [{ key: 'rigour', label: 'Statistical rigour', suffix: '%' }, { key: 'cost', label: 'Cost index' }, { key: 'trust', label: 'Regulator trust', suffix: '%' }],
        rounds: [
          { title: 'Not significant', text: 'A batch\'s test is not significant at 5%.', options: [
            { t: 'Report "no evidence of a problem", and check the power', fx: { rigour: 12 }, note: 'Absence of evidence is not evidence of absence.' },
            { t: 'Report "the batch is proven good"', fx: { rigour: -12, trust: -6 }, note: 'Tests do not prove H₀.' }] },
          { title: 'Retesting', text: 'A batch fails; the supplier asks to retest until it passes.', options: [
            { t: 'Refuse repeated testing without a documented investigation', fx: { trust: 14, rigour: 6 }, note: 'Testing into compliance is a known data integrity failure.' },
            { t: 'Retest until it passes', fx: { trust: -16 }, note: 'Inflates false acceptance.' }] },
          { title: 'p = 0.049', text: 'A process change shows p = 0.049.', options: [
            { t: 'Look at the effect size and confidence interval too', fx: { rigour: 10 }, note: 'Significance is not importance.' },
            { t: 'Celebrate: it is significant', fx: { rigour: -6 }, note: 'The effect may be tiny or fragile.' }] },
          { title: 'Assumptions', text: 'Assay results look skewed, not normal.', options: [
            { t: 'Check the distribution and use a suitable test', fx: { rigour: 10 }, note: 'Tests rest on assumptions.' },
            { t: 'Use the z-test anyway', fx: { rigour: -6 }, note: 'Error rates may be wrong.' }] }],
        score: (s) => 0.5 * Math.min(100, s.rigour) + 0.2 * (100 - Math.max(0, s.cost - 30)) + 0.3 * Math.min(100, s.trust),
        summary: (s) => 'Rigour ' + s.rigour + '%, cost index ' + s.cost + ', trust ' + s.trust + '%.',
        debriefTitle: 'Read tests carefully', debrief: 'Do not "prove" H₀, never test into compliance, weigh effect sizes and check assumptions.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your stakes', minutes: 8, bloom: 'L5', panel: 'Your test design', goal: 'min', sharp: 2, metricName: 'expected cost per batch (INR thousand)', metricDp: 1,
      brief: 'Your team code changes the shift to detect, variation, error costs and test cost. Design the test within 8 minutes.',
      controls, model,
      setup: (r) => ({ mu0: 100, mu1: +(97.5 + r() * 1.8).toFixed(1), sd: +(1.2 + r() * 1.8).toFixed(1), pBad: +(0.05 + r() * 0.2).toFixed(2), c1: Math.round(1e5 + r() * 4e5), c2: Math.round(5e5 + r() * 3e6), test: Math.round(1000 + r() * 4000), note: 'When the two error costs are close, a smaller α makes more sense.' }),
      debrief: 'Set α from the relative cost of the two errors, then choose n to get enough power at a reasonable testing cost.' },
    reflect: { title: 'Choosing α', prompts: ['What α and sample size did you choose in Mission 2, and what was the power?', 'Explain why a very small α can lead to worse quality outcomes.', 'Describe a decision where a Type II error is worse than a Type I error, and one where the reverse is true.'],
      rubric: [['Concepts', 'Correct use of α, β, power and p-values', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real examples', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the A/B Test Lab.' }
  });
})();
