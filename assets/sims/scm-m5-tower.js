// @page scm-m5-tower scm/control-tower Control Tower Exceptions
(function () {
  const ALERTS = (r) => {
    const j = (v) => r ? +(v * (0.6 + r() * 0.8)).toFixed(1) : v;
    return [
      { t: 'Reefer truck of vaccines at 9°C near Nagpur', d: 'Cold chain breach in progress. Batch worth INR 18 lakh may be lost unless rerouted to the Nagpur depot', cost: 6, value: j(18), p: 0.9 },
      { t: 'Container held at Nhava Sheva customs', d: 'Missing certificate of origin. Line stops at a Chennai customer in 3 days', cost: 8, value: j(14), p: 0.7 },
      { t: 'Truck 40 minutes late on the Delhi to Jaipur run', d: 'Still within the customer\'s 4-hour delivery window', cost: 3, value: j(0.4), p: 0.2 },
      { t: 'Key account order short-picked at Bhiwandi', d: '120 cartons missing for a modern trade chain; penalty and shelf gap', cost: 5, value: j(9), p: 0.8 },
      { t: 'GPS signal lost for 20 minutes on a ghat road', d: 'Common in that stretch; vehicle usually reappears', cost: 2, value: j(0.3), p: 0.1 },
      { t: 'Supplier in Pune flags a 5-day delay on a critical part', d: 'Stock covers 3 days. Expediting from a second supplier is possible', cost: 10, value: j(22), p: 0.75 },
      { t: 'Forecast error above 30 percent on a slow SKU', d: 'Small volume; next review is next week anyway', cost: 4, value: j(0.8), p: 0.3 },
      { t: 'Cyclone warning for the Odisha coast in 48 hours', d: 'Three trucks and a warehouse in the path; pre-positioning stock protects sales', cost: 9, value: j(16), p: 0.6 },
      { t: 'Root cause: 30 percent of alerts come from one carrier\'s bad GPS', d: 'Fixing it with the carrier cuts false alerts for months', cost: 7, value: j(7), p: 1 },
      { t: 'Invoice mismatch of INR 2,000 with a transporter', d: 'Finance will catch it at month end', cost: 3, value: j(0.2), p: 1 }];
  };
  function model(sel, items) {
    const saved = items.reduce((a, x, i) => a + (sel[i] ? x.value * x.p : 0), 0);
    const missed = items.reduce((a, x, i) => a + (!sel[i] ? x.value * x.p : 0), 0);
    const noise = items.filter((x, i) => sel[i] && x.value * x.p < 1).length;
    return { metric: saved, kpis: [['Value protected (INR lakh)', saved.toFixed(1)], ['Value still at risk', missed.toFixed(1)], ['Low-value alerts worked', noise]],
      note: noise > 1 ? 'Your team spent hours on alerts that barely mattered. A good control tower filters noise so people act on what matters.' : 'Focus on expected value: the money at risk times the chance it is lost, per team hour.' };
  }

  SIMKIT.run({
    id: 'scm-m5-tower', course: 'SCM', courseKey: 'scm', module: 'M5', co: 'CO5', icon: '📡', bloom: 'L3 to L5', minutes: 45,
    title: 'Control Tower Exceptions', tagline: 'Run a supply chain control tower for one shift: separate signal from noise and spend scarce team hours where they protect the most value.',
    concept: {
      idea: { title: 'Visibility is not the goal. Timely action is.', html: `<p class="muted">A <b style="color:var(--ink)">supply chain control tower</b> brings together live data from orders, warehouses, carriers, suppliers and weather into one view. Mature control towers move through three stages: <b style="color:var(--ink)">see</b> (visibility), <b style="color:var(--ink)">understand</b> (alerts and root causes) and <b style="color:var(--ink)">act</b> (playbooks, and sometimes automatic fixes).</p>
        <p class="muted" style="margin-top:12px">The common failure is <b style="color:var(--ink)">alert fatigue</b>: so many red flags that planners stop reacting. Good towers rank exceptions by expected value at risk, use thresholds that reflect customer promises, and fix the root causes behind repeated alerts. Large firms such as Unilever and Maersk have described control tower programmes, and many Indian 3PLs and FMCG firms now run similar hubs.</p>` },
      formula: { kicker: 'Rank exceptions by', f: 'Priority = (Value at risk × Probability of loss) ÷ Hours to fix', note: 'Work the list from the top until the team\'s hours run out. Also check whether one fix removes many future alerts.' },
      terms: [['Exception', 'an event that breaks a plan or a promise, such as a delay, short pick or temperature breach'], ['Alert fatigue', 'people ignore alerts because too many are false or trivial'], ['Playbook', 'a pre-agreed response to a known type of exception'], ['ETA prediction', 'estimated time of arrival updated from live location and traffic'], ['Root cause fix', 'a change that stops a type of exception from recurring']],
      cases: [['Unilever', 'Unilever has described control tower style planning that combines live demand and supply signals to respond faster across markets.'],
        ['Maersk', 'Maersk offers its customers live cargo visibility and exception alerts as part of its integrated logistics services.'],
        ['FASTag and e-way bills in India', 'FASTag toll data and e-way bill records give Indian shippers new live signals on truck movement.'],
        ['Cold chain monitoring', 'Vaccine and food distributors use temperature loggers that raise alerts before a product is spoiled.'],
        ['Weather alerts', 'Cyclone warnings from the India Meteorological Department let firms pre-position stock before landfall.'],
        ['Port community systems', 'Systems at major Indian ports share container status with shippers and agents.']],
      sources: 'Company descriptions of control tower programmes; Chopra and Meindl on information technology in supply chains',
      extra: [{ kicker: 'Maturity', title: 'See, understand, act, learn', cols: 2, items: [['See', 'One view of orders, stock and shipments'], ['Understand', 'Alerts ranked by impact, with likely causes'], ['Act', 'Playbooks and agreed decision rights'], ['Learn', 'Root cause fixes that cut future alerts']] }]
    },
    quiz: [
      { q: 'Alert A: INR 10 lakh at risk, 50 percent chance, 5 hours to fix. Alert B: INR 2 lakh, 90 percent, 1 hour. Which has the higher value per hour?', o: ['A: 1 lakh per hour vs B: 1.8 lakh per hour, so B', 'A, because more money is at risk', 'They are equal', 'Neither should be worked'], a: 0 },
      { q: 'What is alert fatigue?', o: ['Too many low-value or false alerts make people ignore all alerts', 'Trucks running too long without rest', 'Servers slowing down at peak', 'Customers tired of delivery SMS'], a: 0 },
      { q: 'Which stage of a control tower uses agreed playbooks?', o: ['Act', 'See', 'Understand', 'None'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Signal or noise?', bloom: 'L2', pick: 10,
        brief: 'A control tower in Gurugram receives these alerts. Which should reach a planner now, and which should be filtered or batched?',
        buckets: [{ id: 's', label: 'Signal: act now' }, { id: 'n', label: 'Noise: filter or batch' }],
        items: [{ t: 'Vaccine shipment temperature rising above 8°C', b: 's', why: 'Product loss is near and costly.' },
          { t: 'Truck 15 minutes late, delivery window is 4 hours', b: 'n', why: 'The promise is not at risk.' },
          { t: 'Critical supplier confirms a 1-week delay', b: 's', why: 'Stock will run out before the parts arrive.' },
          { t: 'Daily report that all shipments are on time', b: 'n', why: 'Useful as a summary, not an alert.' },
          { t: 'Port strike announced for tomorrow at Chennai', b: 's', why: 'Rerouting takes time; act early.' },
          { t: 'Small rounding difference on an invoice', b: 'n', why: 'Batch it for month-end reconciliation.' },
          { t: 'Key customer order cannot be fully picked', b: 's', why: 'A short shipment to a key account has penalties.' },
          { t: 'GPS gap of 10 minutes in a known no-signal area', b: 'n', why: 'Expected and usually self-resolving.' },
          { t: 'Heavy rain closes the Mumbai to Pune expressway', b: 's', why: 'Several deliveries need new routes.' },
          { t: 'A warehouse door sensor needs a battery next month', b: 'n', why: 'Routine maintenance, not an exception.' },
          { t: 'Forecast for a festival SKU is 40 percent below orders', b: 's', why: 'Festival demand will not wait for the next cycle.' },
          { t: 'Carrier app shows a new version is available', b: 'n', why: 'Not a supply chain exception.' }],
        debriefTitle: 'Thresholds should reflect promises', debrief: 'An alert matters when it threatens a customer promise, a product, or a lot of money. Everything else should be filtered, summarised or batched.' },
      { type: 'allocate', level: 'Applied · Apply and Analyze', title: 'One shift, 30 team hours', bloom: 'L4', panel: 'Your team has 30 hours this shift', budget: 30, unit: 'hours', costLabel: 'Hours', metricName: 'Value protected (INR lakh)',
        brief: 'Ten exceptions are open in your control tower. Each needs team hours to resolve and protects some value at risk. Choose which to work within 30 hours.',
        items: ALERTS(null).map(x => ({ ...x, d: x.d + ' · at risk INR ' + x.value + ' lakh · chance of loss ' + Math.round(x.p * 100) + '%' })), model,
        debriefTitle: 'Expected value per hour', debrief: 'The best plans work the cold chain breach, the critical supplier delay and the short pick first, then the customs hold or the cyclone, and skip trivial alerts. The carrier GPS root-cause fix is worth considering because it removes future noise.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Designing the tower', bloom: 'L5',
        brief: 'Your company is setting up its first control tower. Four design decisions follow.',
        start: { speed: 50, noise: 60, cost: 50 },
        kpis: [{ key: 'speed', label: 'Response speed' }, { key: 'noise', label: 'False alerts', suffix: '%' }, { key: 'cost', label: 'Running cost' }],
        rounds: [
          { title: 'First scope', text: 'Leaders want everything connected in month one.', options: [
            { t: 'Start with outbound shipments to key accounts, then add more', fx: { speed: 10, noise: -8, cost: -5 }, note: 'Start where the value is clear, prove it, then expand.' },
            { t: 'Connect every system and partner at once', fx: { speed: -5, noise: 12, cost: 15 }, note: 'A huge first scope delays results and floods the team with data.' }] },
          { title: 'Alert thresholds', text: 'The vendor default raises an alert for any delay over 10 minutes.', options: [
            { t: 'Set thresholds from customer delivery windows', fx: { noise: -20, speed: 5 }, note: 'Alerts now mean a promise is at risk.' },
            { t: 'Keep the defaults to be safe', fx: { noise: 15, speed: -5 }, note: 'Planners soon ignore the screen.' }] },
          { title: 'Decision rights', text: 'Who can reroute a truck or expedite an order?', options: [
            { t: 'Tower planners act within agreed playbooks and limits', fx: { speed: 15, cost: 2 }, note: 'Speed needs authority, not only information.' },
            { t: 'Every action needs a manager\'s approval', fx: { speed: -12 }, note: 'Visibility without the right to act creates queues.' }] },
          { title: 'Learning loop', text: 'The same carrier triggers many alerts each week.', options: [
            { t: 'Review top alert causes weekly and fix them with partners', fx: { noise: -15, cost: -5 }, note: 'The best tower is the one that needs fewer alerts over time.' },
            { t: 'Hire more people to handle the alerts', fx: { cost: 15, speed: 3 }, note: 'More people treat symptoms, not causes.' }] }],
        score: (s) => 0.45 * Math.min(100, s.speed) + 0.35 * (100 - s.noise) + 0.2 * (100 - s.cost),
        summary: (s) => 'Response speed ' + s.speed + ', false alerts ' + s.noise + '%, running cost ' + s.cost + '.',
        debriefTitle: 'Focus, thresholds, authority and learning', debrief: 'Successful towers start small, set thresholds from customer promises, give planners authority through playbooks, and keep fixing root causes.' }
    ],
    challenge: { type: 'allocate', level: 'Timed · Evaluate', title: 'Your shift, your alerts', minutes: 10, bloom: 'L5', panel: 'Your team has 30 hours this shift', budget: 30, unit: 'hours', costLabel: 'Hours', metricName: 'Value protected (INR lakh)',
      brief: 'Your team code changes the money at risk on every alert. Rank by expected value per hour and choose within 10 minutes.',
      items: (r) => ALERTS(r).map(x => ({ ...x, d: x.d.split('.')[0] + ' · at risk INR ' + x.value + ' lakh · chance of loss ' + Math.round(x.p * 100) + '%' })), model,
      debrief: 'The values change but the method holds: expected value per hour, plus fixes that remove repeated alerts.' },
    reflect: { title: 'What makes a control tower useful?', prompts: ['Which alerts did you choose in Mission 2 and why? What did you leave out?', 'Why can more data and more alerts make a supply chain slower to respond?', 'Pick a firm you know (in India or elsewhere) (an e-commerce player, a pharma distributor, an FMCG company). Name three alerts its control tower should watch and the action for each.'],
      rubric: [['Prioritisation logic', 'Uses expected value per hour clearly', 'Uses value or probability', 'Mentions priority', 'No logic'], ['Alert design', 'Links thresholds to customer promises', 'Some link', 'Vague', 'Missing'], ['Application', 'Three specific alerts with actions', 'Two specific alerts', 'Generic', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Carbon Cut Planner asks which emissions cuts give the most per rupee.' }
  });
})();
