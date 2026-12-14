// @page scm-m4-toc scm/bottleneck-factory Bottleneck Factory
(function () {
  const controls = [
    { id: 'inv', label: 'Where to spend the improvement budget', options: [['cut', 'Cutting: add a machine'], ['weld', 'Welding: add a robot cell'], ['paint', 'Painting: faster oven'], ['asm', 'Assembly: add a line'], ['none', 'Save the money']], value: 'cut' },
    { id: 'buf', label: 'Buffer of parts kept in front of the slowest station (hours)', min: 0, max: 4, step: 0.5, value: 0, grid: 9 },
    { id: 'smed', label: 'Quick changeover (SMED) training', options: [['none', 'None'], ['weld', 'At the slowest station'], ['all', 'At every station']], value: 'all' },
    { id: 'rel', label: 'Release of new work to the floor', options: [['push', 'Push: start jobs as soon as orders arrive'], ['rope', 'Drum-buffer-rope: release at the pace of the slowest station']], value: 'push' }];
  function model(v, c) {
    const cap = { ...c.cap };
    if (v.inv !== 'none') cap[v.inv] *= 1.3;
    const st = Object.entries(cap).sort((a, b) => a[1] - b[1]); const bn = st[0][0];
    const setupGain = v.smed === 'all' ? 0.08 : v.smed === bn ? 0.08 : 0;            // fewer minutes lost to changeovers at the bottleneck
    let thr = Math.min(st[0][1] * (1 + setupGain), c.demand);
    const starve = 0.15 * Math.exp(-1.1 * v.buf);                                       // without a buffer, upstream hiccups starve the bottleneck
    thr *= (1 - starve);
    const wip = (v.rel === 'push' ? 9 : 3) + v.buf * 1.2;                               // hours of work in process on the floor
    const cost = (v.inv !== 'none' ? c.invCost : 0) + (v.smed === 'all' ? 3 : v.smed === 'none' ? 0 : 1) + wip * c.wipCost + (v.rel === 'push' ? 2.5 : 0);   // INR lakh a month
    const profit = thr * c.margin - cost;
    return { metric: profit, kpis: [['Monthly profit (INR lakh)', profit.toFixed(1)], ['Output (units an hour)', thr.toFixed(1)], ['Slowest station now', { cut: 'Cutting', weld: 'Welding', paint: 'Painting', asm: 'Assembly' }[bn]], ['Work in process', wip.toFixed(1) + ' hours']],
      chart: { type: 'bar', labels: ['Cutting', 'Welding', 'Painting', 'Assembly', 'Demand'], series: [{ name: 'Capacity (units an hour)', data: [cap.cut, cap.weld, cap.paint, cap.asm, c.demand].map(x => +x.toFixed(0)) }] },
      note: c.note };
  }
  const BASE = { cap: { cut: 120, weld: 80, paint: 100, asm: 110 }, demand: 105, margin: 1.2, invCost: 14, wipCost: 1.1, note: 'Plant: a two-wheeler frame line in Pune. Customers would buy about 105 frames an hour.' };

  SIMKIT.run({
    id: 'scm-m4-toc', course: 'SCM', courseKey: 'scm', module: 'M4', co: 'CO4', icon: '🏭', bloom: 'L3 to L4', minutes: 50,
    title: 'Bottleneck Factory', tagline: 'Find the constraint, protect it and lift plant output, using Goldratt\'s Theory of Constraints on a two-wheeler frame line.',
    concept: {
      idea: { title: 'A plant can only go as fast as its slowest step.', html: `<p class="muted">In <b style="color:var(--ink)">The Goal</b> (1984), Eliyahu Goldratt argued that every system has a <b style="color:var(--ink)">constraint</b>, the step that limits total output. An hour lost at the bottleneck is an hour lost for the whole plant. An hour saved at a non-bottleneck is a mirage: it only builds more work in process.</p>
        <p class="muted" style="margin-top:12px">His <b style="color:var(--ink)">five focusing steps</b> are: identify the constraint, exploit it (never let it idle), subordinate everything else to it, elevate it (add capacity), and repeat when the constraint moves. <b style="color:var(--ink)">Drum-buffer-rope</b> puts this into practice: the bottleneck sets the drum beat, a time buffer protects it from upstream hiccups, and a rope releases new work only at the bottleneck's pace. Quick changeover (SMED) and OEE improvement are most valuable at the constraint.</p>` },
      formula: { kicker: 'Overall equipment effectiveness', f: 'OEE = Availability × Performance × Quality', note: 'Raise OEE where it matters: at the bottleneck. A world-class figure is often quoted near 85 percent. Plant output = capacity of the bottleneck, as long as it never starves.' },
      terms: [['Constraint (bottleneck)', 'the resource with the least capacity relative to demand'], ['Throughput', 'the rate at which the system makes money through sales'], ['Drum-buffer-rope', 'scheduling at the bottleneck pace with a protective buffer and controlled release'], ['SMED', 'single-minute exchange of die: cutting changeover time'], ['Work in process (WIP)', 'partly finished work on the shop floor']],
      cases: [['The Goal', 'Goldratt\'s business novel follows a plant manager who saves his factory by finding and managing its bottlenecks. It is still widely used in operations courses.'],
        ['Toyota Production System', 'Toyota\'s focus on flow, quick changeovers and limiting work in process supports the same goal: steady output without excess inventory.'],
        ['Indian auto plants', 'Indian car and two-wheeler makers track OEE and line balancing closely, because one slow station sets the output of an entire assembly line.'],
        ['Hospitals', 'Operating theatres are often the bottleneck in hospitals. Scheduling around them raises the number of surgeries without adding beds.'],
        ['Airports', 'Security screening or runway slots can be the bottleneck of an airport; adding check-in counters does not raise flights.'],
        ['SMED at Toyota', 'Shigeo Shingo\'s work at Toyota cut press changeovers from hours to minutes, which made small batches economical.']],
      sources: 'Goldratt and Cox (1984), The Goal; Shingo on SMED; Chopra and Meindl and operations management texts on OEE',
      extra: [{ kicker: 'Five focusing steps', title: 'Goldratt\'s cycle', cols: 2, items: [['1. Identify', 'Find the step with the least capacity for the demand'], ['2. Exploit', 'Keep it running: no idle time, no defects passed to it'], ['3. Subordinate', 'Pace the rest of the plant to it'], ['4. Elevate', 'Add capacity at the constraint only when steps 2 and 3 are done'], ['5. Repeat', 'When the constraint moves, start again']] }]
    },
    quiz: [
      { q: 'Stations run at 120, 80, 100 and 110 units an hour. What is plant output?', o: ['80 units an hour', '100 units an hour', '110 units an hour', '120 units an hour'], a: 0 },
      { q: 'Where is a quick changeover programme most valuable?', o: ['At the bottleneck station', 'At the fastest station', 'At the station with most staff', 'In the finished goods store'], a: 0 },
      { q: 'What does the "rope" in drum-buffer-rope do?', o: ['Releases new work at the bottleneck\'s pace', 'Pulls finished goods to the customer', 'Ties two machines into one cell', 'Measures OEE at every station'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Does it raise output?', bloom: 'L2', pick: 10,
        brief: 'In a plant where welding is the bottleneck, which actions raise total output and which only look busy?',
        buckets: [{ id: 'y', label: 'Raises plant output' }, { id: 'n', label: 'Does not raise output' }],
        items: [{ t: 'Running welding through the lunch break with relief staff', b: 'y', why: 'Every hour gained at the bottleneck is gained for the plant.' },
          { t: 'Buying a faster cutting machine', b: 'n', why: 'Cutting is not the constraint; it only makes more WIP.' },
          { t: 'Inspecting parts before welding, not after', b: 'y', why: 'The bottleneck should never waste time on bad parts.' },
          { t: 'Speeding up assembly with a new conveyor', b: 'n', why: 'Assembly already has spare capacity.' },
          { t: 'Cutting welding changeover time from 40 to 10 minutes', b: 'y', why: 'Changeover time at the bottleneck is lost output.' },
          { t: 'Keeping a small buffer of cut parts in front of welding', b: 'y', why: 'A buffer stops upstream hiccups from starving the bottleneck.' },
          { t: 'Asking painting to work overtime', b: 'n', why: 'Painting waits for welding anyway.' },
          { t: 'Moving one simple welding task to the cutting area', b: 'y', why: 'Offloading work from the constraint raises its effective capacity.' },
          { t: 'Releasing all orders to cutting as soon as they arrive', b: 'n', why: 'It floods the floor with WIP without raising output.' },
          { t: 'Adding a second welding robot cell', b: 'y', why: 'Elevating the constraint raises output, until another step becomes the bottleneck.' },
          { t: 'Rewarding each station for its own utilisation', b: 'n', why: 'Local efficiency targets push non-bottlenecks to overproduce.' },
          { t: 'Scheduling preventive maintenance on welding during shift change', b: 'y', why: 'It protects bottleneck uptime.' }],
        debriefTitle: 'Busy is not the same as productive', debrief: 'Only actions at or for the bottleneck raise output. Everything else should support it, not compete with it.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Lift the frame line', bloom: 'L4', panel: 'Your improvement plan', goal: 'max', floorRatio: 0.6, metricName: 'monthly profit (INR lakh)', metricDp: 1,
        brief: 'A two-wheeler frame line in Pune has four stations. Demand is about 105 frames an hour. Choose where to invest, how big a buffer to keep, where to train for quick changeovers and how to release work.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Exploit, subordinate, then elevate', debrief: 'The best plans invest at welding, protect it with a modest buffer, train for quick changeovers (at least at welding) and release work at its pace. Investing anywhere else adds cost and WIP without adding output. After welding improves, painting becomes the next constraint.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'The constraint moves', bloom: 'L4',
        brief: 'After the welding upgrade, output rises and the bottleneck moves. Four decisions follow.',
        start: { out: 88, wip: 60, cost: 100 },
        kpis: [{ key: 'out', label: 'Output (frames an hour)' }, { key: 'wip', label: 'WIP index' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'New bottleneck', text: 'Painting now limits output at about 100 frames an hour.', options: [
            { t: 'Apply the five focusing steps to painting', fx: { out: 6, wip: -5, cost: 3 }, note: 'Step 5: repeat. The constraint has moved, so the focus moves with it.' },
            { t: 'Keep improving welding', fx: { out: 0, wip: 6, cost: 5 }, note: 'Welding is no longer the constraint; gains there are mirages.' }] },
          { title: 'Station targets', text: 'Managers want each station rewarded on its own utilisation.', options: [
            { t: 'Reward plant output and on-time delivery instead', fx: { out: 3, wip: -8 }, note: 'Local utilisation targets cause overproduction at non-bottlenecks.' },
            { t: 'Reward each station\'s utilisation', fx: { out: -1, wip: 12, cost: 4 }, note: 'Every station stays busy and WIP piles up.' }] },
          { title: 'Product mix', text: 'One frame model needs twice as much painting time.', options: [
            { t: 'Price or schedule by profit per minute at the bottleneck', fx: { out: 2, cost: -6 }, note: 'Throughput accounting ranks products by what they earn per minute of the constraint.' },
            { t: 'Push the most popular model regardless', fx: { out: -3, cost: 2 }, note: 'Popular is not the same as profitable at the constraint.' }] },
          { title: 'Quality', text: 'Some defective frames reach painting.', options: [
            { t: 'Add a check before painting', fx: { out: 3, cost: 1 }, note: 'Never waste bottleneck time on parts that will be scrapped.' },
            { t: 'Check only at final inspection', fx: { out: -4, cost: 3 }, note: 'Painting time spent on bad frames is lost for good.' }] }],
        score: (s) => 0.6 * Math.min(100, s.out) + 0.2 * (100 - s.wip) + 0.2 * (150 - s.cost),
        summary: (s) => 'Output ' + s.out + ' frames an hour, WIP index ' + s.wip + ', cost index ' + s.cost + '.',
        debriefTitle: 'Constraints move, so management must follow', debrief: 'Theory of Constraints is a cycle. After every improvement, ask again: where is the constraint now, and are our targets helping it?' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your plant, your bottleneck', minutes: 10, bloom: 'L5', panel: 'Your improvement plan', goal: 'max', floorRatio: 0.6, metricName: 'monthly profit (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the capacity of every station and the demand. The bottleneck may not be welding. Read the chart, find it and build the best plan within 10 minutes.',
      controls, model,
      setup: (r) => { const k = ['cut', 'weld', 'paint', 'asm'][Math.floor(r() * 4)]; const cap = { cut: 105 + r() * 30, weld: 105 + r() * 30, paint: 105 + r() * 30, asm: 105 + r() * 30 }; cap[k] = 70 + r() * 15; return { cap, demand: Math.round(95 + r() * 20), margin: +(0.9 + r() * 0.6).toFixed(2), invCost: Math.round(10 + r() * 8), wipCost: +(0.8 + r() * 0.6).toFixed(2), note: 'Your plant has a different bottleneck this time. Check the chart first.' }; },
      debrief: 'The method works anywhere: identify, exploit, subordinate, elevate, repeat. Only the location of the constraint changes.' },
    reflect: { title: 'Where is the constraint in your world?', prompts: ['Where did you invest in Mission 2, and what happened to the bottleneck afterwards?', 'Why can rewarding every station for utilisation hurt the plant?', 'Name a bottleneck in an operation you know, in India or your own country (a plant, hospital, bank branch, port or college office). Apply the five focusing steps to it.'],
      rubric: [['TOC concepts', 'Correct use of the five steps and drum-buffer-rope', 'Correct use of the steps', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific bottleneck and realistic actions', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 5 moves to IT and strategic challenges. Should you buy that system?' }
  });
})();
