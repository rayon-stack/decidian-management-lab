// @page or-markov or/brand-switching-markov Brand Switching (Markov)
(function () {
  const B = ['Our brand', 'Brand A', 'Brand B'];
  const controls = [
    { id: 'ret', label: 'Retention spend on our buyers (INR lakh a month)', min: 0, max: 12, step: 1, value: 0, grid: 13 },
    { id: 'con', label: 'Conquest spend to win rivals\' buyers (INR lakh a month)', min: 0, max: 12, step: 1, value: 10, grid: 13 }];
  function matrix(v, c) {
    const P = c.P.map(r => r.slice());
    const keep = c.retMax * (1 - Math.exp(-v.ret / c.retK));               // more of our buyers stay
    P[0][0] += keep; const lost = P[0][1] + P[0][2]; P[0][1] -= keep * P[0][1] / lost; P[0][2] -= keep * P[0][2] / lost;
    const win = c.conMax * (1 - Math.exp(-v.con / c.conK));                 // more rival buyers switch to us
    for (const i of [1, 2]) { P[i][0] += win; P[i][i] -= win; }
    return P;
  }
  const step = (s, P) => [0, 1, 2].map(j => s.reduce((a, x, i) => a + x * P[i][j], 0));
  function steady(P) { let s = [1 / 3, 1 / 3, 1 / 3]; for (let k = 0; k < 400; k++) s = step(s, P); return s; }
  function model(v, c) {
    const P = matrix(v, c), ss = steady(P);
    const profit = ss[0] * c.pool - v.ret - v.con;
    let s = c.s0.slice(); const path = [s[0]]; for (let m = 1; m <= 12; m++) { s = step(s, P); path.push(s[0]); }
    return { metric: profit,
      kpis: [['Long-run monthly profit (INR lakh)', profit.toFixed(1)], ['Long-run share', B.map((b, i) => b.split(' ')[0] + ' ' + (ss[i] * 100).toFixed(1) + '%').join(', ')], ['Our buyers who stay each month', (P[0][0] * 100).toFixed(0) + '%'], ['Rival buyers who switch to us', (P[1][0] * 100).toFixed(0) + '% and ' + (P[2][0] * 100).toFixed(0) + '%']],
      chart: { type: 'line', labels: path.map((_, m) => 'M' + m), x: 'Month', y: 'Our market share (%)', series: [{ name: 'Our share', data: path.map(x => +(x * 100).toFixed(1)) }] },
      note: 'Base switching matrix (rows: from, columns: to ' + B.join(', ') + '): ' + c.P.map((r, i) => B[i].split(' ')[0] + ' ' + r.map(x => Math.round(x * 100) + '%').join(' / ')).join('; ') + '. The whole market earns INR ' + c.pool + ' lakh of contribution a month. Spending has diminishing returns. ' + c.note };
  }
  const BASE = { P: [[0.80, 0.12, 0.08], [0.10, 0.82, 0.08], [0.10, 0.10, 0.80]], s0: [0.30, 0.40, 0.30], pool: 100, retMax: 0.12, retK: 3, conMax: 0.06, conK: 4, note: 'Case: a packaged tea brand in a regional Indian market competes with two rivals. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-markov', course: 'OR', courseKey: 'or', module: 'M4', co: '', icon: '🔄', bloom: 'L3 to L5', minutes: 40,
    title: 'Brand Switching (Markov)', tagline: 'Use a Markov chain of brand switching to find long-run market share, then decide whether to spend on keeping buyers or winning new ones.',
    concept: {
      idea: { title: 'Today\'s switching rates decide tomorrow\'s market share.', html: `<p class="muted">A <b style="color:var(--ink)">Markov chain</b> models a system that moves between states with fixed probabilities, where the next state depends only on the current one. In brand switching, the states are brands and the <b style="color:var(--ink)">transition matrix</b> gives the share of each brand's buyers who stay or switch each period.</p>
        <p class="muted" style="margin-top:12px">Multiply the current shares by the matrix to get next month's shares. Repeat, and shares settle to a <b style="color:var(--ink)">steady state</b> that does not depend on where you started. Small changes in loyalty have a big effect on the long-run share. Markov models are also used for credit ratings, machine states, customer lifetime and manpower planning.</p>` },
      formula: { kicker: 'Markov chain', f: 'Next shares:  sₜ₊₁ = sₜ × P\nSteady state:  π = π × P,   Σ π = 1', note: 'Each row of P sums to 1: it shows where one brand\'s buyers go.' },
      terms: [['State', 'a brand, rating or condition'], ['Transition probability', 'chance of moving from one state to another in one period'], ['Transition matrix', 'all transition probabilities, rows summing to 1'], ['Steady state', 'long-run shares that stop changing'], ['Absorbing state', 'a state that is never left, such as loan default']],
      cases: [['FMCG panels', 'Household panel data show brand switching in tea, soap and detergents.'],
        ['Telecom churn', 'Operators model customer movement between plans and networks.'],
        ['Credit ratings', 'Rating agencies publish transition matrices between rating grades.'],
        ['Machine maintenance', 'Machine condition moves from good to worn to failed.'],
        ['Andrey Markov', 'Introduced Markov chains in 1906.'],
        ['Google PageRank', 'Ranks pages as the steady state of a random surfer.']],
      sources: 'Taha, Operations Research: An Introduction, Markov chains; Hillier and Lieberman; Render, Stair and Hanna, Quantitative Analysis for Management',
      extra: [{ kicker: 'Retention or acquisition?', title: 'Why loyalty matters', cols: 2, items: [['Retention', 'Raises the diagonal of your row'], ['Conquest', 'Raises your column in rivals\' rows'], ['Steady state', 'Responds strongly to your loyalty rate'], ['Cost', 'Keeping a buyer is often cheaper than winning one']] }]
    },
    quiz: [
      { q: 'Shares now: A 50%, B 50%. A keeps 80% and loses 20% to B; B keeps 70% and loses 30% to A. A\'s share next month?', o: ['55%', '50%', '40%', '65%'], a: 0 },
      { q: 'Each row of a transition matrix must...', o: ['Sum to 1', 'Sum to 0', 'Have equal values', 'Sum to the number of brands'], a: 0 },
      { q: 'The steady state depends on...', o: ['The transition matrix, not the starting shares', 'Only the starting shares', 'The number of months', 'Nothing'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Is it Markov?', bloom: 'L2', pick: 10, panel: 'Which fits a simple Markov chain?',
        brief: 'Decide whether each situation suits a simple Markov chain (next state depends only on the current state) or not.',
        buckets: [{ id: 'y', label: 'Fits a Markov chain' }, { id: 'n', label: 'Needs a different model' }],
        items: [{ t: 'Monthly switching between three tea brands', b: 'y', why: 'Classic brand switching.' },
          { t: 'Loan accounts moving between current, overdue and default', b: 'y', why: 'Credit states.' },
          { t: 'A machine moving between good, worn and failed', b: 'y', why: 'Condition states.' },
          { t: 'A customer whose choice depends on the last five purchases', b: 'n', why: 'Needs more memory than one step.' },
          { t: 'Employees moving between grades each year', b: 'y', why: 'Manpower planning.' },
          { t: 'Sales that follow a festival season pattern', b: 'n', why: 'Probabilities change with the season.' },
          { t: 'Weather days: dry or rainy', b: 'y', why: 'A simple two-state chain.' },
          { t: 'Daily stock price based on a news event', b: 'n', why: 'Driven by outside shocks.' },
          { t: 'Subscribers moving between free, basic and premium plans', b: 'y', why: 'Plan states.' },
          { t: 'A product launch with one-time hype', b: 'n', why: 'Not stationary.' },
          { t: 'Patients moving between ward, ICU and discharge', b: 'y', why: 'Health states.' },
          { t: 'Demand that depends on a competitor\'s price cut this week', b: 'n', why: 'External decision drives it.' }],
        debriefTitle: 'Check the assumptions', debrief: 'Markov chains need stable probabilities and one-step memory. Seasonal or shock-driven processes need other models.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Keep or conquer?', bloom: 'L5', panel: 'Monthly marketing spend', goal: 'max', floorRatio: 0.8, metricName: 'long-run monthly profit (INR lakh)', metricDp: 1,
        brief: 'The sales team wants to spend INR 10 lakh a month on discounts to win rivals\' buyers and nothing on keeping our own. Use the Markov model to set retention and conquest spend that maximise long-run profit.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Plug the leak first', debrief: 'Our brand loses 20% of its buyers every month. Spending about INR 7 lakh a month on retention lifts loyalty sharply and raises the long-run share far more than conquest does. About INR 4 lakh of conquest adds a smaller gain on top. All conquest and no retention fills a leaking bucket.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Using the model', bloom: 'L5',
        brief: 'Four questions arise as you use the model.',
        start: { valid: 50, share: 50, cost: 50 },
        kpis: [{ key: 'valid', label: 'Model validity', suffix: '%' }, { key: 'share', label: 'Share outlook', suffix: '%' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'Data', text: 'The matrix comes from one festival month.', options: [
            { t: 'Estimate it from 12 months of panel data', fx: { valid: 14 }, note: 'One unusual month gives misleading probabilities.' },
            { t: 'Use the festival month', fx: { valid: -12 }, note: 'Seasonal switching is not typical.' }] },
          { title: 'Rival response', text: 'Brand A may copy our loyalty programme.', options: [
            { t: 'Run a scenario where their loyalty also rises', fx: { valid: 8, share: 4 }, note: 'The matrix will not stay fixed if rivals act.' },
            { t: 'Assume they will not react', fx: { valid: -8 }, note: 'Competition is dynamic.' }] },
          { title: 'Segments', text: 'Young urban buyers switch far more than others.', options: [
            { t: 'Build separate matrices for key segments', fx: { valid: 10, share: 6 }, note: 'One matrix hides very different behaviour.' },
            { t: 'Keep one matrix', fx: { valid: -4 }, note: 'Averages mislead targeting.' }] },
          { title: 'Short term', text: 'The CEO wants share up next quarter, not in the long run.', options: [
            { t: 'Show the month-by-month path as well as the steady state', fx: { share: 8 }, note: 'The path shows how quickly the gain arrives.' },
            { t: 'Show only the steady state', fx: { share: -4 }, note: 'Timing matters to managers.' }] }],
        score: (s) => 0.45 * Math.min(100, s.valid) + 0.35 * Math.min(100, s.share) + 0.2 * (100 - Math.max(0, s.cost - 30)),
        summary: (s) => 'Validity ' + s.valid + '%, share outlook ' + s.share + '%, cost index ' + s.cost + '.',
        debriefTitle: 'Good data, realistic scenarios', debrief: 'Estimate from enough data, test rival reactions, segment buyers and show the path, not only the end point.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your market', minutes: 8, bloom: 'L5', panel: 'Monthly marketing spend', goal: 'max', floorRatio: 0.8, metricName: 'long-run monthly profit (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the switching matrix, market size and spend response. Set the best spend within 8 minutes.',
      controls, model,
      setup: (r) => { const keep = 0.72 + r() * 0.16, a = 0.78 + r() * 0.12, b = 0.75 + r() * 0.15; const split = (x) => { const s = 0.3 + r() * 0.4; return [x * s, x * (1 - s)]; }; const r0 = split(1 - keep), r1 = split(1 - a), r2 = split(1 - b);
        return { P: [[keep, r0[0], r0[1]], [r1[0], a, r1[1]], [r2[0], r2[1], b]], s0: [0.3, 0.4, 0.3], pool: Math.round(70 + r() * 70), retMax: +(0.06 + r() * 0.1).toFixed(2), retK: +(2 + r() * 3).toFixed(1), conMax: +(0.03 + r() * 0.07).toFixed(2), conK: +(2 + r() * 4).toFixed(1), note: 'Look at your loyalty rate first.' }; },
      debrief: 'Where loyalty is low, retention pays most; where you already keep most buyers, conquest can matter more.' },
    reflect: { title: 'Switching and share', prompts: ['What spend did you choose in Mission 2, and what long-run share did it give?', 'Explain why a small rise in loyalty has a big effect on the steady state.', 'Pick a product category you buy. Estimate a rough switching matrix for three brands from your own and friends\' behaviour.'],
      rubric: [['Concepts', 'Correct use of transition matrix and steady state', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real category', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Two-Player Game Theory.' }
  });
})();
