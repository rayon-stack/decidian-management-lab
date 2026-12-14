// @page som-mrp som/mrp-explosion MRP Explosion
(function () {
  const controls = [
    { id: 'rule', label: 'Lot sizing for bodies and lids (made in-house)', options: [['l4l', 'Lot-for-lot (make exactly the net need)'], ['foq', 'Fixed order quantity of 1,500'], ['poq2', 'Period order quantity: 2 weeks of need'], ['poq3', 'Period order quantity: 3 weeks of need']], value: 'foq' },
    { id: 'ss', label: 'Safety stock of gaskets (units)', min: 0, max: 600, step: 100, value: 0 },
    { id: 'slt', label: 'Gasket ordering', options: [['none', 'Order with the normal 2-week lead time'], ['one', 'Add 1 week of safety lead time']], value: 'none' }];
  function plan(gross, onHand, LT, rule, ss, foq) {
    const W = gross.length, rec = Array(W).fill(0); let inv = onHand, end = [];
    for (let t = 0; t < W; t++) {
      let net = gross[t] + ss - inv;
      if (net > 0) {
        let q = net;
        if (rule === 'foq') q = Math.ceil(net / foq) * foq;
        if (rule === 'poq2' || rule === 'poq3') { const k = rule === 'poq2' ? 2 : 3; q = net; for (let j = t + 1; j < Math.min(W, t + k); j++) q += gross[j]; }
        rec[t] = q; inv += q;
      }
      inv -= gross[t]; end.push(inv);
    }
    const rel = rec.map((_, t) => rec[t + LT] || 0);                             // release LT weeks earlier
    const late = rec.slice(0, LT).reduce((a, b) => a + b, 0);                       // receipts needed before the plan can release them
    return { rec, rel, end, late };
  }
  function model(v, c) {
    const cooker = plan(c.mps, c.oh.cooker, 1, 'l4l', 0);                        // final assembly
    const body = plan(cooker.rel, c.oh.body, 2, v.rule, 0, 1500), lid = plan(cooker.rel, c.oh.lid, 1, v.rule, 0, 1500);
    const gLT = 2 + (v.slt === 'one' ? 1 : 0), gasket = plan(cooker.rel, c.oh.gasket, gLT, 'l4l', v.ss, 0);
    const setups = [body, lid].reduce((a, p) => a + p.rec.filter(x => x > 0).length, 0) * c.setup + gasket.rec.filter(x => x > 0).length * c.order;
    const hold = [body, lid].reduce((a, p) => a + p.end.reduce((s, x) => s + Math.max(0, x), 0), 0) * c.hold + gasket.end.reduce((s, x) => s + Math.max(0, x), 0) * c.holdG;
    // gasket supplier is late by one week on a share of orders: protection comes from safety stock or safety lead time
    const gOrders = gasket.rec.map((q, t) => [q, t]).filter(([q]) => q > 0);
    const shortUnits = v.slt === 'one' ? 0 : gOrders.reduce((a, [q, t]) => a + c.pLate * Math.max(0, cooker.rel[t] - v.ss), 0);
    const extraHoldSLT = v.slt === 'one' ? gOrders.reduce((a, [q]) => a + q, 0) * c.holdG : 0;  // receiving a week early
    const shortage = shortUnits * c.short;
    const pastDue = (body.late + lid.late) > 0 ? (body.late + lid.late) * c.short * 0.2 : 0;
    const total = (setups + hold + extraHoldSLT + shortage + pastDue) / 1e5;
    const wk = c.mps.map((_, i) => 'W' + (i + 1));
    return { metric: total, kpis: [['Total cost over 8 weeks (INR lakh)', total.toFixed(2)], ['Setups and orders', (setups / 1e5).toFixed(2) + ' lakh'], ['Holding', ((hold + extraHoldSLT) / 1e5).toFixed(2) + ' lakh'], ['Expected shortage cost', (shortage / 1e5).toFixed(2) + ' lakh']],
      chart: { type: 'bar', labels: wk, y: 'Units', series: [{ name: 'Body releases', data: body.rel }, { name: 'Lid releases', data: lid.rel }, { name: 'Gasket releases', data: gasket.rel }] },
      note: 'MPS for cookers (weeks 1 to 8): ' + c.mps.join(', ') + '. BOM: 1 body, 1 lid and 1 gasket per cooker. Lead times: assembly 1 week, body 2, lid 1, gasket 2. Setup INR ' + c.setup.toLocaleString('en-IN') + ' a run; gasket order INR ' + c.order + '. Holding INR ' + c.hold + ' a body or lid a week, INR ' + c.holdG + ' a gasket. The gasket supplier is late on about ' + Math.round(c.pLate * 100) + '% of orders; a cooker short of a gasket costs INR ' + c.short + '. ' + c.note };
  }
  const BASE = { mps: [600, 800, 500, 900, 700, 600, 1000, 800], oh: { cooker: 400, body: 900, lid: 700, gasket: 600 }, setup: 16000, order: 1200, hold: 6, holdG: 1, pLate: 0.3, short: 220, note: 'Case: a kitchen appliance maker in Hosur plans pressure cooker production for eight weeks.' };

  SIMKIT.run({
    id: 'som-mrp', course: 'SOM', courseKey: 'som', module: 'M4', co: '', icon: '🧩', bloom: 'L3 to L4', minutes: 45,
    title: 'MRP Explosion', tagline: 'Explode a pressure cooker bill of materials over eight weeks, pick lot sizes and protect against a late gasket supplier.',
    concept: {
      idea: { title: 'Dependent demand is calculated, not forecast.', html: `<p class="muted"><b style="color:var(--ink)">Material requirements planning (MRP)</b> works out how many components are needed and when. It starts from the <b style="color:var(--ink)">master production schedule (MPS)</b> for finished goods, uses the <b style="color:var(--ink)">bill of materials (BOM)</b> to find component needs, subtracts stock on hand and scheduled receipts, and offsets orders by lead time. Components have <b style="color:var(--ink)">dependent demand</b>: once you know how many cookers to build, you know how many lids you need.</p>
        <p class="muted" style="margin-top:12px"><b style="color:var(--ink)">Lot sizing</b> decides how much to make each time: lot-for-lot keeps stock low but needs many setups; fixed or period quantities cut setups but hold more stock. Uncertain supply is protected with <b style="color:var(--ink)">safety stock</b> (extra units) or <b style="color:var(--ink)">safety lead time</b> (ordering earlier). MRP is the heart of ERP systems.</p>` },
      formula: { kicker: 'MRP logic for each item and week', f: 'Net requirement = Gross requirement + Safety stock - Projected on hand - Scheduled receipts\nPlanned order release = Planned receipt offset by the lead time', note: 'Gross requirements for a component = planned order releases of its parent × quantity per parent.' },
      terms: [['MPS', 'what finished goods to build, and when'], ['BOM', 'the list and structure of components per product'], ['Lead time offset', 'releasing an order lead-time weeks before it is needed'], ['Lot-for-lot', 'order exactly the net requirement'], ['Safety lead time', 'ordering earlier than the normal lead time to cover late supply']],
      cases: [['Orlicky', 'Joseph Orlicky popularised MRP at IBM in the 1960s and 1970s.'],
        ['ERP in India', 'Indian manufacturers widely run MRP inside SAP, Oracle or Indian ERPs such as Tally-based add-ons.'],
        ['Kitchen appliance makers', 'Plan cookers, mixers and their many parts through MRP.'],
        ['MRP II', 'Extends MRP to capacity, finance and the whole plant.'],
        ['DDMRP', 'Demand-driven MRP adds strategic buffers to classic MRP.'],
        ['Automotive', 'Car makers run MRP for thousands of parts each day.']],
      sources: 'Stevenson, Operations Management, MRP and ERP chapter; Jacobs and Chase, OSCM, material requirements planning; Krajewski et al., resource planning',
      extra: [{ kicker: 'Lot sizing rules', title: 'Compared', cols: 3, items: [['Lot-for-lot', 'Lowest stock, most setups'], ['Fixed quantity', 'Few setups, leftovers each run'], ['Period order quantity', 'Covers a set number of weeks of need']] }]
    },
    quiz: [
      { q: 'Each cooker needs 1 lid. Cooker planned releases: 500 in week 3. Lid gross requirement?', o: ['500 in week 3', '500 in week 4', '1,000 in week 3', '500 in week 2'], a: 0 },
      { q: 'Gross need 800, on hand 300, safety stock 100. Net requirement?', o: ['600', '500', '800', '400'], a: 0 },
      { q: 'Which demand is dependent?', o: ['Lids for cookers', 'Cookers sold to retailers', 'Spare gaskets sold to consumers', 'Export orders'], a: 0 }
    ],
    missions: [
      { type: 'sequence', level: 'Guided · Understand', title: 'Run the MRP logic', bloom: 'L2', panel: 'Order the MRP steps for one item',
        brief: 'Put the steps MRP follows for one component in the right order.',
        steps: [{ t: 'Take the MPS for the finished cooker', why: 'MRP starts from the master schedule.' },
          { t: 'Explode the BOM to get component gross requirements', why: 'Quantity per parent × parent releases.' },
          { t: 'Subtract on-hand stock and scheduled receipts', why: 'Net out what you already have.' },
          { t: 'Add safety stock to find the net requirement', why: 'Protect against uncertainty.' },
          { t: 'Apply the lot sizing rule to get planned receipts', why: 'Decide how much per order.' },
          { t: 'Offset by lead time to get planned order releases', why: 'Release early enough to arrive on time.' },
          { t: 'Pass releases down as gross needs of the next level', why: 'Repeat level by level.' }],
        debriefTitle: 'Level by level', debrief: 'MRP repeats the same netting, lot sizing and offsetting at each level of the BOM.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Plan eight weeks', bloom: 'L4', panel: 'Your MRP settings', goal: 'min', sharp: 3, metricName: 'total cost over 8 weeks (INR lakh)', metricDp: 2,
        brief: 'The planner uses a fixed lot of 1,500 for bodies and lids and no protection on gaskets, which arrive late about 30 percent of the time. Choose the lot sizing rule and how to protect gasket supply. MRP explodes the BOM and costs the plan.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Match lot size to costs, protect the weak link', debrief: 'With costly setups and cheap holding, covering two or three weeks per run beats making every week. Gaskets are cheap to hold, so a week of safety lead time or enough safety stock removes the shortages for very little.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'MRP in the real plant', bloom: 'L4',
        brief: 'The plan meets the shop floor. Four issues follow.',
        start: { accuracy: 50, nerv: 50, service: 50 },
        kpis: [{ key: 'accuracy', label: 'Data accuracy', suffix: '%' }, { key: 'nerv', label: 'Plan nervousness', suffix: '%' }, { key: 'service', label: 'Service', suffix: '%' }],
        rounds: [
          { title: 'Stock records', text: 'Cycle counts show the gasket stock record is 20% off.', options: [
            { t: 'Start daily cycle counting and fix the root cause', fx: { accuracy: 18, service: 6 }, note: 'MRP is only as good as its data.' },
            { t: 'Add more safety stock instead', fx: { accuracy: -4, service: 2 }, note: 'Covers up a data problem.' }] },
          { title: 'Sales changes the MPS daily', text: 'Small changes ripple through every level.', options: [
            { t: 'Freeze the MPS for the next two weeks', fx: { nerv: -16, service: 4 }, note: 'Time fences calm a nervous plan.' },
            { t: 'Accept every change', fx: { nerv: 14 }, note: 'The shop floor stops trusting the plan.' }] },
          { title: 'Capacity', text: 'Planned body releases exceed press capacity in week 6.', options: [
            { t: 'Run capacity requirements planning and pull some work forward', fx: { service: 10 }, note: 'MRP assumes infinite capacity; check it.' },
            { t: 'Release anyway', fx: { service: -10 }, note: 'Jobs pile up and run late.' }] },
          { title: 'BOM changes', text: 'Engineering switches to a new lid design.', options: [
            { t: 'Control the BOM change with an effective date and use up old stock', fx: { accuracy: 8 }, note: 'Engineering change control avoids obsolete stock.' },
            { t: 'Change the BOM immediately', fx: { accuracy: -6, service: -4 }, note: 'Old lids become scrap and new ones are short.' }] }],
        score: (s) => 0.35 * Math.min(100, s.accuracy) + 0.3 * (100 - s.nerv) + 0.35 * Math.min(100, s.service),
        summary: (s) => 'Accuracy ' + s.accuracy + '%, nervousness ' + s.nerv + '%, service ' + s.service + '%.',
        debriefTitle: 'Good MRP needs discipline', debrief: 'Accurate records, frozen near-term plans, capacity checks and BOM control keep MRP reliable.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Apply', title: 'Your schedule, your costs', minutes: 10, bloom: 'L4', panel: 'Your MRP settings', goal: 'min', sharp: 3, metricName: 'total cost over 8 weeks (INR lakh)', metricDp: 2,
      brief: 'Your team code changes the MPS, stock, setup and holding costs, and supplier lateness. Find the cheapest plan within 10 minutes.',
      controls, model,
      setup: (r) => ({ mps: Array.from({ length: 8 }, () => Math.round((400 + r() * 700) / 50) * 50), oh: { cooker: Math.round(200 + r() * 400), body: Math.round(500 + r() * 800), lid: Math.round(500 + r() * 800), gasket: Math.round(300 + r() * 600) }, setup: Math.round(6000 + r() * 22000), order: Math.round(600 + r() * 1500), hold: Math.round(4 + r() * 14), holdG: +(0.5 + r() * 2).toFixed(1), pLate: +(0.1 + r() * 0.4).toFixed(2), short: Math.round(120 + r() * 250), note: 'Compare setup cost with holding cost before picking a rule.' }),
      debrief: 'High setups favour longer coverage; high holding favours lot-for-lot. Protection is worth it when lateness and shortage cost are high.' },
    reflect: { title: 'Planning materials', prompts: ['Which lot sizing rule won in Mission 2, and why?', 'When would you use safety lead time rather than safety stock?', 'Choose a product you own and sketch a two-level BOM. Which part would you protect most, and why?'],
      rubric: [['Concepts', 'Correct netting, offsetting and lot sizing', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear BOM for a real product', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Shop Floor Scheduling.' }
  });
})();
