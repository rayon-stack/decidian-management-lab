// @page bs-sample statistics/survey-sample-size Survey Sample Size
(function () {
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const METHODS = [['online', 'Online panel (self-selected, INR 40 a response)'], ['phone', 'Random phone survey (INR 250 a response)'], ['strat', 'Stratified random sample by area and income (INR 330 a response)']];
  const controls = [
    { id: 'n', label: 'Sample size (responses)', min: 100, max: 3000, step: 100, value: 3000, grid: 30 },
    { id: 'm', label: 'Sampling method', options: METHODS, value: 'online' }];
  function model(v, c) {
    const M = c.M[v.m];
    const se = Math.sqrt(c.p * (1 - c.p) / v.n) * M.deff;                      // design effect: stratification cuts it below 1
    const mean = c.p + M.bias;
    const pWrong = 1 - Phi((c.thr - mean) / se);                                 // survey says "launch" when the truth is "do not launch"
    const moe = 1.96 * se;
    const cost = (v.n * M.cost + pWrong * c.loss) / 1e5;                         // INR lakh
    return { metric: cost,
      kpis: [['Expected total cost (INR lakh)', cost.toFixed(2)], ['Chance the survey misleads the launch decision', (pWrong * 100).toFixed(1) + '%'], ['Margin of error at 95%', '±' + (moe * 100).toFixed(1) + ' points'], ['Survey spend', 'INR ' + (v.n * M.cost / 1e5).toFixed(2) + ' lakh']],
      chart: { type: 'line', labels: [200, 400, 800, 1200, 1600, 2000, 2400, 3000].map(String), x: 'Sample size', y: 'Margin of error at 95% (points)', series: [{ name: 'Your method', data: [200, 400, 800, 1200, 1600, 2000, 2400, 3000].map(n => +(196 * Math.sqrt(c.p * (1 - c.p) / n) * M.deff).toFixed(1)) }] },
      note: 'The dealer network is worth launching only if at least ' + Math.round(c.thr * 100) + '% of target households intend to buy. A wrong launch costs INR ' + (c.loss / 1e5) + ' lakh. Online panels over-represent young urban users, so they overstate intent. Stratified sampling has a design effect of ' + c.M.strat.deff + ' (more precise for the same n). ' + c.note };
  }
  const BASE = { p: 0.27, thr: 0.30, loss: 6000000, M: { online: { cost: 40, bias: 0.06, deff: 1 }, phone: { cost: 250, bias: 0, deff: 1 }, strat: { cost: 330, bias: 0, deff: 0.75 } }, note: 'Case: an electric scooter maker decides whether to open dealers in a Tier-2 city. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-sample', course: 'BS', courseKey: 'bs', module: 'M3', co: '', icon: '📋', bloom: 'L3 to L4', minutes: 35,
    title: 'Survey Sample Size', tagline: 'Choose a sample size and sampling method for a purchase-intent survey, trading survey cost against the risk of a wrong launch.',
    concept: {
      idea: { title: 'A big biased sample is precisely wrong.', html: `<p class="muted">A <b style="color:var(--ink)">sample</b> estimates a population value, such as the share of households that would buy an electric scooter. The <b style="color:var(--ink)">standard error</b> of a proportion is √[p(1 - p) ÷ n], so the <b style="color:var(--ink)">margin of error</b> shrinks with the square root of n: four times the sample halves the error. This is the <b style="color:var(--ink)">central limit theorem</b> at work.</p>
        <p class="muted" style="margin-top:12px">Size is only half the story. <b style="color:var(--ink)">Sampling error</b> falls with n, but <b style="color:var(--ink)">bias</b> does not. A self-selected online panel can give thousands of answers that all lean the same wrong way. <b style="color:var(--ink)">Random sampling</b> removes that bias, and <b style="color:var(--ink)">stratified sampling</b> (sampling within groups such as income bands) also cuts the error for the same n.</p>` },
      formula: { kicker: 'Sample size for a proportion', f: 'Margin of error E = z × √[p(1 - p) ÷ n]\nn = z² × p(1 - p) ÷ E²   (for E = 3 points at 95% and p = 0.5, n ≈ 1,067)', note: 'Use p = 0.5 if you have no prior idea; it gives the largest n.' },
      terms: [['Population', 'the whole group you care about'], ['Sampling frame', 'the list you actually sample from'], ['Standard error', 'typical sampling error of an estimate'], ['Selection bias', 'a sample that differs systematically from the population'], ['Stratified sampling', 'random samples within defined groups']],
      cases: [['Literary Digest (1936)', 'A poll of 2.4 million self-selected readers wrongly predicted the US election; a small random sample got it right.'],
        ['NSSO surveys', 'India\'s National Sample Survey uses stratified multi-stage sampling.'],
        ['Election exit polls', 'Indian exit polls vary in accuracy with sampling design.'],
        ['TV ratings', 'Audience measurement uses panels of a few thousand homes.'],
        ['Market research', 'Firms combine online panels with weighting to reduce bias.'],
        ['Census vs sample', 'A good sample can be more accurate than a rushed census.']],
      sources: 'Levin, Rubin, Rastogi and Siddiqui, Statistics for Management; Cooper and Schindler, Business Research Methods; Cochran, Sampling Techniques',
      extra: [{ kicker: 'Sampling methods', title: 'Compared', cols: 4, items: [['Simple random', 'Unbiased, needs a frame'], ['Stratified', 'Unbiased and more precise'], ['Cluster', 'Cheaper, less precise'], ['Convenience', 'Cheap, often biased']] }]
    },
    quiz: [
      { q: 'p = 0.5, n = 400, 95% confidence. Margin of error is about...', o: ['±4.9 points', '±2.5 points', '±10 points', '±1 point'], a: 0 },
      { q: 'To halve the margin of error, the sample size must be...', o: ['Four times larger', 'Twice as large', 'Half as large', 'Unchanged'], a: 0 },
      { q: 'Which error does a larger sample NOT reduce?', o: ['Selection bias', 'Sampling error', 'Standard error', 'Margin of error'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the sampling method', bloom: 'L2', pick: 10, panel: 'Which method is this?',
        brief: 'Classify each survey design.',
        buckets: [{ id: 'r', label: 'Simple random' }, { id: 's', label: 'Stratified' }, { id: 'c', label: 'Cluster' }, { id: 'v', label: 'Convenience or self-selected' }],
        items: [{ t: 'Pick 500 numbers at random from a full customer list', b: 'r', why: 'Every unit equally likely.' },
          { t: 'Sample randomly within each income band in proportion to its size', b: 's', why: 'Strata.' },
          { t: 'Pick 20 villages at random and survey every household in them', b: 'c', why: 'Clusters.' },
          { t: 'Ask whoever clicks a link on Instagram', b: 'v', why: 'Self-selected.' },
          { t: 'Interview shoppers at one mall on a Sunday', b: 'v', why: 'Convenience.' },
          { t: 'Sample randomly within each state, then combine', b: 's', why: 'Strata by state.' },
          { t: 'Pick 30 schools at random and test all their Class 8 students', b: 'c', why: 'Clusters.' },
          { t: 'Random digit dialling of mobile numbers', b: 'r', why: 'Random.' },
          { t: 'Feedback forms left at the cash counter', b: 'v', why: 'Self-selected.' },
          { t: 'Equal random samples of men and women, then weighted', b: 's', why: 'Strata.' },
          { t: 'Random draw of employee IDs for a culture survey', b: 'r', why: 'Random.' },
          { t: 'Survey every shop in 15 randomly chosen market streets', b: 'c', why: 'Clusters.' }],
        debriefTitle: 'Design beats size', debrief: 'Random and stratified designs avoid bias; clusters save cost; convenience samples are cheap but often misleading.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the survey', bloom: 'L4', panel: 'Your survey design', goal: 'min', sharp: 2, metricName: 'expected total cost (INR lakh)', metricDp: 2,
        brief: 'The marketing team plans a 3,000-response online panel because it is cheap and "huge". A wrong launch costs INR 60 lakh. Choose the sample size and method that minimise survey spend plus the expected cost of a wrong decision.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Unbiased first, then big enough', debrief: 'The online panel overstates intent by about 6 points, so even 3,000 responses point the wrong way most of the time. A stratified random sample of about 600 to 800 keeps the chance of a wrong launch low for a modest spend. Going much larger adds survey cost faster than it cuts the risk.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Running the survey', bloom: 'L4',
        brief: 'Four field decisions follow.',
        start: { bias: 50, precision: 50, cost: 50 },
        kpis: [{ key: 'bias', label: 'Bias risk', suffix: '%' }, { key: 'precision', label: 'Precision', suffix: '%' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'Non-response', text: 'Only 40% of people called agree to answer.', options: [
            { t: 'Follow up non-responders and compare their profile', fx: { bias: -12, cost: 4 }, note: 'Non-response can bias even a random sample.' },
            { t: 'Ignore it; the sample size is met', fx: { bias: 10 }, note: 'Responders may differ from non-responders.' }] },
          { title: 'Question wording', text: 'The draft asks: "Would you buy our eco-friendly scooter?"', options: [
            { t: 'Rewrite neutrally and ask about price and timing', fx: { bias: -10, precision: 6 }, note: 'Leading questions inflate intent.' },
            { t: 'Keep it', fx: { bias: 12 }, note: 'Leading wording biases answers.' }] },
          { title: 'Intent vs purchase', text: 'Stated intent usually overstates real buying.', options: [
            { t: 'Apply a conversion factor from past launches', fx: { precision: 10 }, note: 'Calibrate intent to behaviour.' },
            { t: 'Take intent at face value', fx: { bias: 8 }, note: 'Over-optimistic forecasts follow.' }] },
          { title: 'Reporting', text: 'The CEO wants one number.', options: [
            { t: 'Report the estimate with its margin of error', fx: { precision: 8 }, note: 'Uncertainty is part of the answer.' },
            { t: 'Report a single percentage', fx: { precision: -6 }, note: 'False precision.' }] }],
        score: (s) => 0.4 * (100 - s.bias) + 0.4 * Math.min(100, s.precision) + 0.2 * (100 - Math.max(0, s.cost - 30)),
        summary: (s) => 'Bias risk ' + s.bias + '%, precision ' + s.precision + '%, cost index ' + s.cost + '.',
        debriefTitle: 'Bias hides in many places', debrief: 'Chase non-response, word questions neutrally, calibrate intent and always report the margin of error.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your survey', minutes: 8, bloom: 'L4', panel: 'Your survey design', goal: 'min', sharp: 2, metricName: 'expected total cost (INR lakh)', metricDp: 2,
      brief: 'Your team code changes the true intent, the panel\'s bias, costs and the stakes. Design the survey within 8 minutes.',
      controls, model,
      setup: (r) => { const p = +(0.2 + r() * 0.08).toFixed(3); return { p, thr: +(p + 0.015 + r() * 0.04).toFixed(3), loss: Math.round(2e6 + r() * 8e6), M: { online: { cost: Math.round(30 + r() * 30), bias: +(0.01 + r() * 0.07).toFixed(3), deff: 1 }, phone: { cost: Math.round(180 + r() * 120), bias: 0, deff: 1 }, strat: { cost: Math.round(260 + r() * 140), bias: 0, deff: +(0.65 + r() * 0.2).toFixed(2) } }, note: 'A small panel bias can still be acceptable if the stakes are low.' }; },
      debrief: 'Compare bias against the gap between the truth and the threshold, then size the sample to the stakes.' },
    reflect: { title: 'How many, and how chosen?', prompts: ['What design did you choose in Mission 2, and why not the big online panel?', 'Explain why sampling error falls with n but bias does not.', 'Find a survey reported in the news. How was the sample chosen, and what bias might it have?'],
      rubric: [['Concepts', 'Correct use of standard error, bias and methods', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real survey', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: the Hypothesis Test Room.' }
  });
})();
