// @page scm-eoq scm/eoq-quantity-discounts EOQ and Quantity Discounts
(function () {
  const controls = [
    { id: 'q', label: 'Order quantity (cartons per order)', min: 200, max: 6000, step: 100, value: 6000 },
    { id: 'kan', label: 'Ordering process', options: [['manual', 'Manual PO by email and phone'], ['edi', 'Automated PO through the supplier portal']], value: 'manual' }];
  function model(v, c) {
    const S = v.kan === 'edi' ? c.S * 0.35 : c.S;                                  // INR per order
    const price = v.q >= c.b2 ? c.p * (1 - c.d2) : v.q >= c.b1 ? c.p * (1 - c.d1) : c.p;   // all-units discount
    const H = price * c.h;                                                              // holding cost per carton per year
    const order = c.D / v.q * S, hold = v.q / 2 * H, buy = c.D * price, port = v.kan === 'edi' ? c.portal : 0;
    const total = (order + hold + buy + port) / 100000;
    const eoq = Math.sqrt(2 * c.D * S / H);
    const qs = []; for (let q = 200; q <= 6000; q += 200) qs.push(q);
    const curve = (q) => { const pr = q >= c.b2 ? c.p * (1 - c.d2) : q >= c.b1 ? c.p * (1 - c.d1) : c.p; return (c.D / q * S + q / 2 * pr * c.h + c.D * pr + port) / 100000; };
    const extra = total - c.D * c.p * (1 - c.d2) / 100000;                         // cost above the lowest possible purchase bill: what your policy controls
    return { metric: extra, kpis: [['Total yearly cost (INR lakh)', total.toFixed(2)], ['Controllable cost (INR lakh)', extra.toFixed(2)], ['EOQ at this price', Math.round(eoq) + ' cartons'], ['Price per carton · orders a year', 'INR ' + price.toFixed(0) + ' · ' + (c.D / v.q).toFixed(1)]],
      chart: { type: 'line', labels: qs.map(String), x: 'Order quantity', y: 'INR lakh a year', series: [{ name: 'Total cost incl. purchase', data: qs.map(q => +curve(q).toFixed(2)) }] },
      note: 'Ordering ' + (order / 100000).toFixed(2) + ' lakh · Holding ' + (hold / 100000).toFixed(2) + ' lakh · Purchase ' + (buy / 100000).toFixed(1) + ' lakh. ' + c.note };
  }
  const BASE = { D: 24000, S: 4500, p: 420, h: 0.24, b1: 2000, d1: 0.02, b2: 5000, d2: 0.03, portal: 12000, note: 'Case: a Pune dealer of Asian Paints-type emulsion buys 24,000 cartons a year. The supplier offers 2 percent off on 2,000 cartons or more and 3 percent off on 5,000 or more.' };

  SIMKIT.run({
    id: 'scm-eoq', course: 'SCM', courseKey: 'scm', module: 'M4', co: '', icon: '📦', bloom: 'L3 to L4', minutes: 40,
    title: 'EOQ and Quantity Discounts', tagline: 'Find the order size that balances ordering and holding cost, then decide whether a bigger discount is worth the extra stock.',
    concept: {
      idea: { title: 'Order too often and you pay to order. Order too much and you pay to hold.', html: `<p class="muted"><b style="color:var(--ink)">Cycle inventory</b> is the average stock held because we buy in lots bigger than daily demand. Larger lots mean fewer orders (lower ordering cost) but more stock on the shelf (higher holding cost). The <b style="color:var(--ink)">economic order quantity (EOQ)</b>, first published by Ford Harris in 1913, finds the lot size where the two costs balance.</p>
        <p class="muted" style="margin-top:12px">Suppliers often offer <b style="color:var(--ink)">quantity discounts</b>. With an all-units discount, the lower price applies to the whole order once a break point is reached. The right answer compares <b style="color:var(--ink)">total cost including purchase price</b> at the EOQ and at each break point. Cutting the fixed cost of ordering, for example through automated purchase orders, lowers the EOQ and the stock you need, which is the logic behind lean and frequent replenishment.</p>` },
      formula: { kicker: 'Economic order quantity', f: 'EOQ = √(2DS ÷ H)\nTotal cost = (D ÷ Q) × S + (Q ÷ 2) × H + D × Price', note: 'D = yearly demand, S = cost per order, H = holding cost per unit per year (often 20 to 30 percent of the price).' },
      terms: [['Cycle inventory', 'average stock due to lot sizes, equal to Q ÷ 2'], ['Ordering cost', 'fixed cost of placing and receiving one order'], ['Holding cost', 'capital, storage, insurance and obsolescence cost of keeping stock'], ['All-units discount', 'the lower price applies to every unit once the break point is reached'], ['Break point', 'the order quantity at which a lower price begins']],
      cases: [['Ford Harris, 1913', 'Harris published the square-root EOQ formula in Factory, The Magazine of Management. It is still taught in every operations course.'],
        ['Paint and FMCG dealers', 'Indian distributors often face slab-wise schemes from manufacturers that reward larger orders.'],
        ['Toyota', 'Toyota worked to cut setup and ordering costs so that small, frequent lots became economical.'],
        ['E-procurement', 'Supplier portals and automated purchase orders reduce the cost of each order, which lowers the best lot size.'],
        ['Pharmacies', 'Chemists balance distributor discounts against expiry risk on slow-moving medicines.'],
        ['Quick commerce', 'Dark stores reorder many times a day in small lots because space is tight and holding cost is high.']],
      sources: 'Chopra and Meindl, Supply Chain Management, chapter on cycle inventory; Harris (1913); Stevenson, Operations Management, inventory chapter',
      extra: [{ kicker: 'How to solve a discount problem', title: 'Three steps', cols: 3, items: [['1. EOQ per price', 'Compute EOQ for each price; keep it only if it is feasible for that price band'], ['2. Check break points', 'Evaluate total cost at each break point above the feasible EOQ'], ['3. Pick the lowest', 'Choose the quantity with the lowest total cost including purchase']] }]
    },
    quiz: [
      { q: 'D = 1,000 units a year, S = INR 50 per order, H = INR 10 per unit a year. What is the EOQ?', o: ['100 units', '50 units', '1,000 units', '10 units'], a: 0 },
      { q: 'If the ordering cost falls, what happens to the EOQ?', o: ['It falls', 'It rises', 'It stays the same', 'It becomes zero'], a: 0 },
      { q: 'With an all-units discount, which costs must be compared?', o: ['Total cost including purchase price at each candidate quantity', 'Only holding cost', 'Only ordering cost', 'Only the unit price'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Ordering or holding cost?', bloom: 'L2', pick: 10, panel: 'Classify each cost',
        brief: 'A distributor lists its inventory-related costs. Is each one part of the ordering cost or the holding cost?',
        buckets: [{ id: 'o', label: 'Ordering cost (per order)' }, { id: 'h', label: 'Holding cost (per unit per year)' }],
        items: [{ t: 'Time to raise and approve a purchase order', b: 'o', why: 'Incurred once per order.' },
          { t: 'Interest on money tied up in stock', b: 'h', why: 'Cost of capital rises with stock.' },
          { t: 'Fixed truck charge per delivery', b: 'o', why: 'Paid per shipment, not per unit.' },
          { t: 'Warehouse rent for extra space', b: 'h', why: 'More stock needs more space.' },
          { t: 'Receiving and inspection setup for each lot', b: 'o', why: 'Fixed per lot.' },
          { t: 'Insurance on inventory value', b: 'h', why: 'Grows with stock value.' },
          { t: 'Damage and pilferage in storage', b: 'h', why: 'More stock, more loss.' },
          { t: 'Invoice processing in accounts', b: 'o', why: 'Per order.' },
          { t: 'Obsolescence when a product is discontinued', b: 'h', why: 'Holding stock risks it becoming obsolete.' },
          { t: 'Expiry of medicines on the shelf', b: 'h', why: 'Longer holding means more expiry.' },
          { t: 'Supplier setup charge per batch', b: 'o', why: 'Fixed per batch.' },
          { t: 'Phone calls to confirm each order', b: 'o', why: 'Per order.' }],
        debriefTitle: 'Two forces that pull in opposite directions', debrief: 'Ordering costs push towards large, infrequent orders. Holding costs push towards small, frequent ones. The EOQ balances them.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Find the best order size', bloom: 'L4', panel: 'Your ordering policy', goal: 'min', sharp: 2, metricName: 'controllable cost (INR lakh)', metricDp: 2,
        brief: 'The dealer orders 6,000 cartons at a time to get the biggest discount. Is that right? Test order sizes and the ordering process. Watch the controllable cost: everything above the lowest possible purchase bill.',
        controls, setup: () => BASE, model,
        debriefTitle: 'The discount break point often wins, but not always', debrief: 'Here the best choice is to order exactly at a discount break point rather than at the plain EOQ, and to automate ordering. Ordering far beyond the break point only adds holding cost.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'The year-end scheme', bloom: 'L5',
        brief: 'Your supplier offers a year-end scheme and other changes arrive. Decide.',
        start: { cost: 50, cash: 60, risk: 40 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'cash', label: 'Cash available', suffix: '%' }, { key: 'risk', label: 'Stock risk', suffix: '%' }],
        rounds: [
          { title: 'The scheme', text: 'An extra 4 percent off if you buy six months of stock in March.', options: [
            { t: 'Calculate total cost including six months of holding and the shade-change risk', fx: { cost: -3, risk: 4 }, note: 'Six months of stock at 24 percent holding cost a year costs about 6 percent; the deal may not pay.' },
            { t: 'Buy it; a discount is always good', fx: { cost: 4, cash: -20, risk: 15 }, note: 'Forward buying often costs more than it saves.' }] },
          { title: 'Storage', text: 'Your godown is full.', options: [
            { t: 'Order to the break point and no more', fx: { cost: -4, risk: -6 }, note: 'Space limits are a real constraint on lot size.' },
            { t: 'Rent extra space at a premium', fx: { cost: 6, cash: -8 }, note: 'Extra space raises holding cost.' }] },
          { title: 'Ordering cost', text: 'The supplier launches an ordering app.', options: [
            { t: 'Adopt it and order more often in smaller lots', fx: { cost: -5, cash: 10, risk: -5 }, note: 'Lower ordering cost lowers the EOQ and frees cash.' },
            { t: 'Keep ordering by phone', fx: { cost: 2 }, note: 'You keep a high fixed cost per order.' }] },
          { title: 'Slow shades', text: 'Some shades sell only 20 cartons a month.', options: [
            { t: 'Use a smaller lot and a separate policy for slow items', fx: { risk: -10, cost: -2 }, note: 'One lot size for all items ignores very different demand.' },
            { t: 'Same lot size for all', fx: { risk: 10 }, note: 'Slow items pile up and age.' }] }],
        score: (s) => 0.45 * (100 - Math.max(0, s.cost - 20)) + 0.3 * s.cash + 0.25 * (100 - s.risk),
        summary: (s) => 'Cost index ' + s.cost + ', cash ' + s.cash + '%, stock risk ' + s.risk + '%.',
        debriefTitle: 'Discounts are a trade-off, not a gift', debrief: 'Compare total cost, respect space and cash limits, cut ordering cost, and treat slow items separately.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your price breaks', minutes: 10, bloom: 'L5', panel: 'Your ordering policy', goal: 'min', sharp: 2, metricName: 'controllable cost (INR lakh)', metricDp: 2,
      brief: 'Your team code changes demand, costs and the discount breaks. Find the lowest total cost within 10 minutes.',
      controls, model,
      setup: (r) => ({ D: Math.round(10000 + r() * 30000), S: Math.round(2000 + r() * 6000), p: Math.round(200 + r() * 500), h: +(0.18 + r() * 0.14).toFixed(2), b1: 1000 + 500 * Math.floor(r() * 4), d1: +(0.01 + r() * 0.02).toFixed(3), b2: 4000 + 500 * Math.floor(r() * 4), d2: +(0.03 + r() * 0.02).toFixed(3), portal: Math.round(6000 + r() * 30000), note: 'Your numbers differ. Check the EOQ and each break point.' }),
      debrief: 'Whatever the numbers, compare total cost at the EOQ and at each break point, and question the fixed cost of ordering.' },
    reflect: { title: 'How much should we order?', prompts: ['What order size and process did you choose in Mission 2, and what was the cost difference from the default?', 'Explain why lowering the ordering cost reduces inventory.', 'Pick a shop or business you know. Estimate its ordering and holding costs for one item and suggest a better lot size.'],
      rubric: [['Concepts', 'Correct use of EOQ, holding and ordering cost, and discounts', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Realistic estimate and recommendation', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Safety Stock and Service Level adds uncertainty to the picture.' }
  });
})();
