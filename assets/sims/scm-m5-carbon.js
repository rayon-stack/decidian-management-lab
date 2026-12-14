// @page scm-m5-carbon scm/carbon-cut-planner Carbon Cut Planner
(function () {
  const LEVERS = (r) => {
    const j = (v) => r ? +(v * (0.7 + r() * 0.6)).toFixed(2) : v;
    return [
      { t: 'Load consolidation and better truck fill', d: 'Fewer half-empty trips. Saves diesel and money', cost: j(-0.6), tco2: 2600, scope: 3 },
      { t: 'LED lighting and smart HVAC in 6 warehouses', d: 'Pays back in under two years', cost: j(-0.3), tco2: 900, scope: 2 },
      { t: 'Rooftop solar on 4 warehouses', d: 'Cuts grid electricity use', cost: j(1.4), tco2: 2200, scope: 2 },
      { t: 'Shift 30 percent of Delhi to Mumbai volume to rail (DFC)', d: 'Rail emits far less per tonne-km', cost: j(0.9), tco2: 4800, scope: 3 },
      { t: 'Electric three-wheelers for last mile in 3 cities', d: 'Lower running cost, higher purchase cost', cost: j(1.2), tco2: 1500, scope: 1 },
      { t: 'Supplier programme: energy audits at top 20 suppliers', d: 'Scope 3 reduction, shared savings', cost: j(0.8), tco2: 5200, scope: 3 },
      { t: 'Lighter, recycled packaging', d: 'Less material and lower freight weight', cost: j(0.4), tco2: 1300, scope: 3 },
      { t: 'Buy carbon offsets', d: 'Does not reduce your own emissions; credibility questions', cost: j(1.5), tco2: 3000, scope: 0, offset: 1 },
      { t: 'LNG trucks for long-haul fleet', d: 'Moderate cut, refuelling network still thin', cost: j(2.2), tco2: 2400, scope: 1 }];
  };
  function model(sel, items) {
    const real = items.reduce((a, x, i) => a + (sel[i] && !x.offset ? x.tco2 : 0), 0);
    const off = items.reduce((a, x, i) => a + (sel[i] && x.offset ? x.tco2 : 0), 0);
    const net = items.reduce((a, x, i) => a + (sel[i] ? x.cost : 0), 0);
    const s3 = items.reduce((a, x, i) => a + (sel[i] && x.scope === 3 ? x.tco2 : 0), 0);
    const metric = real + 0.25 * off;                                   // offsets count for little in a science-based plan
    return { metric, kpis: [['Credible cut (tCO2e a year)', Math.round(metric).toLocaleString('en-IN')], ['Own emissions cut', Math.round(real).toLocaleString('en-IN')], ['Of which Scope 3', Math.round(s3).toLocaleString('en-IN')], ['Net cost (INR crore a year)', net.toFixed(2)]],
      note: off ? 'Offsets were counted at only a quarter of their tonnes: reviewers and science-based targets expect real reductions first.' : 'Negative-cost levers pay for themselves and free budget for the rest. Check the cost per tonne of each lever.' };
  }

  SIMKIT.run({
    id: 'scm-m5-carbon', course: 'SCM', courseKey: 'scm', module: 'M5', co: 'CO5', icon: '🌱', bloom: 'L3 to L5', minutes: 50,
    title: 'Carbon Cut Planner', tagline: 'Build a decarbonisation plan for an Indian FMCG supply chain with a fixed budget: rank levers by cost per tonne and take Scope 3 seriously.',
    concept: {
      idea: { title: 'Most supply chain emissions sit outside the company\'s walls.', html: `<p class="muted">The <b style="color:var(--ink)">GHG Protocol</b> groups emissions into three scopes. <b style="color:var(--ink)">Scope 1</b> is direct, such as fuel in your own trucks. <b style="color:var(--ink)">Scope 2</b> is purchased electricity. <b style="color:var(--ink)">Scope 3</b> covers the value chain: suppliers, outsourced transport, packaging and product use. For many consumer goods firms, Scope 3 is the largest share by far.</p>
        <p class="muted" style="margin-top:12px">A <b style="color:var(--ink)">marginal abatement cost curve (MACC)</b> ranks levers by cost per tonne of CO2e avoided. Some levers save money, such as better truck fill and efficient lighting. In India, SEBI's <b style="color:var(--ink)">BRSR</b> requires the largest listed companies to report on sustainability, including emissions, and value chain disclosures are being phased in. Firms such as Hindustan Unilever, Tata Steel and Mahindra have published climate targets.</p>` },
      formula: { kicker: 'Cost per tonne', f: 'Abatement cost = Net yearly cost of the lever ÷ Tonnes of CO2e avoided a year', note: 'Fund levers from the lowest (or negative) cost per tonne upward until the budget runs out. Offsets are a last resort, not a first step.' },
      terms: [['Scope 1', 'direct emissions from owned sources such as company trucks and boilers'], ['Scope 2', 'emissions from purchased electricity and heat'], ['Scope 3', 'all other value chain emissions, upstream and downstream'], ['MACC', 'marginal abatement cost curve: levers ranked by cost per tonne'], ['BRSR', 'Business Responsibility and Sustainability Report required by SEBI for top listed firms']],
      cases: [['Hindustan Unilever', 'HUL reports on emissions and has worked with suppliers and logistics partners to cut value chain emissions.'],
        ['Dedicated Freight Corridors', 'India\'s DFCs make rail freight faster and more reliable, giving shippers a lower carbon option to road.'],
        ['Electric last mile', 'Delivery firms in Indian cities have added electric two- and three-wheelers for last-mile delivery.'],
        ['Rooftop solar', 'Warehouses with large roofs are good sites for solar, and many Indian logistics parks now install it.'],
        ['Walmart Project Gigaton', 'Walmart invited suppliers to cut a gigaton of emissions from its value chain, a well known Scope 3 programme.'],
        ['EU CBAM', 'The EU\'s Carbon Border Adjustment Mechanism adds a carbon cost to some imports, affecting Indian steel and aluminium exporters.']],
      sources: 'GHG Protocol Corporate and Scope 3 Standards; SEBI BRSR framework; company sustainability reports',
      extra: [{ kicker: 'Order of action', title: 'Avoid, shift, improve, offset', cols: 2, items: [['Avoid', 'Cut unneeded trips, packaging and stock'], ['Shift', 'Move freight to rail or water'], ['Improve', 'Cleaner trucks, solar, efficient sites, supplier programmes'], ['Offset', 'Only for what is left, with high-quality credits']] }]
    },
    quiz: [
      { q: 'Diesel burned in a company\'s own trucks falls under which scope?', o: ['Scope 1', 'Scope 2', 'Scope 3', 'None of these'], a: 0 },
      { q: 'A lever costs INR 20 lakh a year and cuts 1,000 tCO2e a year. What is its abatement cost?', o: ['INR 2,000 per tonne', 'INR 20,000 per tonne', 'INR 200 per tonne', 'INR 20 lakh per tonne'], a: 0 },
      { q: 'Why should offsets usually come last?', o: ['They do not reduce the firm\'s own emissions', 'They are always illegal', 'They raise Scope 1 emissions', 'They cannot be bought in India'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which scope?', bloom: 'L2', pick: 10,
        brief: 'An FMCG company in India lists its emission sources. Place each in Scope 1, 2 or 3.',
        buckets: [{ id: '1', label: 'Scope 1' }, { id: '2', label: 'Scope 2' }, { id: '3', label: 'Scope 3' }],
        items: [{ t: 'Diesel in the company\'s own delivery vans', b: '1', why: 'Direct combustion in owned vehicles.' },
          { t: 'Grid electricity for the Haridwar factory', b: '2', why: 'Purchased electricity.' },
          { t: 'Palm oil grown by suppliers', b: '3', why: 'Upstream purchased goods.' },
          { t: 'Trucks run by a hired transporter', b: '3', why: 'Outsourced transport is Scope 3.' },
          { t: 'Natural gas boiler in the factory', b: '1', why: 'Direct combustion on site.' },
          { t: 'Plastic packaging bought from a converter', b: '3', why: 'Purchased goods.' },
          { t: 'Electricity bought for the head office', b: '2', why: 'Purchased electricity.' },
          { t: 'Employees commuting to work', b: '3', why: 'A Scope 3 category.' },
          { t: 'Refrigerant leaking from company-owned cold rooms', b: '1', why: 'Direct fugitive emissions.' },
          { t: 'Consumers heating water to use a detergent', b: '3', why: 'Use of sold products, downstream.' },
          { t: 'Purchased steam from an industrial park utility', b: '2', why: 'Purchased heat or steam.' },
          { t: 'Disposal of product packaging after use', b: '3', why: 'End-of-life treatment of sold products.' }],
        debriefTitle: 'Scope 3 is the big one', debrief: 'Most sources sit in Scope 3. Cutting them needs suppliers, carriers and even customers to change, which is why supply chain managers are central to climate plans.' },
      { type: 'allocate', level: 'Applied · Apply and Analyze', title: 'Spend INR 4 crore a year', bloom: 'L4', panel: 'Budget: INR 4 crore a year (net cost)', budget: 4, unit: 'crore', costLabel: 'Net cost', metricName: 'Credible cut (tCO2e a year)',
        brief: 'Your board approved INR 4 crore a year of net spending on emissions cuts. Negative costs mean the lever saves money. Choose levers that give the largest credible cut.',
        items: LEVERS(null).map(x => ({ ...x, d: x.d + ' · ' + x.tco2.toLocaleString('en-IN') + ' tCO2e a year', tags: [x.offset ? 'Offset' : 'Scope ' + x.scope] })), model,
        debriefTitle: 'Start where cuts are cheap', debrief: 'The best plans take every money-saving lever, then the supplier programme and the rail shift, which give large Scope 3 cuts at low cost per tonne. LNG trucks and offsets give the fewest credible tonnes per rupee, so they come last.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Making the plan credible', bloom: 'L5',
        brief: 'Your plan goes to the board and investors. Four questions test its credibility.',
        start: { cut: 50, trust: 50, cost: 50 },
        kpis: [{ key: 'cut', label: 'Real cut' }, { key: 'trust', label: 'Investor trust', suffix: '%' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'Baseline', text: 'Your Scope 3 data is mostly estimates from spend.', options: [
            { t: 'Start with spend estimates, then collect real data from top suppliers', fx: { trust: 12, cost: 3 }, note: 'The GHG Protocol allows estimates to start, but better data improves the plan over time.' },
            { t: 'Report only Scope 1 and 2 until data is perfect', fx: { trust: -12, cut: -6 }, note: 'Leaving out the biggest share makes the plan look smaller than the problem.' }] },
          { title: 'Target', text: 'Marketing wants to announce "carbon neutral by 2027".', options: [
            { t: 'Set reduction targets with yearly milestones', fx: { trust: 12, cut: 8 }, note: 'Investors trust measurable reductions over neutral claims built on offsets.' },
            { t: 'Announce carbon neutral using offsets', fx: { trust: -15, cost: 8 }, note: 'Such claims face growing scrutiny as greenwashing.' }] },
          { title: 'Suppliers', text: 'Small suppliers cannot afford energy audits.', options: [
            { t: 'Co-fund audits and share savings', fx: { cut: 12, cost: 5, trust: 6 }, note: 'Supplier programmes are often the biggest Scope 3 lever.' },
            { t: 'Demand cuts or drop the supplier', fx: { cut: 3, trust: -6 }, note: 'Threats rarely build capability in small suppliers.' }] },
          { title: 'Transport', text: 'Rail via the DFC is slower door to door by one day.', options: [
            { t: 'Move steady, non-urgent volume to rail', fx: { cut: 10, cost: -3 }, note: 'Match mode to urgency; base volume suits rail.' },
            { t: 'Keep road for everything', fx: { cut: -4 }, note: 'You give up one of the cheapest large cuts.' }] }],
        score: (s) => 0.45 * Math.min(100, s.cut) + 0.4 * s.trust + 0.15 * (100 - s.cost),
        summary: (s) => 'Real cut ' + s.cut + ', investor trust ' + s.trust + '%, cost index ' + s.cost + '.',
        debriefTitle: 'Reduce first, disclose honestly', debrief: 'Credible plans measure Scope 3, set reduction targets, work with suppliers and shift freight. Offsets and bold claims without reductions damage trust.' }
    ],
    challenge: { type: 'allocate', level: 'Timed · Evaluate', title: 'Your levers, your prices', minutes: 10, bloom: 'L5', panel: 'Budget: INR 4 crore a year (net cost)', budget: 4, unit: 'crore', costLabel: 'Net cost', metricName: 'Credible cut (tCO2e a year)',
      brief: 'Your team code changes the cost of every lever. Work out cost per tonne and build the best plan within 10 minutes.',
      items: (r) => LEVERS(r).map(x => ({ ...x, d: x.d.split('.')[0] + ' · ' + x.tco2.toLocaleString('en-IN') + ' tCO2e a year', tags: [x.offset ? 'Offset' : 'Scope ' + x.scope] })), model,
      debrief: 'Prices change; the method does not. Rank by cost per tonne, take negative-cost levers first, and count offsets last.' },
    reflect: { title: 'Who owns supply chain carbon?', prompts: ['Which levers did you fund in Mission 2, and what was your cost per tonne for the most expensive one?', 'Why is Scope 3 the hardest and most important scope for supply chain managers?', 'Choose a company in India or your own country and propose three supply chain levers it could use. Classify each by scope and say how you would measure it.'],
      rubric: [['Carbon concepts', 'Correct scopes and cost per tonne', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Three specific levers with scope and metric', 'Two levers', 'Generic', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Disruption and Resilience tests your chain against a real shock.' }
  });
})();
