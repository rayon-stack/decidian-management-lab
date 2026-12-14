// @page scm-ss scm/safety-stock-service-level Safety Stock and Service Level
(function () {
  // standard normal helpers
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const Lz = (z) => phi(z) - z * (1 - Phi(z));                     // standard normal loss function
  const controls = [
    { id: 'z', label: 'Safety factor z (higher means more safety stock)', min: 0, max: 3, step: 0.1, value: 3 },
    { id: 'lt', label: 'Supplier', options: [['far', 'Current supplier: 14 days, often late'], ['near', 'Local supplier: 6 days, reliable, price 0.3% higher']], value: 'far' },
    { id: 'rev', label: 'Review', options: [['cont', 'Continuous review (reorder point)'], ['week', 'Weekly review (order every Monday)']], value: 'week' }];
  function parts(v, c) {
    const near = v.lt === 'near';
    const L = near ? c.L2 : c.L1, sL = near ? c.sL2 : c.sL1, T = v.rev === 'week' ? 7 : 0;
    const sigma = Math.sqrt((L + T) * c.sd * c.sd + c.d * c.d * sL * sL);         // spread of demand over lead time (plus review period)
    const ss = v.z * sigma, rop = c.d * (L + T) + ss;
    const Q = c.d * 7;                                                             // about one week of demand per order in both policies
    const cycleFill = 1 - sigma * Lz(v.z) / Q;                                      // fill rate
    const price = c.p * (near ? 1 + c.prem : 1);
    const hold = ss * price * c.h, cycle = Q / 2 * price * c.h;
    const short = c.d * 365 * (1 - Math.max(0, Math.min(1, cycleFill))) * c.margin; // lost margin on unmet demand
    const premium = near ? c.d * 365 * c.p * c.prem : 0;
    const total = (hold + cycle + short + premium) / 100000;
    return { total, ss, rop, fill: Math.max(0, cycleFill), csl: Phi(v.z), hold, short, premium, cycle };
  }
  function model(v, c) {
    const P = parts(v, c);
    const zs = []; for (let z = 0; z <= 3.001; z += 0.25) zs.push(+z.toFixed(2));
    return { metric: P.total, kpis: [['Yearly cost (INR lakh)', P.total.toFixed(2)], ['Fill rate', (P.fill * 100).toFixed(1) + '%'], ['Cycle service level', (P.csl * 100).toFixed(1) + '%'], ['Safety stock', Math.round(P.ss) + ' units']],
      chart: { type: 'line', labels: zs.map(String), x: 'Safety factor z', y: 'INR lakh a year', series: [{ name: 'Total cost', data: zs.map(z => +parts({ ...v, z }, c).total.toFixed(2)) }, { name: 'Holding safety stock', data: zs.map(z => +(parts({ ...v, z }, c).hold / 100000).toFixed(2)), dash: [5, 4] }, { name: 'Lost margin from stockouts', data: zs.map(z => +(parts({ ...v, z }, c).short / 100000).toFixed(2)), dash: [2, 3] }] },
      note: 'Reorder point ' + Math.round(P.rop) + ' units. ' + c.note };
  }
  const BASE = { d: 220, sd: 70, L1: 14, sL1: 4, L2: 6, sL2: 1, p: 900, h: 0.25, Q: 3000, margin: 260, prem: 0.003, note: 'Case: a Chennai distributor sells about 220 units a day of a popular mixer-grinder spare part. Daily demand varies by about 70 units.' };

  SIMKIT.run({
    id: 'scm-ss', course: 'SCM', courseKey: 'scm', module: 'M4', co: '', icon: '🛟', bloom: 'L3 to L4', minutes: 40,
    title: 'Safety Stock and Service Level', tagline: 'Set the safety factor, choose the supplier and the review policy so a spare-parts distributor rarely runs out without drowning in stock.',
    concept: {
      idea: { title: 'Safety stock buys protection against what you cannot predict.', html: `<p class="muted"><b style="color:var(--ink)">Safety inventory</b> covers the gap between expected demand and actual demand during the replenishment lead time. Its size depends on three things: how much demand varies, how long and how variable the lead time is, and how much protection you want.</p>
        <p class="muted" style="margin-top:12px">Two service measures are common. <b style="color:var(--ink)">Cycle service level (CSL)</b> is the probability of not running out in a cycle. <b style="color:var(--ink)">Fill rate</b> is the share of demand served from stock. Raising service from 95 to 99 percent needs much more stock than from 90 to 95. Often the cheaper lever is to cut <b style="color:var(--ink)">lead time and its variability</b>, or to review stock continuously instead of once a week.</p>` },
      formula: { kicker: 'Safety stock with variable demand and lead time', f: 'σL = √(L × σd² + d² × σLT²)\nSafety stock = z × σL\nReorder point = d × L + Safety stock', note: 'd = average daily demand, σd = its standard deviation, L = lead time in days, σLT = standard deviation of lead time, z = safety factor (z = 1.65 gives a 95 percent CSL).' },
      terms: [['Safety stock', 'stock held above expected demand during lead time'], ['Reorder point (ROP)', 'stock level at which a new order is placed'], ['Cycle service level', 'chance of no stockout in a replenishment cycle'], ['Fill rate', 'share of demand met directly from stock'], ['Periodic review', 'stock is checked at fixed intervals; protection must cover lead time plus the review period']],
      cases: [['Spare parts', 'Auto and appliance spare-part distributors hold thousands of items with uneven demand, where safety stock decisions drive cash and service.'],
        ['Pharmacy chains', 'Medicines need high service levels, but expiry makes excess stock costly.'],
        ['Kirana and modern trade', 'Retailers that review stock weekly need more safety stock than those using daily, system-driven replenishment.'],
        ['Lead-time variability', 'Port congestion and transport delays raise the lead-time term, which can dominate the safety stock formula.'],
        ['Amazon and Flipkart', 'Large e-commerce firms set service targets by item and use forecasts of demand variability to size buffers.'],
        ['Hospitals', 'Critical medical consumables are held at very high service levels because a stockout can harm patients.']],
      sources: 'Chopra and Meindl, Supply Chain Management, chapter on safety inventory; Silver, Pyke and Thomas, Inventory and Production Management',
      extra: [{ kicker: 'Common z values', title: 'Service level and safety factor', cols: 3, items: [['90 percent CSL', 'z ≈ 1.28'], ['95 percent CSL', 'z ≈ 1.65'], ['99 percent CSL', 'z ≈ 2.33']] }]
    },
    quiz: [
      { q: 'z = 2, σL = 100 units. What is the safety stock?', o: ['200 units', '100 units', '50 units', '2 units'], a: 0 },
      { q: 'Which change usually cuts safety stock the most cheaply?', o: ['Reducing lead time and its variability', 'Raising the service target', 'Reviewing stock less often', 'Ignoring forecast error'], a: 0 },
      { q: 'What does fill rate measure?', o: ['The share of demand served from stock', 'The chance of no stockout in a cycle', 'Warehouse space used', 'Truck utilisation'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'More or less safety stock?', bloom: 'L2', pick: 10, panel: 'What does each change do to the safety stock needed?',
        brief: 'For each change, decide whether the distributor needs more or less safety stock.',
        buckets: [{ id: 'm', label: 'Needs more safety stock' }, { id: 'l', label: 'Needs less safety stock' }],
        items: [{ t: 'Supplier lead time rises from 7 to 14 days', b: 'm', why: 'Longer exposure to uncertainty.' },
          { t: 'Daily demand becomes steadier', b: 'l', why: 'Lower σd.' },
          { t: 'Target CSL rises from 95 to 99 percent', b: 'm', why: 'Higher z.' },
          { t: 'Supplier deliveries become reliable', b: 'l', why: 'Lower lead-time variability.' },
          { t: 'Stock is checked once a week instead of daily', b: 'm', why: 'Protection must cover the review period too.' },
          { t: 'Better forecasting cuts forecast error', b: 'l', why: 'Uncertainty falls.' },
          { t: 'Port congestion makes arrivals erratic', b: 'm', why: 'Lead-time variability rises.' },
          { t: 'Several regional warehouses are merged into one', b: 'l', why: 'Risk pooling reduces total variability.' },
          { t: 'A new product with no sales history is launched', b: 'm', why: 'High uncertainty.' },
          { t: 'Retailers share point-of-sale data daily', b: 'l', why: 'Better information cuts uncertainty.' },
          { t: 'Sales promotions are announced at short notice', b: 'm', why: 'Demand spikes are harder to predict.' },
          { t: 'A local supplier replaces an importer', b: 'l', why: 'Shorter, steadier lead time.' }],
        debriefTitle: 'Uncertainty is what you are buying protection against', debrief: 'Safety stock rises with uncertainty, lead time, review period and service target. Information sharing, steadier suppliers and pooling all reduce it.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the safety policy', bloom: 'L4', panel: 'Your inventory policy', goal: 'min', sharp: 2, metricName: 'yearly cost (INR lakh)', metricDp: 2,
        brief: 'The distributor holds a very high safety factor, buys from a slow, unreliable supplier and reviews stock weekly. Each unit short loses INR 260 of margin. Find the lowest yearly cost of holding plus lost sales.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Fix lead time first, then right-size z', debrief: 'Switching to the reliable local supplier and reviewing continuously cut the uncertainty, so a safety factor of about 2 gives a fill rate above 99 percent at low cost. A huge safety factor on a slow, erratic supplier is the expensive way to buy service.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Service targets in practice', bloom: 'L5',
        brief: 'The sales head wants 99.5 percent service on every item. Four decisions follow.',
        start: { service: 92, cash: 60, cost: 50 },
        kpis: [{ key: 'service', label: 'Fill rate', suffix: '%' }, { key: 'cash', label: 'Cash available', suffix: '%' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'One target for all?', text: 'Should every item get the same target?', options: [
            { t: 'Set targets by ABC class and criticality', fx: { service: 3, cash: 10, cost: -5 }, note: 'High targets where they matter, lower ones for slow, cheap items.' },
            { t: '99.5 percent for every item', fx: { service: 4, cash: -25, cost: 12 }, note: 'Very high targets on every item tie up huge cash.' }] },
          { title: 'Data', text: 'Your σd figures are two years old.', options: [
            { t: 'Recalculate demand variability every quarter', fx: { service: 2, cost: -3 }, note: 'Stale variability data gives wrong buffers.' },
            { t: 'Keep the old numbers', fx: { service: -3, cost: 3 }, note: 'Demand patterns change.' }] },
          { title: 'Supplier', text: 'A supplier offers to cut lead time if you commit volumes.', options: [
            { t: 'Agree a volume commitment for shorter, reliable lead time', fx: { cash: 8, cost: -4, service: 2 }, note: 'Lead-time reduction cuts safety stock for every item it supplies.' },
            { t: 'Stay flexible with spot buying', fx: { cost: 2 }, note: 'Flexibility costs safety stock.' }] },
          { title: 'Measure', text: 'How will you report service?', options: [
            { t: 'Report fill rate by item class every week', fx: { service: 2 }, note: 'What gets measured gets managed.' },
            { t: 'Report only total stock value', fx: { service: -3 }, note: 'You see the cost but not the service.' }] }],
        score: (s) => 0.4 * Math.max(0, (s.service - 80) * 5) + 0.35 * s.cash + 0.25 * (100 - Math.max(0, s.cost - 20)),
        summary: (s) => 'Fill rate ' + s.service + '%, cash ' + s.cash + '%, cost index ' + s.cost + '.',
        debriefTitle: 'Differentiate service, cut uncertainty', debrief: 'Segment targets by item, keep variability data fresh, work with suppliers on lead time and measure fill rate.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your item, your uncertainty', minutes: 10, bloom: 'L5', panel: 'Your inventory policy', goal: 'min', sharp: 2, metricName: 'yearly cost (INR lakh)', metricDp: 2,
      brief: 'Your team code changes demand, variability, lead times, price and margin. Find the lowest yearly cost within 10 minutes.',
      controls, model,
      setup: (r) => ({ d: Math.round(80 + r() * 300), sd: Math.round(20 + r() * 90), L1: Math.round(10 + r() * 12), sL1: +(2 + r() * 4).toFixed(1), L2: Math.round(3 + r() * 6), sL2: +(0.5 + r() * 1.5).toFixed(1), p: Math.round(300 + r() * 1500), h: +(0.18 + r() * 0.12).toFixed(2), Q: Math.round(1500 + r() * 4000), margin: Math.round(80 + r() * 500), prem: +(0.001 + r() * 0.006).toFixed(4), note: 'Your item differs. A high margin pushes towards more protection; a high price pushes towards less.' }),
      debrief: 'The balance between holding cost and lost margin sets the right service level. Lead time and review policy shift the whole curve.' },
    reflect: { title: 'How much protection is enough?', prompts: ['What policy did you choose in Mission 2, and what fill rate did it give?', 'Why does moving from 95 to 99 percent service cost so much more stock?', 'Choose an item in a shop, pharmacy or plant you know. Estimate its demand, variability and lead time, and suggest a reorder point.'],
      rubric: [['Concepts', 'Correct use of σL, z, CSL and fill rate', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Realistic reorder point with reasoning', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Newsvendor asks how much to stock for one season only.' }
  });
})();
