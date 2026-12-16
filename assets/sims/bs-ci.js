// @page bs-ci statistics/warranty-reserve-interval Confidence Interval: Warranty Reserve
(function () {
  function lg(x) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  const cache = {};
  function tab(df) { // grid of the t (or normal, df = 0) density for integration
    if (cache[df]) return cache[df];
    const h = 0.01, xs = [], ps = []; const k = df ? Math.exp(lg((df + 1) / 2) - lg(df / 2)) / Math.sqrt(df * Math.PI) : 1 / Math.sqrt(2 * Math.PI);
    for (let x = -40; x <= 40; x += h) { xs.push(x); ps.push(df ? k * Math.pow(1 + x * x / df, -(df + 1) / 2) : k * Math.exp(-x * x / 2)); }
    return (cache[df] = { xs, ps, h });
  }
  function q(df, p) { const T = tab(df); let c = 0; for (let i = 0; i < T.xs.length; i++) { c += T.ps[i] * T.h; if (c >= p) return T.xs[i]; } return 40; }
  function loss(df, k) { const T = tab(df); let a = 0, b = 0, sh = 0; for (let i = 0; i < T.xs.length; i++) { const x = T.xs[i], w = T.ps[i] * T.h; if (x < k) a += w * (k - x); else { b += w * (x - k); sh += w; } } return { over: a, under: b, pShort: sh }; }
  const controls = [
    { id: 'n', label: 'Units in the teardown sample', min: 10, max: 60, step: 5, value: 15, grid: 11 },
    { id: 'cl', label: 'One-sided confidence level for the reserve', options: [['0.8', '80%'], ['0.9', '90%'], ['0.95', '95%'], ['0.99', '99%']], value: '0.9' },
    { id: 'm', label: 'Critical value from', options: [['z', 'Normal table (z)'], ['t', 'Student\'s t table']], value: 'z' }];
  function model(v, c) {
    const df = v.n - 1, se = c.s / Math.sqrt(v.n), k = v.m === 't' ? q(df, +v.cl) : q(0, +v.cl);
    const L = loss(df, k), R = c.xbar + k * se;
    const over = c.N * se * L.over * c.cap / 1e5, under = c.N * se * L.under * c.pen / 1e5, samp = v.n * c.cs / 1e5, tot = over + under + samp;
    return { metric: tot,
      kpis: [['Expected total cost (INR lakh)', tot.toFixed(1)], ['Reserve per unit (INR)', Math.round(R) + ' (critical value ' + k.toFixed(2) + ')'], ['Chance the reserve falls short', (100 * L.pShort).toFixed(1) + '%'], ['Standard error (INR)', se.toFixed(0)]],
      chart: { type: 'bar', labels: ['Capital locked in extra reserve', 'Shortfall penalty', 'Sampling cost'], y: 'expected INR lakh', series: [{ name: 'Cost', data: [over, under, samp].map(x => +x.toFixed(1)) }] },
      note: 'Sample mean repair cost INR ' + c.xbar + ', sample SD INR ' + c.s + ', units under warranty ' + c.N.toLocaleString('en-IN') + '. Reserve = mean + critical value × s ÷ √n. Every rupee reserved per unit above the true mean costs ' + c.cap + ' in capital; every rupee short costs ' + c.pen + ' in emergency funding and audit trouble. Each teardown costs INR ' + c.cs.toLocaleString('en-IN') + '. ' + c.note };
  }
  const BASE = { xbar: 1500, s: 600, N: 50000, cap: 0.1, pen: 1.9, cs: 12000, note: 'Case: an Indian room air-conditioner maker. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-ci', course: 'BS', courseKey: 'bs', module: 'M3', co: '', icon: '🛡️', bloom: 'L3 to L5', minutes: 40,
    title: 'Confidence Interval: Warranty Reserve', tagline: 'Set a warranty reserve from a small sample: choose the sample size, the confidence level and the right table.',
    concept: {
      idea: { title: 'A sample mean is a guess; an interval says how good a guess.', html: `<p class="muted">A <b style="color:var(--ink)">confidence interval</b> gives a range that captures the true mean in a stated share of samples, such as 95%. Its width depends on the spread of the data, the sample size and the confidence level: the margin is critical value × standard error, and the standard error is s ÷ √n.</p>
        <p class="muted" style="margin-top:12px">When σ is unknown and you use the sample SD s, the right critical value comes from <b style="color:var(--ink)">Student's t</b> with n - 1 degrees of freedom. With small samples t is noticeably larger than z, so using z gives an interval that is too narrow. For a reserve or a safety limit you need a <b style="color:var(--ink)">one-sided upper bound</b>, and the right confidence level depends on what a shortfall costs compared with money locked up.</p>` },
      formula: { kicker: 'Interval for a mean, σ unknown', f: 'x̄ ± t(α/2, n-1) × s ÷ √n\nOne-sided upper bound:  x̄ + t(α, n-1) × s ÷ √n\nBest level ≈ Shortfall cost ÷ (Shortfall + Capital cost)', note: 'Bigger n narrows the interval, but only as √n, and each unit costs money.' },
      terms: [['Point estimate', 'a single best guess, such as x̄'], ['Standard error', 's ÷ √n, the spread of the sample mean'], ['Confidence level', 'share of intervals that would capture the true value'], ['Degrees of freedom', 'n - 1 for one sample'], ['Margin of error', 'critical value × standard error']],
      cases: [['Warranty provisions', 'Appliance and auto firms in India provide for warranty claims each year under Ind AS 37.'],
        ['Fill audits', 'Legal metrology checks estimate mean pack weight.'],
        ['Polls', 'Opinion polls report a margin of error.'],
        ['Clinical trials', 'Effects are reported with 95% intervals.'],
        ['Gosset (1908)', 'Wrote as "Student" at the Guinness brewery to handle small samples.'],
        ['Banking', 'Loss provisions use upper bounds on expected loss.']],
      sources: 'Levine, Stephan and Szabat, Statistics for Managers Using Microsoft Excel, Chapter 8 Confidence Interval Estimation; Translating Statistics to Make Decisions, chapters on estimation'
    },
    quiz: [
      { q: 'σ is unknown and n = 15. The critical value should come from...', o: ['t with 14 degrees of freedom', 'z', 't with 15 degrees of freedom', 'Chi-square'], a: 0 },
      { q: 'To halve the margin of error you need about...', o: ['Four times the sample', 'Twice the sample', 'Half the sample', 'The same sample'], a: 0 },
      { q: 'A 95% confidence interval means...', o: ['95% of intervals built this way capture the true mean', 'The true mean is random', '95% of data lie inside it', 'The sample mean is 95% right'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Wider or narrower?', bloom: 'L2', pick: 10, panel: 'Effect on the interval width',
        brief: 'Does each change make the confidence interval wider or narrower?',
        buckets: [{ id: 'w', label: 'Wider' }, { id: 'n', label: 'Narrower' }],
        items: [{ t: 'Raise confidence from 90% to 99%', b: 'w', why: 'Bigger critical value.' },
          { t: 'Quadruple the sample size', b: 'n', why: 'Standard error halves.' },
          { t: 'Data become more spread out', b: 'w', why: 'Larger s.' },
          { t: 'Switch from z to the correct t for n = 10', b: 'w', why: 't is larger for small n.' },
          { t: 'Lower confidence to 80%', b: 'n', why: 'Smaller critical value.' },
          { t: 'Standardise the repair process so costs vary less', b: 'n', why: 'Smaller s.' },
          { t: 'Cut the sample from 40 to 10', b: 'w', why: 'Larger standard error.' },
          { t: 'Use more degrees of freedom', b: 'n', why: 't moves towards z.' },
          { t: 'A few extreme repair bills enter the sample', b: 'w', why: 's rises.' },
          { t: 'Pool data from two similar models', b: 'n', why: 'Larger n.' },
          { t: 'Demand 99.9% confidence', b: 'w', why: 'Very large critical value.' },
          { t: 'Measure more precisely', b: 'n', why: 'Less noise.' }],
        debriefTitle: 'Three levers', debrief: 'Width = critical value × s ÷ √n. Confidence, spread and sample size drive it.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the reserve', bloom: 'L5', panel: 'How to estimate the reserve', goal: 'min', sharp: 2, metricName: 'expected total cost (INR lakh)', metricDp: 1,
        brief: 'Finance wants a quick reserve: 15 teardowns and a 90% bound from the normal table. A shortfall costs 19 times as much as a rupee of extra reserve. Choose the sample size, level and table that give the lowest expected total cost.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Right table, right level, enough data', debrief: 'The best plan is about 45 teardowns, a 95% one-sided bound and the t table: expected cost about INR 15 lakh, against about INR 22 lakh for the quick plan. The cost ratio 1.9 ÷ (1.9 + 0.1) = 0.95 sets the level. With small samples the z table gives too low a reserve and more shortfalls. Beyond about 45 units, extra teardowns cost more than the precision they buy.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Reporting the estimate', bloom: 'L5',
        brief: 'Four questions from the CFO and the auditors.',
        start: { rigour: 50, risk: 50, trust: 50 },
        kpis: [{ key: 'rigour', label: 'Rigour', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'trust', label: 'Auditor trust', suffix: '%' }],
        rounds: [
          { title: 'Interpretation', text: 'The CFO says: "So there is a 95% chance the true mean is below the bound?"', options: [
            { t: 'Explain: 95% of bounds built this way would cover the true mean', fx: { rigour: 10, trust: 6 }, note: 'The correct frequentist reading.' },
            { t: 'Agree to keep it simple', fx: { rigour: -6 }, note: 'A common misreading.' }] },
          { title: 'Skewed costs', text: 'A few compressor failures cost INR 9,000.', options: [
            { t: 'Check skew; with n = 40 the mean is roughly normal, but report the spread too', fx: { rigour: 8, risk: -6 }, note: 'Central limit theorem, with care.' },
            { t: 'Delete the big bills as outliers', fx: { risk: 12, trust: -10 }, note: 'Hides real liability.' }] },
          { title: 'Which sample?', text: 'Service centres suggest sending only easy cases.', options: [
            { t: 'Draw a random sample of claims', fx: { rigour: 12, trust: 8 }, note: 'Bias cannot be fixed by n.' },
            { t: 'Take what they send', fx: { risk: 10 }, note: 'Biased low.' }] },
          { title: 'Next year', text: 'A new model launches with no history.', options: [
            { t: 'Start with a wider bound and update as claims arrive', fx: { risk: -8, rigour: 4 }, note: 'Less data means more uncertainty.' },
            { t: 'Copy the old model\'s reserve', fx: { risk: 8 }, note: 'Different product.' }] }],
        score: (s) => 0.35 * Math.min(100, s.rigour) + 0.3 * (100 - s.risk) + 0.35 * Math.min(100, s.trust),
        summary: (s) => 'Rigour ' + s.rigour + '%, risk ' + s.risk + '%, trust ' + s.trust + '%.',
        debriefTitle: 'Intervals need honest data and honest words', debrief: 'Random samples, the right table and a correct reading make the estimate defensible.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your costs', minutes: 10, bloom: 'L5', panel: 'How to estimate the reserve', goal: 'min', sharp: 2, metricName: 'expected total cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the spread, the cost ratio and the teardown cost. Decide in 10 minutes.',
      controls, model,
      setup: (r) => { const pen = +[0.4, 0.9, 1.9, 9.9][Math.floor(r() * 4)].toFixed(1); return { xbar: Math.round(1200 + r() * 800), s: Math.round(400 + r() * 500), N: 50000, cap: 0.1, pen, cs: Math.round(6000 + r() * 14000), note: 'Work out the cost ratio first.' }; },
      debrief: 'Level = shortfall cost ÷ (shortfall + capital cost). Use t when s comes from the sample. Then balance sample cost against precision.' },
    reflect: { title: 'How sure is sure enough?', prompts: ['What plan did you choose in Mission 2, and why the t table?', 'Explain why the best confidence level depends on costs, not on habit.', 'Name an estimate in your work or studies that should be reported as an interval.'],
      rubric: [['Concepts', 'Correct use of t, standard error and level', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Survey Sample Size.' }
  });
})();
