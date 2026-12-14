// @page scm-m1-drivers scm/six-drivers Six Drivers Mixer
(function () {
  const D = [['fac', 'Facilities', 'few large sites (1) to many small sites near customers (5)', 0.2, 3],
    ['inv', 'Inventory', 'lean stock (1) to high stock close to customers (5)', 0.2, 3],
    ['tra', 'Transportation', 'full slow loads (1) to fast frequent delivery (5)', 0.2, 2.5],
    ['inf', 'Information', 'little sharing (1) to real-time shared data (5)', 0.15, 1],
    ['src', 'Sourcing', 'cheapest distant suppliers (1) to flexible near suppliers (5)', 0.15, 2],
    ['pri', 'Pricing', 'everyday low price (1) to premium for speed (5)', 0.1, 1]];
  const controls = D.map(([id, name, d]) => ({ id, label: name + ' (' + d + ')', min: 1, max: 5, step: 1, value: 3, grid: 5 }));
  function model(v, c) {
    const R = D.reduce((a, [id, , , w]) => a + w * v[id], 0);
    let cost = D.reduce((a, [id, , , , k]) => a + k * Math.pow(v[id], 1.4), 0) * c.costScale;
    cost *= 1 - 0.05 * (v.inf - 1);                          // shared information lowers every other cost
    const gap = c.Rstar - R;
    const f = gap > 0 ? Math.max(0, 1 - 0.45 * Math.pow(gap, 1.4)) : 1 + 0.03 * Math.min(1.5, -gap) - 0.05 * Math.max(0, -gap - 1.5);
    const priceFx = c.Rstar >= 3.5 ? 1 + 0.03 * (v.pri - 3) : 1 - 0.05 * (v.pri - 1);   // speed premium works only where customers value speed
    const rev = c.size * c.margin * f * priceFx;
    const profit = rev - cost;
    return { metric: profit, kpis: [['Profit (INR crore)', profit.toFixed(1)], ['Responsiveness score', R.toFixed(2) + ' / 5'], ['Customers need', c.Rstar.toFixed(1) + ' / 5'], ['Supply chain cost', cost.toFixed(1)]],
      chart: { type: 'bar', labels: D.map(d => d[1]), series: [{ name: 'Your level (1 efficient, 5 responsive)', data: D.map(([id]) => v[id]) }] },
      note: (gap > 0.3 ? '<b style="color:var(--coral)">Too slow for these customers.</b> You are losing sales. ' : gap < -0.8 ? '<b style="color:var(--gold)">Faster than customers need.</b> You are paying for speed nobody pays back. ' : '<b style="color:var(--teal)">Close to strategic fit.</b> ') + c.note };
  }
  const QC = { Rstar: 4.2, size: 420, margin: 0.42, costScale: 1.6, note: 'Quick commerce customers expect delivery in 10 to 20 minutes, so facilities, inventory and transport must sit close to them.' };

  SIMKIT.run({
    id: 'scm-m1-drivers', course: 'SCM', courseKey: 'scm', module: 'M1', co: 'CO1', icon: '🎛️', bloom: 'L3 to L4', minutes: 60,
    title: 'Six Drivers Mixer', tagline: 'Tune facilities, inventory, transport, information, sourcing and pricing for Blinkit-style quick commerce and DMart-style value retail.',
    concept: {
      idea: { title: 'Six levers decide whether a chain is efficient or responsive.', html: `<p class="muted">Chopra and Meindl describe six drivers of supply chain performance. Three are logistical: <b style="color:var(--ink)">facilities, inventory and transportation</b>. Three are cross-functional: <b style="color:var(--ink)">information, sourcing and pricing</b>. Each driver can be set toward efficiency (low cost) or toward responsiveness (speed and flexibility). Strategy is the art of setting all six so that the chain gives customers exactly the responsiveness they will pay for, at the lowest cost.</p>
        <p class="muted" style="margin-top:12px">One driver is special. Better <b style="color:var(--ink)">information</b> can improve responsiveness and cut cost at the same time, because it replaces stock and guesswork with knowledge. That is why data sharing appears in almost every modern supply chain success story.</p>` },
      formula: { kicker: 'The trade-off', f: 'Profit = Revenue (fit with customer need) - Cost of the six drivers', note: 'Below the responsiveness customers need, you lose sales. Above it, you pay for speed nobody rewards. The best plan sits close to the need.' },
      terms: [['Facilities', 'plants, warehouses and stores: where, how many, how big'], ['Inventory', 'raw material, work in progress and finished goods: how much and where'], ['Transportation', 'mode, route and frequency of moving goods'], ['Information', 'data on demand, stock and orders, and who can see it'], ['Sourcing', 'who performs an activity: make, buy, near or far'], ['Pricing', 'how much to charge, and how price shapes demand']],
      cases: [['Blinkit, Zepto and Swiggy Instamart', 'Quick commerce firms run hundreds of small dark stores inside Indian cities to deliver in about 10 minutes. Facilities, inventory and transport are all set far toward responsiveness, and that cost must be paid back by basket value and fees.'],
        ['DMart (Avenue Supermarts)', 'Known for everyday low prices, owned stores, a focused range of fast-moving products and quick payment to suppliers. Most drivers sit toward efficiency, matched to value-seeking shoppers.'],
        ['Amazon India', 'Runs a large network of fulfilment centres and delivery stations, with premium fast delivery for Prime members. Pricing (membership) helps pay for responsiveness.'],
        ['Walmart and P&G', 'Shared point-of-sale data so P&G could replenish Walmart stores. Information improved both cost and availability.'],
        ['Maruti Suzuki', 'Many suppliers sit near its Gurugram and Manesar plants. Near sourcing supports frequent, small deliveries to the line.'],
        ['IndiGo', 'A low-cost airline in a different industry, but the same logic: one aircraft family and high utilisation keep costs low, matched to price-sensitive travellers.']],
      sources: 'Chopra and Meindl, Supply Chain Management (drivers framework); company websites and annual reports',
      extra: [{ kicker: 'Driver by driver', title: 'What efficiency and responsiveness look like', cols: 2, items: [['Facilities', 'Efficient: few, large, central sites. Responsive: many sites close to customers.'], ['Inventory', 'Efficient: low stock, high turns. Responsive: more stock, positioned near demand.'], ['Transportation', 'Efficient: full truckloads, rail, sea. Responsive: small, frequent, fast deliveries.'], ['Information', 'Better information helps both. It reduces stock and speeds response.'], ['Sourcing', 'Efficient: lowest-cost suppliers, often far away. Responsive: flexible, nearby suppliers.'], ['Pricing', 'Efficient: everyday low price. Responsive: premiums for speed, choice or convenience.']] }]
    },
    quiz: [
      { q: 'Which three drivers are called cross-functional?', o: ['Information, sourcing and pricing', 'Facilities, inventory and transportation', 'Inventory, pricing and facilities', 'Transportation, sourcing and facilities'], a: 0 },
      { q: 'Which driver can improve speed and cut cost at the same time?', o: ['Better shared information', 'More inventory near customers', 'More small facilities in cities', 'Faster transport on every order'], a: 0 },
      { q: 'A quick commerce firm promising 10-minute delivery needs which facility setting?', o: ['Many small dark stores near customers', 'One large warehouse outside the city', 'A few regional warehouses only', 'Factories that ship straight to homes'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Efficient or responsive?', bloom: 'L2', pick: 10,
        brief: 'Each card is a real supply chain decision. Does it move the chain toward efficiency (lower cost) or toward responsiveness (more speed and flexibility)?',
        buckets: [{ id: 'e', label: 'Toward efficiency' }, { id: 'r', label: 'Toward responsiveness' }],
        items: [{ t: 'Opening 50 dark stores across Bengaluru', b: 'r', why: 'More, smaller facilities near customers cut delivery time but raise cost.' },
          { t: 'Closing six city warehouses and opening one mega hub near Nagpur', b: 'e', why: 'Consolidation lowers facility and stock cost but lengthens delivery.' },
          { t: 'Shipping by rail container instead of road', b: 'e', why: 'Rail is cheaper per tonne-km but slower and less flexible.' },
          { t: 'Daily store replenishment by small vans', b: 'r', why: 'Small, frequent deliveries keep shelves full but cost more per unit.' },
          { t: 'Buying from the lowest-cost supplier in Vietnam', b: 'e', why: 'Distant low-cost sourcing saves cost but adds lead time and risk.' },
          { t: 'Using a nearby supplier who can change volumes weekly', b: 'r', why: 'Flexible, near sourcing supports quick response at a higher price.' },
          { t: 'Everyday low pricing with no promotions', b: 'e', why: 'Stable prices create stable demand, which lets the chain run lean.' },
          { t: 'Charging a fee for delivery within 30 minutes', b: 'r', why: 'Pricing for speed signals and funds a responsive chain.' },
          { t: 'Holding safety stock of every size in every store', b: 'r', why: 'More stock close to customers raises availability and cost.' },
          { t: 'Cutting the range to fewer, faster-moving products', b: 'e', why: 'Fewer products mean fewer stocks to hold and more scale per item, the DMart way.' },
          { t: 'Running full truckloads twice a week instead of daily part loads', b: 'e', why: 'Full loads cut transport cost per unit but reduce frequency.' },
          { t: 'Keeping spare production capacity for sudden orders', b: 'r', why: 'Buffer capacity lets you respond to surges but sits idle otherwise.' }],
        debriefTitle: 'Every decision moves the chain one way', debrief: 'No decision is good or bad on its own. Each one moves the chain toward efficiency or responsiveness. The question is always whether that direction fits the customers you serve.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the six drivers for quick commerce', bloom: 'L3', panel: 'Six drivers, 1 = efficient, 5 = responsive', goal: 'max', floor: -40, metricName: 'profit (INR crore)', metricDp: 1,
        brief: 'You run supply chain strategy for a quick commerce firm in Indian metros, in the style of Blinkit or Zepto. Customers expect delivery in minutes. Set all six drivers, run the model and find the most profitable setting.',
        controls, setup: () => QC, model,
        debriefTitle: 'Responsiveness costs money, so place it where it pays', debrief: 'The best plans push transport hard toward responsiveness and lift facilities and inventory above the middle, because the promise demands it. They max out information, which pays for itself, and use pricing (delivery fees, minimum baskets) to fund the speed. Every rupee of speed must be earned back by the customer.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Stay true to a value retailer', bloom: 'L4',
        brief: 'You now advise a value supermarket chain run in the style of DMart: everyday low prices, owned stores and a focused range. Each proposal sounds attractive. Decide which ones fit the strategy.',
        start: { profit: 100, fit: 70, cost: 100 },
        kpis: [{ key: 'profit', label: 'Profit index' }, { key: 'fit', label: 'Strategic fit', suffix: '%' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: '10-minute delivery', text: 'A consultant proposes a 10-minute home delivery service from every store to fight quick commerce.', options: [
            { t: 'Launch it in every city', fx: { profit: -14, fit: -15, cost: 18 }, note: 'Value shoppers rarely pay for speed. This pushes facilities and transport far toward responsiveness and breaks the low-cost model.' },
            { t: 'Offer next-day delivery from a few stores only', fx: { profit: 4, fit: 5, cost: 3 }, note: 'A measured move that serves online demand without breaking the efficient core.' },
            { t: 'Stay store-only for now', fx: { profit: 1, fit: 3, cost: 0 }, note: 'Safe and consistent, though you may lose some online shoppers over time.' }] },
          { title: 'Range expansion', text: 'Category managers want to add 4,000 new products, including premium imports.', options: [
            { t: 'Add only the 300 fastest-moving new items', fx: { profit: 5, fit: 6, cost: 2 }, note: 'Keeps the focused range that gives scale and high stock turns.' },
            { t: 'Add all 4,000 items', fx: { profit: -10, fit: -12, cost: 14 }, note: 'Inventory and complexity rise sharply. Turns fall and the low-cost model weakens.' },
            { t: 'Add premium imports only', fx: { profit: -4, fit: -8, cost: 6 }, note: 'Premium imports suit a different customer and a different chain.' }] },
          { title: 'Supplier payments', text: 'Finance suggests paying suppliers in 60 days instead of the current fast payment.', options: [
            { t: 'Keep paying quickly in exchange for lower prices', fx: { profit: 6, fit: 8, cost: -4 }, note: 'Fast payment is a known part of the value-retail model. Suppliers offer better prices to a reliable payer.' },
            { t: 'Move to 60 days to free cash', fx: { profit: -3, fit: -6, cost: 4 }, note: 'Suppliers raise prices or lower priority. The cost advantage erodes.' }] },
          { title: 'Information', text: 'IT proposes sharing store sales data daily with the top 50 suppliers.', options: [
            { t: 'Share the data', fx: { profit: 8, fit: 6, cost: -6 }, note: 'Information is the driver that helps both cost and availability. Suppliers plan better and stock falls.' },
            { t: 'Keep data private', fx: { profit: -2, fit: -2, cost: 2 }, note: 'You protect data but miss easy savings in stock and stock-outs.' }] }],
        score: (s) => 0.5 * Math.min(100, s.profit) + 0.4 * s.fit + 0.1 * (200 - s.cost) / 2,
        summary: (s) => 'Profit index ' + s.profit + ', fit ' + s.fit + '%, cost index ' + s.cost + '. A value retailer wins by keeping most drivers on efficiency and using information to do even better.',
        debriefTitle: 'Consistency across the six drivers', debrief: 'Strategy fails when drivers point in different directions, such as a low-cost store promising 10-minute delivery. Strong value retailers keep every driver aligned with the customer they serve.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'A new business, a new customer', minutes: 12, bloom: 'L5', panel: 'Six drivers, 1 = efficient, 5 = responsive', goal: 'max', floor: -40, metricName: 'profit (INR crore)', metricDp: 1,
      brief: 'Your team code picks a business for you: a cement distributor, an online fashion brand or a pharmacy chain. Read the note after the first run to learn what your customers need, then set the six drivers.',
      controls, model,
      setup: (r) => { const k = Math.floor(r() * 3); return [{ Rstar: 1.8 + r() * 0.4, size: 300, margin: 0.18, costScale: 1.0, note: 'You run a cement distributor. Builders want a low price and accept delivery in a few days.' },
        { Rstar: 3.4 + r() * 0.4, size: 220, margin: 0.4, costScale: 1.3, note: 'You run an online fashion brand. Shoppers want variety and 2 to 3 day delivery, and returns are common.' },
        { Rstar: 3.9 + r() * 0.4, size: 360, margin: 0.32, costScale: 1.4, note: 'You run a pharmacy chain. Patients need the right medicine today, so availability is critical.' }][k]; },
      debrief: 'Different customers need different chains. The same six levers produce a lean cement network, a flexible fashion network or a high-availability pharmacy network.' },
    reflect: { title: 'Which drivers matter most for your industry?', prompts: ['In Mission 2, which drivers did you push hardest, and which did you hold back? Why?', 'Why does information behave differently from the other five drivers?', 'Choose a company you know, in India or your own country (for example a retailer, food brand or e-commerce firm). Set its six drivers from 1 to 5 and explain whether they fit its customers.'],
      rubric: [['Driver logic', 'Explains each driver setting with the trade-off', 'Explains most settings', 'Lists settings without reasons', 'Missing'], ['Information insight', 'Explains why information helps cost and speed together', 'Partly explained', 'Mentioned only', 'Missing'], ['Company analysis', 'All six drivers scored with fit judgement', 'Four or five drivers', 'Two or three drivers', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Spice Route Trader looks at how Indian merchants managed the same drivers centuries ago.' }
  });
})();
