// @page bs-chisq statistics/chi-square-audit Chi-Square Audit (Benford's Law)
(function () {
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const zq = (p) => { let lo = -8, hi = 8; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; };
  // Wilson-Hilferty approximations for the chi-square distribution
  const chiCdf = (x, k) => Phi((Math.pow(x / k, 1 / 3) - (1 - 2 / (9 * k))) / Math.sqrt(2 / (9 * k)));
  const chiQ = (p, k) => k * Math.pow(1 - 2 / (9 * k) + zq(p) * Math.sqrt(2 / (9 * k)), 3);
  // Patnaik approximation for the noncentral chi-square: power of the test
  const power = (crit, k, lam) => { const c = (k + 2 * lam) / (k + lam), nu = (k + lam) * (k + lam) / (k + 2 * lam); return 1 - chiCdf(crit / c, nu); };
  const BEN = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => Math.log10(1 + 1 / d));
  const controls = [
    { id: 'n', label: 'Entries sampled per branch', min: 100, max: 1000, step: 100, value: 200, grid: 10 },
    { id: 'a', label: 'Significance level α for flagging a branch', options: [['0.01', '1%'], ['0.05', '5%'], ['0.1', '10%'], ['0.2', '20%']], value: '0.05' }];
  function model(v, c) {
    const k = 8, crit = chiQ(1 - +v.a, k), pw = power(crit, k, v.n * c.w * c.w);
    const clean = c.B - c.F, fa = clean * +v.a, miss = c.F * (1 - pw);
    const cost = c.B * v.n * c.cs / 1e5 + (fa + c.F * pw) * c.A + miss * c.L;
    return { metric: cost,
      kpis: [['Expected cost (INR lakh)', cost.toFixed(1)], ['Critical value χ² (8 df)', crit.toFixed(2)], ['Power: chance a manipulated branch is flagged', (100 * pw).toFixed(0) + '%'], ['Expected clean branches flagged / frauds missed', fa.toFixed(2) + ' / ' + miss.toFixed(2)]],
      chart: { type: 'bar', labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], y: 'share of first digits', series: [{ name: 'Benford\'s law', data: BEN.map(x => +x.toFixed(3)) }, { name: 'Typical manipulated ledger', data: c.bad.map(x => +x.toFixed(3)) }] },
      note: c.B + ' branches; about ' + c.F + ' are thought to manipulate figures (effect size w = ' + c.w + '). Extracting and coding entries costs INR ' + c.cs + ' each. A full branch audit costs INR ' + c.A + ' lakh; a missed fraud costs about INR ' + c.L + ' lakh. ' + c.note };
  }
  function bad(w) { // a distorted first-digit pattern with effect size about w: fewer 1s, more 5s to 7s
    const d = [-1.6, -0.4, 0.1, 0.4, 0.8, 0.8, 0.5, -0.2, -0.4]; const s = Math.sqrt(d.reduce((a, x, i) => a + x * x * BEN[i], 0));
    return BEN.map((p, i) => p * (1 + w * d[i] / s));
  }
  const BASE = { B: 12, F: 3, w: 0.15, cs: 100, A: 3, L: 25, bad: bad(0.15), note: 'Case: internal audit at a lending company. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-chisq', course: 'BS', courseKey: 'bs', module: 'M4', co: '', icon: '🕵️', bloom: 'L3 to L5', minutes: 40,
    title: 'Chi-Square Audit (Benford\'s Law)', tagline: 'Use a chi-square goodness-of-fit test on first digits to decide which branches to audit.',
    concept: {
      idea: { title: 'Compare what you see with what you expect.', html: `<p class="muted">The <b style="color:var(--ink)">chi-square test</b> compares observed counts with the counts a model predicts. A <b style="color:var(--ink)">goodness-of-fit</b> test asks whether one set of counts fits a stated distribution. A <b style="color:var(--ink)">test of independence</b> asks whether two categorical variables in a contingency table are related.</p>
        <p class="muted" style="margin-top:12px">In many real financial datasets, first digits follow <b style="color:var(--ink)">Benford's law</b>: about 30% start with 1 and under 5% with 9. People who invent numbers tend to spread digits too evenly. Auditors compare a ledger's first digits with Benford's shares using chi-square. But a test on a small sample has low <b style="color:var(--ink)">power</b>: it misses real manipulation. The sample size and α should come from the costs of audits and of missed fraud.</p>` },
      formula: { kicker: 'Chi-square statistic', f: 'χ² = Σ (Observed - Expected)² ÷ Expected\nGoodness of fit: df = categories - 1  (first digits: 9 - 1 = 8)\nIndependence: df = (rows - 1)(columns - 1)', note: 'Each expected count should be at least 5.' },
      terms: [['Observed count', 'how many fall in a category'], ['Expected count', 'how many the model predicts'], ['Goodness of fit', 'does one variable follow a given distribution?'], ['Contingency table', 'counts for two categorical variables'], ['Power', 'chance of detecting a real difference']],
      cases: [['Forensic audit', 'Auditors use Benford tests on expense claims and journal entries.'],
        ['Tax authorities', 'Unusual digit patterns can flag returns for scrutiny.'],
        ['Elections research', 'Digit tests are used, with caution, on vote counts.'],
        ['Market research', 'Chi-square tests link brand preference with region.'],
        ['Benford (1938)', 'Frank Benford documented the first-digit law.'],
        ['Quality', 'Defect type by shift is tested for independence.']],
      sources: 'Levine, Stephan and Szabat, Statistics for Managers Using Microsoft Excel, Chapter 12 Chi-Square and Nonparametric Tests; Translating Statistics to Make Decisions'
    },
    quiz: [
      { q: 'Testing whether first digits follow Benford\'s law uses how many degrees of freedom?', o: ['8', '9', '1', '10'], a: 0 },
      { q: 'A 3 × 4 contingency table has how many degrees of freedom?', o: ['6', '12', '7', '11'], a: 0 },
      { q: 'With a small sample, a chi-square test is likely to...', o: ['Miss real differences (low power)', 'Flag every branch', 'Always be significant', 'Need no expected counts'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which chi-square test?', bloom: 'L2', pick: 10, panel: 'Right test for the question',
        brief: 'Match each business question to the test.',
        buckets: [{ id: 'g', label: 'Goodness of fit' }, { id: 'i', label: 'Test of independence' }, { id: 'n', label: 'Not a chi-square test' }],
        items: [{ t: 'Do first digits of expense claims follow Benford\'s law?', b: 'g', why: 'One variable against a stated pattern.' },
          { t: 'Is payment mode (UPI, card, cash) related to city tier?', b: 'i', why: 'Two categorical variables.' },
          { t: 'Are calls spread evenly across weekdays?', b: 'g', why: 'One variable against uniform.' },
          { t: 'Is mean delivery time different in two cities?', b: 'n', why: 'Means: use a t test.' },
          { t: 'Does defect type depend on the shift?', b: 'i', why: 'Two categorical variables.' },
          { t: 'Do customer complaints by category match last year\'s shares?', b: 'g', why: 'Against known shares.' },
          { t: 'Is brand preference related to age group?', b: 'i', why: 'Contingency table.' },
          { t: 'Does ad spend predict sales?', b: 'n', why: 'Regression.' },
          { t: 'Do dice in a casino audit land fairly?', b: 'g', why: 'Against equal shares.' },
          { t: 'Is loan default related to employment type?', b: 'i', why: 'Two categorical variables.' },
          { t: 'Do four store layouts have different mean sales?', b: 'n', why: 'ANOVA.' },
          { t: 'Do births by month follow the population pattern?', b: 'g', why: 'One variable against expected.' }],
        debriefTitle: 'Counts, not means', debrief: 'Chi-square works on counts in categories. One variable against a pattern is goodness of fit; two variables together is independence.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the digit audit', bloom: 'L5', panel: 'Test design for all branches', goal: 'min', sharp: 2, metricName: 'expected cost (INR lakh)', metricDp: 1,
        brief: 'The audit head plans to sample 200 entries per branch and flag at the usual 5% level. A missed fraud costs about INR 25 lakh; a needless audit INR 3 lakh. Choose the sample size and α with the lowest expected cost.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Power is the hidden cost', debrief: 'The best design is about 900 entries per branch at α = 10%: power is about 96% and expected cost about INR 25 lakh. With 200 entries the test catches only about one manipulated branch in four, so most fraud is missed and expected cost is about INR 61 lakh. A looser α makes sense here because a false alarm is cheap compared with a missed fraud.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'From a flag to a finding', bloom: 'L5',
        brief: 'Four situations after the tests.',
        start: { rigour: 50, risk: 50, fair: 50 },
        kpis: [{ key: 'rigour', label: 'Rigour', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'fair', label: 'Fairness', suffix: '%' }],
        rounds: [
          { title: 'A flagged branch', text: 'Branch 7 has χ² = 21 (critical 13.4).', options: [
            { t: 'Treat it as a reason to audit, not proof of fraud', fx: { fair: 12, rigour: 6 }, note: 'A test flags; evidence decides.' },
            { t: 'Suspend the branch manager', fx: { fair: -14, risk: 8 }, note: 'Some honest data do not follow Benford.' }] },
          { title: 'Does Benford apply?', text: 'One branch handles fixed-fee items of INR 500 and 750.', options: [
            { t: 'Exclude data with fixed prices or caps from the test', fx: { rigour: 12 }, note: 'Benford needs data spanning several orders of magnitude.' },
            { t: 'Test it anyway', fx: { rigour: -8, fair: -6 }, note: 'Guaranteed false alarm.' }] },
          { title: 'Small expected counts', text: 'A tiny branch has only 40 entries.', options: [
            { t: 'Pool digits 7 to 9 or use an exact test', fx: { rigour: 10 }, note: 'Keep expected counts at 5 or more.' },
            { t: 'Run the usual test', fx: { rigour: -6 }, note: 'The chi-square approximation is poor.' }] },
          { title: 'Twelve tests', text: 'You ran 12 tests at 10%.', options: [
            { t: 'Expect about one false flag and plan for it', fx: { rigour: 8, risk: -6 }, note: 'Multiple testing.' },
            { t: 'Assume every flag is real', fx: { risk: 8 }, note: 'Ignores chance.' }] }],
        score: (s) => 0.35 * Math.min(100, s.rigour) + 0.3 * (100 - s.risk) + 0.35 * Math.min(100, s.fair),
        summary: (s) => 'Rigour ' + s.rigour + '%, risk ' + s.risk + '%, fairness ' + s.fair + '%.',
        debriefTitle: 'A test is a screen, not a verdict', debrief: 'Check the test applies, respect expected counts, allow for multiple tests and follow up flags with evidence.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your audit, your costs', minutes: 8, bloom: 'L5', panel: 'Test design for all branches', goal: 'min', sharp: 2, metricName: 'expected cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the size of the manipulation and the costs. Design the audit in 8 minutes.',
      controls, model,
      setup: (r) => { const w = +(0.1 + r() * 0.15).toFixed(2); return { B: 12, F: 2 + Math.round(r() * 3), w, cs: Math.round(60 + r() * 100), A: +(2 + r() * 4).toFixed(1), L: Math.round(10 + r() * 30), bad: bad(w), note: 'Balance sampling cost, false alarms and misses.' }; },
      debrief: 'Bigger effects need smaller samples. When misses cost much more than audits, raise α and sample enough to get real power.' },
    reflect: { title: 'Expected versus observed', prompts: ['What design did you choose in Mission 2, and what was its power?', 'Why is α = 5% not always the right level?', 'Describe a contingency table from your work or studies that you would test for independence.'],
      rubric: [['Concepts', 'Correct use of chi-square, df and power', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: ANOVA Store Trial.' }
  });
})();
