// @page dt-m4-legacy som/legacy-integration Legacy Integration
(function () {
  const controls = [
    { id: 'mach', label: 'The 30 old machines (15 to 25 years old)', options: [['manual', 'Leave them; operators type data into tablets'], ['retro', 'Retrofit IoT gateways and sensors'], ['replace', 'Replace them with new connected machines']], value: 'replace' },
    { id: 'integ', label: 'How systems connect', options: [['p2p', 'Point-to-point scripts between each pair of systems'], ['mw', 'An integration layer (middleware with APIs)']], value: 'p2p' },
    { id: 'std', label: 'Shop-floor data standard', options: [['vendor', 'Each vendor\'s own protocol'], ['opc', 'OPC UA as the common standard']], value: 'vendor' },
    { id: 'cut', label: 'Cutover', options: [['big', 'Big bang over one long weekend'], ['phase', 'Phased, one line at a time']], value: 'big' }];
  function model(v, c) {
    const up = { manual: 8, retro: c.retro, replace: c.replace }[v.mach] + (v.integ === 'mw' ? c.mw : 12) + (v.std === 'opc' ? 15 : 0) + (v.cut === 'phase' ? 20 : 0);
    const cover = { manual: 0.45, retro: 0.85, replace: 0.98 }[v.mach] * (v.std === 'opc' ? 1 : 0.9);
    const run = (v.integ === 'p2p' ? c.p2pRun : 10) * (v.std === 'opc' ? 0.8 : 1);       // yearly upkeep of interfaces
    const downDays = { manual: 0.5, retro: 2, replace: 12 }[v.mach] * (v.cut === 'phase' ? 0.35 : 1);
    const riskDays = v.cut === 'big' ? c.bigRisk * (v.integ === 'p2p' ? 1.4 : 1) : c.bigRisk * 0.2;
    const down = (downDays + riskDays) * c.dayCost;
    const benefit = 3 * c.value * cover;
    const net = benefit - up - 3 * run - down;
    return { metric: net, kpis: [['Three-year net value (INR lakh)', net.toFixed(0)], ['Machine data captured', Math.round(cover * 100) + '%'], ['Plant downtime cost', down.toFixed(0)], ['Up-front cost', up.toFixed(0)]],
      chart: { type: 'bar', labels: ['Benefit', 'Up-front', 'Upkeep (3 years)', 'Downtime'], series: [{ name: 'INR lakh', data: [Math.round(benefit), -Math.round(up), -Math.round(3 * run), -Math.round(down)] }] },
      note: c.note };
  }
  const BASE = { retro: 75, replace: 900, mw: 60, p2pRun: 38, bigRisk: 4, dayCost: 22, value: 190, note: 'Case: a Ludhiana bicycle and auto-parts maker connects its machines, MES and a new ERP. Each day of plant stoppage costs about INR 22 lakh. Numbers are simplified for the game.' };

  SIMKIT.run({
    id: 'dt-m4-legacy', course: 'SOM', courseKey: 'som', module: 'M4', co: 'CO4', icon: '🔌', bloom: 'L4', minutes: 45,
    title: 'Legacy Integration', tagline: 'Connect 20-year-old machines and a new ERP at a Ludhiana plant without stopping production or building a tangle of interfaces.',
    concept: {
      idea: { title: 'Most factories are a museum of technology.', html: `<p class="muted">Indian plants often run machines from many decades side by side, plus spreadsheets, an older MES and a new ERP. Replacing everything is costly and stops production. The practical path is usually <b style="color:var(--ink)">retrofit and integrate</b>: add sensors and gateways to old machines, and connect systems through a common layer.</p>
        <p class="muted" style="margin-top:12px">The <b style="color:var(--ink)">ISA-95</b> model describes levels from sensors and controls up to MES and ERP. Standards such as <b style="color:var(--ink)">OPC UA</b> let machines from different vendors share data in one format. Linking every system directly to every other (<b style="color:var(--ink)">point-to-point</b>) creates "spaghetti" that is fragile and costly to maintain: with n systems there can be up to n(n-1)/2 links. An <b style="color:var(--ink)">integration layer</b> with APIs keeps the number of connections manageable.</p>` },
      formula: { kicker: 'Interface count', f: 'Point-to-point links = n(n - 1) ÷ 2\nWith a hub: links = n', note: 'With 8 systems, point-to-point can mean 28 interfaces to maintain. A hub needs 8.' },
      terms: [['Legacy system', 'an older system still in use, often hard to change'], ['Retrofit', 'adding sensors or gateways to existing machines'], ['OPC UA', 'an open standard for industrial data exchange'], ['Middleware', 'software that connects systems through a common layer'], ['ISA-95', 'a standard model of the levels between plant control and enterprise systems']],
      cases: [['Retrofit in Indian MSMEs', 'Low-cost IoT kits let small manufacturers monitor older machines without replacing them.'],
        ['OPC UA', 'Widely supported by machine and automation vendors as a common data standard.'],
        ['Phased cutovers', 'Many plants switch systems line by line to limit risk to production.'],
        ['Spaghetti integration', 'Firms with many point-to-point links often struggle to upgrade any single system.'],
        ['Brownfield plants', 'Most digital work happens in existing (brownfield) plants, not new ones.'],
        ['SAMARTH Udyog', 'Indian demonstration centres show how to connect legacy machines.']],
      sources: 'ISA-95 (IEC 62264); OPC Foundation on OPC UA; integration architecture practice',
      extra: [{ kicker: 'ISA-95 levels', title: 'From sensor to boardroom', cols: 3, items: [['Levels 0 to 2', 'Sensors, PLCs, SCADA'], ['Level 3', 'MES: scheduling, quality, tracking'], ['Level 4', 'ERP: orders, finance, planning']] }]
    },
    quiz: [
      { q: 'How many point-to-point links can 6 systems need?', o: ['15', '6', '36', '12'], a: 0 },
      { q: 'What does OPC UA provide?', o: ['A common standard for industrial data exchange', 'A new ERP', 'A cloud storage plan', 'A tax code'], a: 0 },
      { q: 'Why retrofit rather than replace old machines?', o: ['Much lower cost and less downtime, if the machines still work well', 'Retrofit always gives better data', 'Replacement is illegal', 'Retrofits never need maintenance'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which ISA-95 level?', bloom: 'L2', pick: 10, panel: 'Place each system or task',
        brief: 'Place each system or task at the Ludhiana plant at its ISA-95 level.',
        buckets: [{ id: 'c', label: 'Control (levels 0 to 2)' }, { id: 'm', label: 'MES (level 3)' }, { id: 'e', label: 'ERP (level 4)' }],
        items: [{ t: 'Temperature sensor on a heat-treatment furnace', b: 'c', why: 'Field level.' },
          { t: 'PLC controlling a welding robot', b: 'c', why: 'Control level.' },
          { t: 'Shift-wise production schedule for each line', b: 'm', why: 'Manufacturing operations.' },
          { t: 'Customer sales orders and invoicing', b: 'e', why: 'Enterprise level.' },
          { t: 'SCADA screen for the paint shop', b: 'c', why: 'Supervisory control.' },
          { t: 'Batch genealogy and quality records', b: 'm', why: 'MES tracking.' },
          { t: 'Purchase orders to steel suppliers', b: 'e', why: 'ERP.' },
          { t: 'Work-in-process tracking by station', b: 'm', why: 'MES.' },
          { t: 'Monthly financial close', b: 'e', why: 'ERP.' },
          { t: 'Motor drive speed control', b: 'c', why: 'Control.' },
          { t: 'Machine downtime reason capture', b: 'm', why: 'MES performance tracking.' },
          { t: 'Demand plan for next quarter', b: 'e', why: 'Enterprise planning.' }],
        debriefTitle: 'Know where data lives', debrief: 'Integration works best when each level does its own job and data flows up and down through defined interfaces.' },
      { type: 'sliders', level: 'Applied · Analyze', title: 'Connect the plant', bloom: 'L4', panel: 'Your integration plan', goal: 'max', floorRatio: 0.3, metricName: 'three-year net value (INR lakh)', metricDp: 0,
        brief: 'The plant wants live machine data in the MES and the new ERP. The default plan replaces all 30 old machines, uses point-to-point scripts and a big-bang weekend cutover. Find a better plan.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Retrofit, standardise, layer, phase', debrief: 'The best plans retrofit old machines that still work, use OPC UA and an integration layer, and cut over line by line. Replacing every machine costs far more than the data is worth, and big-bang cutovers with fragile scripts risk long stoppages.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Cutover weekend', bloom: 'L5',
        brief: 'Line 1 goes live on Saturday night. Four decisions follow.',
        start: { uptime: 70, data: 60, risk: 40 },
        kpis: [{ key: 'uptime', label: 'Production uptime', suffix: '%' }, { key: 'data', label: 'Data quality', suffix: '%' }, { key: 'risk', label: 'Cutover risk', suffix: '%' }],
        rounds: [
          { title: 'Fallback', text: 'What if the new interface fails on Monday?', options: [
            { t: 'Keep a tested fallback: manual entry forms and the old screens for one week', fx: { risk: -12, uptime: 6 }, note: 'A rollback plan turns a crisis into an inconvenience.' },
            { t: 'No fallback; it will work', fx: { risk: 15 }, note: 'Hope is not a plan.' }] },
          { title: 'Data mismatch', text: 'Machine counts differ from MES counts by 4 percent.', options: [
            { t: 'Hold go-live for that line until the cause is found', fx: { data: 12, uptime: -3 }, note: 'Small mismatches grow into big reporting errors.' },
            { t: 'Go live and fix later', fx: { data: -10, risk: 6 }, note: 'Wrong counts undermine trust in the new system.' }] },
          { title: 'Vendor lock-in', text: 'A machine vendor offers a cheap proprietary connector.', options: [
            { t: 'Insist on OPC UA support', fx: { risk: -6, data: 4 }, note: 'Open standards keep future options open.' },
            { t: 'Accept the proprietary connector', fx: { risk: 6 }, note: 'Cheap now, costly later.' }] },
          { title: 'Security', text: 'The gateways connect plant machines to the cloud.', options: [
            { t: 'Put gateways in a separate network zone with firewalls', fx: { risk: -10 }, note: 'Connecting OT safely matters as much as connecting it.' },
            { t: 'Plug them into the office network', fx: { risk: 14 }, note: 'A route from email phishing to the shop floor.' }] }],
        score: (s) => 0.35 * Math.min(100, s.uptime) + 0.35 * Math.min(100, s.data) + 0.3 * (100 - s.risk),
        summary: (s) => 'Uptime ' + s.uptime + '%, data quality ' + s.data + '%, cutover risk ' + s.risk + '%.',
        debriefTitle: 'Plan for failure, insist on standards', debrief: 'Fallbacks, data checks, open standards and network security make cutovers boring, which is exactly what you want.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your plant, your costs', minutes: 10, bloom: 'L5', panel: 'Your integration plan', goal: 'max', floorRatio: 0.3, metricName: 'three-year net value (INR lakh)', metricDp: 0,
      brief: 'Your team code changes the cost of retrofits, replacements, middleware and downtime, and the value of the data. Find the best plan within 10 minutes.',
      controls, model,
      setup: (r) => ({ retro: Math.round(50 + r() * 70), replace: Math.round(500 + r() * 700), mw: Math.round(40 + r() * 60), p2pRun: Math.round(20 + r() * 35), bigRisk: +(2 + r() * 5).toFixed(1), dayCost: Math.round(12 + r() * 25), value: Math.round(140 + r() * 200), note: 'Your plant differs. Check each cost before you decide, and watch the downtime bar.' }),
      debrief: 'There is no universal answer, but the costs of downtime, upkeep and lock-in must always be in the calculation.' },
    reflect: { title: 'Replace or connect?', prompts: ['Describe your best plan in Mission 2 and why it beat the default.', 'Explain the "spaghetti" problem of point-to-point integration with numbers.', 'Pick an organisation in India or your own country with old systems (a railway workshop, a PSU, a hospital). Suggest how to connect them without stopping work.'],
      rubric: [['Integration concepts', 'Correct use of ISA-95, OPC UA and integration layers', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific, realistic approach', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Reskilling Planner closes the skills gap with a fixed budget.' }
  });
})();
