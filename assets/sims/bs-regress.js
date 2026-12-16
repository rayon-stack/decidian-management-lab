// @page bs-regress statistics/price-elasticity-regression Price Elasticity Regression
(function () {
  function data(c) {                                       // 24 weeks of price tests; two festival weeks have inflated demand
    let a = c.seed; const u = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < 5; i++) u();
    const rows = [];
    for (let w = 0; w < 24; w++) {
      const p = 45 + Math.round(u() * 10) * 5, fest = (w === 7 || w === 19);
      const q = c.A * Math.pow(p, -c.e) * Math.exp((u() - 0.5) * 0.24) * (fest ? 1.9 : 1);
      rows.push({ p, q, fest });
    }
    return rows;
  }
  function fit(xs, ys) { const n = xs.length, mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, y) => s + y, 0) / n; let sxy = 0, sxx = 0, syy = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2; }); const b = sxy / sxx; return { b, a: my - b * mx, r2: sxy * sxy / (sxx * syy) }; }
  const controls = [
    { id: 'mdl', label: 'Regression model', options: [['lin', 'Linear: Units = a + b × Price'], ['log', 'Log-log: ln(Units) = a + b × ln(Price), so b is the elasticity']], value: 'lin' },
    { id: 'clean', label: 'Data', options: [['all', 'Use all 24 weeks'], ['clean', 'Drop the 2 festival weeks (Diwali and a regional festival)']], value: 'all' },
    { id: 'p', label: 'Price to set (INR per litre pack)', min: 40, max: 110, step: 2, value: 70, grid: 36 }];
  function model(v, c) {
    const d = (c.d || (c.d = data(c))).filter(r => v.clean === 'all' || !r.fest);
    let pred, txt, r2, pStar;
    if (v.mdl === 'lin') { const f = fit(d.map(r => r.p), d.map(r => r.q)); pred = (p) => Math.max(0, f.a + f.b * p); r2 = f.r2; txt = 'Units = ' + f.a.toFixed(0) + ' ' + (f.b < 0 ? '- ' : '+ ') + Math.abs(f.b).toFixed(1) + ' × Price'; pStar = (-f.a / f.b + c.cost) / 2; }
    else { const f = fit(d.map(r => Math.log(r.p)), d.map(r => Math.log(r.q))); pred = (p) => Math.exp(f.a) * Math.pow(p, f.b); r2 = f.r2; txt = 'ln(Units) = ' + f.a.toFixed(2) + ' ' + (f.b < 0 ? '- ' : '+ ') + Math.abs(f.b).toFixed(2) + ' ln(Price);  elasticity ' + f.b.toFixed(2); pStar = f.b < -1 ? c.cost * f.b / (f.b + 1) : 999; }
    const trueQ = (p) => c.A * Math.pow(p, -c.e);
    const actual = (v.p - c.cost) * trueQ(v.p) / 1e5, projected = (v.p - c.cost) * pred(v.p) / 1e5;
    const ps = [45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95];
    return { metric: actual,
      kpis: [['Projected weekly profit from your model (INR lakh)', projected.toFixed(2)], ['Fitted model', txt], ['R²', r2.toFixed(2)], ['Price your model says is best', pStar < 500 ? 'INR ' + pStar.toFixed(0) : 'no maximum (demand too inelastic in this model)']],
      chart: { type: 'scatter', x: 'Price (INR)', y: 'Units sold per week', series: [{ name: 'Weekly data used', points: d.map(r => ({ x: r.p, y: Math.round(r.q) })) }, { name: 'Your model', points: ps.map(p => ({ x: p, y: Math.round(pred(p)) })), r: 2, line: true }] },
      note: 'Unit cost INR ' + c.cost + '. Weekly data come from planned price tests in 40 stores. Festival weeks had extra demand for reasons unrelated to price. Your score uses the real demand curve, which is revealed when you lock in. ' + c.note };
  }
  const BASE = { seed: 2024, A: 3000 * Math.pow(65, 2.8), e: 2.8, cost: 30, note: 'Case: a packaged fruit juice brand sold through a supermarket chain in Maharashtra. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-regress', course: 'BS', courseKey: 'bs', module: 'M5', co: '', icon: '📉', bloom: 'L3 to L5', minutes: 40,
    title: 'Price Elasticity Regression', tagline: 'Fit demand to price from weekly sales data, clean out festival outliers, and use the model to set the profit-maximising price.',
    concept: {
      idea: { title: 'A good model of demand is a pricing tool.', html: `<p class="muted"><b style="color:var(--ink)">Simple linear regression</b> fits a straight line y = a + bx by <b style="color:var(--ink)">least squares</b>: it minimises the sum of squared errors. The slope b shows how much y changes per unit of x, and <b style="color:var(--ink)">R²</b> shows the share of variation explained. Regression can be used to predict and, with good data from planned tests, to estimate effects.</p>
        <p class="muted" style="margin-top:12px">Demand often follows a <b style="color:var(--ink)">constant elasticity</b> curve. Taking logs of both sides makes it a straight line, and the slope is the <b style="color:var(--ink)">price elasticity</b>. With elasticity e (as a positive number above 1), the profit-maximising price is cost × e ÷ (e - 1). A straight-line model of a curved relationship gives a biased price. <b style="color:var(--ink)">Outliers</b>, such as festival weeks, can drag the line and must be handled with judgement.</p>` },
      formula: { kicker: 'Least squares and elasticity', f: 'b = Σ(x - x̄)(y - ȳ) ÷ Σ(x - x̄)²;   a = ȳ - b x̄\nLog-log: ln Q = a + b ln P, elasticity = b;   P* = c × |b| ÷ (|b| - 1)', note: 'Check residuals: a curve in the residuals means the straight line is the wrong form.' },
      terms: [['Least squares', 'chooses the line with the smallest squared errors'], ['R²', 'share of variation in y explained by the model'], ['Residual', 'actual minus predicted value'], ['Elasticity', '% change in quantity for a 1% change in price'], ['Outlier', 'a point far from the pattern, often with a special cause']],
      cases: [['FMCG pricing', 'Indian FMCG firms estimate price elasticity from scanner and distributor data.'],
        ['Airlines and hotels', 'Dynamic pricing models start from demand regressions.'],
        ['Galton', 'Francis Galton coined "regression" studying heights of parents and children.'],
        ['Petrol demand', 'Studies of fuel demand in India estimate short-run price elasticities well below 1.'],
        ['Uber', 'Surge pricing data have been used to estimate consumer surplus.'],
        ['Retail markdowns', 'Retailers model elasticity to plan end-of-season discounts.']],
      sources: 'Levin, Rubin, Rastogi and Siddiqui, Statistics for Management; Anderson, Sweeney and Williams; Salvatore, Managerial Economics on elasticity',
      extra: [{ kicker: 'Regression checklist', title: 'Before you trust it', cols: 4, items: [['Plot the data', 'Look for curves'], ['Handle outliers', 'Find their cause'], ['Pick the form', 'Linear or log'], ['Check residuals', 'Random scatter is good']] }]
    },
    quiz: [
      { q: 'A log-log demand model has slope -2. A 10% price rise changes units by about...', o: ['-20%', '-2%', '-10%', '+20%'], a: 0 },
      { q: 'Elasticity is 2 (in absolute value) and unit cost is INR 30. The profit-maximising price is...', o: ['INR 60', 'INR 45', 'INR 30', 'INR 90'], a: 0 },
      { q: 'R² = 0.81 means...', o: ['81% of the variation in units is explained by the model', 'The slope is 0.81', '81% of prices are correct', 'The model is causal'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Read the regression', bloom: 'L2', pick: 10, panel: 'Which part of the output is this?',
        brief: 'Classify each statement about a regression of weekly units on price.',
        buckets: [{ id: 'slope', label: 'Slope or elasticity' }, { id: 'fit', label: 'Goodness of fit' }, { id: 'resid', label: 'Residuals and outliers' }, { id: 'form', label: 'Model form' }],
        items: [{ t: 'Each INR 1 rise in price cuts sales by 52 units', b: 'slope', why: 'Linear slope.' },
          { t: 'R² is 0.78', b: 'fit', why: 'Share explained.' },
          { t: 'Diwali week sold far above the line', b: 'resid', why: 'Outlier.' },
          { t: 'The scatter bends: steep at low prices, flat at high prices', b: 'form', why: 'Suggests a log model.' },
          { t: 'A 1% price rise cuts sales by 1.8%', b: 'slope', why: 'Elasticity.' },
          { t: 'The standard error of the estimate is 210 units', b: 'fit', why: 'Fit quality.' },
          { t: 'Residuals are positive at both ends and negative in the middle', b: 'form', why: 'Wrong form.' },
          { t: 'One store\'s data were entered twice', b: 'resid', why: 'Data error.' },
          { t: 'Taking logs makes the scatter a straight line', b: 'form', why: 'Transformation.' },
          { t: 'Adding promotion as a variable raises R² to 0.9', b: 'fit', why: 'Better fit.' },
          { t: 'Coefficient on ln(price) is -1.6', b: 'slope', why: 'Elasticity.' },
          { t: 'A week with a stock-out shows very low sales', b: 'resid', why: 'Special cause.' }],
        debriefTitle: 'Read more than the slope', debrief: 'Check fit, residuals and the shape of the relationship before using a slope to set prices.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Price the juice', bloom: 'L5', panel: 'Your model and price', goal: 'max', floorRatio: 0.85, metricName: 'actual weekly profit (INR lakh)', metricDp: 2,
        brief: 'The analyst ran a straight-line regression on all 24 weeks and suggests a price. Choose the model form, whether to drop the festival weeks, and the price. You are scored on real profit.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Right form, clean data, then price', debrief: 'The scatter is curved, so the straight line misreads demand: it suggests a price in the low 60s. A log-log model on the cleaned data estimates an elasticity close to 2.8, which puts the best price near INR 46. That earns about 15% more than the straight-line price and the current INR 70. Dropping the festival weeks also raises R² sharply.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Using regression responsibly', bloom: 'L5',
        brief: 'Four questions about the pricing model.',
        start: { validity: 50, profit: 50, trust: 50 },
        kpis: [{ key: 'validity', label: 'Model validity', suffix: '%' }, { key: 'profit', label: 'Profit outlook', suffix: '%' }, { key: 'trust', label: 'Retailer trust', suffix: '%' }],
        rounds: [
          { title: 'Range', text: 'All test prices were between INR 45 and 95. Marketing asks about INR 130.', options: [
            { t: 'Warn that this is far outside the data and test it first', fx: { validity: 12 }, note: 'Extrapolation is risky.' },
            { t: 'Read it off the curve', fx: { validity: -10, profit: -6 }, note: 'The model may not hold there.' }] },
          { title: 'Competitor price', text: 'A rival changed its price in some test weeks.', options: [
            { t: 'Add the rival\'s price as a second variable', fx: { validity: 12, profit: 6 }, note: 'Multiple regression controls it.' },
            { t: 'Ignore it', fx: { validity: -8 }, note: 'Omitted variable bias.' }] },
          { title: 'Causation', text: 'Prices were set by managers reacting to demand, not by tests.', options: [
            { t: 'Treat the slope with caution: price is not random', fx: { validity: 10 }, note: 'Reverse causality biases elasticity.' },
            { t: 'Assume the slope is causal', fx: { validity: -10 }, note: 'Biased estimate.' }] },
          { title: 'Roll-out', text: 'The model says raise the price by 40%.', options: [
            { t: 'Raise in steps and monitor actual sales against the model', fx: { trust: 12, profit: 4 }, note: 'Validate before full change.' },
            { t: 'Change everywhere at once', fx: { trust: -8 }, note: 'Large unvalidated changes are risky.' }] }],
        score: (s) => 0.45 * Math.min(100, s.validity) + 0.3 * Math.min(100, s.profit) + 0.25 * Math.min(100, s.trust),
        summary: (s) => 'Validity ' + s.validity + '%, profit ' + s.profit + '%, trust ' + s.trust + '%.',
        debriefTitle: 'Regression is a tool, not an oracle', debrief: 'Stay inside the data range, control other drivers, beware non-random prices and validate in steps.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your data', minutes: 8, bloom: 'L5', panel: 'Your model and price', goal: 'max', floorRatio: 0.85, metricName: 'actual weekly profit (INR lakh)', metricDp: 2,
      brief: 'Your team code changes the true elasticity, cost and data. Fit, clean and price within 8 minutes.',
      controls, model,
      setup: (r) => { const e = +(1.6 + r() * 1.6).toFixed(2), cost = Math.round(25 + r() * 15); return { seed: Math.floor(1 + r() * 2e9), e, A: 3000 * Math.pow(65, e), cost, note: 'Use the log-log slope to estimate elasticity, then cost × e ÷ (e - 1).' }; },
      debrief: 'With the right model form and clean data, the elasticity formula gets close to the true best price.' },
    reflect: { title: 'From data to price', prompts: ['Which model, data choice and price did you pick in Mission 2, and what elasticity did you estimate?', 'Why did the straight-line model give a poorer price?', 'Name a product whose price you think is very elastic and one that is inelastic. How would you estimate each from data?'],
      rubric: [['Concepts', 'Correct use of least squares, R², elasticity and outliers', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real products', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Forecasting Studio and SPC, shared from other courses, then the Multiple Regression Model Builder.' }
  });
})();
