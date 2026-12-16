// @page bs-multireg statistics/multiple-regression-builder Multiple Regression Model Builder
(function () {
  const V = [['age', 'Age (years)'], ['km', 'Kilometres driven (thousand)'], ['dsl', 'Diesel (1 = yes)'], ['prem', 'Premium brand (1 = yes)'], ['reg', 'Years since registration'], ['col', 'Colour code (1 to 9)'], ['rate', 'Seller app rating']];
  const controls = V.map(([id, l], i) => ({ id, label: 'Include: ' + l, options: [['1', 'Yes'], ['0', 'No']], value: '1' }));
  function rng(seed) { let s = seed; const u = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; return { u, z: () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()) }; }
  function data(c, seed, n) {
    const R = rng(seed), rows = [];
    for (let i = 0; i < n; i++) {
      const age = 1 + R.u() * 9, km = Math.max(5, age * 10 + R.z() * 25), dsl = R.u() < 0.4 ? 1 : 0, prem = R.u() < 0.3 ? 1 : 0;
      const reg = age + R.z() * 0.3, col = 1 + Math.floor(R.u() * 9), rate = 3 + R.u() * 2;
      const y = c.b0 + c.b[0] * age + c.b[1] * km + c.b[2] * dsl + c.b[3] * prem + R.z() * c.sd;
      rows.push({ x: { age, km, dsl, prem, reg, col, rate }, y });
    }
    return rows;
  }
  function inv(A) { const n = A.length, M = A.map((r, i) => r.concat(A.map((_, j) => (i === j ? 1 : 0)))); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i]; if (Math.abs(d) < 1e-12) return null; for (let j = 0; j < 2 * n; j++) M[i][j] /= d; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i]; for (let j = 0; j < 2 * n; j++) M[k][j] -= f * M[i][j]; } } return M.map(r => r.slice(n)); }
  function fit(rows, keys) {
    const X = rows.map(r => [1].concat(keys.map(k => r.x[k]))), y = rows.map(r => r.y), p = X[0].length;
    const XtX = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0)));
    const Xty = Array.from({ length: p }, (_, i) => X.reduce((s, r, k) => s + r[i] * y[k], 0));
    const I = inv(XtX); if (!I) return null;
    const b = I.map(r => r.reduce((s, v, j) => s + v * Xty[j], 0));
    const yh = X.map(r => r.reduce((s, v, j) => s + v * b[j], 0)), ym = y.reduce((s, v) => s + v, 0) / y.length;
    const sse = y.reduce((s, v, i) => s + (v - yh[i]) ** 2, 0), sst = y.reduce((s, v) => s + (v - ym) ** 2, 0), n = y.length;
    const mse = sse / Math.max(1, n - p), se = I.map((r, i) => Math.sqrt(Math.max(0, r[i] * mse)));
    return { b, se, r2: 1 - sse / sst, adj: 1 - (sse / (n - p)) / (sst / (n - 1)) };
  }
  function vif(rows, keys) { if (keys.length < 2) return 1; let m = 1; keys.forEach(k => { const o = keys.filter(z => z !== k); const f = fit(rows.map(r => ({ x: r.x, y: r.x[k] })), o); if (f) m = Math.max(m, 1 / Math.max(1e-6, 1 - f.r2)); }); return m; }
  function model(v, c) {
    const keys = V.map(x => x[0]).filter(k => v[k] == 1);
    const f = fit(c.train, keys);
    const pred = (r) => f.b[0] + keys.reduce((s, k, j) => s + f.b[j + 1] * r.x[k], 0);
    const rmse = Math.sqrt(c.test.reduce((s, r) => s + (r.y - pred(r)) ** 2, 0) / c.test.length);
    const vf = vif(c.train, keys);
    return { metric: rmse,
      kpis: [['Error on new cars (RMSE, INR lakh)', rmse.toFixed(3)], ['R² / adjusted R² on the fitting data', f.r2.toFixed(3) + ' / ' + f.adj.toFixed(3)], ['Largest VIF', vf > 99 ? '99+' : vf.toFixed(1)], ['Variables in the model', keys.length]],
      chart: { type: 'bar', labels: keys.length ? keys.map(k => V.find(x => x[0] === k)[1].split(' (')[0]) : ['none'], y: '|t| statistic', series: [{ name: '|t| (above about 2 is significant)', data: keys.length ? keys.map((k, j) => +Math.abs(f.b[j + 1] / f.se[j + 1]).toFixed(2)) : [0] }] },
      note: 'Fitted on ' + c.train.length + ' past sales, then tested on ' + c.test.length + ' new listings. R² always rises when you add a variable; error on new cars does not. ' + c.note };
  }
  const mk = (b0, b, sd, seed) => { const c = { b0, b, sd }; c.train = data(c, seed, 24); c.test = data(c, seed + 99, 1500); return c; };
  const BASE = Object.assign(mk(9, [-0.7, -0.015, 0.6, 1.8], 0.8, 51), { note: 'Case: a used-car platform pricing hatchbacks. Data are simulated for teaching.' });

  SIMKIT.run({
    id: 'bs-multireg', course: 'BS', courseKey: 'bs', module: 'M6', co: '', icon: '🚗', bloom: 'L4 to L5', minutes: 40,
    title: 'Multiple Regression Model Builder', tagline: 'Choose which variables to put in a used-car price model so it predicts new cars well.',
    concept: {
      idea: { title: 'More variables is not a better model.', html: `<p class="muted"><b style="color:var(--ink)">Multiple regression</b> predicts y from several x variables at once. Each coefficient is the change in y for one unit of that x, <b style="color:var(--ink)">holding the others constant</b>. A t test on each coefficient asks whether that variable adds anything once the others are in.</p>
        <p class="muted" style="margin-top:12px">R² never falls when you add a variable, even pure noise. <b style="color:var(--ink)">Adjusted R²</b> charges for each extra variable. Two variables that carry the same information cause <b style="color:var(--ink)">multicollinearity</b>: coefficients become unstable, and the <b style="color:var(--ink)">variance inflation factor (VIF)</b> rises above 5 or 10. The real test of a model is how well it predicts data it has not seen. Good model building keeps variables with a clear reason and real predictive value, and drops the rest.</p>` },
      formula: { kicker: 'Multiple regression', f: 'ŷ = b₀ + b₁x₁ + b₂x₂ + … + bₖxₖ\nAdjusted R² = 1 - (1 - R²)(n - 1) ÷ (n - k - 1)\nVIFⱼ = 1 ÷ (1 - Rⱼ²)', note: 'Rⱼ² is from regressing xⱼ on the other x variables.' },
      terms: [['Partial coefficient', 'effect of one x holding the others fixed'], ['Dummy variable', 'a 0 or 1 variable for a category'], ['Adjusted R²', 'R² with a penalty for extra variables'], ['Multicollinearity', 'x variables that move together'], ['Overfitting', 'fitting noise in the sample, which hurts prediction']],
      cases: [['Used-car platforms', 'Indian used-car sites price cars from age, kilometres, fuel and brand.'],
        ['Real estate', 'Hedonic price models for flats use area, floor, locality and age.'],
        ['HR analytics', 'Salary models with experience, education and role.'],
        ['Marketing mix', 'Sales on price, advertising and distribution together.'],
        ['Credit', 'Loan amounts modelled on income and obligations.'],
        ['Energy', 'Power demand on temperature, day type and holidays.']],
      sources: 'Levine, Stephan and Szabat, Statistics for Managers Using Microsoft Excel, Chapter 14 Introduction to Multiple Regression and Chapter 15 Multiple Regression Model Building; Translating Statistics to Make Decisions'
    },
    quiz: [
      { q: 'You add a column of random numbers to a regression. R² will...', o: ['Rise slightly or stay the same', 'Fall', 'Become zero', 'Become negative'], a: 0 },
      { q: '"Age" and "years since registration" are almost the same. Including both causes...', o: ['High VIF and unstable coefficients', 'A better model', 'A lower R²', 'Nothing'], a: 0 },
      { q: 'The coefficient of "diesel = 1" is 0.6. It means...', o: ['Diesel cars sell for about INR 0.6 lakh more, other things equal', 'Diesel causes 60% of price', 'Diesel cars are 0.6 years older', 'Nothing'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Keep or drop?', bloom: 'L3', pick: 10, panel: 'Your call on this variable',
        brief: 'You are building a used-car price model. Keep or drop each candidate variable?',
        buckets: [{ id: 'k', label: 'Keep (sound reason and real effect)' }, { id: 'd', label: 'Drop (noise, duplicate or leak)' }],
        items: [{ t: 'Age of the car', b: 'k', why: 'Main driver of depreciation.' },
          { t: 'Kilometres driven', b: 'k', why: 'Wear and tear.' },
          { t: 'Years since registration, when age is already in', b: 'd', why: 'Duplicate: high VIF.' },
          { t: 'Colour code 1 to 9 as a number', b: 'd', why: 'No order and no reason.' },
          { t: 'Premium brand dummy', b: 'k', why: 'Brand value.' },
          { t: 'Fuel type dummy', b: 'k', why: 'Diesel and petrol price differently.' },
          { t: 'The final sale price of the same car', b: 'd', why: 'That is the answer: data leakage.' },
          { t: 'Seller\'s app rating, with t = 0.4', b: 'd', why: 'No real effect.' },
          { t: 'Number of owners', b: 'k', why: 'Buyers pay less for many owners.' },
          { t: 'Listing ID number', b: 'd', why: 'Pure label.' },
          { t: 'Accident history flag', b: 'k', why: 'Strong price effect.' },
          { t: 'Day of the week the listing was viewed', b: 'd', why: 'No reason to matter.' }],
        debriefTitle: 'Theory first, then evidence', debrief: 'Keep variables with a clear reason and real effect. Drop duplicates, labels, noise and anything that leaks the answer.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Build the pricing model', bloom: 'L5', panel: 'Which variables go in?', goal: 'min', sharp: 4, metricName: 'error on new cars (RMSE)', metricDp: 3, chart: true,
        brief: 'The analyst put all seven variables in because that gives the highest R². The platform cares about pricing new listings well. Choose the variables that give the smallest error on new cars.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Predict new data, not old data', debrief: 'The best model uses age, kilometres, diesel and premium brand only. Adding years since registration duplicates age (VIF far above 10), and colour and rating are noise. All seven give the highest R² on the 24 past sales (0.96 against 0.95), but the error on new cars rises from about INR 0.81 lakh to 1.10 lakh.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Using the model', bloom: 'L5',
        brief: 'Four decisions as the model goes live.',
        start: { rigour: 50, risk: 50, value: 50 },
        kpis: [{ key: 'rigour', label: 'Rigour', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'value', label: 'Value index' }],
        rounds: [
          { title: 'Residual check', text: 'Residuals fan out for older cars.', options: [
            { t: 'Try log of price; check residual plots before trusting t tests', fx: { rigour: 12 }, note: 'Unequal variance breaks the standard errors.' },
            { t: 'Ignore the plot', fx: { rigour: -8 }, note: 'Assumptions matter.' }] },
          { title: 'Extrapolation', text: 'A 15-year-old car is listed; data go up to 10 years.', options: [
            { t: 'Flag it for manual pricing: outside the data range', fx: { risk: -10 }, note: 'Lines may not hold beyond the data.' },
            { t: 'Use the model anyway', fx: { risk: 10 }, note: 'Price could be negative.' }] },
          { title: 'Interaction', text: 'Diesel cars may lose value faster with kilometres.', options: [
            { t: 'Test an interaction term diesel × km', fx: { rigour: 8, value: 6 }, note: 'Effects can depend on each other.' },
            { t: 'Add ten more variables instead', fx: { value: -6 }, note: 'Overfitting.' }] },
          { title: 'Explaining a price', text: 'A seller asks why the offer is low.', options: [
            { t: 'Show the main drivers: age, km, fuel, brand', fx: { value: 8, risk: -4 }, note: 'A lean model is easy to explain.' },
            { t: 'Say "the algorithm decided"', fx: { risk: 8 }, note: 'Erodes trust.' }] }],
        score: (s) => 0.4 * Math.min(100, s.rigour) + 0.3 * (100 - s.risk) + 0.3 * Math.min(100, s.value),
        summary: (s) => 'Rigour ' + s.rigour + '%, risk ' + s.risk + '%, value ' + s.value + '.',
        debriefTitle: 'Simple, checked, explainable', debrief: 'Check residuals, stay inside the data, test interactions with a reason and keep the model explainable.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your market, your data', minutes: 10, bloom: 'L5', panel: 'Which variables go in?', goal: 'min', sharp: 4, metricName: 'error on new cars (RMSE)', metricDp: 3,
      brief: 'Your team code changes the market and the sample. One of the "real" variables may not matter here. Build the best model in 10 minutes.',
      controls, model,
      setup: (r) => { const b = [-(0.4 + r() * 0.6), -(0.005 + r() * 0.02), r() < 0.5 ? +(0.4 + r() * 0.6).toFixed(2) : 0, +(1 + r() * 1.5).toFixed(2)]; return Object.assign(mk(+(8 + r() * 3).toFixed(1), b, +(0.6 + r() * 0.5).toFixed(2), 1000 + Math.floor(r() * 9000)), { note: 'Check the t statistics and VIF before you decide.' }); },
      debrief: 'Keep variables with large |t| and a reason, drop duplicates and noise, and judge by error on new data.' },
    reflect: { title: 'Building a model', prompts: ['Which variables did you keep in Mission 2, and what happened to R² and to the error on new cars?', 'Explain multicollinearity using age and years since registration.', 'Pick a number your organisation predicts. Which three variables would you start with, and why?'],
      rubric: [['Concepts', 'Correct use of adjusted R², VIF and validation', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Logistic Regression Credit Scoring.' }
  });
})();
