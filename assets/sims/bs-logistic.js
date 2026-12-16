// @page bs-logistic statistics/logistic-credit-scoring Logistic Regression: Credit Approval
(function () {
  function rng(seed) { let s = seed; const u = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; return { u, z: () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()) }; }
  const sig = (x) => 1 / (1 + Math.exp(-x));
  function people(c, seed, n) {
    const R = rng(seed), out = [];
    for (let i = 0; i < n; i++) {
      const cib = Math.min(900, Math.max(550, 730 + R.z() * 55)), foir = Math.min(0.8, Math.max(0.05, 0.38 + R.z() * 0.13)), dl = R.u() < 0.65 ? 0 : (R.u() < 0.6 ? 1 : 2 + Math.floor(R.u() * 2));
      const p = sig(c.a + c.bc * (cib - 730) + c.bf * (foir - 0.38) + c.bd * dl);
      out.push({ cib, foir, dl, p, y: R.u() < p ? 1 : 0 });
    }
    return out;
  }
  function fit1(rows) { // logistic regression of default on bureau score only, by Newton-Raphson
    let a = -1.5, b = 0;
    for (let it = 0; it < 25; it++) { let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0; rows.forEach(r => { const x = (r.cib - 730) / 50, p = sig(a + b * x), w = p * (1 - p); g0 += r.y - p; g1 += (r.y - p) * x; h00 += w; h01 += w * x; h11 += w * x * x; }); const d = h00 * h11 - h01 * h01; a += (h11 * g0 - h01 * g1) / d; b += (h00 * g1 - h01 * g0) / d; }
    return (r) => sig(a + b * (r.cib - 730) / 50);
  }
  const controls = [
    { id: 'm', label: 'Scoring model', options: [['full', 'Full model: bureau score, EMI-to-income, past delays'], ['one', 'Bureau score only']], value: 'one' },
    { id: 'k', label: 'Approve if predicted default chance is below (%)', min: 5, max: 50, step: 5, value: 50, grid: 10 }];
  function model(v, c) {
    const f = v.m === 'full' ? (r) => r.p : c.one, cut = v.k / 100;
    let ap = 0, bad = 0, prof = 0;
    c.test.forEach(r => { if (f(r) < cut) { ap++; if (r.y) { bad++; prof -= c.L; } else prof += c.G; } });
    const per = prof / c.test.length * 1000 / 100; // INR lakh per 1,000 applicants (amounts in INR thousand)
    const curve = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map(k => { let s = 0; c.test.forEach(r => { if (f(r) < k / 100) s += r.y ? -c.L : c.G; }); return +(s / c.test.length * 10).toFixed(1); });
    return { metric: per,
      kpis: [['Profit per 1,000 applicants (INR lakh)', per.toFixed(1)], ['Approval rate', (100 * ap / c.test.length).toFixed(0) + '%'], ['Default rate among approved', ap ? (100 * bad / ap).toFixed(1) + '%' : '-'], ['Break-even default chance G ÷ (G + L)', (100 * c.G / (c.G + c.L)).toFixed(1) + '%']],
      chart: { type: 'line', labels: ['5', '10', '15', '20', '25', '30', '35', '40', '45', '50'].map(x => x + '%'), y: 'profit per 1,000 applicants, INR lakh', series: [{ name: 'This model at each cut-off', data: curve }] },
      note: 'Each good loan earns INR ' + c.G + ' thousand; each default loses INR ' + c.L + ' thousand. Overall default rate in applicants: ' + (100 * c.test.reduce((s, r) => s + r.y, 0) / c.test.length).toFixed(1) + '%. Tested on ' + c.test.length.toLocaleString('en-IN') + ' new applicants. ' + c.note };
  }
  const mk = (a, G, L, seed) => { const c = { a, bc: -0.022, bf: 5, bd: 0.7, G, L }; c.one = fit1(people(c, seed, 3000)); c.test = people(c, seed + 7, 4000); return c; };
  const BASE = Object.assign(mk(-2.1, 18, 100, 2024), { note: 'Case: a consumer-durable loan desk at an Indian lender. Data are simulated for teaching.' });

  SIMKIT.run({
    id: 'bs-logistic', course: 'BS', courseKey: 'bs', module: 'M6', co: '', icon: '💳', bloom: 'L4 to L5', minutes: 40,
    title: 'Logistic Regression: Credit Approval', tagline: 'Use a logistic model of default to set the approval cut-off that maximises profit.',
    concept: {
      idea: { title: 'When the outcome is yes or no, predict a probability.', html: `<p class="muted">Ordinary regression can predict values below 0 or above 1 for a yes-or-no outcome. <b style="color:var(--ink)">Logistic regression</b> models the <b style="color:var(--ink)">log odds</b> as a straight line in the x variables, so predicted probabilities always lie between 0 and 1. Each coefficient changes the log odds; e raised to the coefficient is an <b style="color:var(--ink)">odds ratio</b>.</p>
        <p class="muted" style="margin-top:12px">A probability is not a decision. To approve or reject, you need a <b style="color:var(--ink)">cut-off</b>. The common habit of 50% is rarely right. If a good loan earns G and a default loses L, lend whenever the chance of default is below G ÷ (G + L). Better variables sharpen the probabilities, so more good borrowers are approved and more bad ones are caught.</p>` },
      formula: { kicker: 'Logistic regression and the cut-off', f: 'ln[ p ÷ (1 - p) ] = b₀ + b₁x₁ + … + bₖxₖ\np = 1 ÷ (1 + e^-(b₀ + Σ bⱼxⱼ))\nApprove if  p < G ÷ (G + L)', note: 'Coefficients are found by maximum likelihood, not least squares.' },
      terms: [['Odds', 'p ÷ (1 - p)'], ['Log odds (logit)', 'the natural log of the odds'], ['Odds ratio', 'e^b: how odds change for one unit of x'], ['Cut-off', 'probability above which you say yes (or no)'], ['Confusion matrix', 'counts of right and wrong approvals and rejections']],
      cases: [['Lenders', 'Indian banks and NBFCs score loans with bureau data and income ratios.'],
        ['Telecom churn', 'Operators predict which customers will leave.'],
        ['Health', 'Hospitals predict readmission risk.'],
        ['Marketing', 'Response models choose whom to contact.'],
        ['Insurance', 'Claim likelihood for underwriting.'],
        ['HR', 'Attrition risk for retention plans.']],
      sources: 'Levine, Stephan and Szabat, Statistics for Managers Using Microsoft Excel, Chapter 14 Introduction to Multiple Regression (logistic regression); Translating Statistics to Make Decisions'
    },
    quiz: [
      { q: 'A good loan earns INR 18,000; a default loses INR 1,00,000. The break-even default chance is about...', o: ['15%', '50%', '18%', '85%'], a: 0 },
      { q: 'Why use logistic rather than linear regression for default?', o: ['It keeps predicted probabilities between 0 and 1', 'It is always more accurate', 'It needs no data', 'Linear regression cannot use dummies'], a: 0 },
      { q: 'A coefficient of 0.7 on "past delays" means each extra delay...', o: ['Multiplies the odds of default by about 2', 'Adds 70% to the probability', 'Lowers default', 'Has no effect'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Raise or lower the cut-off?', bloom: 'L3', pick: 10, panel: 'Effect on the best approval cut-off',
        brief: 'Should the lender approve more (higher cut-off) or fewer (lower cut-off)?',
        buckets: [{ id: 'u', label: 'Higher cut-off: approve more' }, { id: 'd', label: 'Lower cut-off: approve fewer' }],
        items: [{ t: 'Interest margin on each loan rises', b: 'u', why: 'G rises.' },
          { t: 'Recovery on defaulted loans falls', b: 'd', why: 'L rises.' },
          { t: 'Collateral is now taken on every loan', b: 'u', why: 'L falls.' },
          { t: 'Cost of funds rises sharply', b: 'd', why: 'G falls.' },
          { t: 'Cross-selling insurance adds income on each loan', b: 'u', why: 'G rises.' },
          { t: 'Collection costs jump', b: 'd', why: 'L rises.' },
          { t: 'A credit guarantee scheme covers half the loss', b: 'u', why: 'L halves.' },
          { t: 'Processing fee is waived', b: 'd', why: 'G falls.' },
          { t: 'Lifetime value of a new customer is high', b: 'u', why: 'G includes future business.' },
          { t: 'Regulator raises provisioning on bad loans', b: 'd', why: 'L rises.' },
          { t: 'Better recovery agency cuts losses', b: 'u', why: 'L falls.' },
          { t: 'Price war cuts the interest rate', b: 'd', why: 'G falls.' }],
        debriefTitle: 'The cut-off is economics, not statistics', debrief: 'Cut-off = G ÷ (G + L). Anything that raises the gain or cuts the loss lets you approve more.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the approval rule', bloom: 'L5', panel: 'Model and cut-off', goal: 'max', floorRatio: 0, floor: -100, metricName: 'profit per 1,000 applicants (INR lakh)', metricDp: 1,
        brief: 'The desk scores applicants on bureau score alone and approves anyone below a 50% chance of default. Choose the model and cut-off that give the highest profit per 1,000 applicants.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Better variables, and a cut-off from G and L', debrief: 'The best rule is the full model with a 15% cut-off, close to the break-even 18 ÷ 118 = 15.3%. The 50% cut-off approves many borrowers whose expected loss exceeds their expected gain. Adding EMI-to-income and past delays sorts good from bad borrowers far better than the bureau score alone.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Responsible scoring', bloom: 'L5',
        brief: 'Four issues raised by risk, compliance and the business.',
        start: { rigour: 50, risk: 50, fair: 50 },
        kpis: [{ key: 'rigour', label: 'Rigour', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'fair', label: 'Fairness', suffix: '%' }],
        rounds: [
          { title: 'Validation', text: 'The model was built on last year\'s approvals only.', options: [
            { t: 'Validate on a hold-out sample and watch for reject bias', fx: { rigour: 12, risk: -6 }, note: 'You never saw how rejected applicants would have paid.' },
            { t: 'Trust the training accuracy', fx: { risk: 10 }, note: 'Optimistic.' }] },
          { title: 'A tempting variable', text: 'Pin code predicts default well.', options: [
            { t: 'Check it is not a proxy for caste, religion or gender; drop it if it is', fx: { fair: 14 }, note: 'Fair lending and reputation.' },
            { t: 'Add it for accuracy', fx: { fair: -12, risk: 6 }, note: 'Can discriminate unfairly.' }] },
          { title: 'Explaining a rejection', text: 'An applicant asks why she was rejected.', options: [
            { t: 'Give the main reasons: high EMI-to-income and past delays', fx: { fair: 8, rigour: 4 }, note: 'Logistic models are explainable.' },
            { t: '"The system decided"', fx: { fair: -8 }, note: 'Poor customer treatment.' }] },
          { title: 'Economic shock', text: 'Job losses rise in one sector.', options: [
            { t: 'Recalibrate probabilities and tighten the cut-off for that sector', fx: { risk: -10 }, note: 'Models drift.' },
            { t: 'Keep the old model', fx: { risk: 10 }, note: 'Defaults will surprise you.' }] }],
        score: (s) => 0.35 * Math.min(100, s.rigour) + 0.3 * (100 - s.risk) + 0.35 * Math.min(100, s.fair),
        summary: (s) => 'Rigour ' + s.rigour + '%, risk ' + s.risk + '%, fairness ' + s.fair + '%.',
        debriefTitle: 'Accurate, fair and monitored', debrief: 'Validate out of sample, avoid proxies for protected groups, explain decisions and recalibrate as conditions change.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your margins', minutes: 8, bloom: 'L5', panel: 'Model and cut-off', goal: 'max', floorRatio: 0, floor: -100, metricName: 'profit per 1,000 applicants (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the margin, the loss on default and the risk of applicants. Set the rule in 8 minutes.',
      controls, model,
      setup: (r) => Object.assign(mk(+(-2.6 + r() * 1.2).toFixed(2), Math.round(10 + r() * 25), Math.round(60 + r() * 80), 3000 + Math.floor(r() * 5000)), { note: 'Work out G ÷ (G + L) first.' }),
      debrief: 'Use the sharper model and set the cut-off near G ÷ (G + L).' },
    reflect: { title: 'Probability to decision', prompts: ['Which model and cut-off did you choose in Mission 2, and what profit did they give?', 'Explain why 50% is the wrong cut-off for this lender.', 'Name a yes-or-no prediction in your work or studies. What are its G and L?'],
      rubric: [['Concepts', 'Correct use of logit, odds and cut-off', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'You have finished the Business Statistics course.' }
  });
})();
