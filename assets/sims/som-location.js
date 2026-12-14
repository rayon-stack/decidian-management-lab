// @page som-location som/location-break-even Location Break-even
(function () {
  // [name, fixed INR crore a year (build), variable INR per pack, risk score 0-10 (lower is better)]
  const SITES = { sanand: ['Sanand, Gujarat', 42, 9200, 3], hosur: ['Hosur, Tamil Nadu', 36, 9900, 2], pune: ['Chakan, Pune', 44, 8800, 4], dharwad: ['Dharwad, Karnataka', 26, 11200, 5] };
  const controls = [
    { id: 'site', label: 'Site', options: Object.entries(SITES).map(([k, s]) => [k, s[0] + ' (fixed INR ' + s[1] + ' crore a year, INR ' + s[2].toLocaleString('en-IN') + ' a pack)']), value: 'dharwad' },
    { id: 'own', label: 'Building', options: [['build', 'Build and own'], ['lease', 'Lease a ready shed (fixed cost 15% lower, INR 700 more a pack)']], value: 'build' },
    { id: 'inc', label: 'State incentive', options: [['no', 'Decline'], ['yes', 'Accept: capital subsidy cuts fixed cost by 12%, but you must hire locally and train (INR 600 more a pack)']], value: 'no' }];
  function cost(v, c, q, site) {
    const s = SITES[site || v.site];
    let F = s[1] * 1e7, V = s[2];
    if (v.own === 'lease') { F *= 0.85; V += 700; }
    if (v.inc === 'yes') { F *= 0.88; V += 600; }
    V += c.freight[site || v.site];
    return F + V * q + s[3] * c.riskCost;
  }
  function model(v, c) {
    const ex = c.sc.reduce((a, [q, p]) => a + p * cost(v, c, q), 0) / 1e7;
    const vols = [20000, 40000, 60000, 80000, 100000, 120000];
    const best = Object.keys(SITES).map(k => [k, c.sc.reduce((a, [q, p]) => a + p * cost(v, c, q, k), 0) / 1e7]).sort((a, b) => a[1] - b[1])[0];
    return { metric: ex, kpis: [['Expected yearly cost (INR crore)', ex.toFixed(1)], ['Cheapest site with your other choices', SITES[best[0]][0]], ...c.sc.map(([q, p]) => ['At ' + (q / 1000) + 'k packs (' + Math.round(p * 100) + '%)', (cost(v, c, q) / 1e7).toFixed(1) + ' crore']).slice(0, 2)],
      chart: { type: 'line', labels: vols.map(x => x / 1000 + 'k'), x: 'Packs a year', y: 'INR crore', series: Object.keys(SITES).map(k => ({ name: SITES[k][0].split(',')[0], data: vols.map(q => +(cost(v, c, q, k) / 1e7).toFixed(1)), dash: k === v.site ? undefined : [4, 4] })) },
      note: 'Variable cost includes freight to the main customers. Risk costs (power, water, approvals) are included as a yearly amount. ' + c.note };
  }
  const BASE = { sc: [[40000, 0.25], [70000, 0.5], [100000, 0.25]], freight: { sanand: 600, hosur: 350, pune: 450, dharwad: 700 }, riskCost: 0.6e7, note: 'Case: an EV battery pack assembler chooses a plant site to supply two-wheeler makers in the south and west. Volume could be 40,000, 70,000 or 1,00,000 packs a year.' };

  SIMKIT.run({
    id: 'som-location', course: 'SOM', courseKey: 'som', module: 'M2', co: '', icon: '📍', bloom: 'L3 to L4', minutes: 40,
    title: 'Location Break-even', tagline: 'Compare four Indian sites for an EV battery pack plant on fixed and variable cost, then weigh the factors cost cannot capture.',
    concept: {
      idea: { title: 'The cheapest site depends on how much you will make.', html: `<p class="muted"><b style="color:var(--ink)">Location break-even analysis</b> plots total cost (fixed + variable × volume) for each site. A site with low fixed cost but high variable cost wins at low volumes; a site with high fixed cost but low variable cost wins at high volumes. The crossing points show where the best choice changes.</p>
        <p class="muted" style="margin-top:12px">Costs are not everything. The <b style="color:var(--ink)">factor rating method</b> scores sites on weighted factors such as supplier proximity, skilled labour, infrastructure, incentives and risk. In India, state policies, industrial clusters such as Hosur and Pune for two-wheelers or Sanand for cars, and logistics to customers all shape location decisions.</p>` },
      formula: { kicker: 'Break-even between two sites', f: 'Total cost = Fixed cost + Variable cost × Volume\nCrossover volume = (F₂ - F₁) ÷ (V₁ - V₂)', note: 'Use expected volume over realistic scenarios, not just the most hopeful forecast.' },
      terms: [['Fixed cost', 'cost that does not change with volume (land, building, base staff)'], ['Variable cost', 'cost per unit (materials, labour, freight)'], ['Crossover point', 'volume where two sites cost the same'], ['Factor rating', 'weighted scoring of qualitative and quantitative factors'], ['Cluster', 'a region with many related suppliers and skilled workers']],
      cases: [['Hosur', 'An automotive and two-wheeler cluster near Bengaluru with many suppliers.'],
        ['Sanand', 'Became an automotive hub after Tata Nano moved there in 2008.'],
        ['Chakan, Pune', 'A major automotive belt with deep supplier networks.'],
        ['PLI for batteries', 'India\'s production-linked incentive for advanced chemistry cells encourages local battery manufacturing.'],
        ['State incentives', 'States compete with capital subsidies, power tariffs and land offers.'],
        ['Tata Nano and Singur', 'Land disputes in Singur led Tata to move the Nano plant, a reminder that risk factors matter.']],
      sources: 'Stevenson, Operations Management, location planning chapter; Heizer and Render, Operations Management; public reporting on Indian industrial clusters',
      extra: [{ kicker: 'Factor rating steps', title: 'Four steps', cols: 2, items: [['1. List factors', 'Labour, suppliers, logistics, risk'], ['2. Weight them', 'Weights sum to 1'], ['3. Score each site', 'For example 0 to 100'], ['4. Compare totals', 'Combine with cost analysis']] }]
    },
    quiz: [
      { q: 'Site A: fixed 100, variable 5. Site B: fixed 160, variable 3. Crossover volume?', o: ['30', '20', '60', '80'], a: 0 },
      { q: 'At volumes above the crossover, which site wins?', o: ['The one with the lower variable cost', 'The one with the lower fixed cost', 'Both equal', 'Neither'], a: 0 },
      { q: 'Which is a qualitative factor in location?', o: ['Quality of local skilled labour', 'Land price', 'Freight per unit', 'Electricity tariff'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Fixed or variable?', bloom: 'L2', pick: 10, panel: 'Is each cost fixed or variable with volume?',
        brief: 'For a battery pack plant, classify each cost as fixed or variable.',
        buckets: [{ id: 'f', label: 'Fixed cost' }, { id: 'v', label: 'Variable cost' }],
        items: [{ t: 'Land lease', b: 'f', why: 'Same at any volume.' },
          { t: 'Battery cells in each pack', b: 'v', why: 'Per pack.' },
          { t: 'Plant manager salary', b: 'f', why: 'Fixed.' },
          { t: 'Freight per pack to customers', b: 'v', why: 'Per unit shipped.' },
          { t: 'Building depreciation', b: 'f', why: 'Fixed.' },
          { t: 'Packaging per pack', b: 'v', why: 'Per unit.' },
          { t: 'Security staff', b: 'f', why: 'Fixed.' },
          { t: 'Electricity for production lines', b: 'v', why: 'Rises with output.' },
          { t: 'Pollution control equipment', b: 'f', why: 'Fixed investment.' },
          { t: 'Piece-rate assembly wages', b: 'v', why: 'Per unit.' },
          { t: 'Annual factory licence', b: 'f', why: 'Fixed.' },
          { t: 'Warranty provision per pack', b: 'v', why: 'Per unit sold.' }],
        debriefTitle: 'The cost structure drives the answer', debrief: 'Sites differ in both fixed and variable costs. The mix decides which site wins at which volume.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Choose the site', bloom: 'L4', panel: 'Your location decision', goal: 'min', sharp: 30, metricName: 'expected yearly cost (INR crore)', metricDp: 1,
        brief: 'The team favours Dharwad because its fixed cost is lowest. Volume could be 40,000, 70,000 or 1,00,000 packs. Choose the site, whether to lease or build and whether to accept the state incentive. Use the break-even chart.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Low fixed cost wins only at low volume', debrief: 'At the expected volumes, a site with lower variable cost, including freight, beats the low-fixed-cost site. Read the crossover points on the chart. Leasing trims fixed cost when volume is uncertain; the incentive pays only if its fixed-cost saving outweighs the extra cost per pack.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Beyond the numbers', bloom: 'L4',
        brief: 'Before signing, four factors come up.',
        start: { cost: 50, risk: 50, talent: 50 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'talent', label: 'Talent access', suffix: '%' }],
        rounds: [
          { title: 'Suppliers', text: 'Cell and BMS suppliers are clustered near Hosur and Pune.', options: [
            { t: 'Give supplier proximity a strong weight in factor rating', fx: { cost: -4, risk: -6 }, note: 'Clusters cut inbound cost and lead time.' },
            { t: 'Ignore it; costs already include freight', fx: { risk: 6 }, note: 'Freight is not the only effect; responsiveness matters too.' }] },
          { title: 'Land', text: 'Land at one site has unclear titles.', options: [
            { t: 'Do full legal due diligence before committing', fx: { risk: -15, cost: 1 }, note: 'Singur showed what land disputes can do.' },
            { t: 'Trust the broker', fx: { risk: 15 }, note: 'A dispute can stop the project.' }] },
          { title: 'Skills', text: 'Battery assembly needs trained technicians.', options: [
            { t: 'Partner with local ITIs for a training pipeline', fx: { talent: 15, cost: 2 }, note: 'Skills develop near where you invest.' },
            { t: 'Hire from other states as needed', fx: { talent: -4, cost: 4 }, note: 'Costly and slow.' }] },
          { title: 'Power', text: 'One state has frequent power cuts.', options: [
            { t: 'Include backup power and outage cost in the analysis', fx: { risk: -8, cost: 2 }, note: 'Hidden costs belong in the comparison.' },
            { t: 'Assume it will improve', fx: { risk: 10 }, note: 'Hope is not a plan.' }] }],
        score: (s) => 0.35 * (100 - Math.max(0, s.cost - 20)) + 0.35 * (100 - s.risk) + 0.3 * Math.min(100, s.talent),
        summary: (s) => 'Cost index ' + s.cost + ', risk ' + s.risk + '%, talent ' + s.talent + '%.',
        debriefTitle: 'Combine cost and factors', debrief: 'A sound location choice adds clusters, land risk, skills and infrastructure to the break-even numbers.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your volumes, your freight', minutes: 8, bloom: 'L5', panel: 'Your location decision', goal: 'min', sharp: 30, metricName: 'expected yearly cost (INR crore)', metricDp: 1,
      brief: 'Your team code changes the volume scenarios, freight and risk costs. Choose the best site within 8 minutes.',
      controls, model,
      setup: (r) => { const lo = Math.round(15000 + r() * 40000), hi = Math.round(lo * (1.8 + r() * 1.5)), mid = Math.round((lo + hi) / 2), p = +(0.2 + r() * 0.3).toFixed(2); return { sc: [[lo, p], [mid, +(1 - 2 * p + 0.1).toFixed(2)], [hi, +(p - 0.1).toFixed(2)]], freight: { sanand: Math.round(300 + r() * 600), hosur: Math.round(200 + r() * 500), pune: Math.round(250 + r() * 500), dharwad: Math.round(300 + r() * 700) }, riskCost: Math.round(0.3e7 + r() * 0.8e7), note: 'Your scenario differs. Check where your expected volume sits on the chart.' }; },
      debrief: 'The best site changes with volume and freight. Expected volume, not hope, should drive the choice.' },
    reflect: { title: 'Where should it be built?', prompts: ['Which site and options did you choose in Mission 2, and what was the crossover volume against Dharwad?', 'Why is the lowest fixed cost not always the best choice?', 'Pick a business you know that recently opened a new location. Which factors probably decided it?'],
      rubric: [['Concepts', 'Correct break-even and factor rating', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific location with factors', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Learning Curve and Work Study.' }
  });
})();
