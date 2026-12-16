// @page or-replace or/replacement-model Replacement Model: When to Replace the Van
(function () {
  const controls = [
    { id: 'k', label: 'Vehicle type', options: [['d', 'Diesel van'], ['e', 'Electric van']], value: 'd' },
    { id: 'n', label: 'Replace every (years)', min: 1, max: 10, step: 1, value: 10, grid: 10 }];
  function curve(c, k) {
    const V = c[k]; let s = 0; const avg = [];
    for (let n = 1; n <= 10; n++) { s += V.m0 + V.m1 * (n - 1) + V.m2 * (n - 1) ** 2; avg.push((V.C - V.C * V.r ** n + s) / n); }
    return avg;
  }
  function model(v, c) {
    const d = curve(c, 'd'), e = curve(c, 'e'), a = (v.k === 'd' ? d : e)[v.n - 1];
    const V = c[v.k], resale = V.C * V.r ** v.n;
    return { metric: a,
      kpis: [['Average cost a year (INR lakh)', a.toFixed(2)], ['Price, resale at replacement', V.C + ' / ' + resale.toFixed(1)], ['Fleet of 200 vans, cost a year (INR crore)', (a * 200 / 100).toFixed(2)]],
      chart: { type: 'line', labels: Array.from({ length: 10 }, (_, i) => (i + 1) + ' yr'), y: 'average cost per year, INR lakh', series: [{ name: 'Diesel', data: d.map(x => +x.toFixed(2)) }, { name: 'Electric', data: e.map(x => +x.toFixed(2)) }] },
      note: 'Average annual cost = (price - resale value + total running cost to that year) ÷ years. Running cost includes fuel or charging, maintenance and repairs, and rises with age. ' + c.note };
  }
  const BASE = { d: { C: 8, r: 0.72, m0: 3.0, m1: 0.12, m2: 0.05 }, e: { C: 13, r: 0.78, m0: 1.4, m1: 0.1, m2: 0.08 }, note: 'Case: a last-mile delivery fleet in Delhi NCR. Money is not discounted here. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-replace', course: 'OR', courseKey: 'or', module: 'M5', co: '', icon: '🚐', bloom: 'L3 to L5', minutes: 35,
    title: 'Replacement Model: When to Replace the Van', tagline: 'Choose diesel or electric delivery vans and the age to replace them at the lowest cost per year.',
    concept: {
      idea: { title: 'Old assets get cheaper to own but dearer to run.', html: `<p class="muted">A new vehicle loses value fast, but its running costs are low. As it ages, the capital loss per year falls while repairs and downtime rise. The <b style="color:var(--ink)">economic life</b> is the age at which the <b style="color:var(--ink)">average annual cost</b> is lowest. Replace there.</p>
        <p class="muted" style="margin-top:12px">The classic rule (no discounting): replace when the running cost of the next year is more than the average annual cost so far. With money values, compare the <b style="color:var(--ink)">equivalent annual cost</b> using a discount rate. Comparing two technologies, such as diesel and electric, means comparing their lowest average costs, not their purchase prices. A higher price can still give a lower <b style="color:var(--ink)">total cost of ownership</b>.</p>` },
      formula: { kicker: 'Average annual cost after n years', f: 'A(n) = [ C - S(n) + Σₜ₌₁ⁿ Rₜ ] ÷ n\nReplace at the n where A(n) is lowest\n(equivalently, when Rₙ₊₁ > A(n))', note: 'C = price, S(n) = resale after n years, Rₜ = running cost in year t.' },
      terms: [['Economic life', 'age with the lowest average annual cost'], ['Running cost', 'fuel, maintenance and repairs each year'], ['Resale (salvage) value', 'what the old asset fetches'], ['Total cost of ownership', 'purchase plus running minus resale'], ['Equivalent annual cost', 'average yearly cost with discounting']],
      cases: [['Delivery fleets', 'E-commerce fleets in India are shifting to electric three- and four-wheelers on cost per km.'],
        ['City buses', 'State transport undertakings retire buses by age and kilometres.'],
        ['Indian Railways', 'Rolling stock replacement plans balance repair cost and reliability.'],
        ['Airlines', 'Carriers replace older jets with fuel-efficient ones.'],
        ['Factory machines', 'Replace when repair cost overtakes average cost.'],
        ['Bulb replacement', 'Group replacement of street lights versus replacing each one when it fails.']],
      sources: 'J. K. Sharma, Operations Research: Theory and Applications, replacement and maintenance models; Taha, Operations Research: An Introduction; Hillier and Lieberman, Introduction to Operations Research'
    },
    quiz: [
      { q: 'Economic life is the age at which...', o: ['Average annual cost is lowest', 'Running cost is lowest', 'Resale value is zero', 'The asset breaks down'], a: 0 },
      { q: 'Replace when next year\'s running cost is...', o: ['Greater than the average annual cost so far', 'Lower than last year\'s', 'Equal to the price', 'Zero'], a: 0 },
      { q: 'An electric van costs more to buy. It can still be cheaper because...', o: ['Lower running cost can outweigh the higher price over its life', 'Price does not matter', 'Electric vans never age', 'Resale is always higher than price'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which way does it push?', bloom: 'L2', pick: 10, panel: 'Effect on the best replacement age',
        brief: 'Does each change make it better to replace earlier or later?',
        buckets: [{ id: 'e', label: 'Replace earlier' }, { id: 'l', label: 'Replace later' }],
        items: [{ t: 'Repair costs rise faster with age', b: 'e', why: 'Old age gets dear sooner.' },
          { t: 'Resale value holds up well for older vans', b: 'e', why: 'Selling early loses less.' },
          { t: 'New van price rises sharply', b: 'l', why: 'Capital cost per year is higher.' },
          { t: 'Downtime of old vans loses deliveries', b: 'e', why: 'Hidden running cost.' },
          { t: 'Maintenance contract fixes repair costs for 8 years', b: 'l', why: 'Age matters less.' },
          { t: 'Diesel price rises and old engines burn more', b: 'e', why: 'Running cost rises with age.' },
          { t: 'Resale market for used vans collapses', b: 'l', why: 'Little to gain from selling.' },
          { t: 'A big subsidy on new electric vans', b: 'e', why: 'New ones are cheaper.' },
          { t: 'Vans are lightly used, few kilometres a year', b: 'l', why: 'They age slowly.' },
          { t: 'Pollution rules ban vans over 10 years old in Delhi', b: 'e', why: 'Legal end of life.' },
          { t: 'Interest rates rise sharply', b: 'l', why: 'Capital is dearer.' },
          { t: 'New models are much more fuel efficient', b: 'e', why: 'Technology makes old vans costly.' }],
        debriefTitle: 'Two forces set the age', debrief: 'Capital cost per year falls with age; running cost rises. Anything that raises running cost or makes new assets cheaper pulls replacement earlier.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Fleet policy', bloom: 'L4', panel: 'Vehicle and replacement policy', goal: 'min', sharp: 3, metricName: 'average cost a year (INR lakh)', metricDp: 2,
        brief: 'The fleet manager buys diesel vans because they are cheaper and runs them for ten years "to get full value". Choose the vehicle type and replacement age with the lowest average annual cost.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Lowest cost per year, not lowest price', debrief: 'Electric vans replaced every 4 years cost about INR 3.88 lakh a year, the lowest. The best diesel policy is also 4 years at INR 4.82 lakh. Running diesel vans for ten years costs INR 5.74 lakh a year: the "full value" policy is the most expensive, because repairs and fuel pile up.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Beyond the formula', bloom: 'L5',
        brief: 'Four issues from the board and the drivers.',
        start: { cost: 50, risk: 50, green: 50 },
        kpis: [{ key: 'cost', label: 'Cost control', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'green', label: 'Sustainability', suffix: '%' }],
        rounds: [
          { title: 'Discounting', text: 'The CFO asks about the time value of money.', options: [
            { t: 'Redo the comparison with equivalent annual cost at the cost of capital', fx: { cost: 10, risk: -6 }, note: 'High upfront prices weigh more when money is dear.' },
            { t: 'Ignore it', fx: { risk: 8 }, note: 'Undiscounted figures flatter expensive assets.' }] },
          { title: 'Charging', text: 'Charging points are not yet in place in two hubs.', options: [
            { t: 'Phase electric vans hub by hub as chargers come up', fx: { risk: -10, green: 6 }, note: 'Model assumptions need real infrastructure.' },
            { t: 'Switch the whole fleet next month', fx: { risk: 14 }, note: 'Vans would sit idle.' }] },
          { title: 'Battery life', text: 'Battery health after year 5 is uncertain.', options: [
            { t: 'Test the plan with a higher repair curve and a battery lease option', fx: { risk: -8, cost: 4 }, note: 'Sensitivity on the key risk.' },
            { t: 'Assume the brochure figures', fx: { risk: 8 }, note: 'Optimistic inputs.' }] },
          { title: 'Group or individual replacement', text: 'Should all vans of a batch be replaced together?', options: [
            { t: 'Compare group replacement with one-by-one using the same cost logic', fx: { cost: 8 }, note: 'Bulk deals and planned downtime can win.' },
            { t: 'Replace each van only when it breaks', fx: { cost: -6, risk: 6 }, note: 'Breakdowns cost deliveries.' }] }],
        score: (s) => 0.4 * Math.min(100, s.cost) + 0.3 * (100 - s.risk) + 0.3 * Math.min(100, s.green),
        summary: (s) => 'Cost ' + s.cost + '%, risk ' + s.risk + '%, sustainability ' + s.green + '%.',
        debriefTitle: 'The model sets the target; operations make it work', debrief: 'Use discounted costs, test the uncertain inputs and roll out where the infrastructure is ready.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your prices, your fleet', minutes: 8, bloom: 'L5', panel: 'Vehicle and replacement policy', goal: 'min', sharp: 3, metricName: 'average cost a year (INR lakh)', metricDp: 2,
      brief: 'Your team code changes prices, resale and running costs. Diesel may win this time. Decide in 8 minutes.',
      controls, model,
      setup: (r) => ({ d: { C: +(7 + r() * 2).toFixed(1), r: +(0.68 + r() * 0.1).toFixed(2), m0: +(2.4 + r() * 1.2).toFixed(2), m1: 0.12, m2: +(0.03 + r() * 0.05).toFixed(3) }, e: { C: +(12 + r() * 6).toFixed(1), r: +(0.7 + r() * 0.1).toFixed(2), m0: +(1.4 + r() * 1.0).toFixed(2), m1: 0.1, m2: +(0.05 + r() * 0.06).toFixed(3) }, note: 'Read the bottom of each curve.' }),
      debrief: 'Find the lowest point of each curve, then pick the lower of the two.' },
    reflect: { title: 'Economic life', prompts: ['Which policy did you choose in Mission 2, and what did ten-year diesel really cost?', 'Explain in two sentences why average cost first falls and then rises with age.', 'Pick an asset you or your family own (phone, two-wheeler, laptop). When should it be replaced, and why?'],
      rubric: [['Concepts', 'Correct use of average cost and economic life', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Portfolio Choice (Nonlinear Programming).' }
  });
})();
