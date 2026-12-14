// @page scm-nv scm/newsvendor-festival-stock Newsvendor: Festival Stock
(function () {
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const controls = [
    { id: 'q', label: 'Units to order for the festival season', min: 2000, max: 14000, step: 250, value: 13000 },
    { id: 'sal', label: 'Plan for unsold stock', options: [['dump', 'Sell to a jobber at INR 60 a unit'], ['outlet', 'Clearance through own outlets and online at INR 140 (costs INR 20 a unit to run)']], value: 'dump' },
    { id: 'fc', label: 'Forecast', options: [['gut', 'Use last year\'s sales plus a gut feel'], ['data', 'Buy a demand-sensing forecast (INR 40,000) that cuts forecast error by a third']], value: 'gut' }];
  function exp(v, c) {
    const salv = v.sal === 'outlet' ? c.s2 - 20 : c.s1;
    const sd = v.fc === 'data' ? c.sd * 2 / 3 : c.sd;
    const z = (v.q - c.mu) / sd;
    const expShort = sd * (phi(z) - z * (1 - Phi(z)));          // expected units of unmet demand
    const sold = c.mu - expShort, left = v.q - sold;
    const profit = sold * c.p + left * salv - v.q * c.cost - (v.fc === 'data' ? 40000 : 0);
    return { profit: profit / 100000, sold, left, sd, salv, z };
  }
  function model(v, c) {
    const E = exp(v, c);
    const cu = c.p - c.cost, co = c.cost - E.salv, cr = cu / (cu + co);
    const qs = []; for (let q = 2000; q <= 14000; q += 1000) qs.push(q);
    return { metric: E.profit, kpis: [['Expected profit (INR lakh)', E.profit.toFixed(2)], ['Expected units sold', Math.round(E.sold).toLocaleString('en-IN')], ['Expected leftovers', Math.round(E.left).toLocaleString('en-IN')], ['Critical ratio', (cr * 100).toFixed(0) + '%']],
      chart: { type: 'line', labels: qs.map(String), x: 'Order quantity', y: 'INR lakh', series: [{ name: 'Expected profit with your plan', data: qs.map(q => +exp({ ...v, q }, c).profit.toFixed(2)) }] },
      note: 'Underage cost Cu = INR ' + cu + ' (margin lost per unit short). Overage cost Co = INR ' + co + ' (loss per unsold unit). ' + c.note };
  }
  const BASE = { mu: 8000, sd: 2400, p: 450, cost: 210, s1: 60, s2: 140, note: 'Case: a Jaipur retailer orders decorative Diwali lights from a single factory run months ahead. Expected demand is about 8,000 units, but it could easily be 2,400 higher or lower.' };

  SIMKIT.run({
    id: 'scm-nv', course: 'SCM', courseKey: 'scm', module: 'M4', co: '', icon: '🪔', bloom: 'L3 to L5', minutes: 40,
    title: 'Newsvendor: Festival Stock', tagline: 'Order once for a short season: Diwali lights, school uniforms or fashion. Balance the cost of running out against the cost of leftovers.',
    concept: {
      idea: { title: 'For a one-shot season, the right order depends on two costs, not just the forecast.', html: `<p class="muted">Seasonal and short-life products such as festival goods, fashion, newspapers and fresh food are bought once, before demand is known. If you order too little, you lose margin on every unit you could have sold (<b style="color:var(--ink)">underage cost, Cu</b>). If you order too much, you lose money on every unsold unit (<b style="color:var(--ink)">overage cost, Co</b>).</p>
        <p class="muted" style="margin-top:12px">The <b style="color:var(--ink)">newsvendor model</b> says to order up to the point where the chance of selling the last unit equals the <b style="color:var(--ink)">critical ratio</b> Cu ÷ (Cu + Co). When margins are high and leftovers can be recovered, order above the mean forecast. When margins are thin and leftovers are worthless, order below it. Better salvage options and better forecasts both raise expected profit. Zara and other fast-fashion retailers go further by reducing how much they must commit before the season starts.</p>` },
      formula: { kicker: 'Newsvendor', f: 'Critical ratio = Cu ÷ (Cu + Co)\nOptimal order Q* = μ + z × σ, where z gives P(D ≤ Q*) = critical ratio', note: 'Cu = price - cost. Co = cost - salvage value. μ and σ are the mean and standard deviation of season demand.' },
      terms: [['Underage cost', 'profit lost per unit of demand you could not meet'], ['Overage cost', 'loss per unit ordered but not sold'], ['Salvage value', 'what an unsold unit can be sold for after the season'], ['Critical ratio', 'the target probability of not running out'], ['Postponement', 'delaying final production decisions until demand is clearer']],
      cases: [['Festival retail in India', 'Diwali, Eid, Christmas and Durga Puja goods sell in a short window; leftover stock often goes to jobbers at a deep discount.'],
        ['Zara', 'Zara produces a large share of its range close to and during the season, reducing the newsvendor risk of committing early.'],
        ['Newspapers', 'The model gets its name from a vendor deciding how many papers to buy each morning.'],
        ['Airline catering', 'Meals are loaded before the number of passengers who want each meal is known.'],
        ['Fresh produce', 'Vegetable sellers and quick-commerce dark stores face a newsvendor problem every day.'],
        ['School uniforms', 'Uniform makers produce ahead of the June school reopening with uncertain sizes and volumes.']],
      sources: 'Chopra and Meindl, Supply Chain Management, chapter on optimal product availability; Simchi-Levi, Kaminsky and Simchi-Levi, Designing and Managing the Supply Chain',
      extra: [{ kicker: 'Rules of thumb', title: 'When to order above or below the mean', cols: 2, items: [['Order above the mean', 'High margin, good salvage value (critical ratio above 50 percent)'], ['Order below the mean', 'Thin margin, worthless leftovers (critical ratio below 50 percent)']] }]
    },
    quiz: [
      { q: 'Price 100, cost 60, salvage 20. What is the critical ratio?', o: ['50 percent', '40 percent', '60 percent', '67 percent'], a: 0 },
      { q: 'If the salvage value rises, what should happen to the order quantity?', o: ['It should rise', 'It should fall', 'No change', 'It should be zero'], a: 0 },
      { q: 'Which product is a typical newsvendor problem?', o: ['Diwali decorations bought once before the season', 'Rice sold every week all year', 'Office paper', 'Diesel for a fleet'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Above or below the forecast?', bloom: 'L2', pick: 10, panel: 'Should the order be above or below the mean forecast?',
        brief: 'For each product, decide whether the best order is above or below the average forecast.',
        buckets: [{ id: 'a', label: 'Order above the mean' }, { id: 'b', label: 'Order below the mean' }],
        items: [{ t: 'Designer sarees: 70 percent margin, leftovers sell at cost next year', b: 'a', why: 'High Cu, low Co.' },
          { t: 'Daily newspapers with no return option', b: 'b', why: 'Leftovers are worthless and margin is thin.' },
          { t: 'Premium chocolates for Diwali: high margin, outlet clearance at cost', b: 'a', why: 'Cu much larger than Co.' },
          { t: 'Fresh flowers for a wedding season, thin margin', b: 'b', why: 'Spoil quickly, small margin.' },
          { t: 'World Cup jerseys after the final, margin 20 percent, no resale', b: 'b', why: 'Overage loss is large.' },
          { t: 'Umbrellas before the monsoon, can be held for next year cheaply', b: 'a', why: 'Low overage cost.' },
          { t: 'Printed calendars for next year', b: 'b', why: 'Worthless after January.' },
          { t: 'Spare parts for a critical machine, very costly downtime', b: 'a', why: 'Underage cost is huge.' },
          { t: 'Festival sweets that expire in a week, small margin', b: 'b', why: 'Short life and thin margin.' },
          { t: 'Branded electronics with a supplier buyback', b: 'a', why: 'Buyback cuts the overage cost.' },
          { t: 'Lottery-style limited-edition toys, high margin', b: 'a', why: 'High Cu.' },
          { t: 'Bakery bread with no next-day sale', b: 'b', why: 'Leftovers have little value.' }],
        debriefTitle: 'Margin and leftovers decide, not just the forecast', debrief: 'The order moves above the forecast when shortages cost more than leftovers, and below it when leftovers cost more.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Order the Diwali lights', bloom: 'L4', panel: 'Your season plan', goal: 'max', floorRatio: 0.5, metricName: 'expected profit (INR lakh)', metricDp: 2,
        brief: 'Each set of lights sells at INR 450 and costs INR 210. Expected demand is 8,000 with a standard deviation of 2,400. The default plan orders 13,000 and dumps leftovers. Choose the quantity, the clearance plan and whether to buy a better forecast.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Raise salvage value, sharpen the forecast, then size the order', debrief: 'Clearance through own outlets raises salvage value and pushes the best order up. A better forecast shrinks σ, which lifts profit at any critical ratio. The best order lands above the mean because the margin is high.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Reducing the risk', bloom: 'L5',
        brief: 'Next year the retailer wants to reduce newsvendor risk. Four ideas are on the table.',
        start: { profit: 50, waste: 40, service: 70 },
        kpis: [{ key: 'profit', label: 'Profit index' }, { key: 'waste', label: 'Leftover share', suffix: '%' }, { key: 'service', label: 'Availability', suffix: '%' }],
        rounds: [
          { title: 'Two orders', text: 'The factory offers a second, smaller run three weeks before Diwali at a 10 percent higher cost.', options: [
            { t: 'Order 70 percent early and top up after seeing early sales', fx: { profit: 10, waste: -12, service: 6 }, note: 'A second order uses better information; the extra cost is often worth it.' },
            { t: 'Keep one big order to save 10 percent', fx: { profit: -2, waste: 6 }, note: 'You lock in risk to save a little.' }] },
          { title: 'Common base product', text: 'Lights come in eight colours.', options: [
            { t: 'Make one base string and add colour caps later', fx: { waste: -8, service: 8, profit: 6 }, note: 'Postponement pools demand across colours.' },
            { t: 'Keep eight separate products', fx: { waste: 5 }, note: 'Each colour carries its own uncertainty.' }] },
          { title: 'Supplier deal', text: 'The factory offers to buy back unsold units at INR 120 if you pay INR 225 a unit.', options: [
            { t: 'Accept and order more', fx: { profit: 6, service: 6 }, note: 'Buyback lowers overage cost and supports a larger order.' },
            { t: 'Reject; price matters most', fx: { service: -4 }, note: 'You keep all leftover risk.' }] },
          { title: 'Data', text: 'Should you track sell-through by store each day?', options: [
            { t: 'Yes, and move stock between stores', fx: { waste: -6, service: 5 }, note: 'Transshipment within the season reduces both shortages and leftovers.' },
            { t: 'No, review after the season', fx: { waste: 4 }, note: 'Too late to act.' }] }],
        score: (s) => 0.45 * Math.min(100, s.profit) + 0.25 * (100 - s.waste) + 0.3 * Math.min(100, s.service),
        summary: (s) => 'Profit index ' + s.profit + ', leftovers ' + s.waste + '%, availability ' + s.service + '%.',
        debriefTitle: 'Reduce the commitment, not just the quantity', debrief: 'Second orders, postponement, buybacks and transshipment all reduce the cost of uncertainty, which is worth more than perfecting one big order.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your season', minutes: 10, bloom: 'L5', panel: 'Your season plan', goal: 'max', floorRatio: 0.5, metricName: 'expected profit (INR lakh)', metricDp: 2,
      brief: 'Your team code changes demand, price, cost and salvage values. Find the most profitable plan within 10 minutes.',
      controls, model,
      setup: (r) => ({ mu: Math.round(5000 + r() * 5000), sd: Math.round(1200 + r() * 2200), p: Math.round(260 + r() * 300), cost: Math.round(150 + r() * 110), s1: Math.round(20 + r() * 60), s2: Math.round(90 + r() * 80), note: 'Your season differs. Work out the critical ratio first.' }),
      debrief: 'With thin margins the best order falls below the mean; with rich margins it rises above it. The critical ratio tells you which.' },
    reflect: { title: 'How much to stock for a season?', prompts: ['What did you order in Mission 2, and what was the critical ratio?', 'Explain why a better salvage option leads to a bigger order.', 'Pick a seasonal product you know (festival goods, uniforms, mangoes, umbrellas). Estimate Cu and Co and say whether to order above or below the forecast.'],
      rubric: [['Concepts', 'Correct use of Cu, Co and the critical ratio', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Realistic product with reasoning', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Supply Contracts shows how buyback and revenue sharing help the whole chain.' }
  });
})();
