// @page me-elastic economics/elasticity-pricing-desk Elasticity Pricing Desk
(function () {
  const controls = [
    { id: 'dp', label: 'Price change for premium cookies (%)', min: -20, max: 40, step: 2, value: -10, grid: 31 },
    { id: 'dg', label: 'Price change for glucose biscuits (%)', min: -20, max: 40, step: 2, value: -10, grid: 31 }];
  function model(v, c) {
    const dp = v.dp / 100, dg = v.dg / 100, g = c.inc;
    const qp = c.q0p * Math.pow(1 + dp, -c.ep) * Math.pow(1 + dg, c.xpg) * Math.pow(1 + g, c.ip);
    const qg = c.q0g * Math.pow(1 + dg, -c.eg) * Math.pow(1 + dp, c.xgp) * Math.pow(1 + g, c.ig);
    const pp = c.p0p * (1 + dp), pg = c.p0g * (1 + dg);
    const prof = ((pp - c.cp) * qp + (pg - c.cg) * qg) / 1e5;
    const rev = (pp * qp + pg * qg) / 1e5;
    return { metric: prof,
      kpis: [['Contribution next year (INR crore)', (prof / 100).toFixed(2)], ['Revenue (INR crore)', (rev / 100).toFixed(2)], ['Premium packs (lakh)', (qp / 1e5).toFixed(1) + ' at INR ' + pp.toFixed(1)], ['Glucose packs (lakh)', (qg / 1e5).toFixed(1) + ' at INR ' + pg.toFixed(1)]],
      chart: { type: 'bar', labels: ['Premium cookies', 'Glucose biscuits'], y: 'Contribution (INR crore)', series: [{ name: 'Your plan', data: [+((pp - c.cp) * qp / 1e7).toFixed(2), +((pg - c.cg) * qg / 1e7).toFixed(2)] }] },
      note: 'Own-price elasticity: premium ' + c.ep + ', glucose ' + c.eg + ' (as positive numbers). Cross elasticity: premium demand rises ' + c.xpg + '% for each 1% rise in the glucose price, and glucose ' + c.xgp + '% for each 1% rise in premium. Income elasticity: premium ' + c.ip + ', glucose ' + c.ig + '. Household incomes in the target market are expected to grow ' + Math.round(c.inc * 100) + '%. Unit costs: premium INR ' + c.cp + ', glucose INR ' + c.cg + '. ' + c.note };
  }
  const BASE = { p0p: 40, p0g: 10, cp: 22, cg: 7.6, q0p: 6e6, q0g: 4e7, ep: 2.2, eg: 2.6, xpg: 0.1, xgp: 0.05, ip: 1.4, ig: -0.2, inc: 0.08, note: 'Case: an Indian biscuit maker prices two packs: a premium cookie and a mass-market glucose biscuit. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-elastic', course: 'ME', courseKey: 'me', module: 'M1', co: '', icon: '🏷️', bloom: 'L3 to L4', minutes: 40,
    title: 'Elasticity Pricing Desk', tagline: 'Use own-price, cross and income elasticities to price a premium cookie and a mass glucose biscuit for next year.',
    concept: {
      idea: { title: 'Elasticity tells you which way to move price.', html: `<p class="muted"><b style="color:var(--ink)">Price elasticity of demand</b> is the percentage change in quantity for a 1% change in price. If it is above 1 in size, demand is <b style="color:var(--ink)">elastic</b>: a price cut raises revenue. If it is below 1, demand is <b style="color:var(--ink)">inelastic</b>: a price rise raises revenue. Brands, habits and few substitutes make demand less elastic.</p>
        <p class="muted" style="margin-top:12px"><b style="color:var(--ink)">Cross elasticity</b> links products: positive for substitutes (cheaper glucose biscuits take sales from cookies), negative for complements. <b style="color:var(--ink)">Income elasticity</b> shows how demand moves with income: above 1 for luxuries, between 0 and 1 for necessities, below 0 for inferior goods. A product range must be priced as a portfolio, with income trends in mind.</p>` },
      formula: { kicker: 'Elasticities', f: 'Own price: Eₚ = %ΔQ ÷ %ΔP;  Cross: Eₓᵧ = %ΔQₓ ÷ %ΔPᵧ;  Income: Eᵢ = %ΔQ ÷ %ΔIncome\nRevenue rises with price when |Eₚ| < 1', note: 'Profit, not revenue, is the goal: with cost included, the best price satisfies (P - c) ÷ P = 1 ÷ |Eₚ|.' },
      terms: [['Elastic demand', '|Eₚ| > 1: quantity is sensitive to price'], ['Inelastic demand', '|Eₚ| < 1: quantity is not very sensitive'], ['Substitutes', 'positive cross elasticity'], ['Complements', 'negative cross elasticity'], ['Inferior good', 'negative income elasticity']],
      cases: [['Biscuits in India', 'Makers cut pack sizes rather than raise prices on low-price packs because buyers are price sensitive.'],
        ['Premiumisation', 'As incomes rise, Indian consumers shift to premium biscuits, snacks and personal care.'],
        ['Petrol', 'Short-run demand for petrol is inelastic, so taxes raise revenue.'],
        ['Cigarettes', 'Inelastic demand is why tobacco taxes are high.'],
        ['Netflix in India', 'Launched lower-priced mobile plans for price-sensitive users.'],
        ['Marshall', 'Alfred Marshall formalised price elasticity in 1890.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy; Dominick Salvatore and Rakesh Srivastava (India edition); Dwivedi, Managerial Economics',
      extra: [{ kicker: 'Price changes and revenue', title: 'Quick rule', cols: 3, items: [['|E| > 1', 'Cut price to raise revenue'], ['|E| = 1', 'Revenue unchanged'], ['|E| < 1', 'Raise price to raise revenue']] }]
    },
    quiz: [
      { q: 'Price rises 10% and quantity falls 25%. Elasticity is...', o: ['2.5, elastic', '0.4, inelastic', '1, unit elastic', '25'], a: 0 },
      { q: 'Tea and sugar have negative cross elasticity. They are...', o: ['Complements', 'Substitutes', 'Inferior goods', 'Luxuries'], a: 0 },
      { q: 'Income elasticity of 1.8 suggests the product is...', o: ['A luxury', 'A necessity', 'An inferior good', 'A complement'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Elastic or inelastic?', bloom: 'L2', pick: 10, panel: 'Is demand likely to be elastic or inelastic?',
        brief: 'Classify each product by the likely price elasticity of its demand.',
        buckets: [{ id: 'e', label: 'Elastic (|E| > 1)' }, { id: 'i', label: 'Inelastic (|E| < 1)' }],
        items: [{ t: 'One brand of glucose biscuit among many', b: 'e', why: 'Many substitutes.' },
          { t: 'Life-saving insulin', b: 'i', why: 'No substitute, essential.' },
          { t: 'Salt', b: 'i', why: 'Necessity, small budget share.' },
          { t: 'A specific airline on a busy route', b: 'e', why: 'Many alternatives.' },
          { t: 'Petrol in the short run', b: 'i', why: 'Hard to change habits quickly.' },
          { t: 'Restaurant meals', b: 'e', why: 'Easy to cook at home instead.' },
          { t: 'A premium cookie brand with loyal buyers', b: 'i', why: 'Brand loyalty.' },
          { t: 'One brand of packaged water at a station', b: 'e', why: 'Close substitutes nearby.' },
          { t: 'Electricity for a household', b: 'i', why: 'Few options.' },
          { t: 'Movie tickets on weekdays', b: 'e', why: 'Optional spending.' },
          { t: 'Prescription medicine with no generic', b: 'i', why: 'No substitute.' },
          { t: 'Fashion T-shirts from an unknown brand', b: 'e', why: 'Many choices.' }],
        debriefTitle: 'Substitutes drive elasticity', debrief: 'Many substitutes, luxury status and large budget shares make demand elastic; necessities and loyal brands make it inelastic.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Price the range', bloom: 'L4', panel: 'Your price changes for next year', goal: 'max', floorRatio: 0.85, metricName: 'contribution (INR lakh)', metricDp: 0,
        brief: 'Sales wants a 10% price cut on both packs to "win volume". Set next year\'s price changes for the premium cookie and the glucose biscuit to maximise total contribution.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Check each margin against its elasticity', debrief: 'Use the markup rule (P - c) ÷ P = 1 ÷ |E|. The premium cookie already earns a 45% margin, which matches its elasticity of 2.2, so its price should stay about where it is. The glucose biscuit earns only 24% against a target of about 38%, so its price is too low: raising it by about 25 to 30% lifts contribution most, even though volume falls. The across-the-board 10% cut moves both prices the wrong way.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Pricing in the real market', bloom: 'L4',
        brief: 'Four pricing questions follow.',
        start: { margin: 50, share: 50, risk: 50 },
        kpis: [{ key: 'margin', label: 'Margin', suffix: '%' }, { key: 'share', label: 'Market share', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }],
        rounds: [
          { title: 'Input costs', text: 'Wheat and sugar prices rise 12%.', options: [
            { t: 'Pass more of it on premium packs; cut grammage slightly on INR 10 packs', fx: { margin: 12, share: -2 }, note: 'Price points matter for elastic, low-price packs.' },
            { t: 'Raise every price by 12%', fx: { share: -12 }, note: 'Elastic buyers switch.' }] },
          { title: 'Rival cut', text: 'A rival cuts its glucose biscuit price.', options: [
            { t: 'Match only on the elastic glucose pack', fx: { share: 8, margin: -2 }, note: 'Cross elasticity is high there.' },
            { t: 'Cut every product', fx: { margin: -14 }, note: 'You give away margin on inelastic items.' }] },
          { title: 'Rural slowdown', text: 'Rural incomes fall this year.', options: [
            { t: 'Push small, low-priced packs in rural markets', fx: { share: 10 }, note: 'Income elasticity varies by product and market.' },
            { t: 'Ignore it', fx: { share: -6 }, note: 'Demand will shift.' }] },
          { title: 'Estimates', text: 'The elasticities come from a study five years old.', options: [
            { t: 'Re-estimate with recent sales and price test data', fx: { risk: -14 }, note: 'Elasticities change over time.' },
            { t: 'Use the old numbers', fx: { risk: 10 }, note: 'Pricing on stale data is risky.' }] }],
        score: (s) => 0.35 * Math.min(100, s.margin) + 0.35 * Math.min(100, s.share) + 0.3 * (100 - s.risk),
        summary: (s) => 'Margin ' + s.margin + '%, share ' + s.share + '%, risk ' + s.risk + '%.',
        debriefTitle: 'Price each product on its own elasticity', debrief: 'Use price and pack size differently by product, respond selectively to rivals, follow incomes and keep estimates fresh.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Apply', title: 'Your product range', minutes: 8, bloom: 'L4', panel: 'Your price changes for next year', goal: 'max', floorRatio: 0.85, metricName: 'contribution (INR lakh)', metricDp: 0,
      brief: 'Your team code changes elasticities, costs and income growth. Set prices within 8 minutes.',
      controls, model,
      setup: (r) => ({ p0p: 40, p0g: 10, cp: Math.round(18 + r() * 10), cg: +(6 + r() * 2.5).toFixed(1), q0p: 6e6, q0g: 4e7, ep: +(1.5 + r() * 1.5).toFixed(2), eg: +(1.5 + r() * 2).toFixed(2), xpg: +(0.1 + r() * 0.5).toFixed(2), xgp: +(0.02 + r() * 0.15).toFixed(2), ip: +(0.8 + r() * 1).toFixed(2), ig: +(-0.4 + r() * 0.6).toFixed(2), inc: +(0.03 + r() * 0.08).toFixed(2), note: 'Check which product is inelastic first.' }),
      debrief: 'Move prices up where demand is inelastic and margins thin, and hold or trim where demand is elastic.' },
    reflect: { title: 'Which way should price go?', prompts: ['What price changes did you choose in Mission 2, and why did they differ for the two packs?', 'Explain how cross elasticity changes the best price of each product.', 'Pick two products you buy. Is your demand for each elastic or inelastic? What substitutes do you have?'],
      rubric: [['Concepts', 'Correct use of own, cross and income elasticity', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear personal examples', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: the Production Function.' }
  });
})();
