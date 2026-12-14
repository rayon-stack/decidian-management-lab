// @page scm-scor scm/scor-scorecard SCOR Scorecard
(function () {
  const ATTR = ['Reliability', 'Responsiveness', 'Agility', 'Cost', 'Assets'];
  const INIT = (r) => {
    const j = (v) => r ? +(v * (0.7 + r() * 0.6)).toFixed(1) : v;
    return [
      { t: 'Barcode scanning at every dispatch point', d: 'Fewer wrong or incomplete shipments', cost: 3, fx: [j(12), 0, 0, j(2), 0] },
      { t: 'Second shift at the packing centre', d: 'Same-day dispatch for orders before 6 pm', cost: 4, fx: [0, j(14), j(4), j(-3), 0] },
      { t: 'Flexible contract with a second 3PL', d: 'Can add 30 percent volume within two weeks', cost: 3, fx: [0, j(2), j(15), j(-1), 0] },
      { t: 'Route optimisation software', d: 'Fewer kilometres and trucks', cost: 3, fx: [j(2), j(2), 0, j(12), 0] },
      { t: 'Vendor-managed inventory with top suppliers', d: 'Suppliers keep stock topped up; fewer days of stock', cost: 4, fx: [j(3), 0, j(3), j(3), j(14)] },
      { t: 'Negotiate 60-day supplier payment terms', d: 'Improves cash-to-cash cycle; suppliers may raise prices', cost: 1, fx: [0, 0, 0, j(-2), j(9)] },
      { t: 'Forecast collaboration with key customers', d: 'Fewer stockouts and rush orders', cost: 3, fx: [j(8), j(3), j(4), j(3), j(4)] },
      { t: 'Fancy executive dashboard with 80 KPIs', d: 'Looks impressive; nobody acts on it', cost: 3, fx: [0, 0, 0, 0, 0] },
      { t: 'Air freight for all inbound stock', d: 'Faster, far more costly', cost: 3, fx: [j(1), j(5), j(3), j(-30), j(-4)] }];
  };
  function model(sel, items, c) {
    const w = c.w, gain = [0, 0, 0, 0, 0];
    items.forEach((x, i) => { if (sel[i]) x.fx.forEach((f, k) => gain[k] += f); });
    const score = gain.reduce((a, g, k) => a + g * w[k], 0);
    return { metric: score, kpis: [['Weighted scorecard gain', score.toFixed(1)], ...ATTR.slice(0, 3).map((a, k) => [a, (gain[k] >= 0 ? '+' : '') + gain[k].toFixed(0)])],
      chart: { type: 'bar', labels: ATTR, ymin: -20, series: [{ name: 'Change in each attribute (points)', data: gain.map(g => +g.toFixed(1)) }, { name: 'Weight in your strategy × 50', data: w.map(x => +(x * 50).toFixed(1)) }] },
      note: c.note };
  }
  const BASE = { w: [0.35, 0.3, 0.15, 0.1, 0.1], note: 'Strategy: a premium online grocer that competes on reliable, fast delivery. Weights: reliability 35, responsiveness 30, agility 15, cost 10, assets 10.' };
  const it0 = INIT(null);

  SIMKIT.run({
    id: 'scm-scor', course: 'SCM', courseKey: 'scm', module: 'M1', co: '', icon: '📏', bloom: 'L2 to L4', minutes: 40,
    title: 'SCOR Scorecard', tagline: 'Use the SCOR model\'s five performance attributes to pick improvement projects that fit a company\'s strategy.',
    concept: {
      idea: { title: 'Measure what your strategy promises customers.', html: `<p class="muted">The <b style="color:var(--ink)">SCOR model</b> (Supply Chain Operations Reference), developed by the Supply Chain Council and now maintained by ASCM, describes supply chains with standard processes (Plan, Source, Make, Deliver, Return, Enable) and standard metrics. Its performance attributes include <b style="color:var(--ink)">reliability</b>, <b style="color:var(--ink)">responsiveness</b>, <b style="color:var(--ink)">agility</b>, <b style="color:var(--ink)">cost</b> and <b style="color:var(--ink)">asset management efficiency</b>. Newer versions add sustainability and resilience themes.</p>
        <p class="muted" style="margin-top:12px">No chain can be best at everything. A responsive chain weights reliability and speed; an efficient chain weights cost and assets. A good scorecard uses a few metrics per attribute, such as <b style="color:var(--ink)">perfect order fulfilment</b>, <b style="color:var(--ink)">order fulfilment cycle time</b>, <b style="color:var(--ink)">upside flexibility</b>, <b style="color:var(--ink)">total supply chain cost</b> and <b style="color:var(--ink)">cash-to-cash cycle time</b>, weighted by strategy.</p>` },
      formula: { kicker: 'Two key SCOR metrics', f: 'Perfect order fulfilment = Orders delivered complete, on time, damage-free and with correct documents ÷ Total orders\nCash-to-cash cycle time = Days of inventory + Days of receivables - Days of payables', note: 'A perfect order must meet every condition at once, so it is usually much lower than any single measure.' },
      terms: [['Reliability', 'delivering the right product, quantity, time, condition and documents'], ['Responsiveness', 'speed of delivering to customers'], ['Agility', 'ability to respond to changes in demand or supply'], ['Cost', 'cost of operating the supply chain'], ['Asset management', 'how well assets and working capital are used']],
      cases: [['ASCM SCOR', 'SCOR is maintained by ASCM (formerly APICS and the Supply Chain Council) and used by firms worldwide to benchmark.'],
        ['Gartner Top 25', 'Gartner\'s annual supply chain ranking combines financial and peer-opinion measures.'],
        ['Online grocery in India', 'Grocery apps compete on slot reliability and speed, so their scorecards weight delivery promise heavily.'],
        ['Cement and steel', 'Efficient bulk chains focus on cost per tonne and asset use.'],
        ['Dell', 'Dell\'s negative cash-to-cash cycle in its build-to-order era is a well-known example of asset efficiency.'],
        ['Perfect order', 'Many firms find their perfect order rate is far below their on-time rate once all conditions are combined.']],
      sources: 'ASCM, SCOR Digital Standard; Langley et al., Supply Chain Management: A Logistics Perspective, performance measurement chapter; Richards and Grinsted, The Logistics and Supply Chain Toolkit',
      extra: [{ kicker: 'SCOR processes', title: 'Plan, Source, Make, Deliver, Return, Enable', cols: 3, items: [['Plan', 'Balance demand and supply'], ['Source and Make', 'Buy and produce'], ['Deliver and Return', 'Fulfil orders and take products back']] }]
    },
    quiz: [
      { q: 'Inventory 40 days, receivables 30 days, payables 50 days. Cash-to-cash cycle?', o: ['20 days', '120 days', '60 days', '-20 days'], a: 0 },
      { q: 'Which attribute does order fulfilment cycle time measure?', o: ['Responsiveness', 'Cost', 'Assets', 'Agility'], a: 0 },
      { q: 'An efficient, low-cost chain should weight which attributes most?', o: ['Cost and asset management', 'Agility only', 'Responsiveness only', 'None'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which attribute?', bloom: 'L2', pick: 10, panel: 'Match each metric to its SCOR attribute',
        brief: 'Match each metric to the SCOR performance attribute it belongs to.',
        buckets: [{ id: 'r', label: 'Reliability' }, { id: 's', label: 'Responsiveness' }, { id: 'a', label: 'Agility' }, { id: 'c', label: 'Cost or assets' }],
        items: [{ t: 'Perfect order fulfilment', b: 'r', why: 'Reliability.' },
          { t: 'Order fulfilment cycle time', b: 's', why: 'Responsiveness.' },
          { t: 'Upside supply chain flexibility (days to add 20 percent)', b: 'a', why: 'Agility.' },
          { t: 'Cash-to-cash cycle time', b: 'c', why: 'Asset management.' },
          { t: 'Percent of orders with correct documents', b: 'r', why: 'Part of the perfect order.' },
          { t: 'Total supply chain management cost', b: 'c', why: 'Cost.' },
          { t: 'Days to recover from a supplier failure', b: 'a', why: 'Agility and resilience.' },
          { t: 'Source cycle time', b: 's', why: 'Responsiveness.' },
          { t: 'Return on fixed assets', b: 'c', why: 'Assets.' },
          { t: 'Orders delivered damage-free', b: 'r', why: 'Reliability.' },
          { t: 'Make cycle time', b: 's', why: 'Responsiveness.' },
          { t: 'Inventory days of supply', b: 'c', why: 'Assets.' }],
        debriefTitle: 'A shared language for performance', debrief: 'SCOR gives every firm the same metric definitions, so you can benchmark and link metrics to strategy.' },
      { type: 'allocate', level: 'Applied · Apply and Analyze', title: 'Fund the scorecard', bloom: 'L4', panel: 'Improvement budget: 12 points', budget: 12, unit: 'points', costLabel: 'Cost', metricName: 'Weighted scorecard gain',
        brief: 'A premium online grocer competes on reliable, fast delivery. You have 12 budget points. Choose projects that raise the weighted scorecard most. Check each project\'s effect on all five attributes.',
        items: it0.map(x => ({ ...x, d: x.d + ' · ' + ATTR.map((a, k) => x.fx[k] ? a.slice(0, 5) + ' ' + (x.fx[k] > 0 ? '+' : '') + x.fx[k] : '').filter(Boolean).join(', ') })),
        model: (sel, items) => model(sel, items, BASE),
        debriefTitle: 'Fit the projects to the strategy', debrief: 'For a reliability and speed strategy, dispatch scanning and forecast collaboration lead. A second packing shift or a flexible 3PL contract adds most of the rest. Air freight wrecks cost, and an 80-KPI dashboard changes nothing.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Designing the scorecard', bloom: 'L4',
        brief: 'Leadership asks you to design the monthly scorecard. Four decisions follow.',
        start: { focus: 50, insight: 50, gaming: 40 },
        kpis: [{ key: 'focus', label: 'Focus', suffix: '%' }, { key: 'insight', label: 'Insight' }, { key: 'gaming', label: 'Risk of gaming', suffix: '%' }],
        rounds: [
          { title: 'How many metrics?', text: 'Each department wants its own metrics on the board.', options: [
            { t: 'One or two top metrics per attribute, with drill-down below', fx: { focus: 15, insight: 6 }, note: 'SCOR uses levels: a few level 1 metrics, with diagnostics underneath.' },
            { t: 'Show all 80 metrics', fx: { focus: -15 }, note: 'Nobody can act on 80 numbers.' }] },
          { title: 'On-time definition', text: 'Delivery counts as on time if it arrives within three days of promise.', options: [
            { t: 'Measure against the date promised to the customer', fx: { insight: 10, gaming: -10 }, note: 'Generous definitions hide real performance.' },
            { t: 'Keep the generous window', fx: { gaming: 12 }, note: 'Metrics look good while customers complain.' }] },
          { title: 'Perfect order', text: 'On time is 96 percent, but complaints are rising.', options: [
            { t: 'Track perfect orders: on time, complete, undamaged and correctly invoiced', fx: { insight: 12 }, note: 'The perfect order rate may be 80 percent and reveal the real gaps.' },
            { t: 'On time is enough', fx: { insight: -6 }, note: 'Partial deliveries and damage stay hidden.' }] },
          { title: 'Incentives', text: 'Bonuses will be tied to the scorecard.', options: [
            { t: 'Use a balanced set so one metric cannot be gamed at others\' expense', fx: { gaming: -12, focus: 4 }, note: 'Single-metric bonuses invite gaming.' },
            { t: 'Pay on cost alone', fx: { gaming: 15, insight: -4 }, note: 'Service will be cut to save cost.' }] }],
        score: (s) => 0.35 * Math.min(100, s.focus) + 0.35 * Math.min(100, s.insight) + 0.3 * (100 - s.gaming),
        summary: (s) => 'Focus ' + s.focus + '%, insight ' + s.insight + ', gaming risk ' + s.gaming + '%.',
        debriefTitle: 'Few, honest, balanced metrics', debrief: 'A good scorecard has a few metrics per attribute, customer-based definitions, the perfect order, and balanced incentives.' }
    ],
    challenge: { type: 'allocate', level: 'Timed · Evaluate', title: 'Your strategy, your scorecard', minutes: 8, bloom: 'L5', panel: 'Improvement budget: 12 points', budget: 12, unit: 'points', costLabel: 'Cost', metricName: 'Weighted scorecard gain',
      brief: 'Your team code gives a different strategy (weights) and project effects. Choose within 8 minutes.',
      items: (r) => { const its = INIT(r); const w = [r(), r(), r(), r(), r()]; const s = w.reduce((a, b) => a + b, 0); ITEMSW = w.map(x => +(x / s).toFixed(2)); return its.map(x => ({ ...x, d: x.d + ' · ' + ATTR.map((a, k) => x.fx[k] ? a.slice(0, 5) + ' ' + (x.fx[k] > 0 ? '+' : '') + x.fx[k] : '').filter(Boolean).join(', ') + ' · Your weights: ' + ATTR.map((a, k) => a.slice(0, 5) + ' ' + Math.round(ITEMSW[k] * 100)).join(', ') })); },
      model: (sel, items) => model(sel, items, { w: ITEMSW, note: 'Your strategy weights: ' + ATTR.map((a, k) => a + ' ' + Math.round(ITEMSW[k] * 100)).join(', ') + '.' }),
      debrief: 'The same projects score differently under different strategies. Strategy decides what to improve.' },
    reflect: { title: 'What should a supply chain be best at?', prompts: ['Which projects did you fund in Mission 2, and why did they fit the strategy?', 'Explain why the perfect order rate is lower than the on-time rate.', 'Choose a company you know. Set weights for the five SCOR attributes and name one metric for each.'],
      rubric: [['Concepts', 'Correct use of SCOR attributes and metrics', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Strategy link', 'Weights clearly follow strategy', 'Some link', 'Weak link', 'None'], ['Application', 'Specific company and metrics', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Spice Route Trader looks back at supply chains in ancient India.' }
  });
  var ITEMSW;
})();
