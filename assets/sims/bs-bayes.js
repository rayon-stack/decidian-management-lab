// @page bs-bayes statistics/diagnostic-test-bayes Diagnostic Test (Bayes)
(function () {
  const RULES = [['loose', 'Loose rule: catches 98% of fraud, flags 10% of genuine payments'], ['medium', 'Medium rule: catches 92%, flags 4% of genuine'], ['strict', 'Strict rule: catches 80%, flags 1% of genuine'], ['vstrict', 'Very strict rule: catches 60%, flags 0.3% of genuine']];
  const SR = { loose: [0.98, 0.90], medium: [0.92, 0.96], strict: [0.80, 0.99], vstrict: [0.60, 0.997] };
  const controls = [
    { id: 'rule', label: 'Screening rule', options: RULES, value: 'loose' },
    { id: 'next', label: 'What happens to a flagged payment', options: [['block', 'Block it outright'], ['otp', 'Ask for an extra OTP (step-up check)'], ['review', 'Hold for manual review']], value: 'block' }];
  function model(v, c) {
    const N = 10000, F = N * c.prior, G = N - F;
    const [sens, spec] = c.SR ? c.SR[v.rule] : SR[v.rule];
    const tp = F * sens, fp = G * (1 - spec), fn = F - tp, flagged = tp + fp;
    const ppv = tp / flagged;
    const st = { block: { catch: 1, cost: 0, friction: c.fBlock }, otp: { catch: c.otpCatch, cost: c.otpCost, friction: c.fOtp }, review: { catch: 0.99, cost: c.revCost, friction: c.fRev } }[v.next];
    const missed = fn + tp * (1 - st.catch);
    const cost = (missed * c.loss + flagged * st.cost + fp * st.friction) / 1000;
    return { metric: cost,
      kpis: [['Cost per 10,000 payments (INR thousand)', cost.toFixed(1)], ['Chance a flagged payment is really fraud (PPV)', (ppv * 100).toFixed(1) + '%'], ['Genuine payments flagged', Math.round(fp)], ['Frauds missed', missed.toFixed(1) + ' of ' + F.toFixed(0)]],
      chart: { type: 'bar', stacked: true, labels: ['Flagged payments'], y: 'Payments per 10,000', series: [{ name: 'Real fraud', data: [+tp.toFixed(1)], stack: 'a' }, { name: 'Genuine (false alarms)', data: [+fp.toFixed(1)], stack: 'a' }] },
      note: 'Fraud is ' + (c.prior * 100).toFixed(2) + '% of payments. A missed fraud costs INR ' + c.loss.toLocaleString('en-IN') + '. Blocking a genuine payment costs about INR ' + c.fBlock + ' in lost goodwill; an extra OTP costs INR ' + c.otpCost + ' and INR ' + c.fOtp + ' of friction and stops ' + Math.round(c.otpCatch * 100) + '% of fraud; manual review costs INR ' + c.revCost + ' per case and INR ' + c.fRev + ' of delay. ' + c.note };
  }
  const BASE = { prior: 0.005, loss: 20000, fBlock: 400, otpCost: 4, fOtp: 25, otpCatch: 0.9, revCost: 80, fRev: 60, note: 'Case: a UPI payments app screens transactions for fraud. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-bayes', course: 'BS', courseKey: 'bs', module: 'M2', co: '', icon: '🧬', bloom: 'L3 to L4', minutes: 35,
    title: 'Diagnostic Test (Bayes)', tagline: 'Use Bayes\' theorem and base rates to design a fraud screen for a payments app: what does a red flag really mean?',
    concept: {
      idea: { title: 'A positive test means little when the event is rare.', html: `<p class="muted"><b style="color:var(--ink)">Conditional probability</b> asks how likely an event is given that another has happened. <b style="color:var(--ink)">Bayes' theorem</b> updates a <b style="color:var(--ink)">prior</b> belief with new evidence to get a <b style="color:var(--ink)">posterior</b>. In screening, the key numbers are <b style="color:var(--ink)">sensitivity</b> (share of real cases flagged) and <b style="color:var(--ink)">specificity</b> (share of normal cases passed).</p>
        <p class="muted" style="margin-top:12px">When the base rate is low, most flags are false alarms even with a good test. If 0.5% of payments are fraud and a rule flags 10% of genuine ones, over 95% of flags are genuine customers. Ignoring the base rate is the <b style="color:var(--ink)">base rate fallacy</b>. Good designs use a second, cheaper check on flagged cases instead of punishing every flag.</p>` },
      formula: { kicker: 'Bayes\' theorem', f: 'P(Fraud | Flag) = P(Flag | Fraud) × P(Fraud) ÷ P(Flag)\nP(Flag) = Sensitivity × Prior + (1 - Specificity) × (1 - Prior)', note: 'This posterior is also called the positive predictive value (PPV).' },
      terms: [['Prior', 'probability before seeing the evidence'], ['Sensitivity', 'P(flag | fraud)'], ['Specificity', 'P(no flag | genuine)'], ['Posterior or PPV', 'P(fraud | flag)'], ['Base rate fallacy', 'ignoring how rare the event is']],
      cases: [['UPI fraud', 'Payment apps and banks in India screen transactions in real time.'],
        ['Medical screening', 'Doctors confirm positive screening tests because false positives are common.'],
        ['Spam filters', 'Email filters use Bayesian updating on words.'],
        ['Quality inspection', 'Automated vision checks flag good parts as defective too.'],
        ['Airport security', 'Most alarms are false; a second check follows.'],
        ['Thomas Bayes', 'His theorem was published after his death, in 1763.']],
      sources: 'Levin, Rubin, Rastogi and Siddiqui, Statistics for Management; Anderson, Sweeney and Williams, Statistics for Business and Economics; Gigerenzer on natural frequencies',
      extra: [{ kicker: 'Natural frequencies', title: 'Think in counts', cols: 3, items: [['10,000 payments', '50 fraud, 9,950 genuine'], ['Flagged fraud', '49 (98% of 50)'], ['Flagged genuine', '995 (10% of 9,950)']] }]
    },
    quiz: [
      { q: 'Prior 1%, sensitivity 90%, false positive rate 9%. P(fraud | flag) is about...', o: ['9%', '90%', '50%', '1%'], a: 0 },
      { q: 'Specificity is...', o: ['P(no flag | genuine)', 'P(flag | fraud)', 'P(fraud | flag)', 'P(fraud)'], a: 0 },
      { q: 'As fraud becomes rarer, with the same test, PPV...', o: ['Falls', 'Rises', 'Stays the same', 'Becomes 100%'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the probability', bloom: 'L2', pick: 10, panel: 'Which quantity is described?',
        brief: 'Classify each statement about the fraud screen.',
        buckets: [{ id: 'prior', label: 'Prior (base rate)' }, { id: 'sens', label: 'Sensitivity' }, { id: 'spec', label: 'Specificity or false positive rate' }, { id: 'ppv', label: 'Posterior (PPV)' }],
        items: [{ t: '0.5% of all payments are fraudulent', b: 'prior', why: 'Before any test.' },
          { t: '98% of fraudulent payments trigger the rule', b: 'sens', why: 'P(flag | fraud).' },
          { t: '90% of genuine payments pass without a flag', b: 'spec', why: 'P(no flag | genuine).' },
          { t: 'Of flagged payments, 5% are actually fraud', b: 'ppv', why: 'P(fraud | flag).' },
          { t: '10% of genuine payments get flagged', b: 'spec', why: 'False positive rate = 1 - specificity.' },
          { t: 'Before checking, a new merchant\'s chance of being fake is 2%', b: 'prior', why: 'Base rate.' },
          { t: 'The share of real defects an inspection camera catches', b: 'sens', why: 'Detection rate.' },
          { t: 'Given an alarm, the chance the part is really defective', b: 'ppv', why: 'Posterior.' },
          { t: 'Share of healthy patients a test correctly clears', b: 'spec', why: 'Specificity.' },
          { t: 'Chance a flagged email is really spam', b: 'ppv', why: 'Posterior.' },
          { t: 'Share of all loans that default', b: 'prior', why: 'Base rate.' },
          { t: 'Share of spam emails the filter catches', b: 'sens', why: 'Sensitivity.' }],
        debriefTitle: 'Keep the direction of the condition straight', debrief: 'P(flag | fraud) is not P(fraud | flag). Bayes links them through the base rate.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the fraud screen', bloom: 'L4', panel: 'Your screening design', goal: 'min', sharp: 2, metricName: 'cost per 10,000 payments (INR thousand)', metricDp: 1,
        brief: 'The risk team uses the loose rule and blocks every flagged payment, saying "it catches 98% of fraud". Customer complaints are rising. Choose the rule and what happens to a flagged payment.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Most flags are false alarms', debrief: 'With fraud at 0.5%, the loose rule\'s flags are about 95% genuine customers, so blocking them is very costly. Keep a sensitive rule but send flagged payments to a cheap OTP step-up check: fraudsters mostly fail it, genuine users pass with little friction. The loose rule with an OTP step-up gives the lowest total cost: it misses little fraud, and the false alarms cost only a small amount of friction.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Communicating risk', bloom: 'L4',
        brief: 'Four situations test your reasoning.',
        start: { accuracy: 50, trust: 50, loss: 50 },
        kpis: [{ key: 'accuracy', label: 'Reasoning accuracy', suffix: '%' }, { key: 'trust', label: 'Customer trust', suffix: '%' }, { key: 'loss', label: 'Fraud loss', suffix: '%' }],
        rounds: [
          { title: 'The headline', text: 'A manager says, "The rule is 98% accurate, so a flagged payment is 98% likely to be fraud."', options: [
            { t: 'Explain with counts: of 1,044 flags per 10,000, only 49 are fraud', fx: { accuracy: 16 }, note: 'Natural frequencies make Bayes easy.' },
            { t: 'Agree', fx: { accuracy: -14, trust: -6 }, note: 'This is the base rate fallacy.' }] },
          { title: 'Festival season', text: 'Fraud attempts triple during festival sales.', options: [
            { t: 'Update the prior: PPV rises, so stricter action is more justified', fx: { accuracy: 8, loss: -10 }, note: 'Posteriors change with the base rate.' },
            { t: 'Keep the same settings', fx: { loss: 8 }, note: 'The threat changed.' }] },
          { title: 'Two checks', text: 'A payment fails both the rule and the device check.', options: [
            { t: 'Update again: two independent signals raise the posterior a lot', fx: { accuracy: 10, loss: -6 }, note: 'Bayes can be applied in steps.' },
            { t: 'Treat it like one flag', fx: { loss: 4 }, note: 'You waste evidence.' }] },
          { title: 'Customer message', text: 'A genuine user is stopped by the OTP check.', options: [
            { t: 'Explain it is a routine safety check, not an accusation', fx: { trust: 12 }, note: 'Most flagged users are honest.' },
            { t: 'Say "suspicious activity detected on your account"', fx: { trust: -12 }, note: 'Alarming genuine customers backfires.' }] }],
        score: (s) => 0.4 * Math.min(100, s.accuracy) + 0.3 * Math.min(100, s.trust) + 0.3 * (100 - s.loss),
        summary: (s) => 'Accuracy ' + s.accuracy + '%, trust ' + s.trust + '%, fraud loss ' + s.loss + '%.',
        debriefTitle: 'Think in base rates', debrief: 'Use counts, update priors when risk changes, combine signals and treat flagged customers as probably honest.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your fraud profile', minutes: 8, bloom: 'L4', panel: 'Your screening design', goal: 'min', sharp: 2, metricName: 'cost per 10,000 payments (INR thousand)', metricDp: 1,
      brief: 'Your team code changes the fraud rate and costs. Design the screen within 8 minutes.',
      controls, model,
      setup: (r) => ({ prior: +(0.002 + r() * 0.02).toFixed(4), loss: Math.round(8000 + r() * 30000), fBlock: Math.round(150 + r() * 500), otpCost: Math.round(2 + r() * 6), fOtp: Math.round(10 + r() * 40), otpCatch: +(0.75 + r() * 0.2).toFixed(2), revCost: Math.round(40 + r() * 100), fRev: Math.round(30 + r() * 80), note: 'Compute the PPV first: it tells you how harsh the response to a flag should be.' }),
      debrief: 'Higher base rates and bigger losses justify stricter action; rare fraud calls for gentle second checks.' },
    reflect: { title: 'What does a red flag mean?', prompts: ['Which rule and response did you choose in Mission 2, and what was the PPV?', 'Explain the base rate fallacy with your own numbers.', 'Think of an alarm or test in daily life (a smoke alarm, an exam result, a credit check). How often is a positive result wrong?'],
      rubric: [['Concepts', 'Correct use of prior, sensitivity, specificity and PPV', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Normal Distribution at Work.' }
  });
})();
