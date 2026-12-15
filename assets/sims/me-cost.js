// @page me-cost economics/cost-curves-and-scale Cost Curves and Scale
(function () {
  const controls = [
    { id: 's', label: 'Capacity of each plant (lakh litres a day)', options: [[1, '1 lakh litres'], [2, '2 lakh litres'], [3, '3 lakh litres'], [4, '4 lakh litres'], [6, '6 lakh litres'], [8, '8 lakh litres']], value: 8 },
    { id: 'n', label: 'Number of plants across the milk shed', options: [[1, 'One plant'], [2, 'Two plants'], [3, 'Three plants'], [4, 'Four plants']], value: 1 }];
  function cost(c, s, n) {
    const cap = s * n, q = Math.min(c.D, cap * 1.15);                    // up to 15% above capacity with overtime
    const over = Math.max(0, q - cap);
    const fixed = n * c.F * Math.pow(s, c.ex);                            // INR lakh a day
    const collect = c.tc * Math.sqrt(q / n);                              // INR per litre, rises with the area each plant must cover
    const total = fixed + q * (c.v + collect) / 1 + over * c.ot;          // q in lakh litres, costs in INR lakh
    return { q, atc: total / q, total, fixed, collect, over };
  }
  function model(v, c) {
    const s = +v.s, n = +v.n, k = cost(c, s, n);
    const lost = (c.D - k.q) * (c.P - c.v);
    const profit = k.q * c.P - k.total - lost * 0;                        // lost sales already excluded from revenue
    const sizes = [1, 2, 3, 4, 6, 8];
    return { metric: profit,
      kpis: [['Daily profit (INR lakh)', profit.toFixed(2)], ['Average total cost per litre', 'INR ' + k.atc.toFixed(2)], ['Milk handled', k.q.toFixed(1) + ' of ' + c.D + ' lakh litres demand'], ['Collection cost per litre', 'INR ' + k.collect.toFixed(2)]],
      chart: { type: 'line', labels: sizes.map(String), x: 'Plant size (lakh litres a day)', y: 'Average cost per litre (INR)', series: [{ name: 'One plant serving the whole demand', data: sizes.map(z => +cost(c, z, Math.max(1, Math.ceil(c.D / (z * 1.15)))).atc.toFixed(2)) }, { name: 'Your plan', data: sizes.map(z => z === s ? +k.atc.toFixed(2) : null) }] },
      note: 'Demand is ' + c.D + ' lakh litres a day at INR ' + c.P + ' a litre. Plant fixed cost rises less than in proportion to size (economies of scale). Collecting milk from farther villages costs more, so one huge plant pays more per litre to collect (diseconomies). Running above capacity costs INR ' + c.ot + ' extra per litre. ' + c.note };
  }
  const BASE = { D: 7, P: 33, v: 26, F: 4, ex: 0.5, tc: 1.4, ot: 4, note: 'Case: a dairy cooperative in Gujarat plans processing plants for its milk shed. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-cost', course: 'ME', courseKey: 'me', module: 'M2', co: '', icon: '🏭', bloom: 'L3 to L5', minutes: 40,
    title: 'Cost Curves and Scale', tagline: 'Choose plant size and number of plants for a dairy, balancing economies of scale against the rising cost of collecting milk.',
    concept: {
      idea: { title: 'Bigger is cheaper, until it is not.', html: `<p class="muted">In the short run, a plant\'s <b style="color:var(--ink)">average total cost</b> (ATC) falls as output rises, because fixed costs are spread, then rises as the plant is pushed past its design capacity. In the long run, the firm can choose any plant size. The <b style="color:var(--ink)">long-run average cost (LRAC)</b> curve traces the lowest cost for each output.</p>
        <p class="muted" style="margin-top:12px">LRAC falls with <b style="color:var(--ink)">economies of scale</b>: specialised equipment, bulk buying and spreading overheads. It rises with <b style="color:var(--ink)">diseconomies of scale</b>: coordination problems, or, for a dairy, collecting milk from ever more distant villages. The output where LRAC stops falling is the <b style="color:var(--ink)">minimum efficient scale (MES)</b>. Sometimes several mid-size plants beat one giant plant.</p>` },
      formula: { kicker: 'Cost definitions', f: 'TC = TFC + TVC;  ATC = TC ÷ Q = AFC + AVC;  MC = ΔTC ÷ ΔQ\nEconomies of scale: LRAC falls as Q rises;  MES: the lowest Q where LRAC reaches its minimum', note: 'MC cuts ATC at its minimum point.' },
      terms: [['Fixed cost', 'does not change with output in the short run'], ['Average total cost', 'total cost per unit'], ['Marginal cost', 'cost of one more unit'], ['Economies of scale', 'falling long-run average cost with size'], ['Minimum efficient scale', 'smallest size that reaches the lowest LRAC']],
      cases: [['Amul', 'Gujarat\'s cooperative dairy model links village collection centres to district processing plants.'],
        ['Cement', 'Large kilns are cheaper per tonne, but freight limits how far cement can travel.'],
        ['Steel', 'Integrated steel plants have high minimum efficient scale.'],
        ['Hospitals', 'Very large hospitals can face rising coordination costs.'],
        ['Breweries', 'Brewers balance scale economies against the cost of shipping heavy bottles.'],
        ['Data centres', 'Hyperscale centres gain from scale in power and cooling.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy; Dwivedi, Managerial Economics; Pindyck and Rubinfeld, Microeconomics',
      extra: [{ kicker: 'Sources of scale effects', title: 'Economies and diseconomies', cols: 2, items: [['Economies', 'Specialised machines, bulk purchase, spreading overheads'], ['Diseconomies', 'Transport distance, coordination, motivation'], ['External economies', 'Clusters of suppliers and skills'], ['Learning', 'Cost falls with cumulative output']] }]
    },
    quiz: [
      { q: 'Fixed cost INR 10 lakh a day, variable cost INR 25 a litre, 4 lakh litres made. ATC per litre?', o: ['INR 27.5', 'INR 25', 'INR 35', 'INR 2.5'], a: 0 },
      { q: 'Marginal cost crosses average total cost at...', o: ['The minimum of ATC', 'The maximum of ATC', 'Zero output', 'Any point'], a: 0 },
      { q: 'A dairy\'s collection cost per litre rises as the plant grows. This is a source of...', o: ['Diseconomies of scale', 'Economies of scale', 'Fixed cost', 'Learning'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Classify the cost', bloom: 'L2', pick: 10, panel: 'Fixed or variable in the short run?',
        brief: 'For the dairy plant, classify each cost.',
        buckets: [{ id: 'f', label: 'Fixed cost' }, { id: 'v', label: 'Variable cost' }],
        items: [{ t: 'Milk bought from farmers', b: 'v', why: 'Per litre.' },
          { t: 'Depreciation of the pasteuriser', b: 'f', why: 'Fixed.' },
          { t: 'Pouch film for packing', b: 'v', why: 'Per pouch.' },
          { t: 'Plant manager\'s salary', b: 'f', why: 'Fixed.' },
          { t: 'Electricity for chilling milk', b: 'v', why: 'Varies with volume.' },
          { t: 'Interest on the plant loan', b: 'f', why: 'Fixed.' },
          { t: 'Diesel for collection tankers', b: 'v', why: 'Varies with volume and distance.' },
          { t: 'Security and insurance', b: 'f', why: 'Fixed.' },
          { t: 'Overtime wages in peak season', b: 'v', why: 'Varies.' },
          { t: 'Lab equipment lease', b: 'f', why: 'Fixed.' },
          { t: 'Cleaning chemicals per batch', b: 'v', why: 'Per batch.' },
          { t: 'Annual licence fees', b: 'f', why: 'Fixed.' }],
        debriefTitle: 'Fixed costs drive economies of scale', debrief: 'Spreading fixed costs over more litres is the main reason bigger plants are cheaper per litre.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the plant network', bloom: 'L5', panel: 'Your plant plan', goal: 'max', floorRatio: 0.75, metricName: 'daily profit (INR lakh)', metricDp: 2,
        brief: 'Demand is 7 lakh litres a day. The chairman wants one giant 8 lakh litre plant "for economies of scale". Choose plant size and the number of plants.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Scale economies meet collection costs', debrief: 'One giant plant has the lowest fixed cost per litre, but it must collect milk from the whole region, which raises collection cost. Two plants of 4 lakh litres each cut collection distances and give the lowest average cost and the highest profit. Four small 2 lakh litre plants come close but lose some scale economies, and very small plants lose much more.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Running the network', bloom: 'L5',
        brief: 'Four decisions follow.',
        start: { cost: 50, service: 60, farmers: 50 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'service', label: 'Service', suffix: '%' }, { key: 'farmers', label: 'Farmer trust', suffix: '%' }],
        rounds: [
          { title: 'Flush season', text: 'Milk supply jumps 40% in winter.', options: [
            { t: 'Convert surplus to milk powder and butter, which store well', fx: { cost: -8, farmers: 10 }, note: 'Product mix absorbs seasonal swings.' },
            { t: 'Refuse extra milk', fx: { farmers: -14 }, note: 'Farmers lose income and trust.' }] },
          { title: 'Chilling', text: 'Village chilling centres could cut spoilage.', options: [
            { t: 'Invest in bulk milk coolers at collection points', fx: { cost: -6, service: 6 }, note: 'Reduces losses in long collection routes.' },
            { t: 'Collect warm milk twice a day', fx: { cost: 6 }, note: 'Higher transport and spoilage.' }] },
          { title: 'Utilisation', text: 'One plant runs at 55% of capacity.', options: [
            { t: 'Shift some volume or products to it', fx: { cost: -8 }, note: 'Underused plants have high AFC.' },
            { t: 'Leave it', fx: { cost: 6 }, note: 'Fixed cost spread thin.' }] },
          { title: 'Merger offer', text: 'A neighbouring cooperative proposes merging plants.', options: [
            { t: 'Check if combined volume beats added collection distance', fx: { cost: -4, service: 4 }, note: 'Scale gains must exceed diseconomies.' },
            { t: 'Merge because bigger is cheaper', fx: { cost: 4 }, note: 'Not always.' }] }],
        score: (s) => 0.35 * (100 - Math.max(0, s.cost - 30)) + 0.3 * Math.min(100, s.service) + 0.35 * Math.min(100, s.farmers),
        summary: (s) => 'Cost index ' + s.cost + ', service ' + s.service + '%, farmer trust ' + s.farmers + '%.',
        debriefTitle: 'Scale is a means, not an end', debrief: 'Use product mix for seasons, cool milk early, keep plants loaded and test every merger against collection costs.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your milk shed', minutes: 8, bloom: 'L5', panel: 'Your plant plan', goal: 'max', floorRatio: 0.75, metricName: 'daily profit (INR lakh)', metricDp: 2,
      brief: 'Your team code changes demand, scale economies and collection costs. Design the network within 8 minutes.',
      controls, model,
      setup: (r) => ({ D: Math.round(4 + r() * 6), P: Math.round(31 + r() * 4), v: 26, F: +(3 + r() * 2).toFixed(2), ex: +(0.4 + r() * 0.2).toFixed(2), tc: +(0.9 + r() * 0.9).toFixed(2), ot: 4, note: 'Strong scale economies favour fewer plants; costly collection favours more.' }),
      debrief: 'The best network size balances falling fixed cost per litre against rising collection cost per litre.' },
    reflect: { title: 'How big is best?', prompts: ['What plant plan did you choose in Mission 2, and what was the average cost per litre?', 'Explain why one giant plant was not the cheapest option here.', 'Name an industry where plants are huge and one where they are small and many. What explains the difference?'],
      rubric: [['Concepts', 'Correct use of ATC, LRAC, economies and diseconomies', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear industry comparison', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: Market Power Pricing.' }
  });
})();
