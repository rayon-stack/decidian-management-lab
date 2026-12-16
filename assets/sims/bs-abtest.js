// @page bs-abtest statistics/ab-test-lab A/B Test Lab
(function () {
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const Z = { 0.01: 2.326, 0.05: 1.645, 0.10: 1.282 };
  const controls = [
    { id: 'days', label: 'Planned test length (days)', min: 3, max: 42, step: 3, value: 3, grid: 14 },
    { id: 'a', label: 'Significance level α (one-sided)', options: [[0.01, '1%'], [0.05, '5%'], [0.10, '10%']], value: 0.05 },
    { id: 'peek', label: 'Stopping rule', options: [['peek', 'Check every day and stop as soon as it looks significant'], ['fixed', 'Fix the length in advance and decide once at the end']], value: 'peek' }];
  function model(v, c) {
    const a = +v.a, n = v.days * c.perDay;                                       // users per arm
    const p0 = c.base, p1 = c.base * (1 + c.lift);
    const se = Math.sqrt(p0 * (1 - p0) / n + p1 * (1 - p1) / n);
    let power = Phi((p1 - p0) / se - Z[a]);
    let alphaEff = a;
    if (v.peek === 'peek') { alphaEff = Math.min(0.6, a * (1 + 2 * Math.log(v.days))); }
    const delay = v.days / 365;
    const ev = c.pReal * power * c.gain * (1 - delay) - (1 - c.pReal) * alphaEff * c.badCost - c.pReal * v.days * c.perDay * p0 * c.lift * c.margin / 1e5;
    const ds = [3, 6, 9, 12, 15, 21, 27, 33, 42];
    return { metric: ev,
      kpis: [['Expected value of the decision (INR lakh)', ev.toFixed(2)], ['Users per variant', n.toLocaleString('en-IN')], ['Power to detect a real ' + Math.round(c.lift * 100) + '% lift', (power * 100).toFixed(0) + '%'], ['Real chance of a false "win"', (alphaEff * 100).toFixed(1) + '%' + (v.peek === 'peek' ? ' (inflated by peeking)' : '')]],
      chart: { type: 'line', labels: ds.map(String), x: 'Days of testing', y: 'Power (%)', series: [{ name: 'Power at your α', data: ds.map(d => { const m = d * c.perDay, s = Math.sqrt(p0 * (1 - p0) / m + p1 * (1 - p1) / m); return +(Phi((p1 - p0) / s - Z[a]) * 100).toFixed(0); }) }] },
      note: 'Baseline conversion ' + (c.base * 100).toFixed(1) + '%. Past tests suggest a ' + Math.round(c.pReal * 100) + '% chance the new checkout truly lifts conversion by ' + Math.round(c.lift * 100) + '% (relative); otherwise it does nothing. A real win is worth INR ' + c.gain + ' lakh a year; rolling out a change that does nothing costs INR ' + c.badCost + ' lakh. ' + c.perDay.toLocaleString('en-IN') + ' users a day go to each variant. ' + c.note };
  }
  const BASE = { base: 0.03, lift: 0.10, pReal: 0.35, gain: 40, badCost: 12, perDay: 3000, margin: 250, note: 'Case: a direct-to-consumer skincare brand tests a one-page checkout. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-abtest', course: 'BS', courseKey: 'bs', module: 'M4', co: '', icon: '🔬', bloom: 'L3 to L5', minutes: 40,
    title: 'A/B Test Lab', tagline: 'Plan an online experiment for a new checkout page: how long to run it, what α to use, and why peeking at results misleads.',
    concept: {
      idea: { title: 'Decide the sample size before you look.', html: `<p class="muted">An <b style="color:var(--ink)">A/B test</b> randomly splits users between the current page (A) and a new one (B), then compares conversion rates with a <b style="color:var(--ink)">two-proportion test</b>. Small lifts on low base rates need large samples: detecting a 10% relative lift on a 3% conversion rate takes tens of thousands of users per variant.</p>
        <p class="muted" style="margin-top:12px">The most common mistake is <b style="color:var(--ink)">peeking</b>: checking every day and stopping as soon as p < 0.05. Each look is another chance for noise to cross the line, so the real false-positive rate climbs far above 5%. Fix the length in advance (or use sequential methods built for repeated looks), and run full weeks so weekday patterns balance out.</p>` },
      formula: { kicker: 'Two-proportion z-test', f: 'z = (p̂_B - p̂_A) ÷ √[p̂_A(1 - p̂_A)/n_A + p̂_B(1 - p̂_B)/n_B]\nn per arm ≈ (z_α + z_β)² × [p_A(1 - p_A) + p_B(1 - p_B)] ÷ (p_B - p_A)²', note: 'For 80% power, z_β = 0.84.' },
      terms: [['Randomisation', 'assigning users by chance to remove bias'], ['Minimum detectable effect', 'the smallest lift the test is sized to find'], ['Power', 'chance of detecting a real effect'], ['Peeking', 'repeated looks that inflate false positives'], ['Novelty effect', 'a short-lived boost because something is new']],
      cases: [['Online retail', 'Indian e-commerce and D2C brands run continuous checkout experiments.'],
        ['Booking.com', 'Runs thousands of experiments a year and stresses test discipline.'],
        ['Microsoft Bing', 'A small headline change found by testing was worth over 100 million dollars a year (Kohavi).'],
        ['Obama 2008 campaign', 'Tested sign-up page designs and raised conversions substantially.'],
        ['Clinical trials', 'Use pre-registered sample sizes for the same reason.'],
        ['Sequential testing', 'Wald\'s sequential methods allow safe early stopping.']],
      sources: 'Anderson, Sweeney and Williams, Statistics for Business and Economics; Kohavi, Tang and Xu, Trustworthy Online Controlled Experiments',
      extra: [{ kicker: 'Test hygiene', title: 'Before you launch', cols: 4, items: [['One metric', 'Pick the primary metric first'], ['Size it', 'Compute n from the effect you care about'], ['Full weeks', 'Avoid day-of-week bias'], ['No peeking', 'Or use sequential methods']] }]
    },
    quiz: [
      { q: 'A: 300 of 10,000 convert. B: 345 of 10,000. The observed lift in conversion rate is...', o: ['0.45 points (15% relative)', '45 points', '3 points', '1.5 points'], a: 0 },
      { q: 'Why does peeking every day raise false positives?', o: ['Each look gives noise another chance to cross the threshold', 'The data change', 'α gets smaller', 'Users notice the test'], a: 0 },
      { q: 'Halving the smallest lift you want to detect requires a sample about...', o: ['Four times larger', 'Twice as large', 'The same', 'Half as large'], a: 0 }
    ],
    missions: [
      { type: 'sequence', level: 'Guided · Understand', title: 'Run a clean experiment', bloom: 'L2', panel: 'Order the steps of an A/B test',
        brief: 'Put the steps of a well-run A/B test in order.',
        steps: [{ t: 'State the hypothesis and the primary metric', why: 'Decide what success means first.' },
          { t: 'Choose the minimum lift worth detecting', why: 'This drives the sample size.' },
          { t: 'Compute the sample size for the chosen α and power', why: 'Fix the length in advance.' },
          { t: 'Randomly assign users and check the split is balanced', why: 'Guards against bias.' },
          { t: 'Run for whole weeks without stopping early', why: 'Avoids peeking and weekday effects.' },
          { t: 'Test significance once and estimate the lift with a confidence interval', why: 'One planned analysis.' },
          { t: 'Roll out, then monitor for novelty effects', why: 'Check the lift lasts.' }],
        debriefTitle: 'Plan, then run, then analyse', debrief: 'Most A/B errors come from skipping the planning steps or stopping early.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Plan the checkout test', bloom: 'L5', panel: 'Your test plan', goal: 'max', floorRatio: 0, floor: -2, metricName: 'expected value (INR lakh)', metricDp: 2,
        brief: 'The growth team wants to check results daily and ship as soon as the dashboard shows p < 0.05, usually within three days. Plan the test length, α and stopping rule to maximise the expected value of the decision.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Patience beats peeking', debrief: 'Three days gives too little power, and daily peeking pushes the real false-positive rate far above 5%. A fixed test of about four weeks at α = 5% to 10% has strong power, keeps false wins rare and earns the most. Very long tests delay the benefit for little extra certainty.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Reading the results', bloom: 'L5',
        brief: 'The test ends. Four questions follow.',
        start: { rigour: 50, impact: 50, risk: 50 },
        kpis: [{ key: 'rigour', label: 'Rigour', suffix: '%' }, { key: 'impact', label: 'Business impact', suffix: '%' }, { key: 'risk', label: 'Decision risk', suffix: '%' }],
        rounds: [
          { title: 'Split check', text: 'B got 52% of users instead of 50%.', options: [
            { t: 'Investigate the assignment bug before trusting results', fx: { rigour: 14, risk: -8 }, note: 'Sample ratio mismatch often signals a broken test.' },
            { t: 'Ignore it', fx: { risk: 10 }, note: 'Results may be biased.' }] },
          { title: 'Many metrics', text: 'Of 20 metrics, one shows p < 0.05.', options: [
            { t: 'Judge on the primary metric; treat others as hints', fx: { rigour: 12 }, note: 'With 20 tests, one false positive is expected.' },
            { t: 'Declare a win on that metric', fx: { risk: 10, rigour: -8 }, note: 'Multiple comparisons.' }] },
          { title: 'Segment story', text: 'B wins only for iPhone users in Pune.', options: [
            { t: 'Treat it as a new hypothesis to test', fx: { rigour: 10 }, note: 'Post-hoc segments are often noise.' },
            { t: 'Roll out to iPhone users in Pune', fx: { risk: 6 }, note: 'Likely a false pattern.' }] },
          { title: 'Small lift', text: 'B wins with a 2% relative lift, significant.', options: [
            { t: 'Check whether the lift covers the cost of the change', fx: { impact: 12 }, note: 'Statistical and business significance differ.' },
            { t: 'Ship it automatically', fx: { impact: -4 }, note: 'Small lifts may not pay.' }] }],
        score: (s) => 0.4 * Math.min(100, s.rigour) + 0.3 * Math.min(100, s.impact) + 0.3 * (100 - s.risk),
        summary: (s) => 'Rigour ' + s.rigour + '%, impact ' + s.impact + '%, risk ' + s.risk + '%.',
        debriefTitle: 'Trustworthy experiments', debrief: 'Check the split, stick to the primary metric, treat segment stories as new hypotheses and weigh business value.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your experiment', minutes: 8, bloom: 'L5', panel: 'Your test plan', goal: 'max', floorRatio: 0, floor: -2, metricName: 'expected value (INR lakh)', metricDp: 2,
      brief: 'Your team code changes traffic, base rate, the lift and the stakes. Plan the test within 8 minutes.',
      controls, model,
      setup: (r) => ({ base: +(0.015 + r() * 0.05).toFixed(3), lift: +(0.06 + r() * 0.12).toFixed(2), pReal: +(0.2 + r() * 0.35).toFixed(2), gain: Math.round(15 + r() * 60), badCost: Math.round(5 + r() * 20), perDay: Math.round(1500 + r() * 6000), margin: 250, note: 'Low traffic and small lifts need longer tests.' }),
      debrief: 'Size the test from traffic, base rate and the lift you care about, then decide once.' },
    reflect: { title: 'Experiment like a scientist', prompts: ['What test plan did you choose in Mission 2, and what were its power and false-positive rate?', 'Explain why stopping at the first significant result is misleading.', 'Suggest an A/B test for a website or app you use. What is the metric and how many users would you need?'],
      rubric: [['Concepts', 'Correct use of power, α and peeking', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear test design', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Chi-Square Audit (Benford\'s Law).' }
  });
})();
