// @page som-balance som/line-balancing Line Balancing
(function () {
  // ceiling fan assembly: [id, description, seconds, predecessors]
  const TASKS = [['A', 'Fit stator to shaft', 45, []], ['B', 'Wind check and test stator', 30, ['A']], ['C', 'Press bearings', 25, ['A']], ['D', 'Fit rotor housing', 50, ['B', 'C']], ['E', 'Attach top cover', 20, ['D']],
    ['F', 'Fit capacitor and wiring', 40, ['D']], ['G', 'Fit canopy and down-rod', 35, ['E']], ['H', 'Electrical safety test', 30, ['F', 'G']], ['I', 'Balance blades (prepare set)', 55, []], ['J', 'Pack blades', 20, ['I']],
    ['K', 'Final inspection', 25, ['H']], ['L', 'Box motor with blades', 30, ['K', 'J']]];
  const controls = [
    { id: 'out', label: 'Target fans per 8-hour shift', options: [['400', '400 fans'], ['480', '480 fans'], ['576', '576 fans'], ['720', '720 fans']], value: '720' },
    { id: 'rule', label: 'Assignment rule when several tasks fit', options: [['ltt', 'Longest task time first'], ['mf', 'Most following tasks first'], ['rpw', 'Ranked positional weight'], ['seq', 'Alphabetical order (no rule)']], value: 'seq' },
    { id: 'par', label: 'Blade balancing (task I, 55 s)', options: [['one', 'One operator'], ['two', 'Split across two parallel operators (adds a jig, INR 1,500 a shift)']], value: 'one' }];
  function balance(tasks, ct, rule) {
    const t = {}, pre = {}, fol = {}; tasks.forEach(([id, , s, p]) => { t[id] = s; pre[id] = p; fol[id] = []; });
    tasks.forEach(([id, , , p]) => p.forEach(q => fol[q].push(id)));
    const allF = (id) => { const s = new Set(); const st = [...fol[id]]; while (st.length) { const x = st.pop(); if (!s.has(x)) { s.add(x); st.push(...fol[x]); } } return s; };
    const key = (id) => rule === 'ltt' ? t[id] : rule === 'mf' ? allF(id).size * 1000 + t[id] : rule === 'rpw' ? t[id] + [...allF(id)].reduce((a, x) => a + t[x], 0) : -id.charCodeAt(0);
    const done = new Set(), stations = [];
    while (done.size < tasks.length) {
      let load = 0; const st = [];
      while (true) {
        const ok = tasks.map(x => x[0]).filter(id => !done.has(id) && pre[id].every(p => done.has(p)) && load + t[id] <= ct);
        if (!ok.length) break;
        ok.sort((a, b) => key(b) - key(a)); const pick = ok[0]; st.push(pick); done.add(pick); load += t[pick];
      }
      if (!st.length) { const id = tasks.find(x => !done.has(x[0]) && x[1] && pre[x[0]].every(p => done.has(p)))[0]; st.push(id); done.add(id); load = t[id]; }
      stations.push({ tasks: st, load });
    }
    return stations;
  }
  function model(v, c) {
    const tasks = TASKS.map(x => x.slice()); if (v.par === 'two') tasks.find(x => x[0] === 'I')[2] = 55 / 2;
    const target = +v.out, ct = Math.floor(c.shift / target);
    const st = balance(tasks, ct, v.rule);
    const workers = st.length + (v.par === 'two' ? 1 : 0);
    const maxLoad = Math.max(...st.map(s => s.load));
    const made = Math.floor(c.shift / Math.max(ct, maxLoad));
    const sold = Math.min(made, c.demand);
    const sum = tasks.reduce((a, x) => a + x[2], 0) + (v.par === 'two' ? 27.5 : 0);
    const eff = sum / (workers * Math.max(ct, maxLoad));
    const profit = sold * c.margin - workers * c.wage - (v.par === 'two' ? 1500 : 0) - Math.max(0, c.demand - sold) * c.short;
    return { metric: profit, kpis: [['Profit per shift (INR)', Math.round(profit).toLocaleString('en-IN')], ['Cycle time', ct + ' s (takt for ' + target + ' fans)'], ['Stations and workers', st.length + ' stations, ' + workers + ' workers'], ['Line efficiency', (eff * 100).toFixed(1) + '%']],
      chart: { type: 'bar', labels: st.map((s, i) => 'S' + (i + 1) + ': ' + s.tasks.join('')), y: 'Seconds', series: [{ name: 'Station load', data: st.map(s => +s.load.toFixed(1)) }, { name: 'Cycle time', data: st.map(() => ct) }] },
      note: 'Fans made: ' + made + ' a shift. Total work content ' + Math.round(sum) + ' s. ' + c.note };
  }
  const BASE = { shift: 28800, demand: 560, margin: 120, wage: 900, short: 60, note: 'Case: a ceiling fan plant near Noida before the summer season. Dealers want about 560 fans a shift. Each fan not supplied loses INR 60 of goodwill on top of lost margin.' };

  SIMKIT.run({
    id: 'som-balance', course: 'SOM', courseKey: 'som', module: 'M2', co: '', icon: '⚖️', bloom: 'L3 to L4', minutes: 45,
    title: 'Line Balancing', tagline: 'Assign the tasks of a ceiling fan assembly line to stations, meet takt time and use the fewest workers.',
    concept: {
      idea: { title: 'A line runs at the pace of its slowest station.', html: `<p class="muted"><b style="color:var(--ink)">Line balancing</b> groups tasks into stations so each station's work fits within the <b style="color:var(--ink)">cycle time</b>, while respecting <b style="color:var(--ink)">precedence</b> (some tasks must come before others). The cycle time is set by demand: <b style="color:var(--ink)">takt time</b> = available time ÷ required output. The theoretical minimum number of stations is total work content ÷ cycle time, rounded up.</p>
        <p class="muted" style="margin-top:12px">Finding the best balance is hard, so practitioners use <b style="color:var(--ink)">heuristics</b>: longest task time first, most following tasks first, or <b style="color:var(--ink)">ranked positional weight</b> (Helgeson and Birnie, 1961). A task longer than the cycle time limits the line unless it is split or done by <b style="color:var(--ink)">parallel stations</b>. Efficiency = work content ÷ (stations × cycle time). Idle time is paid but adds nothing.</p>` },
      formula: { kicker: 'Line balancing', f: 'Cycle time = Available time ÷ Desired output\nMinimum stations = ⌈Total task time ÷ Cycle time⌉\nEfficiency = Total task time ÷ (Stations × Cycle time)', note: 'If the longest task exceeds the cycle time, output is limited to Available time ÷ Longest task, unless that task is paralleled.' },
      terms: [['Takt time', 'the pace needed to meet demand'], ['Precedence', 'the required order of tasks'], ['Work content', 'sum of all task times'], ['Balance delay', 'percentage of idle time on the line'], ['Parallel station', 'two operators doing the same long task alternately']],
      cases: [['Fan and appliance makers', 'Indian appliance makers ramp assembly lines before summer, rebalancing for higher output.'],
        ['Ford, 1913', 'The moving assembly line cut Model T assembly time dramatically by dividing work into short, balanced tasks.'],
        ['Two-wheeler plants', 'Lines are rebalanced whenever the production rate changes.'],
        ['Mixed-model lines', 'Car makers run several models on one line, balancing the average work content.'],
        ['Services', 'Restaurant kitchens and bank back offices also balance tasks across staff.'],
        ['Toyota', 'Uses takt time to set the pace of every line.']],
      sources: 'Stevenson, Operations Management, process selection and facility layout; Helgeson and Birnie (1961); Krajewski et al., Operations Management',
      extra: [{ kicker: 'Heuristics', title: 'Rules for choosing the next task', cols: 3, items: [['Longest task time', 'Place big tasks first'], ['Most followers', 'Unlock many tasks early'], ['Positional weight', 'Task time plus all following task times']] }]
    },
    quiz: [
      { q: '28,800 seconds available, 480 units needed. Cycle time?', o: ['60 seconds', '480 seconds', '30 seconds', '120 seconds'], a: 0 },
      { q: 'Work content 405 s, cycle time 60 s. Minimum stations?', o: ['7', '6', '8', '5'], a: 0 },
      { q: 'A task takes 90 s but cycle time is 60 s. What can keep the line at 60 s?', o: ['Two parallel operators for that task', 'Faster conveyor', 'More inspection', 'Longer shifts only'], a: 0 }
    ],
    missions: [
      { type: 'sequence', level: 'Guided · Understand', title: 'Order the assembly', bloom: 'L2', panel: 'Put the main fan motor tasks in a feasible order',
        brief: 'Use the precedence rules to put the motor assembly tasks in a feasible order.',
        steps: [{ t: 'Fit stator to shaft', why: 'Everything starts here.' }, { t: 'Wind check and press bearings', why: 'Both need the stator on the shaft.' }, { t: 'Fit rotor housing', why: 'Needs tested stator and bearings.' }, { t: 'Attach top cover and fit wiring', why: 'Both follow the rotor housing.' }, { t: 'Fit canopy and down-rod', why: 'Needs the top cover.' }, { t: 'Electrical safety test', why: 'Needs wiring and canopy.' }, { t: 'Final inspection', why: 'After testing.' }, { t: 'Box motor with blades', why: 'Last step.' }],
        debriefTitle: 'Precedence limits every balance', debrief: 'Tasks can only join a station once all their predecessors are done. Some orders are flexible; many are fixed.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Balance the fan line', bloom: 'L4', panel: 'Your line design', goal: 'max', floorRatio: 0.85, metricName: 'profit per shift (INR)', metricDp: 0,
        brief: 'Dealers want about 560 fans a shift. Choose the target output (which sets the cycle time), the assignment rule and whether to parallel the 55-second blade balancing task. The chart shows each station\'s load.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Set takt from demand, then break the long task', debrief: 'A target near demand gives the right cycle time. The 55-second task then limits output unless it is split across two operators. A good heuristic reaches near-minimum stations with high efficiency. Aiming for 720 builds a costly line demand cannot use.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Running the line', bloom: 'L4',
        brief: 'The new balance is live. Four issues arise.',
        start: { out: 70, eff: 60, morale: 60 },
        kpis: [{ key: 'out', label: 'Output vs plan', suffix: '%' }, { key: 'eff', label: 'Line efficiency', suffix: '%' }, { key: 'morale', label: 'Operator morale', suffix: '%' }],
        rounds: [
          { title: 'Variation', text: 'Station 3 sometimes takes longer than the cycle time.', options: [
            { t: 'Add a small buffer and standard work for that station', fx: { out: 10, eff: 2 }, note: 'Buffers absorb variation; standard work reduces it.' },
            { t: 'Speed up the conveyor', fx: { out: -8, morale: -8 }, note: 'Faster pace with variation causes misses and stress.' }] },
          { title: 'Absenteeism', text: 'Two operators are absent most Mondays.', options: [
            { t: 'Cross-train floaters who can cover any station', fx: { out: 8, morale: 4 }, note: 'Flexibility protects output.' },
            { t: 'Run short-handed', fx: { out: -10 }, note: 'The whole line slows.' }] },
          { title: 'Demand drop', text: 'Monsoon demand falls to 380 fans a shift.', options: [
            { t: 'Rebalance for a longer cycle time with fewer stations', fx: { eff: 12 }, note: 'Rebalance when the takt changes.' },
            { t: 'Keep the same line and let it idle', fx: { eff: -15 }, note: 'Paying for idle stations.' }] },
          { title: 'Ergonomics', text: 'Operators at the long station complain of strain.', options: [
            { t: 'Redesign the task and rotate operators', fx: { morale: 12, out: 3 }, note: 'Ergonomics and rotation sustain performance.' },
            { t: 'Ignore it', fx: { morale: -12, out: -4 }, note: 'Injuries and turnover follow.' }] }],
        score: (s) => 0.4 * Math.min(100, s.out) + 0.3 * Math.min(100, s.eff) + 0.3 * Math.min(100, s.morale),
        summary: (s) => 'Output ' + s.out + '%, efficiency ' + s.eff + '%, morale ' + s.morale + '%.',
        debriefTitle: 'Balance is not a one-time job', debrief: 'Manage variation, cross-train, rebalance when demand changes and design ergonomic work.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your demand, your line', minutes: 10, bloom: 'L5', panel: 'Your line design', goal: 'max', floorRatio: 0.85, metricName: 'profit per shift (INR)', metricDp: 0,
      brief: 'Your team code changes demand, margin and wages. Balance the line for the best profit within 10 minutes.',
      controls, model,
      setup: (r) => ({ shift: 28800, demand: Math.round(350 + r() * 400), margin: Math.round(90 + r() * 80), wage: Math.round(700 + r() * 500), short: Math.round(20 + r() * 100), note: 'Your demand differs. Pick the target closest to demand, then check the long task.' }),
      debrief: 'Takt time follows demand. The rule and the long task decide how close you get to the minimum stations.' },
    reflect: { title: 'How would you balance a line?', prompts: ['What target, rule and parallel option gave your best result in Mission 2?', 'Why does a task longer than the cycle time cause problems?', 'Think of a process with several steps (a canteen counter, a car wash, an exam hall check-in). Estimate step times and suggest a balanced layout.'],
      rubric: [['Concepts', 'Correct cycle time, stations and efficiency', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Realistic process balanced well', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Capacity and Decision Trees.' }
  });
})();
