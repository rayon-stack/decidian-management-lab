// @page som-ppm som/product-process-matrix Product-Process Matrix
(function () {
  const PR = { job: ['Job shop', 4, 9000, 300, 0], batch: ['Batch', 12, 6200, 900, 0.2], line: ['Assembly line', 30, 4000, 2500, 0.6], auto: ['Automated flow', 62, 2700, 5000, 0.85] };
  const controls = [
    { id: 'p', label: 'Process type', options: Object.entries(PR).map(([k, v]) => [k, v[0] + ' (fixed INR ' + v[1] + ' lakh a month, variable INR ' + v[2].toLocaleString('en-IN') + ' a unit, up to ' + v[3].toLocaleString('en-IN') + ' units)']), value: 'auto' },
    { id: 'mod', label: 'Product design', options: [['custom', 'Fully custom designs'], ['modular', 'Standard modules with custom finishes (INR 3 lakh a month for design and inventory of modules)']], value: 'custom' }];
  function prof(v, c, D) {
    const [, F, V, cap, lossV] = PR[v.p];
    const loss = c.custom * lossV * (v.mod === 'modular' ? 0.4 : 1);              // customers lost because the process cannot offer variety
    const sold = Math.min(cap, D * (1 - loss));
    const price = c.price * (v.mod === 'modular' ? 0.97 : 1);
    return (sold * (price - V) - F * 1e5 - (v.mod === 'modular' ? 3e5 : 0)) / 1e5;
  }
  function model(v, c) {
    const ex = c.sc.reduce((a, [d, p]) => a + p * prof(v, c, d), 0);
    const vols = [200, 500, 900, 1400, 2000, 2800, 3600];
    return { metric: ex, kpis: [['Expected monthly profit (INR lakh)', ex.toFixed(1)], ...c.sc.map(([d, p]) => ['If demand is ' + d.toLocaleString('en-IN') + ' (' + Math.round(p * 100) + '%)', prof(v, c, d).toFixed(1) + ' lakh'])],
      chart: { type: 'line', labels: vols.map(String), x: 'Monthly demand (units)', y: 'Profit (INR lakh)', series: Object.keys(PR).map(k => ({ name: PR[k][0], data: vols.map(d => +prof({ ...v, p: k }, c, d).toFixed(1)), dash: k === v.p ? undefined : [4, 4] })) },
      note: c.note };
  }
  const BASE = { price: 11000, custom: 0.35, sc: [[600, 0.3], [1200, 0.5], [2000, 0.2]], note: 'Case: a Bengaluru maker of modular kitchen cabinets. Demand next year is uncertain: 600, 1,200 or 2,000 units a month. About 35 percent of buyers insist on custom designs.' };

  SIMKIT.run({
    id: 'som-ppm', course: 'SOM', courseKey: 'som', module: 'M1', co: '', icon: '🧭', bloom: 'L2 to L4', minutes: 40,
    title: 'Product-Process Matrix', tagline: 'Match the process to the product: job shop, batch, line or automated flow, using break-even analysis under uncertain demand.',
    concept: {
      idea: { title: 'Volume and variety decide the process.', html: `<p class="muted">Hayes and Wheelwright's <b style="color:var(--ink)">product-process matrix</b> (1979) links product structure to process type. Low volume and high variety suit a <b style="color:var(--ink)">job shop</b>. Moderate volumes suit <b style="color:var(--ink)">batch</b> processes. High volumes of standard products suit an <b style="color:var(--ink)">assembly line</b>, and very high volumes of commodities suit <b style="color:var(--ink)">continuous or automated flow</b>.</p>
        <p class="muted" style="margin-top:12px">Processes to the right of the matrix have high fixed cost and low variable cost, so they need volume. <b style="color:var(--ink)">Break-even analysis</b> shows the volume at which one process becomes cheaper than another. They also offer less variety. <b style="color:var(--ink)">Modular design</b> and mass customisation can move a firm off the diagonal by giving variety at line-like cost.</p>` },
      formula: { kicker: 'Break-even between two processes', f: 'Cost = Fixed cost + Variable cost × Volume\nIndifference volume = (F₂ - F₁) ÷ (V₁ - V₂)', note: 'Below the indifference volume the low-fixed-cost process is cheaper; above it the low-variable-cost process wins.' },
      terms: [['Job shop', 'flexible, general-purpose resources for custom, low-volume work'], ['Batch process', 'products made in batches that move together between steps'], ['Assembly line', 'standard products flow through fixed stations'], ['Continuous flow', 'highly automated processing of commodities'], ['Mass customisation', 'variety at near mass-production cost through modules and postponement']],
      cases: [['Kitchen cabinets', 'Modular kitchen makers use standard carcass modules with custom finishes to offer variety efficiently.'],
        ['Maruti Suzuki', 'Car assembly lines produce high volumes of standard models.'],
        ['Tool rooms', 'Die and mould makers are classic job shops.'],
        ['Pharma tablets', 'Tablets are made in batches with cleaning between products.'],
        ['Oil refineries', 'Continuous flow processes run around the clock.'],
        ['Dell build-to-order', 'Configured PCs from standard components: mass customisation.']],
      sources: 'Hayes and Wheelwright (1979), HBR; Stevenson, Operations Management, process selection chapter; Krajewski et al., Operations Management, process strategy',
      extra: [{ kicker: 'The matrix', title: 'Volume rises to the right, variety falls', cols: 2, items: [['Low volume, high variety', 'Job shop'], ['Medium volume and variety', 'Batch'], ['High volume, few products', 'Assembly line'], ['Very high volume, commodity', 'Continuous flow']] }]
    },
    quiz: [
      { q: 'Process A: fixed 10, variable 5. Process B: fixed 30, variable 3. At what volume are they equal?', o: ['10 units', '20 units', '5 units', '30 units'], a: 0 },
      { q: 'Which process fits a custom wedding cake bakery?', o: ['Job shop', 'Continuous flow', 'Assembly line', 'Refinery'], a: 0 },
      { q: 'What does modular design allow?', o: ['More variety at lower cost', 'Only one product', 'Higher fixed cost with no benefit', 'Slower delivery'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Place it on the matrix', bloom: 'L2', pick: 10, panel: 'Which process type fits each operation?',
        brief: 'Place each operation on the product-process matrix.',
        buckets: [{ id: 'j', label: 'Job shop' }, { id: 'b', label: 'Batch' }, { id: 'l', label: 'Assembly line' }, { id: 'c', label: 'Continuous flow' }],
        items: [{ t: 'A tailor making bespoke suits', b: 'j', why: 'Each order unique.' },
          { t: 'A bakery making 20 kinds of bread in turns', b: 'b', why: 'Batches of each type.' },
          { t: 'Two-wheeler final assembly', b: 'l', why: 'High volume, standard models.' },
          { t: 'A petroleum refinery', b: 'c', why: 'Continuous commodity flow.' },
          { t: 'A machine shop making prototype parts', b: 'j', why: 'Low volume, high variety.' },
          { t: 'Paint made in batches of different shades', b: 'b', why: 'Batch process.' },
          { t: 'Smartphone assembly for one model', b: 'l', why: 'Line flow.' },
          { t: 'Sugar mill crushing cane', b: 'c', why: 'Continuous.' },
          { t: 'Hospital surgery theatre', b: 'j', why: 'Each case different.' },
          { t: 'Pharma tablets in production campaigns', b: 'b', why: 'Batches with changeovers.' },
          { t: 'Cement kiln', b: 'c', why: 'Continuous high volume.' },
          { t: 'Refrigerator assembly', b: 'l', why: 'Standard products on a line.' }],
        debriefTitle: 'Volume and variety place every operation', debrief: 'The further right on the matrix, the higher the volume, the lower the variety and the higher the fixed investment.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Choose the cabinet process', bloom: 'L4', panel: 'Your process choice', goal: 'max', floorRatio: 0, floor: -40, metricName: 'expected monthly profit (INR lakh)', metricDp: 1,
        brief: 'The founder wants a fully automated plant. Demand could be 600, 1,200 or 2,000 units a month, and a third of buyers want custom designs. Choose the process and the product design for the best expected profit.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Match the process to likely volume, and design for it', debrief: 'At the likely volumes, a batch or line process beats full automation, which needs very high volume. Modular design keeps custom buyers on a line process. Use the chart to see where each process breaks even.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Growing up the matrix', bloom: 'L4',
        brief: 'Three years later, volumes have grown. Four decisions follow.',
        start: { fit: 50, cost: 60, flex: 60 },
        kpis: [{ key: 'fit', label: 'Product-process fit', suffix: '%' }, { key: 'cost', label: 'Unit cost index' }, { key: 'flex', label: 'Flexibility', suffix: '%' }],
        rounds: [
          { title: 'Volume doubles', text: 'Standard modules now sell 3,000 a month.', options: [
            { t: 'Move standard modules to a dedicated line; keep custom work in a separate cell', fx: { fit: 15, cost: -10 }, note: 'Different products, different processes.' },
            { t: 'Keep everything in the batch shop', fx: { cost: 8, fit: -8 }, note: 'Off the diagonal: high cost.' }] },
          { title: 'Variety creep', text: 'Sales wants 40 new finishes.', options: [
            { t: 'Add finishes at the last step, after standard assembly', fx: { flex: 10, fit: 4 }, note: 'Postponement keeps the line standard.' },
            { t: 'Build each finish from scratch', fx: { cost: 10, fit: -6 }, note: 'Variety breaks the line.' }] },
          { title: 'Automation offer', text: 'A vendor offers a robotic line.', options: [
            { t: 'Check break-even against realistic volume scenarios first', fx: { fit: 8, cost: -2 }, note: 'Automation needs stable, high volume.' },
            { t: 'Buy it to look modern', fx: { cost: 12, flex: -10 }, note: 'Fixed cost rises; flexibility falls.' }] },
          { title: 'People', text: 'Craftsmen fear the line will replace them.', options: [
            { t: 'Move skilled craftsmen to custom and premium work', fx: { flex: 8, fit: 4 }, note: 'Skills fit the job shop end of the matrix.' },
            { t: 'Lay them off', fx: { flex: -12 }, note: 'You lose custom capability.' }] }],
        score: (s) => 0.4 * Math.min(100, s.fit) + 0.3 * (100 - Math.max(0, s.cost - 20)) + 0.3 * Math.min(100, s.flex),
        summary: (s) => 'Fit ' + s.fit + '%, unit cost index ' + s.cost + ', flexibility ' + s.flex + '%.',
        debriefTitle: 'Stay on the diagonal as you grow', debrief: 'Separate standard and custom work, postpone variety, justify automation by volume and redeploy skills.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your product, your volumes', minutes: 8, bloom: 'L5', panel: 'Your process choice', goal: 'max', floorRatio: 0, floor: -40, metricName: 'expected monthly profit (INR lakh)', metricDp: 1,
      brief: 'Your team code changes price, custom demand and the volume scenarios. Choose the best process within 8 minutes.',
      controls, model,
      setup: (r) => { const lo = Math.round(200 + r() * 800), mid = Math.round(lo * (1.6 + r())), hi = Math.round(mid * (1.4 + r() * 1.2)); const p1 = +(0.15 + r() * 0.3).toFixed(2), p3 = +(0.1 + r() * 0.3).toFixed(2); return { price: Math.round(9000 + r() * 5000), custom: +(0.1 + r() * 0.5).toFixed(2), sc: [[lo, p1], [mid, +(1 - p1 - p3).toFixed(2)], [hi, p3]], note: 'Your market differs. Compare the lines on the chart at your likely volumes.' }; },
      debrief: 'The right process depends on the volume you can rely on and how much variety customers demand.' },
    reflect: { title: 'Which process fits?', prompts: ['Which process won in Mission 2, and at what volume would full automation pay?', 'Explain why modular design changes the best process.', 'Pick a product you use. Where does its production sit on the matrix, and why?'],
      rubric: [['Concepts', 'Correct use of the matrix and break-even', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific product placed correctly', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Service Blueprint maps a hospital visit.' }
  });
})();
