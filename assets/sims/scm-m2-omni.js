// @page scm-m2-omni scm/omni-channel Omni-channel Order Router
(function () {
  // Share of online orders by node: central warehouse, ship-from-store, dark store. Rest of settings: promise and inventory view.
  const controls = [
    { id: 'dc', label: 'Orders from the central warehouse (%)', min: 0, max: 100, step: 10, value: 80, grid: 11 },
    { id: 'st', label: 'Orders shipped from stores (%)', min: 0, max: 100, step: 10, value: 20, grid: 11 },
    { id: 'promise', label: 'Delivery promise', options: [['3', '3-day standard'], ['1', 'Next day'], ['0', 'Same day in metros']], value: '3' },
    { id: 'view', label: 'Inventory visibility', options: [['silo', 'Separate stock for online and stores'], ['single', 'Single view of stock across all nodes']], value: 'silo' }];
  function model(v, c) {
    const dc = v.dc, st = v.st, dk = 100 - dc - st;
    if (dk < 0) return { valid: false, metric: -1e9, kpis: [['Error', 'Warehouse + store shares exceed 100%']], note: '<b style="color:var(--coral)">Shares add up to more than 100 percent.</b>' };
    const days = (dc * 2.4 + st * 1.3 + dk * 0.4) / 100;
    const promise = +v.promise, single = v.view === 'single';
    const crowd = st > 40 ? Math.pow((st - 40) / 10, 2) * 9 : 0;                                  // stores get crowded and run out of range
    const cost = (dc * c.cDc + st * (c.cSt - (single ? 12 : 0) + crowd) + dk * c.cDk) / 100;   // INR per order
    const split = (dc * 0.06 + st * (single ? 0.08 : 0.16) + dk * 0.05) / 100 + Math.max(0, st - 50) / 100 * 0.3;
    const cancel = (st * (single ? 0.03 : 0.09) + dk * 0.02 + dc * 0.015) / 100;
    const late = Math.max(0, days - (promise === 0 ? 0.5 : promise === 1 ? 1.2 : 3)) * 0.35;
    const demand = c.orders * (promise === 0 ? 1.18 : promise === 1 ? 1.09 : 1) * (1 - Math.min(0.4, late));
    const margin = c.aov * c.gm - cost - split * 60 - cancel * c.aov * 0.15;
    const dkCap = dk > 0 ? c.dkFixed * Math.ceil(dk / 25) : 0;           // dark stores add fixed cost in steps
    const profit = (demand * (1 - cancel) * margin) / 1e5 - dkCap;
    return { metric: profit, kpis: [['Monthly online profit (INR lakh)', profit.toFixed(1)], ['Average delivery', days.toFixed(1) + ' days'], ['Cost per order', 'INR ' + cost.toFixed(0)], ['Split or cancelled orders', Math.round((split + cancel) * 100) + '%']],
      chart: { type: 'bar', labels: ['Warehouse', 'Stores', 'Dark stores'], series: [{ name: 'Share of orders (%)', data: [dc, st, dk] }] },
      note: (late > 0 ? '<b style="color:var(--coral)">Your network cannot keep the promise</b>, so late orders lose customers. ' : '') + (st > 40 && !single ? 'Shipping from stores without a single stock view causes many cancellations, because the system sells stock that a store has already sold. ' : '') + c.note };
  }
  const BASE = { orders: 60000, aov: 1150, gm: 0.38, cDc: 148, cSt: 121, cDk: 134, dkFixed: 9, note: 'Base case: an Indian beauty retailer with stores in 40 cities and a fast-growing app.' };

  SIMKIT.run({
    id: 'scm-m2-omni', course: 'SCM 26MBADSE236', courseKey: 'scm', module: 'M2', co: 'CO2', icon: '🛍️', bloom: 'L3 to L4', minutes: 50,
    title: 'Omni-channel Order Router', tagline: 'Decide which node fills each online order: warehouse, store or dark store, as Indian retailers with stores and apps must do every day.',
    concept: {
      idea: { title: 'One customer, many channels, one stock pool.', html: `<p class="muted">An <b style="color:var(--ink)">omni-channel</b> retailer lets customers browse, buy, collect and return across stores, websites and apps. Behind the scenes, every online order must be routed to a node: a central warehouse, a store, or a small urban dark store. Each node has a different cost, speed and risk.</p>
        <p class="muted" style="margin-top:12px">The key enabler is a <b style="color:var(--ink)">single view of inventory</b>. If online and store stock are kept apart, the app may sell an item that a store has already sold, causing cancellations and split shipments. With one view, the router can choose the best node for each order and promise only what it can deliver.</p>` },
      formula: { kicker: 'Order economics', f: 'Profit per order = Gross margin - Fulfilment cost - Split and cancellation costs', note: 'A faster promise wins more orders, but only if the network can keep it. Dark stores are fast but add fixed cost in steps.' },
      terms: [['BOPIS', 'buy online, pick up in store'], ['Ship-from-store', 'using store stock to fill online orders'], ['Dark store', 'a small closed store used only to pick online orders'], ['Split shipment', 'one order sent in two or more parcels from different nodes'], ['Order promising', 'quoting a delivery date based on real available stock']],
      cases: [['Nykaa', 'Sells beauty products through an app, a website and physical stores across Indian cities, so it must balance warehouse and store fulfilment.'],
        ['Reliance Retail (JioMart)', 'Uses its large store network to serve online grocery orders in many cities, a ship-from-store style model.'],
        ['Blinkit and Zepto', 'Fill nearly all orders from dense networks of dark stores to promise delivery in minutes.'],
        ['Inditex (Zara)', 'Moved to an integrated stock view so that online orders can be filled from stores or warehouses.'],
        ['Target (USA)', 'Turned stores into fulfilment hubs, filling most online orders from stores to cut cost and time.'],
        ['Decathlon India', 'Offers online ordering with store pickup and delivery from stores in many cities.']],
      sources: 'Company annual reports and press releases; Chopra and Meindl, omni-channel network design',
      extra: [{ kicker: 'Fulfilment options', title: 'Strengths and weaknesses', cols: 2, items: [['Central warehouse', 'Lowest handling cost at scale, widest range, slowest to far customers'], ['Ship-from-store', 'Uses existing stock and buildings, fast in cities, risk of store stock errors'], ['Dark store', 'Fastest, accurate picking, high fixed cost, small range'], ['BOPIS', 'No last-mile cost, brings footfall to stores, needs reliable stock data']] }]
    },
    quiz: [
      { q: 'What does a single view of inventory prevent most directly?', o: ['Selling stock online that a store already sold', 'Paying rent on a central warehouse', 'Customers visiting a store to collect', 'Delivery partners charging per order'], a: 0 },
      { q: 'Which node is usually fastest for a metro customer?', o: ['A dark store in the same city', 'A central warehouse in another state', 'A factory warehouse near the plant', 'A port warehouse for imports'], a: 0 },
      { q: 'What is a split shipment?', o: ['One order sent as parcels from different nodes', 'Two customers sharing one delivery van', 'A return sent back to the warehouse', 'An order paid for in two instalments'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which node should fill it?', bloom: 'L2', pick: 10,
        brief: 'Each card is a real order situation. Choose the node that fits best.',
        buckets: [{ id: 'dc', label: 'Central warehouse' }, { id: 'st', label: 'Store' }, { id: 'dk', label: 'Dark store' }],
        items: [{ t: 'A lipstick ordered in Bengaluru for delivery in 20 minutes', b: 'dk', why: 'Only a nearby dark store can pick and deliver in minutes.' },
          { t: 'A bulky gift set to a small town with no store, 3-day promise', b: 'dc', why: 'The warehouse has the range and the lowest cost; the promise allows time.' },
          { t: 'A customer will collect the order at her local mall store this evening', b: 'st', why: 'Buy online, pick up in store uses store stock and saves last-mile cost.' },
          { t: 'A rare imported fragrance kept in only one location', b: 'dc', why: 'Slow movers are pooled centrally.' },
          { t: 'A same-day order in Pune where the store has plenty of stock', b: 'st', why: 'Ship-from-store is fast and uses existing stock.' },
          { t: 'Late-night grocery top-up in Gurugram', b: 'dk', why: 'Quick commerce runs on dark stores open late.' },
          { t: 'A 25-item order for a salon, next week', b: 'dc', why: 'Large orders are cheapest to pick and pack at the warehouse.' },
          { t: 'An exchange of a wrong shade, customer is near a store', b: 'st', why: 'Stores handle returns and exchanges well.' },
          { t: 'Festive sale peak: 3x orders in one metro for 2 days', b: 'dk', why: 'Dense city demand at peak suits dark stores near customers.' },
          { t: 'A pan-India launch order shipping to 300 pin codes', b: 'dc', why: 'Broad reach and volume suit the central warehouse.' },
          { t: 'Store stock of an item is high and sales are slow', b: 'st', why: 'Filling online orders from that store clears slow stock.' },
          { t: 'Ten-minute delivery promise for daily essentials', b: 'dk', why: 'The promise is only possible from a dark store close by.' }],
        debriefTitle: 'Route by promise, range and location', debrief: 'Speed promises point to dark stores, range and scale point to the warehouse, and existing local stock points to stores. A good router decides order by order.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the routing mix', bloom: 'L4', panel: 'Routing rules', goal: 'max', floorRatio: 0.7, metricName: 'monthly profit (INR lakh)', metricDp: 1,
        brief: 'You run online operations for an Indian beauty retailer with stores in 40 cities. Choose what share of orders each node fills, the delivery promise, and whether stock is managed in silos or as one pool.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Speed sells, but only with the right stock view', debrief: 'The best plans use a single view of stock, ship a meaningful share from stores, and promise only what the network can deliver. Dark stores pay when the promise is fast and demand is dense.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Festive season rush', bloom: 'L4',
        brief: 'The festive sale is coming. Orders will triple for a week. Make four operating decisions.',
        start: { profit: 100, otd: 85, nps: 60 },
        kpis: [{ key: 'profit', label: 'Profit index' }, { key: 'otd', label: 'On-time delivery', suffix: '%' }, { key: 'nps', label: 'Customer score' }],
        rounds: [
          { title: 'Stock positioning', text: 'Forecasts show the top 200 products will drive 70 percent of sale orders.', options: [
            { t: 'Pre-position top sellers in city stores and dark stores', fx: { profit: 8, otd: 6, nps: 5 }, note: 'Placing fast movers close to demand before the peak is standard practice for Indian e-commerce sales.' },
            { t: 'Keep all stock in the central warehouse', fx: { profit: -4, otd: -8, nps: -5 }, note: 'The warehouse becomes the bottleneck and deliveries slip.' }] },
          { title: 'Promise during the sale', text: 'Marketing wants to advertise next-day delivery everywhere.', options: [
            { t: 'Promise next day in metros, 3 days elsewhere', fx: { profit: 5, otd: 5, nps: 4 }, note: 'Honest, network-based promises protect trust.' },
            { t: 'Promise next day everywhere', fx: { profit: 2, otd: -12, nps: -10 }, note: 'Missed promises hurt more than a slower honest one.' }] },
          { title: 'Store staff', text: 'Store staff are busy with walk-in shoppers during the sale.', options: [
            { t: 'Add temporary pickers in the busiest stores', fx: { profit: -2, otd: 6, nps: 3 }, note: 'Ship-from-store needs labour that does not starve in-store service.' },
            { t: 'Let store staff pick when they are free', fx: { profit: 1, otd: -7, nps: -4 }, note: 'Online orders wait and store customers wait too.' }] },
          { title: 'Returns after the sale', text: 'Return rates rise after the sale.', options: [
            { t: 'Accept returns in any store and restock there', fx: { profit: 4, otd: 0, nps: 6 }, note: 'Store returns are cheaper than reverse courier and bring footfall.' },
            { t: 'Accept returns only by courier to the warehouse', fx: { profit: -5, nps: -4 }, note: 'Reverse logistics cost rises and stock is unavailable for longer.' }] }],
        score: (s) => 0.35 * Math.min(100, s.profit) + 0.4 * s.otd + 0.25 * s.nps,
        summary: (s) => 'Profit index ' + s.profit + ', on-time ' + s.otd + '%, customer score ' + s.nps + '.',
        debriefTitle: 'Peaks test the whole network', debrief: 'Omni-channel strength shows at peaks: stock placed early, honest promises, enough hands in stores and easy returns.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your retailer, your costs', minutes: 10, bloom: 'L5', panel: 'Routing rules', goal: 'max', floorRatio: 0.7, metricName: 'monthly profit (INR lakh)', metricDp: 1,
      brief: 'Your team code changes order volume, basket value and the cost of each node. Find the most profitable routing mix within 10 minutes.',
      controls, model,
      setup: (r) => ({ orders: Math.round(30000 + r() * 70000), aov: Math.round(600 + r() * 1200), gm: +(0.25 + r() * 0.2).toFixed(2), cDc: Math.round(110 + r() * 70), cSt: Math.round(95 + r() * 60), cDk: Math.round(105 + r() * 60), dkFixed: Math.round(5 + r() * 10), note: 'Your retailer has its own costs this time. Check cost per order and profit as you change the mix.' }),
      debrief: 'The right mix depends on basket value, node costs and density. A single view of stock helps in almost every case.' },
    reflect: { title: 'How should Indian retailers route orders?', prompts: ['What routing mix won in Mission 2, and why?', 'Why does a single view of inventory change the value of ship-from-store?', 'Pick an Indian retailer you use (for example a fashion, beauty, grocery or electronics brand). How should it route online orders, and what one risk should it manage?'],
      rubric: [['Routing logic', 'Explains node choice by cost, speed and stock', 'Explains two of the three', 'Lists choices only', 'Missing'], ['Inventory visibility', 'Explains its effect with evidence', 'Explains its effect', 'Mentions it', 'Missing'], ['Company application', 'Specific and realistic', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 3 moves to transportation. Road, rail or waterway?' }
  });
})();
