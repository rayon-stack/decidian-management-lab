// @page som-lean som/lean-flow-kanban Lean Flow and Kanban
(function () {
  const controls = [
    { id: 'smed', label: 'Changeover time after SMED work (minutes)', min: 10, max: 90, step: 5, value: 90 },
    { id: 'lot', label: 'Lot size (seats per batch)', min: 20, max: 400, step: 20, value: 400 },
    { id: 'safety', label: 'Kanban safety factor s (%)', min: 0, max: 50, step: 5, value: 30 },
    { id: 'cont', label: 'Kanban container size (seats)', min: 10, max: 100, step: 10, value: 50 }];
  function model(v, c) {
    const D = c.D;                                                               // seats per hour demanded
    const runHrsPerHr = D * c.pt / 60;                                           // hours of processing needed per hour
    const lotsPerHr = D / v.lot, setupHrsPerHr = lotsPerHr * v.smed / 60;
    const util = runHrsPerHr + setupHrsPerHr;
    const smedCost = (90 - v.smed) * c.smedCost / 1e5;                            // one-time SMED cost spread over a year (INR lakh)
    if (util >= 0.98) return { metric: 999, kpis: [['Line overloaded', 'Changeovers eat the capacity'], ['Utilisation', Math.round(util * 100) + '%']], note: 'With this lot size and changeover, the press cannot keep up. Use larger lots or faster changeovers.' };
    // lead time for replenishing a container: wait in queue (M/D/1-like) + batch time
    const batchHrs = v.lot * c.pt / 60 + v.smed / 60;
    const queueHrs = (util / (2 * (1 - util))) * batchHrs;
    const L = batchHrs + queueHrs;                                               // replenishment lead time (hours)
    const N = Math.max(1, Math.ceil(D * L * (1 + v.safety / 100) / v.cont));      // number of kanbans
    const wip = N * v.cont;                                                      // maximum WIP in the loop
    const cover = (N * v.cont) / (D * L);                                        // how well the loop covers demand in lead time
    const z = (cover - 1) / Math.max(0.05, c.cv);                                // shortage risk from demand variability
    const pShort = Math.max(0, Math.min(1, 0.5 * Math.exp(-3 * Math.max(0, z)) + (cover < 1 ? 0.5 : 0)));
    const lineStops = pShort * c.cycles * c.stopCost / 1e5;
    const holding = wip * c.hold / 1e5;
    const total = holding + lineStops + smedCost;
    const leadDays = (wip / D) / 16;                                              // Little's law: WIP / throughput (two shifts)
    return { metric: total, kpis: [['Yearly cost (INR lakh)', total.toFixed(1)], ['Kanban cards N', N], ['Loop WIP / lead time (Little\'s law)', wip + ' seats / ' + leadDays.toFixed(2) + ' days'], ['Press utilisation', Math.round(util * 100) + '%']],
      chart: { type: 'bar', stacked: true, labels: ['Your loop'], y: 'INR lakh a year', series: [{ name: 'Holding WIP', data: [+holding.toFixed(1)], stack: 'a' }, { name: 'Line stoppages', data: [+lineStops.toFixed(1)], stack: 'a' }, { name: 'SMED effort', data: [+smedCost.toFixed(1)], stack: 'a' }] },
      note: 'Demand ' + D + ' seat frames an hour; press time ' + c.pt + ' minutes a seat. Holding a seat in WIP costs INR ' + c.hold + ' a year; each line stop costs INR ' + c.stopCost.toLocaleString('en-IN') + '. Each minute of changeover cut costs INR ' + (c.smedCost / 1000).toFixed(0) + 'k a year. ' + c.note };
  }
  const BASE = { D: 60, pt: 0.7, smedCost: 22000, hold: 900, stopCost: 40000, cycles: 250, cv: 0.25, note: 'Case: a seat supplier feeds a car assembly line near Pune. A press stamps seat frames for three models.' };

  SIMKIT.run({
    id: 'som-lean', course: 'SOM', courseKey: 'som', module: 'M3', co: '', icon: '🔁', bloom: 'L3 to L5', minutes: 45,
    title: 'Lean Flow and Kanban', tagline: 'Cut changeovers with SMED, shrink lots and size a kanban loop for a seat plant feeding a car line.',
    concept: {
      idea: { title: 'Lean removes waste so work flows.', html: `<p class="muted"><b style="color:var(--ink)">Lean</b> grew out of the <b style="color:var(--ink)">Toyota Production System</b>. It removes waste (muda), smooths flow and lets the customer pull work. A <b style="color:var(--ink)">kanban</b> is a card or container that authorises production only when a downstream process uses parts. The number of kanbans caps the work in process.</p>
        <p class="muted" style="margin-top:12px">Small lots make flow smooth, but each lot needs a changeover. <b style="color:var(--ink)">SMED</b> (single-minute exchange of die), developed by Shigeo Shingo, cuts changeover time by moving work off-line and simplifying adjustments. Shorter changeovers allow smaller lots, which shorten lead time. <b style="color:var(--ink)">Little's law</b> ties it together: average WIP equals throughput times lead time.</p>` },
      formula: { kicker: 'Kanban and Little\'s law', f: 'N = D × L × (1 + s) ÷ C\nWIP = Throughput × Lead time', note: 'D is demand rate, L is replenishment lead time, s is a safety factor and C is container size.' },
      terms: [['Muda', 'waste: overproduction, waiting, transport, over-processing, inventory, motion, defects'], ['Pull', 'produce only what the next process uses'], ['Kanban', 'a signal to produce or move a container'], ['SMED', 'reducing changeover to under ten minutes'], ['Heijunka', 'levelling the production mix']],
      cases: [['Toyota', 'Built TPS under Taiichi Ohno; kanban dates from the 1950s.'],
        ['Shingo', 'Cut a press changeover from hours to minutes, creating SMED.'],
        ['Maruti Suzuki', 'Brought Japanese lean practices to Indian car making and its supplier parks.'],
        ['Indian seat suppliers', 'Supply car plants in sequence from nearby plants with short pull loops.'],
        ['Hospitals', 'Use two-bin kanban for supplies.'],
        ['Software', 'Kanban boards limit work in progress in software teams.']],
      sources: 'Stevenson, Operations Management, lean chapter; Jacobs and Chase, OSCM, lean supply chains; Ohno, Toyota Production System; Shingo, A Revolution in Manufacturing: the SMED System',
      extra: [{ kicker: 'Eight wastes', title: 'DOWNTIME', cols: 4, items: [['Defects', 'Rework and scrap'], ['Overproduction', 'Making too much, too early'], ['Waiting', 'Idle people or parts'], ['Non-used talent', 'Ignoring ideas'], ['Transport', 'Needless moving'], ['Inventory', 'Excess stock'], ['Motion', 'Needless movement of people'], ['Extra processing', 'More than the customer needs']] }]
    },
    quiz: [
      { q: 'D = 100 an hour, L = 2 hours, s = 10%, C = 20. Kanbans?', o: ['11', '10', '20', '5'], a: 0 },
      { q: 'WIP is 300 units, throughput 60 an hour. Lead time?', o: ['5 hours', '18,000 hours', '0.2 hours', '60 hours'], a: 0 },
      { q: 'What does SMED make possible?', o: ['Smaller lots without losing capacity', 'Bigger lots', 'Fewer workers', 'No inspection'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Spot the waste', bloom: 'L2', pick: 10, panel: 'Which waste is this?',
        brief: 'Classify each example from the seat plant into a type of waste.',
        buckets: [{ id: 'o', label: 'Overproduction or inventory' }, { id: 'w', label: 'Waiting' }, { id: 't', label: 'Transport or motion' }, { id: 'd', label: 'Defects or extra processing' }],
        items: [{ t: 'A week of seat frames stacked by the press', b: 'o', why: 'Excess inventory.' },
          { t: 'Welders wait for frames during a changeover', b: 'w', why: 'Waiting.' },
          { t: 'Forklift moves frames to a distant store and back', b: 't', why: 'Transport.' },
          { t: 'Frames reworked for burrs', b: 'd', why: 'Defects.' },
          { t: 'Making frames for a model not scheduled this week', b: 'o', why: 'Overproduction.' },
          { t: 'Operator walks 30 metres for tools', b: 't', why: 'Motion.' },
          { t: 'Polishing hidden surfaces', b: 'd', why: 'Extra processing.' },
          { t: 'Press idle waiting for the die setter', b: 'w', why: 'Waiting.' },
          { t: 'Double inspection by two teams', b: 'd', why: 'Extra processing.' },
          { t: 'Parts moved between three buildings', b: 't', why: 'Transport.' },
          { t: 'Large finished goods stock "just in case"', b: 'o', why: 'Inventory.' },
          { t: 'Assembly line stopped for missing frames', b: 'w', why: 'Waiting.' }],
        debriefTitle: 'See waste, then remove it', debrief: 'Overproduction is often called the worst waste because it hides the others.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the pull loop', bloom: 'L4', panel: 'Your lean design', goal: 'min', sharp: 3, metricName: 'yearly cost (INR lakh)', metricDp: 1,
        brief: 'The press runs lots of 400 with a 90-minute changeover. Stock piles up and the car line still stops sometimes. Set the changeover target, lot size, safety factor and container size. The kanban count is calculated for you.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Short changeovers, small lots, honest safety', debrief: 'Cutting changeover lets you run much smaller lots. Smaller lots shorten lead time, so the loop needs far less WIP (Little\'s law). Keep a moderate safety factor: too little stops the car line; too much brings back the stock.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Making lean stick', bloom: 'L5',
        brief: 'The loop is running. Four issues come up.',
        start: { flow: 50, people: 50, risk: 50 },
        kpis: [{ key: 'flow', label: 'Flow', suffix: '%' }, { key: 'people', label: 'Engagement', suffix: '%' }, { key: 'risk', label: 'Supply risk', suffix: '%' }],
        rounds: [
          { title: 'Mix', text: 'The car line builds models in big blocks.', options: [
            { t: 'Ask for a levelled (heijunka) schedule', fx: { flow: 12 }, note: 'Level demand keeps kanbans small.' },
            { t: 'Accept blocks and hold more stock', fx: { flow: -6 }, note: 'Lumpy demand needs more WIP.' }] },
          { title: 'Problems surface', text: 'With less stock, problems now stop the line.', options: [
            { t: 'Use andon and fix root causes quickly', fx: { flow: 8, people: 8 }, note: 'Low inventory exposes problems so they can be solved.' },
            { t: 'Add stock back', fx: { flow: -8 }, note: 'Stock hides the rocks.' }] },
          { title: 'Ideas', text: 'Operators have ideas for faster changeovers.', options: [
            { t: 'Run kaizen events with the operators', fx: { people: 14, flow: 6 }, note: 'People closest to the work know it best.' },
            { t: 'Leave it to engineers', fx: { people: -8 }, note: 'Talent is wasted.' }] },
          { title: 'A flood', text: 'A flood risk warning comes for the region.', options: [
            { t: 'Hold a temporary buffer at the car plant for the risk period', fx: { risk: -14 }, note: 'Lean does not mean ignoring risk.' },
            { t: 'Stay at minimum stock', fx: { risk: 14 }, note: 'Lean chains are fragile when disruptions hit.' }] }],
        score: (s) => 0.35 * Math.min(100, s.flow) + 0.3 * Math.min(100, s.people) + 0.35 * (100 - s.risk),
        summary: (s) => 'Flow ' + s.flow + '%, engagement ' + s.people + '%, risk ' + s.risk + '%.',
        debriefTitle: 'Lean is a system', debrief: 'Levelling, problem solving, people and risk awareness make lean work over time.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your loop', minutes: 10, bloom: 'L5', panel: 'Your lean design', goal: 'min', sharp: 3, metricName: 'yearly cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes demand, press time, costs and variability. Design the loop within 10 minutes.',
      controls, model,
      setup: (r) => { const D = Math.round(40 + r() * 40); return { D, pt: +((0.55 + r() * 0.15) * 60 / D).toFixed(2), smedCost: Math.round(8000 + r() * 14000), hold: Math.round(500 + r() * 1000), stopCost: Math.round(25000 + r() * 40000), cycles: 250, cv: +(0.15 + r() * 0.25).toFixed(2), note: 'Check utilisation: very small lots with long changeovers overload the press.' }; },
      debrief: 'The best loop balances changeover effort, lot size, WIP and the risk of stopping the customer.' },
    reflect: { title: 'Flow', prompts: ['What lot size and changeover did you choose, and how many kanbans resulted?', 'Use Little\'s law to explain why smaller lots shorten lead time.', 'Find one waste in a process you use (a canteen, an admission office). How would you remove it?'],
      rubric: [['Concepts', 'Correct kanban, SMED and Little\'s law', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real waste and fix', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: MRP Explosion.' }
  });
})();
