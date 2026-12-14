// @page som-queue som/queue-lab Queue Lab
(function () {
  const controls = [
    { id: 'c', label: 'Number of open counters', min: 1, max: 12, step: 1, value: 4 },
    { id: 'self', label: 'Self-service kiosks', options: [['no', 'None'], ['yes', 'Install kiosks (25% of customers use them; INR 450 an hour to run)']], value: 'no' },
    { id: 'fast', label: 'Express counter for small baskets', options: [['no', 'All counters mixed'], ['yes', 'Make one counter express (cuts the mix of service times)']], value: 'no' }];
  function erlangC(c, a) {                                                         // a = lambda / mu (offered load)
    if (a >= c) return 1;
    let sum = 0, term = 1; for (let k = 0; k < c; k++) { if (k > 0) term *= a / k; sum += term; }
    const last = term * a / c; const pc = last / (1 - a / c);
    return pc / (sum + pc);
  }
  function model(v, c) {
    const lam = c.lam * (v.self === 'yes' ? 0.75 : 1), mu = 60 / c.svc;            // customers per hour, service rate per counter
    const a = lam / mu, rho = a / v.c;
    const scv = v.fast === 'yes' ? 0.55 : 1;                                       // express lane cuts service-time variability (Kingman-style adjustment)
    let Wq, Lq, Pw;
    if (rho >= 1) { Wq = 60; Lq = lam; Pw = 1; }
    else { Pw = erlangC(v.c, a); Wq = Pw / (v.c * mu - lam) * 60 * (1 + scv) / 2; Lq = lam * Wq / 60; }
    const waitCost = lam * (Wq / 60) * c.waitVal;                                 // INR an hour of customer time lost (walkouts and goodwill)
    const staff = v.c * c.wage + (v.self === 'yes' ? 450 : 0);
    const total = waitCost + staff;
    const cs = [2, 3, 4, 5, 6, 7, 8, 9, 10];
    const wqAt = (k) => { const r = a / k; if (r >= 1) return 60; return +(erlangC(k, a) / (k * mu - lam) * 60 * (1 + scv) / 2).toFixed(1); };
    return { metric: total, kpis: [['Total cost (INR an hour)', Math.round(total).toLocaleString('en-IN')], ['Average wait in queue', (rho >= 1 ? 'queue grows without limit' : Wq.toFixed(1) + ' min')], ['Utilisation ρ', Math.round(Math.min(1, rho) * 100) + '%'], ['Average queue length Lq', rho >= 1 ? '∞' : Lq.toFixed(1)]],
      chart: { type: 'line', labels: cs.map(String), x: 'Counters open', y: 'Average wait (minutes)', series: [{ name: 'Wait at your other settings', data: cs.map(wqAt) }] },
      note: 'Peak arrivals ' + c.lam + ' customers an hour; average checkout ' + c.svc + ' minutes. A cashier costs INR ' + c.wage + ' an hour. Each customer-hour of waiting costs about INR ' + c.waitVal.toLocaleString('en-IN') + ' in walkouts and lost loyalty. ' + c.note };
  }
  const BASE = { lam: 75, svc: 3, wage: 320, waitVal: 900, note: 'Case: a supermarket chain store in Bengaluru plans checkout staffing for the Saturday evening peak.' };

  SIMKIT.run({
    id: 'som-queue', course: 'SOM', courseKey: 'som', module: 'M4', co: '', icon: '⏳', bloom: 'L3 to L5', minutes: 40,
    title: 'Queue Lab', tagline: 'Staff the checkout of a busy supermarket with the M/M/c queue model: balance cashier cost against the cost of waiting.',
    concept: {
      idea: { title: 'Waiting explodes as utilisation nears 100%.', html: `<p class="muted"><b style="color:var(--ink)">Queueing theory</b> predicts waiting from the arrival rate (λ), the service rate per server (μ) and the number of servers (c). In the <b style="color:var(--ink)">M/M/c model</b>, arrivals and service times are random. Utilisation is ρ = λ ÷ (cμ). As ρ approaches 1, the queue does not grow steadily; it grows sharply. A store at 95% utilisation can have queues many times longer than at 80%.</p>
        <p class="muted" style="margin-top:12px">Managers balance the cost of capacity against the cost of waiting. They can also change the system: self-service moves demand off the counters, express lanes cut the variability of service times, and a single shared queue is fairer and faster than separate lines. <b style="color:var(--ink)">Little's law</b> links queue length and waiting time: L = λW.</p>` },
      formula: { kicker: 'M/M/c essentials', f: 'ρ = λ ÷ (cμ)\nWq = P(wait) ÷ (cμ - λ)   (Erlang C gives P(wait))\nLq = λ × Wq', note: 'For one server (M/M/1): Wq = ρ ÷ (μ - λ).' },
      terms: [['λ', 'arrival rate'], ['μ', 'service rate of one server'], ['ρ', 'utilisation'], ['Erlang C', 'probability an arriving customer must wait'], ['Psychology of waiting', 'unexplained, unfair or idle waits feel longer']],
      cases: [['A. K. Erlang', 'Created queueing theory for the Copenhagen telephone exchange in 1909.'],
        ['Indian supermarkets', 'Chains add counters and self-checkout during weekend peaks.'],
        ['Banks', 'Token systems create a single fair queue.'],
        ['Call centres', 'Staff with Erlang C to hit service levels.'],
        ['Disney', 'Manages the experience of waiting, not just its length.'],
        ['Maister (1985)', 'Wrote on the psychology of waiting lines.']],
      sources: 'Stevenson, Operations Management, waiting lines supplement; Jacobs and Chase, OSCM, waiting line analysis; Maister, The Psychology of Waiting Lines',
      extra: [{ kicker: 'Ways to cut waiting', title: 'Not only more servers', cols: 3, items: [['Move demand', 'Self-service, online orders, appointments'], ['Cut variability', 'Express lanes, standard work'], ['Pool queues', 'One line feeding many servers']] }]
    },
    quiz: [
      { q: 'λ = 20 an hour, μ = 25 an hour, one server. Utilisation?', o: ['80%', '125%', '20%', '45%'], a: 0 },
      { q: 'M/M/1 with ρ = 0.8 and μ = 25 an hour. Wq?', o: ['0.16 hours (9.6 min)', '0.8 hours', '0.04 hours', '1 hour'], a: 0 },
      { q: 'Why does waiting rise sharply near full utilisation?', o: ['Random arrivals leave no spare capacity to recover from bursts', 'Servers slow down', 'Customers arrive faster', 'It does not'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Change the system', bloom: 'L2', pick: 10, panel: 'What does each idea change?',
        brief: 'Classify each queue improvement by what it changes in the system.',
        buckets: [{ id: 'l', label: 'Reduces arrivals (λ)' }, { id: 'm', label: 'Raises service rate (μ or c)' }, { id: 'v', label: 'Cuts variability or pools queues' }, { id: 'p', label: 'Changes how the wait feels' }],
        items: [{ t: 'Self-checkout kiosks', b: 'l', why: 'Moves customers off the counters.' },
          { t: 'Opening two more counters', b: 'm', why: 'More servers.' },
          { t: 'One snake queue for all counters', b: 'v', why: 'Pooling.' },
          { t: 'A screen showing expected wait', b: 'p', why: 'Explained waits feel shorter.' },
          { t: 'Scan-and-go app', b: 'l', why: 'Removes checkout demand.' },
          { t: 'Barcode scanners that read faster', b: 'm', why: 'Raises μ.' },
          { t: 'Express lane for 10 items or fewer', b: 'v', why: 'Cuts service-time mix.' },
          { t: 'Music and samples near the queue', b: 'p', why: 'Occupied time feels shorter.' },
          { t: 'Home delivery offers on weekdays', b: 'l', why: 'Shifts demand away from the peak.' },
          { t: 'A packer helping each cashier', b: 'm', why: 'Faster service.' },
          { t: 'Token system at a bank', b: 'v', why: 'Single pooled queue.' },
          { t: 'Staff greeting people in line', b: 'p', why: 'Feels attended.' }],
        debriefTitle: 'Many levers', debrief: 'Adding servers is only one lever. Moving demand, cutting variability, pooling and managing perceptions all reduce the pain of waiting.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Staff the Saturday peak', bloom: 'L4', panel: 'Your staffing plan', goal: 'min', sharp: 3, metricName: 'total cost (INR an hour)', metricDp: 0,
        brief: 'The manager opens 4 counters to save on wages. The queue stretches into the aisles. Choose the number of counters, whether to add kiosks and whether to run an express lane.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Do not run the counters at 95%', debrief: 'Four counters run near 94 percent utilisation, so waiting explodes. Opening one or two more counters cuts waiting sharply. An express lane cuts variability for free, and kiosks take a quarter of customers off the counters, so five counters with kiosks costs about the same as six without. Past that point, extra cashiers cost more than the waiting they save.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Beyond the formula', bloom: 'L5',
        brief: 'Four more decisions for the store.',
        start: { wait: 50, cost: 50, sat: 50 },
        kpis: [{ key: 'wait', label: 'Waiting', suffix: '%' }, { key: 'cost', label: 'Cost index' }, { key: 'sat', label: 'Satisfaction', suffix: '%' }],
        rounds: [
          { title: 'Peak timing', text: 'The peak lasts from 6 to 9 pm only.', options: [
            { t: 'Use part-time cashiers for the peak window', fx: { wait: -10, cost: -4 }, note: 'Match capacity to demand by hour.' },
            { t: 'Staff for the peak all day', fx: { cost: 14 }, note: 'Idle cashiers off-peak.' }] },
          { title: 'Separate lines', text: 'Customers pick a line and get stuck behind a slow one.', options: [
            { t: 'Switch to one queue feeding all counters', fx: { wait: -8, sat: 10 }, note: 'Pooling cuts waiting and feels fairer.' },
            { t: 'Keep separate lines', fx: { sat: -6 }, note: 'Unfair waits feel longer.' }] },
          { title: 'Information', text: 'Customers do not know how long they will wait.', options: [
            { t: 'Show expected wait times', fx: { sat: 8 }, note: 'Known waits feel shorter.' },
            { t: 'Say nothing', fx: { sat: -4 }, note: 'Uncertain waits feel longer.' }] },
          { title: 'Utilisation target', text: 'Head office wants 95% cashier utilisation.', options: [
            { t: 'Push back with the queue curve and agree on about 80%', fx: { wait: -12, sat: 6 }, note: 'Queues explode near 100%.' },
            { t: 'Accept 95%', fx: { wait: 16, sat: -12, cost: -4 }, note: 'Cheap labour, costly waits.' }] }],
        score: (s) => 0.35 * (100 - s.wait) + 0.3 * (100 - Math.max(0, s.cost - 20)) + 0.35 * Math.min(100, s.sat),
        summary: (s) => 'Waiting ' + s.wait + '%, cost index ' + s.cost + ', satisfaction ' + s.sat + '%.',
        debriefTitle: 'Design the waiting experience', debrief: 'Flex staff to the peak, pool the queue, inform customers and keep utilisation sensible.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your store', minutes: 8, bloom: 'L5', panel: 'Your staffing plan', goal: 'min', sharp: 3, metricName: 'total cost (INR an hour)', metricDp: 0,
      brief: 'Your team code changes arrivals, checkout time, wages and the cost of waiting. Find the cheapest plan within 8 minutes.',
      controls, model,
      setup: (r) => ({ lam: Math.round(50 + r() * 70), svc: +(2 + r() * 2.5).toFixed(1), wage: Math.round(250 + r() * 200), waitVal: Math.round(400 + r() * 1200), note: 'Check utilisation first; keep it well below 100%.' }),
      debrief: 'The cheapest plan keeps utilisation well below 100% and uses kiosks and express lanes when they cost less than extra cashiers.' },
    reflect: { title: 'Queues everywhere', prompts: ['How many counters did you open in Mission 2, and what utilisation did that give?', 'Explain why waiting grows sharply as utilisation nears 100%.', 'Pick a queue you face often (a canteen, a hospital, a bank). Suggest two changes that are not "add more staff".'],
      rubric: [['Concepts', 'Correct ρ, Wq and Little\'s law', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real queue and changes', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: Digital Operations.' }
  });
})();
