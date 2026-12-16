// @page bs-discrete statistics/poisson-spare-parts Binomial and Poisson at Work
(function () {
  const pois = (l, k) => { let p = Math.exp(-l); for (let i = 1; i <= k; i++) p *= l / i; return p; };
  function cost(l, s, h, p) { let over = 0, short = 0; for (let d = 0; d <= 60; d++) { const q = pois(l, d); over += q * Math.max(0, s - d); short += q * Math.max(0, d - s); } return { h: h * over, p: p * short, fill: 1 - short / l }; }
  const controls = [
    { id: 'a', label: 'Clutch plates kept in stock', min: 0, max: 10, step: 1, value: 2, grid: 11 },
    { id: 'b', label: 'Brake pad sets kept in stock', min: 0, max: 12, step: 1, value: 5, grid: 13 },
    { id: 'c', label: 'Alternators kept in stock', min: 0, max: 6, step: 1, value: 1, grid: 7 }];
  function model(v, c) {
    const r = c.parts.map((P, i) => cost(P[1], [v.a, v.b, v.c][i], P[2], P[3])), tot = r.reduce((a, x) => a + x.h + x.p, 0);
    return { metric: tot,
      kpis: [['Expected cost a week (INR)', Math.round(tot).toLocaleString('en-IN')], ['Holding / shortage (INR)', Math.round(r.reduce((a, x) => a + x.h, 0)) + ' / ' + Math.round(r.reduce((a, x) => a + x.p, 0))], ['Share of demand met from stock', r.map((x, i) => c.parts[i][0].split(' ')[0] + ' ' + Math.round(100 * x.fill) + '%').join(', ')]],
      chart: { type: 'bar', labels: c.parts.map(P => P[0]), y: 'expected INR a week', series: [{ name: 'Holding cost', data: r.map(x => Math.round(x.h)) }, { name: 'Shortage cost', data: r.map(x => Math.round(x.p)) }] },
      note: 'Weekly demand is Poisson. ' + c.parts.map(P => P[0] + ': mean ' + P[1] + ' a week, holding INR ' + P[2] + ' per unit per week, shortage INR ' + P[3] + ' per unit short').join('. ') + '. ' + c.note };
  }
  const BASE = { parts: [['Clutch plates', 2, 200, 3000], ['Brake pad sets', 5, 60, 1500], ['Alternators', 0.8, 500, 4000]], note: 'Case: a car dealer workshop in Pune. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-discrete', course: 'BS', courseKey: 'bs', module: 'M2', co: '', icon: '🔧', bloom: 'L3 to L4', minutes: 35,
    title: 'Binomial and Poisson at Work', tagline: 'Use the Poisson distribution to decide how many spare parts a workshop should keep.',
    concept: {
      idea: { title: 'Counting events needs a counting distribution.', html: `<p class="muted">Many business numbers are counts: defects in a batch, customers who respond, parts needed this week. Two distributions cover most cases. The <b style="color:var(--ink)">binomial</b> counts successes in a fixed number n of independent trials, each with the same chance p. The <b style="color:var(--ink)">Poisson</b> counts events in a fixed stretch of time or space when they happen at an average rate λ, one at a time and independently.</p>
        <p class="muted" style="margin-top:12px">For stocking, the mean is not the answer. If running short costs much more than holding one extra unit, you stock where the chance of meeting demand matches the <b style="color:var(--ink)">critical ratio</b>. With a Poisson, you read that point from the cumulative probabilities. Low-demand, high-value parts are where intuition fails most.</p>` },
      formula: { kicker: 'Binomial and Poisson', f: 'Binomial:  P(X = x) = C(n, x) pˣ (1 - p)ⁿ⁻ˣ,   mean np\nPoisson:   P(X = x) = e^(-λ) λˣ ÷ x!,   mean = variance = λ\nStock s where  P(D ≤ s) ≥ Shortage cost ÷ (Shortage + Holding)', note: 'Poisson approximates the binomial when n is large and p is small, with λ = np.' },
      terms: [['Discrete variable', 'takes whole-number values'], ['Binomial', 'successes in n trials'], ['Poisson', 'events per unit of time at rate λ'], ['Cumulative probability', 'P(X ≤ x)'], ['Critical ratio', 'shortage cost ÷ (shortage + holding)']],
      cases: [['Car workshops', 'Dealer service centres stock slow-moving parts using demand rates.'],
        ['Call centres', 'Calls per minute are close to Poisson.'],
        ['Quality checks', 'Defectives in a sample of 50 follow a binomial.'],
        ['Bank ATMs', 'Withdrawals per hour help plan cash loading.'],
        ['Hospital beds', 'Emergency arrivals per night are modelled as Poisson.'],
        ['Bortkiewicz (1898)', 'Deaths from horse kicks in the Prussian army, the classic Poisson data.']],
      sources: 'Levine, Stephan and Szabat, Statistics for Managers Using Microsoft Excel, Chapter 5 Discrete Probability Distributions (binomial and Poisson)'
    },
    quiz: [
      { q: 'A workshop needs on average 2 clutch plates a week. Which distribution fits weekly demand?', o: ['Poisson', 'Binomial with n = 2', 'Normal with mean 0', 'Uniform'], a: 0 },
      { q: 'For a Poisson distribution, the variance equals...', o: ['The mean λ', 'λ squared', 'Zero', 'n times p'], a: 0 },
      { q: 'Shortage costs 3,000 and holding 200. The stock should cover demand with probability about...', o: ['94%', '50%', '6%', '100%'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which distribution?', bloom: 'L2', pick: 10, panel: 'Best model for the count',
        brief: 'Pick the distribution for each count.',
        buckets: [{ id: 'b', label: 'Binomial' }, { id: 'p', label: 'Poisson' }, { id: 'n', label: 'Neither (not a count)' }],
        items: [{ t: 'Defective bottles in a sample of 20', b: 'b', why: 'Fixed n, yes or no.' },
          { t: 'Customers arriving at a bank counter in 10 minutes', b: 'p', why: 'Events at a rate.' },
          { t: 'Of 15 leads called, how many buy', b: 'b', why: 'Fixed n trials.' },
          { t: 'Typos per page of a report', b: 'p', why: 'Events per unit of space.' },
          { t: 'Time taken to deliver an order', b: 'n', why: 'Continuous.' },
          { t: 'Claims filed per day at an insurer', b: 'p', why: 'Events per day.' },
          { t: 'Of 100 flyers, how many get a response', b: 'b', why: 'Fixed n.' },
          { t: 'Weight of a cement bag', b: 'n', why: 'Continuous.' },
          { t: 'Machine breakdowns per month', b: 'p', why: 'Rare events over time.' },
          { t: 'Out of 10 audited invoices, how many have errors', b: 'b', why: 'Fixed n.' },
          { t: 'Monthly revenue in rupees', b: 'n', why: 'Not a count of events.' },
          { t: 'Website errors per hour', b: 'p', why: 'Events at a rate.' }],
        debriefTitle: 'Fixed trials or a rate?', debrief: 'Binomial needs a fixed number of trials. Poisson counts events at an average rate with no fixed upper limit.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Stock the spares', bloom: 'L4', panel: 'Units kept in stock at the start of each week', goal: 'min', sharp: 2, metricName: 'expected weekly cost (INR)', metricDp: 0,
        brief: 'The store manager keeps stock equal to average weekly demand: 2 clutch plates, 5 brake pad sets, 1 alternator. Cars waiting for parts cost a lot. Set stock levels with the lowest expected weekly cost.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Stock to the critical ratio, not the mean', debrief: 'The best levels are 4 clutch plates, 9 brake pad sets and 2 alternators. Each has a high critical ratio (shortage is 9 to 25 times holding), so stock sits well above the mean. Stocking the mean meets only 70 to 80% of demand from the shelf and costs about INR 4,300 a week, against about INR 1,800 at the best levels.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Is it really Poisson?', bloom: 'L5',
        brief: 'Four questions from the service manager.',
        start: { fit: 50, risk: 50, value: 50 },
        kpis: [{ key: 'fit', label: 'Model fit', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'value', label: 'Value index' }],
        rounds: [
          { title: 'Check the data', text: 'Brake pad demand has a mean of 5 but a variance of 14.', options: [
            { t: 'Poisson does not fit; demand is overdispersed, so stock more or use another model', fx: { fit: 12, risk: -8 }, note: 'Variance should equal the mean.' },
            { t: 'Use Poisson anyway', fx: { risk: 10 }, note: 'Too many stockouts.' }] },
          { title: 'Monsoon', text: 'Brake jobs rise in the monsoon.', options: [
            { t: 'Use a higher λ for the monsoon months', fx: { fit: 10, value: 6 }, note: 'The rate changes with season.' },
            { t: 'Use the yearly average', fx: { value: -6 }, note: 'Short in July, excess in March.' }] },
          { title: 'Supplier offer', text: 'The distributor can deliver alternators within 4 hours.', options: [
            { t: 'Lower the shortage cost and re-solve: stock fewer', fx: { value: 10 }, note: 'Fast supply lowers the cost of a miss.' },
            { t: 'Keep the old stock level', fx: { value: -4 }, note: 'Capital tied up for no reason.' }] },
          { title: 'Group demand', text: 'Ten workshops in the city could share a central store.', options: [
            { t: 'Pool demand: the combined Poisson rate needs less stock in total', fx: { value: 8, fit: 4 }, note: 'Risk pooling.' },
            { t: 'Each keeps its own stock', fx: { value: -4 }, note: 'More total stock.' }] }],
        score: (s) => 0.35 * Math.min(100, s.fit) + 0.3 * (100 - s.risk) + 0.35 * Math.min(100, s.value),
        summary: (s) => 'Fit ' + s.fit + '%, risk ' + s.risk + '%, value ' + s.value + '.',
        debriefTitle: 'Test the model before trusting it', debrief: 'Compare mean and variance, watch for seasons, and update costs when supply changes.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your rates, your costs', minutes: 8, bloom: 'L4', panel: 'Units kept in stock', goal: 'min', sharp: 2, metricName: 'expected weekly cost (INR)', metricDp: 0,
      brief: 'Your team code changes demand rates and costs. Set stock levels in 8 minutes.',
      controls, model,
      setup: (r) => ({ parts: [['Clutch plates', +(1 + r() * 2).toFixed(1), Math.round(150 + r() * 200), Math.round(800 + r() * 3000)], ['Brake pad sets', +(3 + r() * 4).toFixed(1), Math.round(40 + r() * 80), Math.round(300 + r() * 1500)], ['Alternators', +(0.4 + r() * 1).toFixed(1), Math.round(300 + r() * 500), Math.round(1000 + r() * 4000)]], note: 'Compute the critical ratio for each part.' }),
      debrief: 'For each part, stock the smallest level whose cumulative Poisson probability reaches the critical ratio.' },
    reflect: { title: 'Counting uncertainty', prompts: ['What stock levels did you choose in Mission 2, and why above the mean?', 'Give one example each of a binomial and a Poisson count from your work or studies.', 'How would you check whether real data follow a Poisson distribution?'],
      rubric: [['Concepts', 'Correct use of binomial, Poisson and critical ratio', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Normal Distribution at Work.' }
  });
})();
