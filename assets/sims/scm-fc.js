// @page scm-fc scm/forecasting-studio Forecasting Studio
(function () {
  const TR = 36, TE = 12, N = TR + TE;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function mul(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function data(c) {
    if (c.D) return c.D;
    const r = mul(c.seed), g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
    const d = []; for (let t = 0; t < N; t++) d.push(Math.max(10, Math.round((c.base + c.trend * t) * c.season[t % 12] * (1 + c.noise * g()))));
    return (c.D = d);
  }
  function fcast(v, d) {
    const f = [], a = +v.a, b = +v.b;
    if (v.m === 'naive') for (let t = TR; t < N; t++) f.push(d[t - 1]);
    else if (v.m === 'ma') { const n = +v.n; for (let t = TR; t < N; t++) { let s = 0; for (let i = 1; i <= n; i++) s += d[t - i]; f.push(s / n); } }
    else if (v.m === 'ses') { let L = d[0]; for (let t = 1; t < N; t++) { if (t >= TR) f.push(L); L = a * d[t] + (1 - a) * L; } }
    else {
      // seasonal indices from the training years (ratio to the yearly average), used by the seasonal method
      const S = Array(12).fill(1);
      if (v.m === 'winters') { for (let m = 0; m < 12; m++) { let s = 0; for (let y = 0; y < TR / 12; y++) { const yr = d.slice(y * 12, y * 12 + 12); s += d[y * 12 + m] / (yr.reduce((x, z) => x + z, 0) / 12); } S[m] = s / (TR / 12); } }
      let L = d[0] / S[0], T = (d[12] / S[0] - d[0] / S[0]) / 12;
      for (let t = 1; t < N; t++) { if (t >= TR) f.push((L + T) * S[t % 12]); const Lp = L; L = a * d[t] / S[t % 12] + (1 - a) * (L + T); T = b * (L - Lp) + (1 - b) * T; }
    }
    return f;
  }
  const controls = [
    { id: 'm', label: 'Method', options: [['naive', 'Naive: next month = this month'], ['ma', 'Moving average'], ['ses', 'Simple exponential smoothing'], ['holt', 'Holt: smoothing with trend'], ['winters', 'Trend and seasonality (Holt with seasonal indices)']], value: 'ma' },
    { id: 'n', label: 'Moving average window (moving average only)', options: [['3', '3 months'], ['6', '6 months'], ['12', '12 months']], value: '12' },
    { id: 'a', label: 'Alpha: weight on the latest data (smoothing methods)', options: [['0.1', '0.1'], ['0.2', '0.2'], ['0.4', '0.4'], ['0.7', '0.7']], value: '0.7' },
    { id: 'b', label: 'Beta: weight on the latest trend (Holt and seasonal)', options: [['0.05', '0.05'], ['0.1', '0.1'], ['0.3', '0.3']], value: '0.3' }];
  function model(v, c) {
    const d = data(c), f = fcast(v, d), act = d.slice(TR);
    let ape = 0, abs = 0, err = 0;
    act.forEach((x, i) => { const e = x - f[i]; ape += Math.abs(e) / x; abs += Math.abs(e); err += e; });
    const mape = 100 * ape / TE, mad = abs / TE, ts = mad ? err / mad : 0;
    return { metric: mape, kpis: [['MAPE', mape.toFixed(1) + '%'], ['MAD', Math.round(mad) + ' units'], ['Tracking signal', ts.toFixed(1) + (Math.abs(ts) > 4 ? ' (biased!)' : ' (in control)')], ['Bias per month', (err / TE >= 0 ? 'Under-forecast by ' : 'Over-forecast by ') + Math.abs(Math.round(err / TE))]],
      chart: { type: 'line', labels: act.map((_, i) => MON[(TR + i) % 12]), y: 'Units', series: [{ name: 'Actual demand (year 4)', data: act }, { name: 'Your forecast', data: f.map(Math.round), dash: [6, 4] }] },
      note: 'Forecasts are one month ahead and computed live on three years of history. ' + c.note };
  }
  const SEAS = [0.75, 0.85, 1.15, 1.55, 1.7, 1.25, 0.85, 0.75, 0.75, 0.8, 0.8, 0.8];
  const BASE = { seed: 7731, base: 3000, trend: 25, season: SEAS, noise: 0.06, note: 'Data: monthly sales of room air conditioners at a Hyderabad distributor. Sales peak in April and May and grow about 10 percent a year. Numbers are generated for the game.' };

  SIMKIT.run({
    id: 'scm-fc', course: 'SCM', courseKey: 'scm', module: 'M3', co: '', icon: '🔮', bloom: 'L3 to L4', minutes: 45,
    title: 'Forecasting Studio', tagline: 'Forecast a year of air-conditioner sales with moving averages, smoothing, trend and seasonality, and judge each method by error and bias.',
    concept: {
      idea: { title: 'Every forecast is wrong. Good forecasts are less wrong and not biased.', html: `<p class="muted">Demand has components: a <b style="color:var(--ink)">level</b>, a <b style="color:var(--ink)">trend</b>, <b style="color:var(--ink)">seasonality</b> and random noise. Time-series methods estimate these from history. A <b style="color:var(--ink)">moving average</b> smooths noise but lags trends. <b style="color:var(--ink)">Exponential smoothing</b> weights recent data more. <b style="color:var(--ink)">Holt's method</b> adds a trend, and <b style="color:var(--ink)">Winters'</b> approach adds seasonal indices.</p>
        <p class="muted" style="margin-top:12px">Judge forecasts on data they have not seen. <b style="color:var(--ink)">MAD</b> and <b style="color:var(--ink)">MAPE</b> measure the size of errors. The <b style="color:var(--ink)">tracking signal</b> (sum of errors ÷ MAD) reveals bias: values beyond about ±4 mean the forecast keeps missing in one direction. Bias is often worse than random error, because it builds stockouts or excess stock month after month.</p>` },
      formula: { kicker: 'Key formulas', f: 'Exponential smoothing: Fₜ₊₁ = α × Dₜ + (1 - α) × Fₜ\nMAPE = average of |Dₜ - Fₜ| ÷ Dₜ × 100\nTracking signal = Σ(Dₜ - Fₜ) ÷ MAD', note: 'A higher α reacts faster to change but also to noise. Seasonal indices show how far each month sits above or below the yearly average.' },
      terms: [['Level', 'the underlying average demand'], ['Trend', 'steady growth or decline over time'], ['Seasonal index', 'a month\'s demand divided by the average month'], ['MAD', 'mean absolute deviation of forecast errors'], ['Tracking signal', 'running sum of errors divided by MAD; flags bias']],
      cases: [['Air conditioners in India', 'Sales of room ACs are strongly seasonal, peaking before and during the Indian summer, and makers plan production months ahead.'],
        ['Ice cream and beverages', 'FMCG firms adjust forecasts for heat, festivals and IPL season.'],
        ['Walmart M5 data', 'The M5 forecasting competition used Walmart store data with strong calendar effects.'],
        ['Fertiliser', 'Demand follows the kharif and rabi sowing seasons and monsoon rainfall.'],
        ['Hospitals', 'Patient arrivals show weekly and seasonal patterns such as dengue season.'],
        ['Power utilities', 'Electricity demand forecasts use temperature and time-of-day patterns.']],
      sources: 'Chopra and Meindl, chapter on demand forecasting; Hyndman and Athanasopoulos, Forecasting: Principles and Practice; Stevenson, Operations Management, forecasting chapter',
      extra: [{ kicker: 'Choosing a method', title: 'Match the method to the pattern', cols: 2, items: [['Flat, noisy demand', 'Moving average or simple smoothing'], ['Steady growth', 'Holt (trend-adjusted smoothing)'], ['Repeating seasons', 'Seasonal indices with trend (Winters)'], ['Known drivers', 'Regression or causal models']] }]
    },
    quiz: [
      { q: 'Last forecast 100, actual demand 120, α = 0.2. What is the next forecast?', o: ['104', '120', '110', '96'], a: 0 },
      { q: 'A tracking signal of +6 means the forecast has been...', o: ['Consistently too low', 'Consistently too high', 'Perfect', 'Random'], a: 0 },
      { q: 'Which method handles a strong yearly season best?', o: ['Trend with seasonal indices', 'Naive', 'A 3-month moving average', 'Simple exponential smoothing'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which component?', bloom: 'L2', pick: 10, panel: 'Which demand component is described?',
        brief: 'Classify each pattern as level, trend, seasonality or random noise.',
        buckets: [{ id: 't', label: 'Trend' }, { id: 's', label: 'Seasonality' }, { id: 'n', label: 'Random noise' }, { id: 'l', label: 'Level shift' }],
        items: [{ t: 'AC sales jump every April and May', b: 's', why: 'Repeats each year.' },
          { t: 'Online grocery orders grow every year', b: 't', why: 'Steady growth.' },
          { t: 'A truck strike causes one odd week', b: 'n', why: 'One-off, unpredictable.' },
          { t: 'Umbrella sales peak in the monsoon', b: 's', why: 'Yearly pattern.' },
          { t: 'A new competitor permanently halves sales from March', b: 'l', why: 'The base level changes once.' },
          { t: 'Sweets sales rise every Diwali', b: 's', why: 'Festival season.' },
          { t: 'Daily sales vary a little for no clear reason', b: 'n', why: 'Noise.' },
          { t: 'EV two-wheeler sales rise each quarter', b: 't', why: 'Growth trend.' },
          { t: 'A brand moves to a new, larger store and sales rise permanently', b: 'l', why: 'Step change.' },
          { t: 'School stationery peaks in June', b: 's', why: 'School season.' },
          { t: 'A one-day server crash cuts online orders', b: 'n', why: 'Random event.' },
          { t: 'Landline phone sales decline year after year', b: 't', why: 'Downward trend.' }],
        debriefTitle: 'Decompose before you forecast', debrief: 'Separating level, trend and season tells you which method fits. Noise cannot be forecast; it is what safety stock is for.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Forecast next year\'s AC sales', bloom: 'L4', panel: 'Your forecasting method', goal: 'min', sharp: 1.5, metricName: 'MAPE (%)', metricDp: 1,
        brief: 'You have three years of monthly sales. The planner uses a 12-month moving average. Try each method and its settings, and judge them by MAPE and the tracking signal on year 4.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Season and trend must be modelled', debrief: 'Only the method with seasonal indices and a trend follows the April-May peak. Moving averages and simple smoothing lag every season, so their monthly errors are large even though they roughly cancel over the year. Small alpha and beta values work best on this steady data.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'From forecast to plan', bloom: 'L5',
        brief: 'Your forecast is ready. Four decisions follow.',
        start: { acc: 60, trust: 50, bias: 40 },
        kpis: [{ key: 'acc', label: 'Forecast accuracy', suffix: '%' }, { key: 'trust', label: 'Sales and ops trust', suffix: '%' }, { key: 'bias', label: 'Bias risk', suffix: '%' }],
        rounds: [
          { title: 'Sales targets', text: 'Sales wants the forecast to equal their target.', options: [
            { t: 'Keep the unbiased forecast; show the target separately', fx: { bias: -12, trust: 6 }, note: 'A forecast is a best estimate; a target is an ambition. Mixing them creates bias.' },
            { t: 'Raise the forecast to the target', fx: { bias: 15, acc: -6 }, note: 'Inflated forecasts build excess stock.' }] },
          { title: 'Heatwave', text: 'IMD predicts an early, severe summer.', options: [
            { t: 'Adjust March to May upward and record the reason', fx: { acc: 8, trust: 4 }, note: 'Judgement adds information the model lacks; recording it lets you learn.' },
            { t: 'Ignore it; trust the model', fx: { acc: -4 }, note: 'Models know only the past.' }] },
          { title: 'Monitoring', text: 'How will you watch performance?', options: [
            { t: 'Track MAPE and the tracking signal monthly, by product', fx: { bias: -8, acc: 4 }, note: 'Bias is caught early.' },
            { t: 'Review once a year', fx: { bias: 8 }, note: 'Problems run for months.' }] },
          { title: 'Level', text: 'Forecast at SKU or product-family level?', options: [
            { t: 'Forecast families, then split to SKUs with ratios', fx: { acc: 6 }, note: 'Aggregate forecasts are more accurate.' },
            { t: 'Forecast each of 400 SKUs separately', fx: { acc: -4, trust: -2 }, note: 'Very noisy at SKU level.' }] }],
        score: (s) => 0.45 * Math.min(100, s.acc) + 0.3 * s.trust + 0.25 * (100 - s.bias),
        summary: (s) => 'Accuracy ' + s.acc + '%, trust ' + s.trust + '%, bias risk ' + s.bias + '%.',
        debriefTitle: 'Forecasting is a process', debrief: 'Keep forecasts unbiased, add recorded judgement, monitor error and bias, and forecast at the level where accuracy is highest.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your pattern', minutes: 10, bloom: 'L5', panel: 'Your forecasting method', goal: 'min', sharp: 1.5, metricName: 'MAPE (%)', metricDp: 1,
      brief: 'Your team code generates a different product: its trend, season and noise all change. Find the most accurate method within 10 minutes.',
      controls, model,
      setup: (r) => { const amp = r() * 0.7; const peak = Math.floor(r() * 12); const season = Array.from({ length: 12 }, (_, m) => 1 + amp * Math.cos(2 * Math.PI * (m - peak) / 12)); const avg = season.reduce((a, b) => a + b, 0) / 12; return { seed: Math.floor(r() * 1e9), base: Math.round(800 + r() * 4000), trend: Math.round((r() * 2 - 0.5) * 40), season: season.map(x => x / avg), noise: +(0.03 + r() * 0.12).toFixed(3), note: 'Your product has its own pattern. Look at the chart before choosing.' }; },
      debrief: 'When the season is weak, simpler methods may win. When it is strong, seasonal indices are essential. Always judge on unseen data.' },
    reflect: { title: 'Which forecast would you trust?', prompts: ['Which method won in Mission 2, and what were its MAPE and tracking signal?', 'Why can a biased forecast be worse than a noisy one?', 'Pick a product with a season you know. Describe its pattern and the method you would use.'],
      rubric: [['Concepts', 'Correct use of components, MAPE and tracking signal', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific product and suitable method', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the S&OP Planning Room turns the forecast into a production plan.' }
  });
})();
