// @page scm-m2-network scm/network-designer India Network Designer
(function () {
  const OUTLINE = '<path d="M30,6 L40,4 L48,10 L52,16 L58,22 L66,30 L74,34 L80,30 L90,30 L94,36 L88,42 L82,44 L78,50 L72,54 L66,58 L60,64 L54,72 L50,80 L48,88 L42,98 L38,104 L34,98 L30,88 L28,78 L24,68 L22,60 L16,56 L10,50 L14,46 L20,46 L22,40 L26,34 L30,26 L28,18 Z" fill="rgba(90,169,255,.06)" stroke="rgba(90,169,255,.35)" stroke-width=".4"/>';
  const MK = [['Delhi NCR', 44, 26, 18], ['Jaipur', 36, 33, 5], ['Lucknow', 55, 33, 7], ['Ahmedabad', 22, 47, 7], ['Mumbai', 25, 62, 16], ['Pune', 29, 65, 7], ['Kolkata', 72, 50, 11], ['Guwahati', 86, 37, 3], ['Hyderabad', 42, 70, 9], ['Bengaluru', 38, 85, 12], ['Chennai', 47, 84, 9], ['Kochi', 34, 97, 4]];
  const ST = [['Gurugram', 43, 24, 14], ['Nagpur', 46, 53, 10], ['Bhiwandi', 26, 59, 14], ['Kolkata', 70, 52, 11], ['Hoskote', 40, 83, 12], ['Hyderabad', 43, 68, 11], ['Ahmedabad', 22, 45, 10], ['Guwahati', 85, 39, 9]];
  const build = (r) => ({ h: 110, outline: OUTLINE,
    markets: MK.map(([name, x, y, v]) => ({ name, x, y, vol: r ? Math.max(2, Math.round(v * (0.6 + r() * 0.8))) : v })),
    sites: ST.map(([name, x, y, f]) => ({ name, x, y, fixed: r ? Math.round(f * (0.8 + r() * 0.5)) : f })), rate: r ? +(0.018 + r() * 0.012).toFixed(3) : 0.022 });
  function model(open, D) {
    if (!open.length) return { metric: 1e9, valid: false, kpis: [['Total cost', '-']] };
    let trans = 0, late = 0, totV = 0; const assign = [];
    D.markets.forEach((m, mi) => {
      let bs = -1, bd = 1e9; open.forEach(s => { const d = Math.hypot(m.x - D.sites[s].x, m.y - D.sites[s].y); if (d < bd) { bd = d; bs = s; } });
      assign.push([mi, bs]); const km = bd * 30; trans += m.vol * km * D.rate / 10; totV += m.vol;
      if (km > 900) late += m.vol;                                   // beyond about 2 days by road
    });
    const fixed = open.reduce((a, s) => a + D.sites[s].fixed, 0);
    const latePen = late * 0.9;                                        // lost sales and penalties for slow delivery
    const total = fixed + trans + latePen;
    const svc = Math.round(100 * (1 - late / totV));
    return { metric: total, assign, kpis: [['Total yearly cost (INR crore)', total.toFixed(1)], ['Warehouse fixed cost', fixed.toFixed(1)], ['Freight cost', trans.toFixed(1)], ['Demand served within 2 days', svc + '%']],
      note: open.length === 1 ? 'One central hub keeps fixed cost low but stretches delivery to the far corners.' : open.length > 4 ? 'Many warehouses mean fast delivery, but each one adds rent, staff and stock.' : 'A balanced network. Check whether each warehouse earns its fixed cost.' };
  }
  SIMKIT.run({
    id: 'scm-m2-network', course: 'SCM', courseKey: 'scm', module: 'M2', co: 'CO2', icon: '🗺️', bloom: 'L3 to L5', minutes: 60,
    title: 'India Network Designer', tagline: 'Place warehouses on the map of India, the way FMCG and e-commerce firms rebuilt their networks after GST.',
    concept: {
      idea: { title: 'Where you put warehouses decides cost and speed for years.', html: `<p class="muted">Network design answers four questions: what role each facility plays, where it sits, how much capacity it has, and which markets it serves. These are strategic decisions. A warehouse lease, its automation and its staff lock in cost and service for five to ten years.</p>
        <p class="muted" style="margin-top:12px">The central trade-off is simple. <b style="color:var(--ink)">More facilities</b> mean shorter distances, faster delivery and lower outbound freight, but more fixed cost and more inventory. <b style="color:var(--ink)">Fewer facilities</b> mean scale and lower stock, but longer and costlier last legs. India's <b style="color:var(--ink)">GST in July 2017</b> removed the tax reasons for keeping a warehouse in almost every state, and many firms consolidated into fewer, larger hubs chosen for logistics, not tax.</p>` },
      formula: { kicker: 'Total network cost', f: 'Total cost = Σ fixed cost of open sites + Σ volume × distance × freight rate + Service penalty', note: 'Add a site and fixed cost rises while freight and late deliveries fall. The best network sits where the total is lowest.' },
      terms: [['Facility role', 'plant, central warehouse, regional DC, cross-dock or dark store'], ['Consolidation', 'serving the same markets from fewer, larger facilities'], ['Service radius', 'the area a facility can serve within the promised delivery time'], ['Fixed cost', 'rent, staff and systems that you pay whether or not you ship'], ['Inventory pooling', 'fewer stock points need less total safety stock']],
      cases: [['GST and warehouse consolidation', 'Before July 2017, interstate taxes pushed many firms to keep a warehouse in each state. GST removed that reason. FMCG and logistics firms moved toward fewer, larger regional hubs.'],
        ['Bhiwandi', 'Near Mumbai, Bhiwandi grew into one of India\'s largest warehousing clusters because it sits close to the Mumbai and Pune markets and the JNPA port.'],
        ['Nagpur', 'Sits near the geographic centre of India and is often called the "zero mile" city. Several firms consider it for national or central hubs.'],
        ['Amazon India', 'Built a network of fulfilment centres and sortation and delivery stations across many states to reach customers in more pin codes, faster.'],
        ['Flipkart', 'Runs large fulfilment centres near metros, including Bengaluru, Kolkata and Haryana, plus smaller hubs closer to customers.'],
        ['Hoskote and NH-44', 'Warehousing near Bengaluru clusters along highway corridors such as Hoskote, trading a short drive into the city for cheaper land.']],
      sources: 'Chopra and Meindl, Supply Chain Management, network design chapters; GST Council; industry and company reports',
      extra: [{ kicker: 'Locational determinants', title: 'What makes a site good', cols: 2, items: [['Market access', 'distance and time to the demand you serve'], ['Infrastructure', 'highways, rail, ports, power and land'], ['Costs', 'land, labour, freight and taxes'], ['Policy and risk', 'state incentives, approvals, flood and disruption risk']] }]
    },
    quiz: [
      { q: 'What usually happens when you add warehouses to a network?', o: ['Freight falls while fixed cost and stock rise', 'Fixed cost falls while freight also falls', 'Every cost falls at the same time', 'Delivery time rises for most customers'], a: 0 },
      { q: 'Why did many Indian firms consolidate warehouses after 2017?', o: ['GST removed the state tax reason for many depots', 'Diesel prices fell sharply that same year', 'Highways were closed to trucks after 2017', 'Customers stopped asking for fast delivery'], a: 0 },
      { q: 'Inventory pooling means which of these?', o: ['Fewer stock points need less total safety stock', 'Each store must keep its own large buffer', 'Stock is moved only by rail between depots', 'Suppliers hold all stock for the retailer'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the location factor', bloom: 'L2', pick: 10,
        brief: 'Managers listed reasons for and against sites. Classify each reason by the locational determinant it belongs to.',
        buckets: [{ id: 'm', label: 'Market access' }, { id: 'i', label: 'Infrastructure' }, { id: 'c', label: 'Cost' }, { id: 'p', label: 'Policy and risk' }],
        items: [{ t: 'Bhiwandi is a short drive from Mumbai and Pune buyers', b: 'm', why: 'Closeness to demand is market access.' },
          { t: 'Nagpur sits on major north-south and east-west corridors', b: 'i', why: 'Highway and rail links are infrastructure.' },
          { t: 'Land near Hoskote costs far less than inside Bengaluru', b: 'c', why: 'Land price is a cost factor.' },
          { t: 'A state offers a capital subsidy for logistics parks', b: 'p', why: 'Incentives are policy.' },
          { t: 'The site floods in heavy monsoon years', b: 'p', why: 'Natural hazard is a risk factor.' },
          { t: 'Skilled warehouse labour is scarce and wages are high', b: 'c', why: 'Labour availability and wages are cost factors.' },
          { t: 'A new Dedicated Freight Corridor terminal opens nearby', b: 'i', why: 'Rail freight access is infrastructure.' },
          { t: '60 percent of customers live within 200 km', b: 'm', why: 'Where demand sits is market access.' },
          { t: 'Approvals for a large building take two years', b: 'p', why: 'Regulatory delay is a policy factor.' },
          { t: 'Reliable grid power for automated sorters', b: 'i', why: 'Power supply is infrastructure.' },
          { t: 'Freight to the north-east costs twice the national average', b: 'c', why: 'High freight rates are a cost factor.' },
          { t: 'Most growth comes from Tier-2 cities in the east', b: 'm', why: 'Future demand location is market access.' }],
        debriefTitle: 'Four kinds of reasons', debrief: 'Good network decisions weigh all four groups. A site that wins on cost but fails on access or risk can cost far more over ten years.' },
      { type: 'map', level: 'Applied · Apply and Analyze', title: 'Design a national FMCG network', bloom: 'L4', metricName: 'Total yearly cost',
        brief: 'You are redesigning the network of a national home-care brand after GST. Twelve circles show demand. Eight squares are candidate warehouse sites with their own fixed costs. Open and close sites to find the lowest total cost while keeping deliveries within about two days.',
        setup: () => build(null), model,
        debriefTitle: 'Fewer, better-placed hubs', debrief: 'The cheapest networks usually open three or four well-placed hubs: one for the north, one for the west, one for the south and often one for the east. A single hub saves rent but makes far markets slow and costly. Every extra site must earn its fixed cost through lower freight.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Grow the network with e-commerce', bloom: 'L4',
        brief: 'Two years later, online orders grow fast and customers expect next-day delivery in big cities. Decide how the network should change.',
        start: { cost: 100, service: 75, flex: 50 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'service', label: 'Next-day coverage', suffix: '%' }, { key: 'flex', label: 'Flexibility', suffix: '%' }],
        rounds: [
          { title: 'Next-day delivery in metros', text: 'Online sales now need next-day delivery in the top eight metros.', options: [
            { t: 'Add small city hubs fed by the regional warehouses', fx: { cost: 6, service: 15, flex: 8 }, note: 'A two-tier network: big regional hubs for stock, small city hubs for speed. This is how most e-commerce networks in India grew.' },
            { t: 'Build a full warehouse in every metro', fx: { cost: 20, service: 17, flex: -5 }, note: 'Fast, but stock is split eight ways and fixed costs jump.' },
            { t: 'Keep the network and ship by air', fx: { cost: 14, service: 8, flex: 2 }, note: 'Air freight works for a few urgent orders, not for everyday volume.' }] },
          { title: 'Own or lease', text: 'A logistics park developer offers a built-to-suit warehouse on a 9-year lease.', options: [
            { t: 'Lease from the developer', fx: { cost: 2, flex: 10 }, note: 'Leasing keeps capital free and lets you move if demand shifts. Many Indian firms now lease Grade-A warehouses.' },
            { t: 'Buy land and build', fx: { cost: 8, flex: -10 }, note: 'Control is higher, but capital is locked and moving later is hard.' }] },
          { title: 'Tier-2 growth in the east', text: 'Demand is rising in Bihar, Odisha and the north-east.', options: [
            { t: 'Serve it from Kolkata with a cross-dock in Guwahati', fx: { cost: 4, service: 7, flex: 4 }, note: 'A cross-dock adds reach without holding much stock.' },
            { t: 'Ignore it until volumes are bigger', fx: { cost: -2, service: -6, flex: -2 }, note: 'Competitors who reach Tier-2 cities first often keep them.' }] },
          { title: 'Inventory placement', text: 'Slow-moving products are stocked in every warehouse.', options: [
            { t: 'Keep slow movers only in one central hub', fx: { cost: -8, service: -1, flex: 4 }, note: 'Pooling slow movers cuts stock with little loss of service. Fast movers stay close to customers.' },
            { t: 'Keep every product everywhere', fx: { cost: 6, service: 1 }, note: 'Service barely improves, but stock and cost rise across the network.' }] }],
        score: (s) => 0.4 * (160 - s.cost) + 0.4 * s.service + 0.2 * s.flex,
        summary: (s) => 'Cost index ' + s.cost + ', next-day coverage ' + s.service + '%, flexibility ' + s.flex + '%. Strong networks add speed in layers instead of copying the big warehouse everywhere.',
        debriefTitle: 'Networks grow in layers', debrief: 'Modern Indian networks combine large regional hubs, small city hubs and cross-docks, and they place stock by how fast it moves. This keeps cost under control while speed rises.' }
    ],
    challenge: { type: 'map', level: 'Timed · Evaluate', title: 'Your brand, your demand map', minutes: 12, bloom: 'L5', metricName: 'Total yearly cost',
      brief: 'Your team code changes demand in each city, the fixed cost of each site and the freight rate. Find the lowest-cost network within 12 minutes.',
      setup: (r) => build(r), model,
      debrief: 'The best network depends on where your demand really sits and what each site costs. The method stays the same: compare fixed cost against freight and service, one site at a time.' },
    reflect: { title: 'How would you design an Indian network?', prompts: ['How many warehouses did your best network in Mission 2 use, and why that number?', 'What changes when a firm adds e-commerce with next-day delivery?', 'Pick a real company in India or your own country (FMCG, pharma, e-commerce or auto parts). Propose where its main hubs should be and explain two locational determinants behind your choice.'],
      rubric: [['Trade-off reasoning', 'Explains fixed cost against freight and service with numbers', 'Explains the trade-off', 'Mentions it', 'Missing'], ['Use of determinants', 'Uses two or more determinants precisely', 'Uses one well', 'Lists without reasons', 'Missing'], ['Indian context', 'Specific, realistic locations and reasons', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Centre of Gravity Lab shows how to find a good first site with simple maths.' }
  });
})();
