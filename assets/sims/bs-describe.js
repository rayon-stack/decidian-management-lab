// @page bs-describe statistics/delivery-promise-analytics Delivery Promise Analytics
(function () {
  function sample(seed, mu, sg, n) {                       // right-skewed delivery times (lognormal), fixed for fair comparison
    let a = seed; const u = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < 5; i++) u();
    const xs = []; for (let i = 0; i < n; i++) { const z = Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u()); xs.push(Math.exp(mu + sg * z)); }
    return xs.sort((p, q) => p - q);
  }
  const pct = (xs, p) => xs[Math.min(xs.length - 1, Math.floor(p * xs.length))];
  const STATS = [['mean', 'Mean'], ['median', 'Median'], ['p75', '75th percentile'], ['norm90', 'Mean + 1.28 std dev (90th percentile if data were normal)'], ['p90', '90th percentile of the actual data'], ['p95', '95th percentile'], ['p99', '99th percentile']];
  const controls = [
    { id: 'stat', label: 'Base the promise shown at checkout on', options: STATS, value: 'mean' }];
  function model(v, c) {
    const xs = c.xs || (c.xs = sample(c.seed, c.mu, c.sg, 600));
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (xs.length - 1));
    const st = { mean, median: pct(xs, 0.5), p75: pct(xs, 0.75), norm90: mean + 1.28 * sd, p90: pct(xs, 0.9), p95: pct(xs, 0.95), p99: pct(xs, 0.99) };
    const promise = Math.ceil(st[v.stat]);
    const late = xs.filter(x => x > promise).length / xs.length;
    const conv = c.conv0 * Math.exp(-c.k * Math.max(0, promise - c.ref));
    const profit = 1000 * conv * (c.margin - late * c.lateCost) / 1000;      // INR thousand per 1,000 app visits
    const edges = [0, 6, 9, 12, 15, 18, 21, 24, 27, 30, 35, 45, 999];
    return { metric: profit,
      kpis: [['Profit per 1,000 app visits (INR thousand)', profit.toFixed(2)], ['Promise shown', promise + ' minutes'], ['Orders delivered late', (late * 100).toFixed(1) + '%'], ['Conversion', (conv * 100).toFixed(1) + '%'],
        ['Mean / median / std dev', mean.toFixed(1) + ' / ' + st.median.toFixed(1) + ' / ' + sd.toFixed(1) + ' min'], ['P75 / P90 / P95', st.p75.toFixed(1) + ' / ' + st.p90.toFixed(1) + ' / ' + st.p95.toFixed(1) + ' min']],
      chart: { type: 'bar', labels: edges.slice(0, -1).map((e, i) => e + (edges[i + 1] === 999 ? '+' : '-' + edges[i + 1])), x: 'Delivery time (minutes)', y: 'Orders in the last 600', series: [{ name: 'Delivery times', data: edges.slice(0, -1).map((e, i) => xs.filter(x => x >= e && x < edges[i + 1]).length) }] },
      note: 'Each order earns INR ' + c.margin + ' of margin. A late order costs INR ' + c.lateCost + ' (refund coupon and lost loyalty). Longer promises lower conversion: each minute above ' + c.ref + ' cuts it by about ' + Math.round(c.k * 100) + '%. ' + c.note };
  }
  const BASE = { seed: 777, mu: 2.55, sg: 0.45, conv0: 0.12, k: 0.05, ref: 10, margin: 60, lateCost: 140, note: 'Case: a quick-commerce app in Bengaluru shows a delivery promise at checkout, based on its last 600 deliveries from one dark store. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-describe', course: 'BS', courseKey: 'bs', module: 'M1', co: '', icon: '⏱️', bloom: 'L3 to L4', minutes: 35,
    title: 'Delivery Promise Analytics', tagline: 'Use the mean, median and percentiles of skewed delivery times to set the promise a quick-commerce app shows customers.',
    concept: {
      idea: { title: 'For skewed data, the average hides the tail that customers remember.', html: `<p class="muted"><b style="color:var(--ink)">Descriptive statistics</b> summarise data. <b style="color:var(--ink)">Central tendency</b> (mean, median, mode) describes the typical value. <b style="color:var(--ink)">Dispersion</b> (range, standard deviation, percentiles) describes the spread. Delivery times are <b style="color:var(--ink)">right-skewed</b>: most are quick, but traffic and rain create a long tail. In right-skewed data the mean is pulled above the median.</p>
        <p class="muted" style="margin-top:12px">A promise based on the mean or median will be broken often, because many orders take longer. <b style="color:var(--ink)">Percentiles</b> answer the real question: "what time do we beat 90% of the time?" The right percentile depends on costs: a broken promise costs refunds and trust, while a long promise loses orders.</p>` },
      formula: { kicker: 'Key measures', f: 'Mean = Σx ÷ n;  Median = middle value;  Pₖ = value below which k% of data fall\nStd dev s = √[Σ(x - x̄)² ÷ (n - 1)];  Skew: mean > median means a long right tail', note: 'For a normal distribution, P90 ≈ mean + 1.28 s. Skewed data need empirical percentiles.' },
      terms: [['Mean', 'arithmetic average, sensitive to extreme values'], ['Median', 'middle value, robust to outliers'], ['Percentile', 'value below which a given share of data falls'], ['Standard deviation', 'typical distance from the mean'], ['Skewness', 'lack of symmetry in a distribution']],
      cases: [['Quick commerce', 'Indian quick-commerce apps promise deliveries in minutes and track percentile delivery times.'],
        ['Food delivery', 'Apps show estimated times that adjust with traffic and rain.'],
        ['Amazon', 'Delivery promise dates are set from the distribution of past delivery times.'],
        ['Call centres', 'Service levels are set as "80% of calls answered in 20 seconds", a percentile target.'],
        ['Income data', 'Median income is reported because the mean is pulled up by a few high earners.'],
        ['Indian Railways', 'Punctuality figures depend on how "late" is defined, a percentile choice.']],
      sources: 'Levin, Rubin, Rastogi and Siddiqui, Statistics for Management; Anderson, Sweeney and Williams, Statistics for Business and Economics',
      extra: [{ kicker: 'Which measure when?', title: 'Choosing a summary', cols: 3, items: [['Mean', 'Symmetric data; totals matter'], ['Median', 'Skewed data; the typical case'], ['High percentile', 'Promises and service levels']] }]
    },
    quiz: [
      { q: 'Delivery times: 8, 9, 10, 11, 42 minutes. Which is larger?', o: ['The mean (16) is larger than the median (10)', 'The median is larger', 'They are equal', 'Cannot tell'], a: 0 },
      { q: 'If you promise the median delivery time, about how many orders will be late?', o: ['About half', 'About 10%', 'Almost none', 'All of them'], a: 0 },
      { q: 'Which summary is least affected by a few very slow deliveries?', o: ['Median', 'Mean', 'Range', 'Standard deviation'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Pick the right summary', bloom: 'L2', pick: 10, panel: 'Which measure fits best?',
        brief: 'Choose the best summary measure for each business question.',
        buckets: [{ id: 'mean', label: 'Mean' }, { id: 'med', label: 'Median' }, { id: 'pct', label: 'High percentile' }, { id: 'sd', label: 'Standard deviation or range' }],
        items: [{ t: 'Typical house price in a city with a few mansions', b: 'med', why: 'Robust to extreme values.' },
          { t: 'Delivery time we can promise and keep 9 times in 10', b: 'pct', why: 'P90.' },
          { t: 'Total fuel needed for a fleet next month', b: 'mean', why: 'Totals use the mean.' },
          { t: 'How consistent a filling machine is', b: 'sd', why: 'Spread.' },
          { t: 'Typical salary of new MBA hires with a few outliers', b: 'med', why: 'Skewed data.' },
          { t: 'Server response time for 95% of users', b: 'pct', why: 'P95.' },
          { t: 'Average daily sales to plan stock replenishment', b: 'mean', why: 'Expected demand.' },
          { t: 'Whether two suppliers differ in delivery reliability', b: 'sd', why: 'Compare spreads.' },
          { t: 'Waiting time most patients experience at a clinic', b: 'med', why: 'The typical case.' },
          { t: 'Flood level to design a river wall for', b: 'pct', why: 'Design for the tail.' },
          { t: 'Revenue per customer for a forecast', b: 'mean', why: 'Totals and forecasts.' },
          { t: 'Variation in monthly demand for safety stock', b: 'sd', why: 'Spread drives buffers.' }],
        debriefTitle: 'The question picks the statistic', debrief: 'Means for totals, medians for typical cases in skewed data, percentiles for promises, and standard deviations for consistency.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the promise', bloom: 'L4', panel: 'Your delivery promise', goal: 'max', floorRatio: 0.6, metricName: 'profit per 1,000 visits (INR thousand)', metricDp: 2,
        brief: 'The product team shows the average delivery time as the promise. Customers complain about broken promises. Choose which statistic the promise should be based on.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Promise the tail, not the middle', debrief: 'The mean (about 15 minutes) sits above the median but still breaks the promise on about a third of orders. A promise near the 90th percentile (about 23 to 24 minutes) gives the highest profit: about 1 order in 10 is late and conversion stays reasonable. Here the normal approximation (mean + 1.28 std dev) lands close to the real 90th percentile; with a longer tail it would fall short. The 95th and 99th percentiles make the promise so long that customers leave.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Reading the data well', bloom: 'L4',
        brief: 'Four analysis decisions follow.',
        start: { accuracy: 50, trust: 50, effort: 40 },
        kpis: [{ key: 'accuracy', label: 'Accuracy', suffix: '%' }, { key: 'trust', label: 'Customer trust', suffix: '%' }, { key: 'effort', label: 'Effort', suffix: '%' }],
        rounds: [
          { title: 'Outliers', text: 'Ten orders show 180 minutes because riders forgot to tap "delivered".', options: [
            { t: 'Investigate and remove only the data errors', fx: { accuracy: 12, effort: 4 }, note: 'Errors are not real delays; real slow orders must stay.' },
            { t: 'Delete every order above 40 minutes', fx: { accuracy: -12 }, note: 'You hide the real tail.' }] },
          { title: 'Rain', text: 'Delivery times are much longer when it rains.', options: [
            { t: 'Compute percentiles separately for rainy and dry hours', fx: { accuracy: 12, trust: 8 }, note: 'Mixing conditions blurs both.' },
            { t: 'Use one number for all weather', fx: { trust: -8 }, note: 'Rainy promises will break.' }] },
          { title: 'Dashboards', text: 'The weekly dashboard shows only the average delivery time.', options: [
            { t: 'Add the median, P90 and a histogram', fx: { accuracy: 10 }, note: 'Show the shape, not just the centre.' },
            { t: 'Keep only the average', fx: { accuracy: -6 }, note: 'The tail stays hidden.' }] },
          { title: 'Small stores', text: 'A new dark store has only 40 deliveries.', options: [
            { t: 'Borrow the city-wide distribution until enough data builds up', fx: { accuracy: 8, trust: 4 }, note: 'Percentiles from 40 points are unstable.' },
            { t: 'Use its own P90 at once', fx: { accuracy: -6 }, note: 'Too few points.' }] }],
        score: (s) => 0.45 * Math.min(100, s.accuracy) + 0.4 * Math.min(100, s.trust) + 0.15 * (100 - s.effort),
        summary: (s) => 'Accuracy ' + s.accuracy + '%, trust ' + s.trust + '%, effort ' + s.effort + '%.',
        debriefTitle: 'Clean, split and show the shape', debrief: 'Remove errors but not real delays, split by condition, show percentiles and beware small samples.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your dark store', minutes: 8, bloom: 'L4', panel: 'Your delivery promise', goal: 'max', floorRatio: 0.6, metricName: 'profit per 1,000 visits (INR thousand)', metricDp: 2,
      brief: 'Your team code gives a different store, skew and set of costs. Set the promise within 8 minutes.',
      controls, model,
      setup: (r) => ({ seed: Math.floor(1 + r() * 2e9), mu: +(2.3 + r() * 0.5).toFixed(2), sg: +(0.25 + r() * 0.3).toFixed(2), conv0: 0.12, k: +(0.02 + r() * 0.04).toFixed(3), ref: 10, margin: Math.round(45 + r() * 30), lateCost: Math.round(80 + r() * 140), note: 'Higher late costs push the promise to a higher percentile.' }),
      debrief: 'The best percentile depends on the cost of a broken promise against the cost of a long one.' },
    reflect: { title: 'Summarising skewed data', prompts: ['Which statistic and buffer did you choose in Mission 2, and what share of orders were late?', 'Why is the mean a poor promise for right-skewed data?', 'Find a promise or target in daily life (a bus timetable, a courier date). Is it based on a mean, a median or a percentile?'],
      rubric: [['Concepts', 'Correct use of mean, median, percentiles and skew', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: probability with the Diagnostic Test.' }
  });
})();
