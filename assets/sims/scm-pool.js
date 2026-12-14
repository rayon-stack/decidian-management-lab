// @page scm-pool scm/risk-pooling Risk Pooling
(function () {
  const controls = [
    { id: 'k', label: 'Number of warehouses serving six regions', options: [['6', 'Six: one per region'], ['3', 'Three regional hubs'], ['2', 'Two hubs (north and south)'], ['1', 'One national warehouse']], value: '6' },
    { id: 'z', label: 'Service target', options: [['1.28', '90 percent'], ['1.65', '95 percent'], ['2.05', '98 percent'], ['2.33', '99 percent']], value: '2.33' },
    { id: 'vp', label: 'Virtual pooling', options: [['no', 'No: each warehouse works alone'], ['yes', 'Yes: shared stock visibility and quick transfers between warehouses']], value: 'no' }];
  function model(v, c) {
    const k = +v.k, m = 6 / k, z = +v.z;
    const sDC = c.sd * Math.sqrt(m * (1 + (m - 1) * c.rho));                       // weekly sd of demand at one warehouse
    let ss = k * z * sDC * Math.sqrt(c.L);
    if (v.vp === 'yes' && k > 1) ss *= 1 - 0.35 * (1 - 1 / k);                    // transfers let warehouses share buffers
    const hold = ss * c.val * c.h;
    const fixed = k * c.fix + (v.vp === 'yes' && k > 1 ? c.vpc : 0);
    const out = c.ship * { 6: 1, 3: 1.25, 2: 1.55, 1: 2.1 }[k];                    // outbound cost rises as warehouses move away from customers
    const late = c.lateCost * { 6: 0, 3: 0.1, 2: 0.35, 1: 1 }[k];                  // slower delivery loses some sales
    const stockout = c.stockCost * { '1.28': 1, '1.65': 0.45, '2.05': 0.15, '2.33': 0.08 }[v.z];
    const total = (hold + fixed + out + late + stockout) / 100000;
    return { metric: total, kpis: [['Total yearly cost (INR lakh)', total.toFixed(1)], ['System safety stock', Math.round(ss).toLocaleString('en-IN') + ' units'], ['Safety stock holding', (hold / 100000).toFixed(1) + ' lakh'], ['Transport and late-delivery cost', ((out + late) / 100000).toFixed(1) + ' lakh']],
      chart: { type: 'bar', stacked: true, labels: ['Your design'], horizontal: true, series: [{ name: 'Safety stock holding', data: [+(hold / 1e5).toFixed(1)], stack: 'a' }, { name: 'Warehouses and systems', data: [+(fixed / 1e5).toFixed(1)], stack: 'a' }, { name: 'Outbound transport', data: [+(out / 1e5).toFixed(1)], stack: 'a' }, { name: 'Late delivery and stockouts', data: [+((late + stockout) / 1e5).toFixed(1)], stack: 'a' }] },
      note: 'Correlation of demand between regions: ' + c.rho + '. ' + c.note };
  }
  const BASE = { sd: 900, rho: 0.1, L: 3, val: 2800, h: 0.22, fix: 90e5, vpc: 12e5, ship: 300e5, lateCost: 260e5, stockCost: 120e5, note: 'Case: a consumer electronics brand sells small appliances in six Indian regions. Weekly demand in each region varies by about 900 units, and replenishment takes three weeks.' };

  SIMKIT.run({
    id: 'scm-pool', course: 'SCM', courseKey: 'scm', module: 'M2', co: '', icon: '🧺', bloom: 'L3 to L4', minutes: 40,
    title: 'Risk Pooling', tagline: 'Centralise stock to shrink safety inventory, but watch what it does to transport and delivery speed.',
    concept: {
      idea: { title: 'Uncertainty cancels out when you add demands together.', html: `<p class="muted">When several markets hold their own safety stock, each must cover its own ups and downs. When their demand is pooled in one place, a high week in one region is often offset by a low week in another. The standard deviation of the total grows only with the <b style="color:var(--ink)">square root</b> of the number of markets, so total safety stock falls. This is <b style="color:var(--ink)">risk pooling</b>, a central idea in Simchi-Levi, Kaminsky and Simchi-Levi's work on supply chain design.</p>
        <p class="muted" style="margin-top:12px">Pooling has limits. It helps less when demands are <b style="color:var(--ink)">positively correlated</b> (all regions rise together). Fewer warehouses also means longer distances, higher outbound cost and slower delivery. <b style="color:var(--ink)">Virtual pooling</b> keeps local warehouses but shares visibility and moves stock between them, capturing part of the benefit. Postponement and component commonality are other forms of pooling.</p>` },
      formula: { kicker: 'Square-root law', f: 'Safety stock with n warehouses ≈ Safety stock with 1 warehouse × √n\nσ of pooled demand = σ × √(n × (1 + (n - 1) × ρ))', note: 'ρ is the correlation of demand between regions. With ρ = 0, four warehouses need about twice the safety stock of one.' },
      terms: [['Risk pooling', 'combining uncertain demands to reduce total variability'], ['Square-root law', 'safety stock grows with the square root of the number of stocking points'], ['Correlation', 'how much regional demands move together'], ['Virtual pooling', 'sharing inventory across locations through visibility and transfers'], ['Transshipment', 'moving stock between locations at the same level']],
      cases: [['Amazon and Flipkart', 'E-commerce firms balance a few large fulfilment centres against many local ones to trade stock against speed.'],
        ['Spare parts', 'OEMs often hold slow-moving spares centrally and fast movers near customers.'],
        ['Pharma distribution', 'Distributors pool slow, costly medicines at a regional level.'],
        ['GST and warehouses', 'After GST in 2017, many Indian firms consolidated state-wise warehouses into fewer, larger hubs.'],
        ['Dell', 'Build-to-order delayed final assembly, pooling demand across configurations.'],
        ['Benetton', 'Dyeing sweaters after knitting pooled demand across colours.']],
      sources: 'Simchi-Levi, Kaminsky and Simchi-Levi, Designing and Managing the Supply Chain, chapter on inventory and risk pooling; Chopra and Meindl, chapters on safety inventory and network design',
      extra: [{ kicker: 'When pooling helps most', title: 'Conditions', cols: 2, items: [['High variability', 'More uncertainty to cancel'], ['Low or negative correlation', 'Regions offset each other'], ['High-value items', 'Stock is costly to hold'], ['Tolerant customers', 'Slightly slower delivery is acceptable']] }]
    },
    quiz: [
      { q: 'Four independent regions each need 100 units of safety stock. About how much does one central warehouse need?', o: ['200 units', '400 units', '100 units', '25 units'], a: 0 },
      { q: 'When does pooling help least?', o: ['When regional demands are strongly positively correlated', 'When demand is very uncertain', 'When items are expensive', 'When regions are independent'], a: 0 },
      { q: 'What is a main cost of centralising stock?', o: ['Longer distances and slower delivery', 'More safety stock', 'More warehouses to manage', 'Higher demand variability'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Centralise or keep local?', bloom: 'L2', pick: 10, panel: 'Where should each item be stocked?',
        brief: 'Decide whether each item is better held centrally or close to customers.',
        buckets: [{ id: 'c', label: 'Hold centrally' }, { id: 'l', label: 'Hold locally' }],
        items: [{ t: 'Expensive, slow-moving machine spare part', b: 'c', why: 'High value and erratic demand: pooling pays.' },
          { t: 'Bottled water for retailers', b: 'l', why: 'Low value, bulky, needs fast delivery.' },
          { t: 'Premium watches with erratic demand', b: 'c', why: 'Value and variability favour pooling.' },
          { t: 'Daily milk and bread', b: 'l', why: 'Perishable, needs speed.' },
          { t: 'Cement bags', b: 'l', why: 'Heavy and cheap; transport dominates.' },
          { t: 'Rare medicines for specialist hospitals', b: 'c', why: 'Low, erratic demand and high value.' },
          { t: 'Fast-moving shampoo sachets', b: 'l', why: 'Steady demand, low value.' },
          { t: 'Smartphone accessories with many variants', b: 'c', why: 'Many variants pool well.' },
          { t: 'Emergency generator parts for hospitals', b: 'l', why: 'Speed is critical.' },
          { t: 'Long-tail books on an e-commerce site', b: 'c', why: 'Very low demand per title.' },
          { t: 'Fresh vegetables for quick commerce', b: 'l', why: 'Perishable, minutes matter.' },
          { t: 'High-end laptops', b: 'c', why: 'High value, moderate urgency.' }],
        debriefTitle: 'Value, variability and urgency decide', debrief: 'Pool high-value, erratic, slow items. Keep cheap, bulky, fast or urgent items close to customers.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Redesign the warehouse network', bloom: 'L4', panel: 'Your network design', goal: 'min', sharp: 3, metricName: 'total yearly cost (INR lakh)', metricDp: 1,
        brief: 'The brand runs six regional warehouses at a 99 percent service target with no sharing. Choose the number of warehouses, the service target and whether to use virtual pooling.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Pool, but not all the way', debrief: 'Moving to a few hubs cuts safety stock sharply. Going down to one warehouse saves little more stock but raises transport and late-delivery costs. Virtual pooling and a service target near 98 percent add further savings.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Pooling in practice', bloom: 'L5',
        brief: 'You consolidate to fewer hubs. Four issues follow.',
        start: { cost: 60, service: 80, risk: 40 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'service', label: 'Service', suffix: '%' }, { key: 'risk', label: 'Disruption risk', suffix: '%' }],
        rounds: [
          { title: 'Fast movers', text: 'Fast-moving items now travel far.', options: [
            { t: 'Keep fast movers in small local stock, pool the slow movers', fx: { service: 8, cost: -4 }, note: 'Different items need different network designs.' },
            { t: 'Pool everything', fx: { service: -6, cost: 4 }, note: 'Fast, cheap items suffer from distance.' }] },
          { title: 'Single point of failure', text: 'A flood could close the main hub.', options: [
            { t: 'Keep a backup site and a recovery plan', fx: { risk: -15, cost: 3 }, note: 'Centralisation concentrates risk.' },
            { t: 'Accept the risk', fx: { risk: 12 }, note: 'One event can stop national supply.' }] },
          { title: 'Visibility', text: 'Regional teams hide stock to protect their own customers.', options: [
            { t: 'Make network stock visible to all and reward system service', fx: { service: 6, cost: -3 }, note: 'Virtual pooling needs trust and shared incentives.' },
            { t: 'Let each region keep its own buffer', fx: { cost: 5 }, note: 'Hidden buffers undo pooling.' }] },
          { title: 'Postponement', text: 'Products differ only by plug type for different markets.', options: [
            { t: 'Ship a common product and fit plugs at the hub', fx: { cost: -5, service: 4 }, note: 'Postponement pools demand across variants.' },
            { t: 'Stock each variant separately', fx: { cost: 3 }, note: 'More variants, more safety stock.' }] }],
        score: (s) => 0.35 * (100 - Math.max(0, s.cost - 20)) + 0.4 * Math.min(100, s.service) + 0.25 * (100 - s.risk),
        summary: (s) => 'Cost index ' + s.cost + ', service ' + s.service + '%, disruption risk ' + s.risk + '%.',
        debriefTitle: 'Pool smartly', debrief: 'Segment items, protect against concentration risk, share visibility and use postponement to get pooling benefits without losing speed.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your regions', minutes: 10, bloom: 'L5', panel: 'Your network design', goal: 'min', sharp: 3, metricName: 'total yearly cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes demand variability, correlation, value and costs. Find the cheapest network within 10 minutes.',
      controls, model,
      setup: (r) => ({ sd: Math.round(400 + r() * 1200), rho: +(r() * 0.6).toFixed(2), L: Math.round(2 + r() * 4), val: Math.round(800 + r() * 5000), h: +(0.18 + r() * 0.1).toFixed(2), fix: Math.round(60e5 + r() * 80e5), vpc: Math.round(6e5 + r() * 18e5), ship: Math.round(200e5 + r() * 250e5), lateCost: Math.round(100e5 + r() * 350e5), stockCost: Math.round(100e5 + r() * 200e5), note: 'Your product differs. High correlation weakens pooling; high value strengthens it.' }),
      debrief: 'Pooling pays most for valuable, variable, uncorrelated demand. Transport and speed decide where to stop centralising.' },
    reflect: { title: 'How centralised should stock be?', prompts: ['What design did you choose in Mission 2, and how much safety stock did it save?', 'Explain the square-root law and when it fails.', 'Pick a company you know. Which of its items would you pool and which would you keep local?'],
      rubric: [['Concepts', 'Correct use of pooling, correlation and the square-root law', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific items with reasoning', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Warehouse Slotting goes inside the distribution centre.' }
  });
})();
