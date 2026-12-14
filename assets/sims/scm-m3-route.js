// @page scm-m3-route scm/route-builder Route Builder
(function () {
  // Deliver from 4 suppliers (or 1 DC) to N stores. Compare direct, milk run and hub-and-spoke with truck size and frequency.
  const controls = [
    { id: 'net', label: 'Network design', options: [['direct', 'Direct: each supplier ships to each store'], ['milk', 'Milk run: one truck visits several stops'], ['hub', 'Hub and spoke: consolidate at a cross-dock']], value: 'direct' },
    { id: 'truck', label: 'Truck size', options: [['7', 'Small, 7 tonnes'], ['16', 'Medium, 16 tonnes'], ['32', 'Large, 32 tonnes']], value: '32' },
    { id: 'freq', label: 'Deliveries per store per week', min: 1, max: 7, step: 1, value: 1, grid: 7 }];
  function model(v, c) {
    const S = c.stores, P = c.suppliers, f = v.freq, cap = +v.truck, wk = c.weekly;     // weekly tonnes per store from all suppliers
    const truckCostKm = { 7: 22, 16: 34, 32: 52 }[cap];
    const perDrop = wk / f;                                         // tonnes per store per delivery
    let trips = 0, km = 0, util = 0, handling = 0;
    if (v.net === 'direct') { const load = perDrop / P; const tpd = Math.ceil(load / cap); trips = S * P * f * tpd; km = trips * c.d * 2; util = load / (tpd * cap); }
    if (v.net === 'milk') { const stops = Math.max(1, Math.min(S, Math.floor(cap / perDrop))); const loops = Math.ceil(S / stops) * f; trips = loops; km = loops * (c.d * 2 + P * c.sp + stops * c.hop); util = Math.min(1, stops * perDrop / cap); }
    if (v.net === 'hub') { const inb = P * Math.ceil(S * wk / P / 32); const stops = Math.max(1, Math.min(S, Math.floor(cap / perDrop))); const loops = Math.ceil(S / stops) * f; trips = inb + loops; km = inb * c.d * 2 * 52 / truckCostKm + loops * (c.d * 0.3 * 2 + stops * c.hop); util = Math.min(1, stops * perDrop / cap); handling = S * wk * c.xdock; }
    const transport = km * truckCostKm / 1000;                     // INR thousand per week
    const stock = c.value * wk * S / f / 2 * 0.0025;                // cycle stock at stores: bigger, rarer drops mean more stock
    const missed = f < c.minFreq ? (c.minFreq - f) * S * c.fresh : 0; // fresh goods spoil or sell out between drops
    const total = transport + stock + handling + missed;
    return { metric: total, kpis: [['Weekly cost (INR thousand)', total.toFixed(0)], ['Truck trips a week', trips], ['Average truck fill', Math.round(Math.min(1, util) * 100) + '%'], ['Store stock and spoilage cost', (stock + missed).toFixed(0)]],
      chart: { type: 'bar', labels: ['Transport', 'Cross-dock handling', 'Store stock', 'Spoilage and lost sales'], series: [{ name: 'INR thousand per week', data: [+transport.toFixed(0), +handling.toFixed(0), +stock.toFixed(0), +missed.toFixed(0)] }] },
      note: c.note };
  }
  const BASE = { stores: 24, suppliers: 4, weekly: 6, d: 60, hop: 9, sp: 30, value: 60, xdock: 0.12, minFreq: 4, fresh: 9, note: 'Case: a supermarket chain with 24 stores in one city, fed by four regional suppliers about 60 km away. Fresh and fast-moving goods suffer if stores get stock only once or twice a week.' };

  SIMKIT.run({
    id: 'scm-m3-route', course: 'SCM 26MBADSE236', courseKey: 'scm', module: 'M3', co: 'CO3', icon: '🛣️', bloom: 'L3 to L4', minutes: 50,
    title: 'Route Builder', tagline: 'Direct shipping, milk runs or hub and spoke? Build delivery routes the way Toyota, FedEx and Indian express carriers do.',
    concept: {
      idea: { title: 'How goods travel between nodes is a design choice, not an accident.', html: `<p class="muted">Chopra and Meindl describe several transportation network designs. In <b style="color:var(--ink)">direct shipping</b>, each supplier sends trucks straight to each destination. It is simple and fast, but trucks often run part empty when loads are small. A <b style="color:var(--ink)">milk run</b> sends one truck to several suppliers or several stores in a loop, filling the truck with many small loads. In a <b style="color:var(--ink)">hub-and-spoke</b> or cross-dock network, goods flow into a hub, are sorted, and flow out in full trucks to each destination.</p>
        <p class="muted" style="margin-top:12px">Choosing among them is a trade-off between <b style="color:var(--ink)">truck fill, distance, handling and frequency</b>. Small, frequent deliveries keep store stock low and goods fresh, but they need a design that still fills trucks.</p>` },
      formula: { kicker: 'Weekly cost', f: 'Total = Transport (trips × km × cost per km) + Hub handling + Store stock + Spoilage', note: 'Bigger trucks cost less per tonne only if they are full. More frequent deliveries lower stock but need more trips.' },
      terms: [['Milk run', 'one vehicle visits several pick-up or drop points in a planned loop'], ['Cross-dock', 'goods are moved from inbound to outbound trucks with little or no storage'], ['Truck utilisation', 'the share of truck capacity actually used'], ['Less than truckload (LTL)', 'a shipment too small to fill a truck'], ['Consolidation', 'combining small shipments into full loads']],
      cases: [['Toyota', 'Toyota is well known for milk runs that collect parts from many suppliers in small, frequent loads, supporting just-in-time production.'],
        ['FedEx', 'Built its business on a hub-and-spoke air network with a central hub at Memphis, sorting parcels overnight.'],
        ['Walmart', 'Used cross-docking so that goods from suppliers moved straight onto store-bound trucks, cutting storage time.'],
        ['Indian express carriers', 'Carriers such as Delhivery and Blue Dart run hub and gateway networks that sort shipments for thousands of pin codes.'],
        ['Indian auto clusters', 'Car makers around Chennai, Pune and Gurugram use milk runs to collect parts from nearby suppliers several times a day.'],
        ['Dairy distribution', 'Milk unions run fixed morning routes that drop crates at many retailers before dawn, a classic delivery milk run.']],
      sources: 'Chopra and Meindl, transportation network design; company reports',
      extra: [{ kicker: 'When each design fits', title: 'Rules of thumb', cols: 2, items: [['Direct shipping', 'Large loads that fill a truck for each destination'], ['Milk run', 'Many small loads close to each other, with regular schedules'], ['Hub and spoke', 'Many origins and many destinations with small flows between each pair'], ['Frequency', 'Raise it for fresh, fast-moving or costly goods; lower it for cheap, slow goods']] }]
    },
    quiz: [
      { q: 'Which design fills a truck by visiting several stops in one loop?', o: ['A milk run', 'Direct shipping', 'Air express', 'A pipeline'], a: 0 },
      { q: 'When is direct shipping usually best?', o: ['When each destination needs a full truck', 'When loads are tiny and spread out', 'When goods must change trucks at a hub', 'When there are many origins and destinations'], a: 0 },
      { q: 'What does a cross-dock mainly avoid?', o: ['Storing goods for a long time', 'Using trucks for delivery', 'Sorting goods by destination', 'Receiving goods from suppliers'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which network fits?', bloom: 'L2', pick: 10,
        brief: 'Each situation is real. Choose the network design that fits it best.',
        buckets: [{ id: 'direct', label: 'Direct shipping' }, { id: 'milk', label: 'Milk run' }, { id: 'hub', label: 'Hub and spoke' }],
        items: [{ t: 'A cement plant sends full trucks to a large builder\'s site', b: 'direct', why: 'Each trip fills a truck, so direct is cheapest and fastest.' },
          { t: 'A car plant collects small part loads from 8 nearby suppliers daily', b: 'milk', why: 'Small loads close together fill one truck in a loop.' },
          { t: 'A courier moves parcels between 400 cities', b: 'hub', why: 'Many origins and destinations with small flows need hubs to consolidate.' },
          { t: 'A dairy drops crates at 30 shops in one area each morning', b: 'milk', why: 'A fixed delivery loop through many nearby stops.' },
          { t: 'A steel mill ships coils to a single auto plant every day', b: 'direct', why: 'Large, regular, single-destination loads.' },
          { t: 'Ten suppliers serve 40 supermarkets with small mixed loads', b: 'hub', why: 'A cross-dock lets mixed loads become full store trucks.' },
          { t: 'A bakery delivers fresh bread to 25 cafes before 8 am', b: 'milk', why: 'A planned morning loop serves many small drops.' },
          { t: 'An airline sorts cargo from many cities overnight', b: 'hub', why: 'Classic hub sortation, like FedEx at Memphis.' },
          { t: 'An FMCG firm sends full trucks from its plant to a regional warehouse', b: 'direct', why: 'Plant-to-warehouse flows are large and steady.' },
          { t: 'A pharma distributor serves 50 chemists in one city twice a day', b: 'milk', why: 'Many small, frequent drops in one area suit fixed loops.' },
          { t: 'E-commerce sellers across India ship to customers across India', b: 'hub', why: 'Only a hub network can link so many small flows.' },
          { t: 'A fertiliser plant sends a full rake to a state depot', b: 'direct', why: 'Bulk, single destination.' }],
        debriefTitle: 'Match the design to load size and spread', debrief: 'Full loads go direct. Small loads close together go on milk runs. Small loads between many points go through hubs.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design city deliveries for a supermarket chain', bloom: 'L4', panel: 'Your route design', goal: 'min', metricName: 'weekly cost (INR thousand)',
        brief: 'A supermarket chain has 24 stores in one city and four suppliers about 60 km away. Today each supplier sends a large truck to each store once a week. Choose the network design, truck size and delivery frequency with the lowest total weekly cost.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Frequent and full is possible', debrief: 'Hub and spoke, or a well-designed milk run, lets stores get stock several times a week while trucks still run nearly full. Direct shipping with big trucks looks cheap per trip but runs half empty and leaves fresh goods to spoil.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Running the routes', bloom: 'L4',
        brief: 'Your new cross-dock network is live. Four operating problems arrive in the first quarter.',
        start: { cost: 100, otd: 88, fill: 75 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'otd', label: 'On-time delivery', suffix: '%' }, { key: 'fill', label: 'Truck fill', suffix: '%' }],
        rounds: [
          { title: 'City entry hours', text: 'The city restricts heavy trucks to night hours in the centre.', options: [
            { t: 'Shift store deliveries to night with smaller trucks for the centre', fx: { cost: 3, otd: 5, fill: -3 }, note: 'Planning around entry rules keeps service. Many Indian cities restrict heavy vehicles by time.' },
            { t: 'Keep day deliveries and pay fines when caught', fx: { cost: 8, otd: -6 }, note: 'Fines and seized trucks cost more than replanning.' }] },
          { title: 'A supplier is late at the cross-dock', text: 'One supplier often arrives two hours late, holding up store trucks.', options: [
            { t: 'Agree fixed dock slots with penalties and bonuses', fx: { otd: 7, cost: -2 }, note: 'Dock scheduling is the heartbeat of a cross-dock.' },
            { t: 'Let store trucks wait for the late supplier', fx: { otd: -8, cost: 4 }, note: 'One late supplier delays every store.' },
            { t: 'Send store trucks without that supplier\'s goods', fx: { otd: 2, fill: -6 }, note: 'Stores get most goods on time, but trucks run lighter and items are missing.' }] },
          { title: 'Route planning software', text: 'A vendor offers route optimisation software for the outbound trucks.', options: [
            { t: 'Pilot it on half the routes and compare', fx: { cost: -5, otd: 3, fill: 4 }, note: 'A controlled pilot proves value before full spend.' },
            { t: 'Plan routes by hand as before', fx: { cost: 2 }, note: 'Manual plans miss savings as the network grows.' }] },
          { title: 'Festival peak', text: 'Store volumes double for two weeks before Diwali.', options: [
            { t: 'Add a second wave of deliveries and hire extra trucks early', fx: { cost: 5, otd: 4, fill: 3 }, note: 'Booking capacity before the peak avoids high spot rates.' },
            { t: 'Use bigger trucks on the same schedule', fx: { cost: 2, otd: -5 }, note: 'Stores cannot receive double loads at once; trucks wait.' }] }],
        score: (s) => 0.35 * (150 - s.cost) + 0.45 * s.otd + 0.2 * s.fill,
        summary: (s) => 'Cost index ' + s.cost + ', on-time ' + s.otd + '%, truck fill ' + s.fill + '%.',
        debriefTitle: 'Design is only half the job', debrief: 'A good network still fails without dock discipline, city-aware planning and early peak capacity. Execution and control complete the design.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your city, your stores', minutes: 10, bloom: 'L5', panel: 'Your route design', goal: 'min', metricName: 'weekly cost (INR thousand)',
      brief: 'Your team code changes the number of stores, volumes, distances and how perishable the goods are. Find the cheapest design within 10 minutes.',
      controls, model,
      setup: (r) => ({ stores: Math.round(10 + r() * 30), suppliers: 3 + Math.floor(r() * 4), weekly: +(2 + r() * 10).toFixed(1), d: Math.round(25 + r() * 90), hop: Math.round(5 + r() * 10), sp: Math.round(5 + r() * 45), value: Math.round(30 + r() * 80), xdock: +(0.06 + r() * 0.2).toFixed(2), minFreq: 2 + Math.floor(r() * 4), fresh: Math.round(4 + r() * 12), note: 'Your city has its own stores, volumes and distances. Watch truck fill and spoilage as you change the design.' }),
      debrief: 'With bigger loads per store, direct shipping can win. With many small, perishable loads, milk runs or hubs win. The numbers decide.' },
    reflect: { title: 'How should goods move in your city?', prompts: ['Which design won in Mission 2, and what made it beat direct shipping?', 'Why does delivery frequency affect store stock and spoilage?', 'Choose a real Indian business that delivers to many outlets (dairy, pharma, FMCG or quick commerce). Recommend a network design and one control practice from Mission 3.'],
      rubric: [['Design reasoning', 'Explains fill, distance, handling and frequency', 'Explains two or three', 'One factor', 'Missing'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific, realistic business case', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: 3PL Contract and SLA. Who should run these trucks, and on what terms?' }
  });
})();
