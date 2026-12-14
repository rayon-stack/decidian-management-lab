// @page dt-m2-ai dt/ai-forecast-duel AI Forecast Duel
(function () {
  const TRAIN = 104, TEST = 26, N = TRAIN + TEST;
  function mul(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function makeData(seed, o) {
    const r = mul(seed); const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
    const fest = new Set(o.festWeeks); const d = [], temp = [], fe = [], pr = [];
    for (let t = 0; t < N; t++) {
      const tp = 30 + 6 * Math.sin(2 * Math.PI * (t - 10) / 52);
      const f = fest.has(t % 52) ? 1 : 0; const p = r() < o.promoRate ? 1 : 0;
      temp.push(tp); fe.push(f); pr.push(p);
      d.push(Math.max(50, Math.round(o.base + o.trend * t + o.heat * (tp - 30) + o.festLift * f + o.promoLift * p + o.noise * gauss())));
    }
    return { d, temp, fe, pr };
  }
  function solve(A, b) {
    const n = b.length; const M = A.map((row, i) => [...row, b[i]]);
    for (let i = 0; i < n; i++) { let m = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[m][i])) m = k; [M[i], M[m]] = [M[m], M[i]];
      const p = M[i][i] || 1e-9; for (let k = i + 1; k < n; k++) { const f = M[k][i] / p; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } }
    const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / (M[i][i] || 1e-9); } return x;
  }
  function forecast(v, D) {
    const f = [];
    if (v.m === 'ml') {
      const feats = (t) => { const x = [1, t / 52, D.d[t - 1] / 1000]; if (v.f !== 'none') x.push(D.temp[t] - 30); if (v.f === 'tf' || v.f === 'tfp') x.push(D.fe[t]); if (v.f === 'tfp') x.push(D.pr[t]); return x; };
      const start = Math.max(1, TRAIN - +v.h); const k = feats(start).length;
      const A = Array.from({ length: k }, () => Array(k).fill(0)), b = Array(k).fill(0);
      for (let t = start; t < TRAIN; t++) { const x = feats(t); for (let i = 0; i < k; i++) { b[i] += x[i] * D.d[t]; for (let j = 0; j < k; j++) A[i][j] += x[i] * x[j]; } }
      for (let i = 0; i < k; i++) A[i][i] += 1e-3;
      const w = solve(A, b);
      for (let t = TRAIN; t < N; t++) { const x = feats(t); f.push(x.reduce((a, xi, i) => a + xi * w[i], 0)); }
    } else if (v.m === 'naive') { for (let t = TRAIN; t < N; t++) f.push(D.d[t - 1]); }
    else if (v.m === 'ma') { const n = +v.n; for (let t = TRAIN; t < N; t++) { let s = 0; for (let i = 1; i <= n; i++) s += D.d[t - i]; f.push(s / n); } }
    else { const a = +v.a; let l = D.d[0]; for (let t = 1; t < N; t++) { if (t >= TRAIN) f.push(l); l = a * D.d[t] + (1 - a) * l; } }
    return f;
  }
  const controls = [
    { id: 'm', label: 'Forecasting method', options: [['naive', 'Naive: next week = this week'], ['ma', 'Moving average'], ['ses', 'Exponential smoothing'], ['ml', 'Machine learning (regression on drivers)']], value: 'naive' },
    { id: 'n', label: 'Moving average window (for moving average only)', options: [['2', '2 weeks'], ['4', '4 weeks'], ['8', '8 weeks'], ['13', '13 weeks']], value: '4' },
    { id: 'a', label: 'Smoothing constant alpha (for exponential smoothing only)', options: [['0.1', '0.1'], ['0.3', '0.3'], ['0.5', '0.5'], ['0.8', '0.8']], value: '0.3' },
    { id: 'f', label: 'Drivers the ML model can use', options: [['none', 'Only trend and last week'], ['t', '+ IMD temperature forecast'], ['tf', '+ temperature and festival calendar'], ['tfp', '+ temperature, festivals and planned promotions']], value: 'none' },
    { id: 'h', label: 'Weeks of history the ML model learns from', options: [['26', '26 weeks'], ['52', '52 weeks'], ['103', '2 years']], value: '26' }];
  function model(v, c) {
    const D = c.D || (c.D = makeData(c.seed, c));
    const f = forecast(v, D); const act = D.d.slice(TRAIN);
    let ape = 0, bias = 0; act.forEach((a, i) => { ape += Math.abs(a - f[i]) / a; bias += f[i] - a; });
    const mape = 100 * ape / TEST; bias /= TEST;
    const missF = act.map((a, i) => D.fe[TRAIN + i] ? Math.abs(a - f[i]) : 0).reduce((x, y) => x + y, 0);
    return { metric: mape, kpis: [['Forecast error (MAPE)', mape.toFixed(1) + '%'], ['Bias (cases a week)', (bias >= 0 ? '+' : '') + Math.round(bias)], ['Method', { naive: 'Naive', ma: 'Moving average', ses: 'Exponential smoothing', ml: 'Machine learning' }[v.m]], ['Error in festival weeks', Math.round(missF) + ' cases']],
      chart: { type: 'line', labels: act.map((_, i) => 'W' + (i + 1)), y: 'Cases a week', series: [{ name: 'Actual demand', data: act }, { name: 'Your forecast', data: f.map(Math.round), dash: [6, 4] }] },
      note: c.note };
  }
  const BASE = { seed: 20261, base: 1000, trend: 2, heat: 45, festLift: 320, promoLift: 260, promoRate: 0.12, noise: 55, festWeeks: [2, 11, 33, 44], note: 'Data: weekly demand for a soft drink at a Hyderabad distributor, two years of history and the next 26 weeks to forecast. Demand rises with heat, festivals (Sankranti, Holi, Ganesh Chaturthi, Diwali) and promotions. Numbers are generated for the game.' };

  SIMKIT.run({
    id: 'dt-m2-ai', course: 'DT 25MBADSE456', courseKey: 'dt', module: 'M2', co: 'CO2', icon: '🤖', bloom: 'L3 to L4', minutes: 45,
    title: 'AI Forecast Duel', tagline: 'Pit a machine learning model against naive and smoothing forecasts on two years of real-world-style soft drink demand.',
    concept: {
      idea: { title: 'AI beats simple methods only when it learns the real drivers.', html: `<p class="muted">Forecasting methods range from <b style="color:var(--ink)">naive</b> (next week equals this week) and <b style="color:var(--ink)">moving averages</b> to <b style="color:var(--ink)">exponential smoothing</b> and <b style="color:var(--ink)">machine learning</b>. The large M4 and M5 forecasting competitions (Makridakis and colleagues; the M5 used Walmart sales data) found that well-built ML and combined methods can win, but simple methods are hard to beat when data is short or drivers are missing.</p>
        <p class="muted" style="margin-top:12px">ML helps when demand depends on <b style="color:var(--ink)">known drivers</b> such as temperature, festivals, prices and promotions, and when there is enough history to learn them. Always compare an AI model with a simple benchmark on data it has not seen. Watch both <b style="color:var(--ink)">accuracy</b> (MAPE) and <b style="color:var(--ink)">bias</b> (consistent over- or under-forecasting).</p>` },
      formula: { kicker: 'Accuracy and bias', f: 'MAPE = average of |Actual - Forecast| ÷ Actual × 100\nBias = average of (Forecast - Actual)', note: 'Test on weeks the model never saw during training. Good accuracy on training data proves little.' },
      terms: [['MAPE', 'mean absolute percentage error'], ['Bias', 'systematic over- or under-forecasting'], ['Feature (driver)', 'an input the model uses, such as temperature or a promotion flag'], ['Overfitting', 'learning noise in the training data, so the model does worse on new data'], ['Holdout test', 'data kept aside to check the model fairly']],
      cases: [['M5 competition', 'Used Walmart\'s hierarchical sales data; tree-based ML methods did well when they used calendar and price drivers.'],
        ['Indian FMCG', 'Beverage and ice cream makers in India plan around summer heat and festivals, which drive large demand swings.'],
        ['IMD forecasts', 'India Meteorological Department forecasts can be used as an input for weather-sensitive demand.'],
        ['Retail AI', 'Large retailers use ML to forecast store-item demand with promotions and local events.'],
        ['Quick commerce', 'Dark-store operators forecast demand by hour and neighbourhood for fresh items.'],
        ['Human judgement', 'Planners still add knowledge of one-off events that the data does not contain.']],
      sources: 'Makridakis, Spiliotis and Assimakopoulos on the M4 and M5 competitions; Hyndman and Athanasopoulos, Forecasting: Principles and Practice',
      extra: [{ kicker: 'When to use which', title: 'Matching method to data', cols: 2, items: [['Naive', 'A benchmark every model must beat'], ['Moving average', 'Stable demand with no trend or season'], ['Exponential smoothing', 'Level changes slowly; alpha sets how fast it reacts'], ['Machine learning', 'Enough history and known drivers such as weather and promotions']] }]
    },
    quiz: [
      { q: 'Actual 100, forecast 90. What is the absolute percentage error?', o: ['10 percent', '11 percent', '90 percent', '1 percent'], a: 0 },
      { q: 'A forecast is too high every week. What is the problem called?', o: ['Positive bias', 'Overfitting', 'Seasonality', 'Noise'], a: 0 },
      { q: 'Why test an AI model on weeks it has not seen?', o: ['To check it works on new data, not just memorised history', 'Because training is expensive', 'To increase MAPE', 'Regulators require it'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Is it a useful driver?', bloom: 'L2', pick: 10, panel: 'Would this feature help forecast soft drink demand?',
        brief: 'A data scientist lists possible inputs for the soft drink model. Which are useful, known in advance drivers, and which are risky or useless?',
        buckets: [{ id: 'u', label: 'Useful driver' }, { id: 'x', label: 'Risky or useless' }],
        items: [{ t: 'IMD temperature forecast for next week', b: 'u', why: 'Heat drives demand and is forecast in advance.' },
          { t: 'Festival calendar', b: 'u', why: 'Known in advance and drives spikes.' },
          { t: 'Planned promotion dates', b: 'u', why: 'Set by the company, so known ahead.' },
          { t: 'Next week\'s actual sales', b: 'x', why: 'Not known when you forecast: data leakage.' },
          { t: 'Share price of the bottler', b: 'x', why: 'No causal link to weekly demand.' },
          { t: 'School holiday calendar', b: 'u', why: 'Changes consumption patterns.' },
          { t: 'Cricket match schedule (IPL)', b: 'u', why: 'Big matches can lift beverage demand.' },
          { t: 'Colour of the delivery trucks', b: 'x', why: 'Irrelevant.' },
          { t: 'Retail price changes', b: 'u', why: 'Price affects volume.' },
          { t: 'A random ID number of each order', b: 'x', why: 'Pure noise that invites overfitting.' },
          { t: 'Total sales reported after month end', b: 'x', why: 'Arrives too late to use.' },
          { t: 'Monsoon onset forecast', b: 'u', why: 'Rain cuts demand for cold drinks.' }],
        debriefTitle: 'Drivers must be causal and available in time', debrief: 'A good feature affects demand and is known at the time you forecast. Using future data by mistake (leakage) makes a model look great in testing and fail in use.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Win the duel', bloom: 'L4', panel: 'Your forecasting setup', goal: 'min', sharp: 2, metricName: 'MAPE (%)', metricDp: 1,
        brief: 'Forecast the next 26 weeks for a Hyderabad soft drink distributor. Every forecast here is computed for real on the data. Try the naive benchmark first, then smoothing, then an ML model with different drivers and history.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Drivers and history make AI win', debrief: 'With only trend and last week, the ML model barely beats simple methods. Adding temperature, festivals and promotions, and training on at least a year of history so it sees a full summer, cuts error sharply. Note how a model with too few drivers and short history can be worse than the naive benchmark.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Putting the model to work', bloom: 'L5',
        brief: 'The ML model now runs every Monday. Four decisions follow.',
        start: { acc: 60, trust: 50, risk: 40 },
        kpis: [{ key: 'acc', label: 'Forecast accuracy', suffix: '%' }, { key: 'trust', label: 'Planner trust', suffix: '%' }, { key: 'risk', label: 'Model risk', suffix: '%' }],
        rounds: [
          { title: 'Benchmark', text: 'IT wants to drop the naive benchmark from reports.', options: [
            { t: 'Keep it, and report the model\'s value added over it', fx: { trust: 10, risk: -8 }, note: 'Forecast value added shows whether the model earns its cost.' },
            { t: 'Drop it to keep reports simple', fx: { risk: 8 }, note: 'Without a benchmark, nobody knows if the model still adds value.' }] },
          { title: 'Planner override', text: 'Planners want to adjust forecasts for a new store launch.', options: [
            { t: 'Allow overrides with a reason code and track their accuracy', fx: { acc: 6, trust: 10 }, note: 'Human knowledge of one-off events helps; tracking shows when it does.' },
            { t: 'Ban all overrides', fx: { trust: -12, acc: -3 }, note: 'The model cannot know about events not in its data.' }] },
          { title: 'Drift', text: 'A new competitor launches and errors rise for 4 weeks.', options: [
            { t: 'Monitor error weekly and retrain with new drivers', fx: { acc: 8, risk: -6 }, note: 'Models drift when the world changes.' },
            { t: 'Wait for the annual review', fx: { acc: -8, risk: 10 }, note: 'Errors pile up for months.' }] },
          { title: 'Explainability', text: 'Sales asks why the forecast jumped 30 percent.', options: [
            { t: 'Show the drivers: heatwave forecast plus Holi week', fx: { trust: 12 }, note: 'Explaining the drivers builds trust and catches errors.' },
            { t: 'Say "the AI decided"', fx: { trust: -10 }, note: 'Black boxes lose users.' }] }],
        score: (s) => 0.4 * Math.min(100, s.acc) + 0.35 * s.trust + 0.25 * (100 - s.risk),
        summary: (s) => 'Accuracy ' + s.acc + '%, planner trust ' + s.trust + '%, model risk ' + s.risk + '%.',
        debriefTitle: 'AI forecasting is a process, not a product', debrief: 'Benchmarks, tracked overrides, drift monitoring and explanations keep an AI forecast useful and trusted.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your data', minutes: 10, bloom: 'L5', panel: 'Your forecasting setup', goal: 'min', sharp: 2, metricName: 'MAPE (%)', metricDp: 1,
      brief: 'Your team code generates a different product with its own sensitivity to heat, festivals, promotions and noise. Find the most accurate setup within 10 minutes.',
      controls, model,
      setup: (r) => ({ seed: Math.floor(r() * 1e9), base: Math.round(600 + r() * 900), trend: +(r() * 4 - 1).toFixed(1), heat: Math.round(r() * 70), festLift: Math.round(80 + r() * 400), promoLift: Math.round(80 + r() * 350), promoRate: +(0.05 + r() * 0.15).toFixed(2), noise: Math.round(35 + r() * 70), festWeeks: [2, 11, 33, 44], note: 'Your product\'s drivers differ. Test the benchmark first, then see which drivers really help.' }),
      debrief: 'For some products the drivers are weak and simple methods win. The discipline is the same: benchmark, add drivers that matter, test on unseen weeks.' },
    reflect: { title: 'When should a firm trust AI forecasts?', prompts: ['Which setup won your duel in Mission 2, and by how much over the naive benchmark?', 'Explain why the ML model needed drivers and enough history to win.', 'Pick a product sold in India with strong drivers (ice cream, umbrellas, crackers, school bags). Name three drivers and how you would test an AI forecast for it.'],
      rubric: [['Forecasting concepts', 'Correct use of MAPE, bias, drivers and holdout', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific product, drivers and test', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 3 turns to strategy. Which digital projects should you fund?' }
  });
})();
