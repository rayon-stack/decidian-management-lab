// @page or-sens or/shadow-price-desk Shadow Price Desk
(function () {
  // solve max px*x + py*y over a*x + b*y <= cap (2 variables) by checking every corner point
  function lp(px, py, cons) {
    const lines = cons.map(k => [k[1], k[2], k[3]]).concat([[1, 0, 0], [0, 1, 0]]);
    let best = { z: -1, x: 0, y: 0 };
    for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
      const [a1, b1, c1] = lines[i], [a2, b2, c2] = lines[j], det = a1 * b2 - a2 * b1;
      if (Math.abs(det) < 1e-12) continue;
      const x = (c1 * b2 - c2 * b1) / det, y = (a1 * c2 - a2 * c1) / det;
      if (x < -1e-9 || y < -1e-9) continue;
      if (cons.some(k => k[1] * x + k[2] * y > k[3] + 1e-9)) continue;
      const z = px * x + py * y; if (z > best.z + 1e-9) best = { z, x, y };
    }
    return best;
  }
  const controls = [
    { id: 'm', label: 'Extra mixing hours on overtime', min: 0, max: 30, step: 2, value: 0, grid: 16 },
    { id: 'f', label: 'Extra filling hours (hire a second shift)', min: 0, max: 30, step: 2, value: 20, grid: 16 },
    { id: 't', label: 'Extra titanium dioxide bought (tonnes)', min: 0, max: 40, step: 5, value: 0, grid: 9 }];
  function model(v, c) {
    const cons = [['Mixing', 2, 1, c.cap[0] + v.m, 'hours'], ['Filling line', 1, 1, c.cap[1] + v.f, 'hours'], ['Titanium dioxide', 3, 2, c.cap[2] + v.t, 'tonnes'], ['Distemper demand', 0, 1, c.cap[3], 'thousand litres']];
    const base = lp(c.px, c.py, cons.map((k, i) => [k[0], k[1], k[2], c.cap[i]]));
    const now = lp(c.px, c.py, cons);
    const spend = v.m * c.cost[0] + v.f * c.cost[1] + v.t * c.cost[2];
    const gain = now.z - base.z, net = gain - spend;
    // shadow prices at the base plan, by adding one unit to each resource
    const sp = [0, 1, 2].map(i => lp(c.px, c.py, cons.map((k, j) => [k[0], k[1], k[2], c.cap[j] + (j === i ? 1 : 0)])).z - base.z);
    return { metric: net,
      kpis: [['Net gain a week (INR thousand)', net.toFixed(1)], ['Extra contribution / extra spend', gain.toFixed(1) + ' / ' + spend.toFixed(1)], ['New plan', now.x.toFixed(0) + ' emulsion, ' + now.y.toFixed(0) + ' distemper'],
        ['Shadow prices at base (per unit)', 'mixing ' + sp[0].toFixed(1) + ', filling ' + sp[1].toFixed(1) + ', TiO2 ' + sp[2].toFixed(1)]],
      chart: { type: 'bar', labels: ['Mixing hour', 'Filling hour', 'TiO2 tonne'], y: 'INR thousand per unit', series: [{ name: 'Shadow price at the base plan', data: sp.map(x => +x.toFixed(2)) }, { name: 'Cost to buy one more', data: c.cost }] },
      note: 'Base capacities: mixing ' + c.cap[0] + ' h, filling ' + c.cap[1] + ' h, titanium dioxide ' + c.cap[2] + ' t, distemper demand ' + c.cap[3] + '. Contribution INR ' + c.px + 'k and ' + c.py + 'k per thousand litres. Costs to buy more: mixing overtime INR ' + c.cost[0] + 'k an hour, second filling shift INR ' + c.cost[1] + 'k an hour, titanium dioxide INR ' + c.cost[2] + 'k a tonne. ' + c.note };
  }
  const BASE = { px: 12, py: 8, cap: [100, 70, 180, 60], cost: [2.5, 5.5, 1.8], note: 'Case: the same paint plant as the Product Mix LP. A shadow price holds only over a range; buy past it and its value drops.' };

  SIMKIT.run({
    id: 'or-sens', course: 'OR', courseKey: 'or', module: 'M1', co: '', icon: '💡', bloom: 'L4 to L5', minutes: 40,
    title: 'Shadow Price Desk', tagline: 'Use shadow prices to decide which extra resource is worth buying for the paint plant, and how much.',
    concept: {
      idea: { title: 'A shadow price is what one more unit of a resource is worth.', html: `<p class="muted">After solving an LP, <b style="color:var(--ink)">sensitivity analysis</b> asks what happens when the numbers change. The <b style="color:var(--ink)">shadow price</b> (dual value) of a constraint is the gain in the objective from one more unit of that resource. A resource with slack has a shadow price of zero: more of it adds nothing.</p>
        <p class="muted" style="margin-top:12px">Buy extra capacity only if its cost is below its shadow price. But a shadow price is valid only over a <b style="color:var(--ink)">range of feasibility</b>. Past that range, another constraint becomes binding and the value of extra units falls, often to zero. Managers use this to price overtime, decide on subcontracting and negotiate material supply.</p>` },
      formula: { kicker: 'Buy or not', f: 'Buy more of a resource if  Cost per unit < Shadow price\nNet gain = Shadow price × units bought - Cost (within the valid range)', note: 'Recheck the plan after each purchase: the binding constraints can change.' },
      terms: [['Shadow price', 'gain from one more unit of a constrained resource'], ['Dual value', 'another name for shadow price'], ['Range of feasibility', 'how far a capacity can change before the shadow price changes'], ['Reduced cost', 'how much a product\'s profit must rise before it is worth making'], ['Range of optimality', 'how far a profit coefficient can change before the plan changes']],
      cases: [['Overtime decisions', 'Plants compare overtime premiums with the shadow price of machine hours.'],
        ['Refineries', 'Refiners use dual values to price extra crude or processing capacity.'],
        ['Power markets', 'India\'s power exchange prices reflect the shadow price of supply in each time block.'],
        ['Airlines', 'Bid prices for seats are shadow prices of capacity on a flight.'],
        ['Agriculture', 'Shadow prices of water and land guide crop planning models.'],
        ['Excel Solver', 'The Sensitivity Report shows shadow prices and allowable ranges.']],
      sources: 'Taha, Operations Research: An Introduction, sensitivity analysis and duality; Hillier and Lieberman, Introduction to Operations Research',
      extra: [{ kicker: 'Reading a Solver sensitivity report', title: 'Key columns', cols: 3, items: [['Shadow price', 'Value of one more unit'], ['Allowable increase', 'How far the shadow price holds upward'], ['Allowable decrease', 'How far it holds downward']] }]
    },
    quiz: [
      { q: 'A constraint has slack of 20 units. Its shadow price is...', o: ['Zero', 'Twenty', 'Negative', 'Equal to the objective'], a: 0 },
      { q: 'Shadow price of machine hours is INR 4,000; overtime costs INR 2,500 an hour. Should you buy overtime?', o: ['Yes, within the valid range', 'No, never', 'Only if slack is positive', 'Only for the cheapest product'], a: 0 },
      { q: 'Why does the value of extra hours eventually fall?', o: ['Another constraint becomes binding', 'The objective becomes nonlinear', 'Shadow prices always rise', 'Overtime gets cheaper'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Binding or slack?', bloom: 'L2', pick: 10, panel: 'Does this resource have a positive shadow price?',
        brief: 'At the paint plant\'s optimum, mixing and filling are fully used. Classify each statement.',
        buckets: [{ id: 'p', label: 'Positive shadow price' }, { id: 'z', label: 'Zero shadow price' }],
        items: [{ t: 'Mixing hours, fully used at the optimum', b: 'p', why: 'Binding.' },
          { t: 'Titanium dioxide, with 10 tonnes left over', b: 'z', why: 'Slack.' },
          { t: 'Filling hours, fully used', b: 'p', why: 'Binding.' },
          { t: 'Distemper demand, 20 thousand litres unsold', b: 'z', why: 'Slack.' },
          { t: 'Warehouse space, half empty', b: 'z', why: 'Slack.' },
          { t: 'A labour shift that is the bottleneck', b: 'p', why: 'Binding.' },
          { t: 'A material used up exactly', b: 'p', why: 'Binding.' },
          { t: 'Cash budget that is not fully spent', b: 'z', why: 'Slack.' },
          { t: 'Truck capacity used to the limit', b: 'p', why: 'Binding.' },
          { t: 'A machine idle 30% of the time', b: 'z', why: 'Slack.' },
          { t: 'Market demand that limits sales of the best product', b: 'p', why: 'Binding.' },
          { t: 'Storage tanks with spare capacity', b: 'z', why: 'Slack.' }],
        debriefTitle: 'Only scarce resources have value at the margin', debrief: 'Binding constraints have positive shadow prices. Resources with slack are worth nothing extra.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Buy the right capacity', bloom: 'L5', panel: 'What extra capacity to buy each week', goal: 'max', floorRatio: 0, floor: -60, metricName: 'net weekly gain (INR thousand)', metricDp: 1,
        brief: 'The plant manager wants to hire a second filling shift because filling is "always busy". Check the shadow prices and costs, then decide how much extra mixing, filling and titanium dioxide to buy.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Compare shadow price with cost, then watch the range', debrief: 'Mixing and filling each have a shadow price of about INR 4,000 an hour. Mixing overtime at INR 2,500 is worth buying; filling at INR 5,500 is not. After 10 extra mixing hours, titanium dioxide becomes binding and the shadow price of mixing falls. Going further needs both more mixing and more titanium dioxide, which together cost more than they earn. So buy 10 mixing hours and stop.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Using sensitivity in practice', bloom: 'L5',
        brief: 'Four questions come from management.',
        start: { insight: 50, risk: 50, value: 50 },
        kpis: [{ key: 'insight', label: 'Insight', suffix: '%' }, { key: 'risk', label: 'Decision risk', suffix: '%' }, { key: 'value', label: 'Value index' }],
        rounds: [
          { title: 'Supplier offer', text: 'A titanium dioxide supplier offers a big discount for 100 extra tonnes.', options: [
            { t: 'Check the shadow price and its allowable increase first', fx: { insight: 10, value: 8 }, note: 'Extra material with slack is worth nothing.' },
            { t: 'Buy it; cheap material is always good', fx: { value: -10, risk: 8 }, note: 'You would pay for stock you cannot use.' }] },
          { title: 'New product', text: 'Marketing proposes a third paint with a small margin.', options: [
            { t: 'Check its reduced cost: is its margin high enough to enter the plan?', fx: { insight: 12 }, note: 'Reduced cost tells you how much the margin must rise.' },
            { t: 'Add it because it adds variety', fx: { value: -6 }, note: 'It may take scarce hours from better products.' }] },
          { title: 'Price drop', text: 'The emulsion price may fall 10%.', options: [
            { t: 'Check the range of optimality before changing the plan', fx: { insight: 8, risk: -8 }, note: 'Small changes often leave the plan unchanged.' },
            { t: 'Re-plan everything immediately', fx: { risk: 4 }, note: 'Unnecessary churn.' }] },
          { title: 'Reporting', text: 'The CFO wants one number for the value of the plant.', options: [
            { t: 'Report the plan plus the shadow prices of the binding resources', fx: { insight: 10, value: 6 }, note: 'Shadow prices show where investment pays.' },
            { t: 'Report only total contribution', fx: { insight: -6 }, note: 'You hide where the money is.' }] }],
        score: (s) => 0.4 * Math.min(100, s.insight) + 0.3 * (100 - s.risk) + 0.3 * Math.min(100, s.value),
        summary: (s) => 'Insight ' + s.insight + '%, risk ' + s.risk + '%, value ' + s.value + '.',
        debriefTitle: 'Sensitivity is where decisions are made', debrief: 'Shadow prices, reduced costs and ranges turn an LP answer into management decisions.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your costs, your plant', minutes: 10, bloom: 'L5', panel: 'What extra capacity to buy each week', goal: 'max', floorRatio: 0, floor: -60, metricName: 'net weekly gain (INR thousand)', metricDp: 1,
      brief: 'Your team code changes contributions, capacities and the cost of extra resources. Decide what to buy within 10 minutes.',
      controls, model,
      setup: (r) => ({ px: Math.round(10 + r() * 5), py: Math.round(6 + r() * 4), cap: [Math.round(90 + r() * 20), Math.round(60 + r() * 15), Math.round(160 + r() * 30), Math.round(45 + r() * 20)], cost: [+(1.5 + r() * 4).toFixed(1), +(2 + r() * 5).toFixed(1), +(0.5 + r() * 2).toFixed(1)], note: 'Compare each shadow price with its cost.' }),
      debrief: 'Buy a resource only while its shadow price beats its cost, and recheck when another constraint starts to bind.' },
    reflect: { title: 'What is one more unit worth?', prompts: ['What did you buy in Mission 2, and why not the second filling shift?', 'Explain why a shadow price is valid only over a range.', 'Think of a resource in your college or workplace that is always short. How would you estimate its shadow price?'],
      rubric: [['Concepts', 'Correct use of shadow price and range', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: the Transportation Problem.' }
  });
})();
