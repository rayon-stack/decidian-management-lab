// @page scm-wh scm/warehouse-slotting Warehouse Slotting
(function () {
  const controls = [
    { id: 'slot', label: 'Slotting rule', options: [['code', 'By SKU code (alphabetical)'], ['abc', 'ABC by pick frequency: fast movers near the dock'], ['abcx', 'ABC plus items often ordered together placed side by side']], value: 'code' },
    { id: 'flow', label: 'Layout', options: [['i', 'I-flow: receive at one end, ship at the other'], ['u', 'U-flow: receiving and shipping on the same side']], value: 'i' },
    { id: 'pick', label: 'Picking method', options: [['single', 'One order at a time'], ['batch', 'Batch: one picker collects 6 orders per trip'], ['zone', 'Zone and wave: pickers stay in zones, orders merged at packing']], value: 'single' },
    { id: 'tech', label: 'Picking technology', options: [['paper', 'Paper pick lists'], ['rf', 'Handheld RF scanners'], ['light', 'Pick-to-light in the fast zone']], value: 'paper' }];
  function model(v, c) {
    let travel = c.travel * { code: 1, abc: 0.62, abcx: 0.55 }[v.slot] * (v.flow === 'u' ? 0.88 : 1);
    travel *= { single: 1, batch: 0.45, zone: 0.4 }[v.pick];
    let search = c.search * { paper: 1, rf: 0.7, light: 0.45 }[v.tech];
    const extra = { single: 0, batch: 0.5, zone: 1.1 }[v.pick] * (v.tech === 'paper' ? 1.4 : 1);   // sorting and consolidation after picking
    const mins = travel + search + c.pickT + extra;
    const err = { paper: 0.012, rf: 0.003, light: 0.0015 }[v.tech] * ({ single: 1, batch: 1.3, zone: 1.1 }[v.pick]);
    const techCost = { paper: 0, rf: c.rf, light: c.light }[v.tech] + (v.pick === 'zone' ? c.wms : 0);
    const labour = mins / 60 * c.wage, errors = err * c.errCost;
    const perOrder = labour + errors + techCost / (c.orders * 300);
    const pickers = Math.ceil(c.orders * mins / 60 / 7.5);
    return { metric: perOrder, kpis: [['Cost per order (INR)', perOrder.toFixed(1)], ['Minutes per order', mins.toFixed(1)], ['Picking errors', (err * 100).toFixed(2) + '%'], ['Pickers needed per day', pickers]],
      chart: { type: 'bar', stacked: true, horizontal: true, labels: ['Minutes per order'], series: [{ name: 'Travel', data: [+travel.toFixed(2)], stack: 'a' }, { name: 'Search and confirm', data: [+search.toFixed(2)], stack: 'a' }, { name: 'Pick', data: [c.pickT], stack: 'a' }, { name: 'Sort and consolidate', data: [+extra.toFixed(2)], stack: 'a' }] },
      note: c.note };
  }
  const BASE = { travel: 6, search: 2.2, pickT: 1.6, wage: 220, errCost: 450, orders: 3000, rf: 18e5, light: 60e5, wms: 15e5, note: 'Case: an e-commerce fulfilment centre near Bhiwandi ships about 3,000 orders a day with 3 to 4 items each. Travel is about half of picking time, as in many studies of manual warehouses.' };

  SIMKIT.run({
    id: 'scm-wh', course: 'SCM', courseKey: 'scm', module: 'M2', co: '', icon: '🏬', bloom: 'L3 to L4', minutes: 40,
    title: 'Warehouse Slotting', tagline: 'Lay out a fulfilment centre, slot the fast movers, choose the picking method and technology, and cut the cost of every order.',
    concept: {
      idea: { title: 'In most warehouses, pickers spend half their time walking.', html: `<p class="muted"><b style="color:var(--ink)">Order picking</b> is usually the most labour-intensive and costly warehouse activity. Tompkins and colleagues (<b style="color:var(--ink)">Facilities Planning</b>) report that travel can be around half of a picker's time. So the biggest gains come from reducing walking: put fast movers close to the dock, keep items that sell together side by side, and choose a layout and picking method that shortens trips.</p>
        <p class="muted" style="margin-top:12px"><b style="color:var(--ink)">Slotting</b> assigns each SKU to a location, often by ABC analysis of pick frequency. <b style="color:var(--ink)">Batch picking</b> collects several orders in one trip; <b style="color:var(--ink)">zone picking</b> keeps pickers in an area and merges orders later. Technology such as RF scanning and pick-to-light cuts search time and errors, but costs money. The right mix depends on order profile and volume.</p>` },
      formula: { kicker: 'Picking time per order', f: 'Time = Travel + Search + Pick + Sort and consolidate\nCost per order = Labour time × Wage + Error rate × Cost per error + Technology cost per order', note: 'Pareto: in many warehouses about 20 percent of SKUs make up about 80 percent of picks.' },
      terms: [['Slotting', 'assigning SKUs to storage locations'], ['ABC analysis', 'ranking SKUs by pick frequency or value'], ['Batch picking', 'picking several orders in one trip'], ['Zone picking', 'each picker works one area; orders merge later'], ['U-flow layout', 'receiving and shipping on the same side to share docks and shorten travel']],
      cases: [['E-commerce in India', 'Fulfilment centres around Bhiwandi, Gurugram and Hoskote handle peaks of many times normal volume during festive sales.'],
        ['Pick-to-light', 'Used in pharmacy and FMCG distribution for fast, accurate picking of small items.'],
        ['Goods-to-person robots', 'Some large warehouses use robots that bring shelves to pickers, removing most travel.'],
        ['Quick-commerce dark stores', 'Dark stores slot the fastest items closest to the packing table to pick an order in a couple of minutes.'],
        ['Pharma distributors', 'Batch picking with scanning keeps errors low on many small orders.'],
        ['Toolkit approach', 'Practitioner toolkits recommend regular re-slotting as demand changes.']],
      sources: 'Tompkins et al., Facilities Planning; Richards and Grinsted, The Logistics and Supply Chain Toolkit; Langley et al., Supply Chain Management: A Logistics Perspective, warehousing chapter',
      extra: [{ kicker: 'Picking methods', title: 'When each one fits', cols: 3, items: [['Single order', 'Few, large orders'], ['Batch', 'Many small orders with common items'], ['Zone and wave', 'Very high volume and large warehouses']] }]
    },
    quiz: [
      { q: 'Which activity usually takes the most picking time in a manual warehouse?', o: ['Travel', 'Printing labels', 'Packing tape', 'Unloading'], a: 0 },
      { q: 'Where should the fastest-moving SKUs be placed?', o: ['Closest to the dispatch dock at waist height', 'At the back on high shelves', 'In random places', 'Outside the building'], a: 0 },
      { q: 'What is a drawback of batch picking?', o: ['Orders must be sorted after picking', 'More walking per order', 'It needs no system', 'Pickers carry one item only'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Slot it', bloom: 'L2', pick: 10, panel: 'Which zone should each item go to?',
        brief: 'Assign each SKU to the golden zone near the dock, the middle zone or the back reserve.',
        buckets: [{ id: 'g', label: 'Golden zone near dock' }, { id: 'm', label: 'Middle zone' }, { id: 'b', label: 'Back or high reserve' }],
        items: [{ t: 'Phone chargers: 900 picks a day', b: 'g', why: 'Very fast mover.' },
          { t: 'Winter jackets in June: 3 picks a day', b: 'b', why: 'Slow and seasonal.' },
          { t: 'Earphones: 700 picks a day', b: 'g', why: 'Fast mover.' },
          { t: 'Pressure cookers: 120 picks a day', b: 'm', why: 'Medium mover, bulky.' },
          { t: 'Spare stock of a promotion item', b: 'b', why: 'Reserve stock replenishes the pick face.' },
          { t: 'Screen guards, often ordered with phones', b: 'g', why: 'Fast and paired with phones.' },
          { t: 'Mixer grinders: 80 picks a day', b: 'm', why: 'Medium mover.' },
          { t: 'Discontinued models awaiting return to vendor', b: 'b', why: 'No picks.' },
          { t: 'Batteries: 600 picks a day', b: 'g', why: 'Fast and small.' },
          { t: 'Office chairs: 15 picks a day, heavy', b: 'b', why: 'Slow and bulky; floor level reserve.' },
          { t: 'Water bottles: 150 picks a day', b: 'm', why: 'Medium.' },
          { t: 'Festive gift boxes after Diwali', b: 'b', why: 'Demand has ended.' }],
        debriefTitle: 'Pick frequency drives location', debrief: 'Fast movers go in the golden zone, close and at waist height. Slow, bulky and reserve stock goes to the back or up high.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Cut the cost per order', bloom: 'L4', panel: 'Your warehouse design', goal: 'min', sharp: 2, metricName: 'cost per order (INR)', metricDp: 1,
        brief: 'The centre slots by SKU code, uses an I-flow layout, picks one order at a time on paper. Redesign slotting, layout, picking method and technology for the lowest cost per order.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Cut travel first, then search and errors', debrief: 'ABC slotting with paired items, a U-flow layout and batch picking remove most walking. RF scanners cut search and errors at modest cost. Pick-to-light and zone picking pay only at higher volumes.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Big Billion Days', bloom: 'L5',
        brief: 'A festive sale will bring five times normal orders for a week. Decide.',
        start: { ontime: 80, cost: 50, err: 30 },
        kpis: [{ key: 'ontime', label: 'Orders shipped on time', suffix: '%' }, { key: 'cost', label: 'Cost index' }, { key: 'err', label: 'Error risk', suffix: '%' }],
        rounds: [
          { title: 'Re-slot', text: 'The sale has 200 hero products.', options: [
            { t: 'Re-slot hero products to a dedicated fast zone before the sale', fx: { ontime: 10, err: -4 }, note: 'Slotting should follow the demand you expect, not last month\'s.' },
            { t: 'Keep the usual slots', fx: { ontime: -8 }, note: 'Pickers walk across the building for every hero item.' }] },
          { title: 'Temporary staff', text: 'You hire 300 temporary pickers.', options: [
            { t: 'Train them for two days with RF scanners in simple zones', fx: { err: -8, cost: 3 }, note: 'Scanners and zones help new staff work accurately.' },
            { t: 'Send them straight to the floor with paper lists', fx: { err: 15, ontime: -4 }, note: 'Errors and mis-picks spike.' }] },
          { title: 'Waves', text: 'Carriers collect at 2 pm and 8 pm.', options: [
            { t: 'Plan picking waves to match carrier cut-offs', fx: { ontime: 8 }, note: 'Waves synchronise picking with dispatch.' },
            { t: 'Pick in order of arrival', fx: { ontime: -6 }, note: 'Orders miss the truck.' }] },
          { title: 'Returns', text: 'Returns will surge after the sale.', options: [
            { t: 'Set up a separate returns area and process', fx: { cost: -3, err: -3 }, note: 'Returns mixed with outbound cause chaos.' },
            { t: 'Handle returns in the main flow', fx: { ontime: -5, err: 5 }, note: 'Congestion and mix-ups.' }] }],
        score: (s) => 0.45 * Math.min(100, s.ontime) + 0.25 * (100 - Math.max(0, s.cost - 20)) + 0.3 * (100 - s.err),
        summary: (s) => 'On time ' + s.ontime + '%, cost index ' + s.cost + ', error risk ' + s.err + '%.',
        debriefTitle: 'Peak readiness is designed in advance', debrief: 'Re-slot for the peak, equip temporary staff, plan waves to carrier cut-offs and separate returns.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your warehouse, your volume', minutes: 10, bloom: 'L5', panel: 'Your warehouse design', goal: 'min', sharp: 2, metricName: 'cost per order (INR)', metricDp: 1,
      brief: 'Your team code changes volume, wages, travel distances and technology prices. Find the lowest cost per order within 10 minutes.',
      controls, model,
      setup: (r) => ({ travel: +(3 + r() * 6).toFixed(1), search: +(1 + r() * 2.5).toFixed(1), pickT: +(1 + r() * 1.5).toFixed(1), wage: Math.round(150 + r() * 200), errCost: Math.round(250 + r() * 600), orders: Math.round(800 + r() * 12000), rf: Math.round(10e5 + r() * 20e5), light: Math.round(40e5 + r() * 45e5), wms: Math.round(8e5 + r() * 20e5), note: 'Your centre differs. High volume makes technology pay; long travel makes slotting and batching pay.' }),
      debrief: 'Volume decides whether technology pays back. Travel distance decides how much slotting and batching are worth.' },
    reflect: { title: 'Where does warehouse time go?', prompts: ['Which design did you choose in Mission 2, and how many minutes per order did it save?', 'Why is slotting by pick frequency better than by SKU code?', 'Visit or imagine a store room, library or kitchen you know. How would you slot it to cut walking?'],
      rubric: [['Concepts', 'Correct use of slotting, picking methods and layout', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific space with a realistic redesign', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Omni-channel Order Router decides which site serves each order.' }
  });
})();
