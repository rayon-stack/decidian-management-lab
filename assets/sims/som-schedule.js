// @page som-schedule som/shop-floor-scheduling Shop Floor Scheduling
(function () {
  const controls = [
    { id: 'rule', label: 'Priority rule for the CNC cell', options: [['fcfs', 'FCFS: first come, first served'], ['spt', 'SPT: shortest processing time first'], ['edd', 'EDD: earliest due date first'], ['cr', 'CR: smallest critical ratio first'], ['lpt', 'LPT: longest processing time first']], value: 'fcfs' },
    { id: 'ot', label: 'Overtime per day (hours)', min: 0, max: 4, step: 1, value: 0 },
    { id: 'split', label: 'Second machine', options: [['no', 'One machine only'], ['yes', 'Hire time on a partner\'s machine for the two longest jobs (INR 30,000)']], value: 'no' }];
  function seq(jobs, rule, now) {
    const j = jobs.slice();
    const key = { fcfs: (a) => a.arr, spt: (a) => a.p, edd: (a) => a.due, lpt: (a) => -a.p, cr: (a) => (a.due - now) / a.p }[rule];
    return j.sort((a, b) => key(a) - key(b) || a.arr - b.arr);
  }
  function model(v, c) {
    const day = 8 + v.ot;                                                         // hours of capacity a day
    let jobs = c.jobs.map(x => ({ ...x }));
    let outsourced = [];
    if (v.split === 'yes') { const big = jobs.slice().sort((a, b) => b.p - a.p).slice(0, 2).map(x => x.id); outsourced = jobs.filter(x => big.includes(x.id)); jobs = jobs.filter(x => !big.includes(x.id)); }
    let order;
    if (v.rule === 'cr') {                                                       // dynamic critical ratio, recomputed after each job
      order = []; const left = jobs.slice(); let tt = 0;
      while (left.length) { left.sort((a, b) => (a.due - tt / day) / (a.p / day) - (b.due - tt / day) / (b.p / day)); const x = left.shift(); order.push(x); tt += x.p; }
    } else order = seq(jobs, v.rule, 0);
    let t = 0; const rows = [];
    for (const x of order) { t += x.p; const doneDay = t / day; rows.push({ ...x, flow: doneDay, late: Math.max(0, doneDay - x.due) }); }
    for (const x of outsourced) rows.push({ ...x, flow: x.p / 8 + 1, late: Math.max(0, x.p / 8 + 1 - x.due) });
    const n = rows.length, avgFlow = rows.reduce((a, r) => a + r.flow, 0) / n, tard = rows.reduce((a, r) => a + r.late, 0);
    const nLate = rows.filter(r => r.late > 0.001).length;
    const penalty = rows.reduce((a, r) => a + r.late * r.pen, 0);
    const wip = rows.reduce((a, r) => a + r.flow * c.wip, 0);
    const otCost = v.ot * c.otRate * Math.ceil(t / day);
    const total = (penalty + wip + otCost + (v.split === 'yes' ? 30000 : 0)) / 1000;
    return { metric: total, kpis: [['Total cost (INR thousand)', total.toFixed(0)], ['Average flow time (days)', avgFlow.toFixed(2)], ['Jobs late / total tardiness', nLate + ' / ' + tard.toFixed(1) + ' days'], ['Sequence', order.map(x => x.id).join(' → ') + (outsourced.length ? ' (+ ' + outsourced.map(x => x.id).join(', ') + ' outside)' : '')]],
      chart: { type: 'bar', horizontal: true, labels: rows.map(r => r.id), x: 'Days', series: [{ name: 'Finish day', data: rows.map(r => +r.flow.toFixed(2)) }, { name: 'Due day', data: rows.map(r => r.due) }] },
      note: 'Jobs (hours, due day, late penalty per day): ' + c.jobs.map(x => x.id + ' ' + x.p + 'h, day ' + x.due + ', INR ' + (x.pen / 1000) + 'k').join('; ') + '. Each job-day in the shop ties up INR ' + c.wip.toLocaleString('en-IN') + ' of work in process. Overtime costs INR ' + c.otRate.toLocaleString('en-IN') + ' an hour. ' + c.note };
  }
  const BASE = { jobs: [
      { id: 'A', p: 14, due: 6, pen: 9000, arr: 1 }, { id: 'B', p: 4, due: 2, pen: 6000, arr: 2 }, { id: 'C', p: 22, due: 9, pen: 12000, arr: 3 },
      { id: 'D', p: 6, due: 3, pen: 7000, arr: 4 }, { id: 'E', p: 10, due: 5, pen: 8000, arr: 5 }, { id: 'F', p: 3, due: 4, pen: 4000, arr: 6 },
      { id: 'G', p: 18, due: 8, pen: 15000, arr: 7 }, { id: 'H', p: 8, due: 7, pen: 5000, arr: 8 }],
    wip: 1500, otRate: 1800, note: 'Case: a CNC job shop in Peenya, Bengaluru, machines parts for aerospace and machine-tool customers.' };

  SIMKIT.run({
    id: 'som-schedule', course: 'SOM', courseKey: 'som', module: 'M4', co: '', icon: '🗓️', bloom: 'L3 to L5', minutes: 40,
    title: 'Shop Floor Scheduling', tagline: 'Sequence eight jobs on a CNC cell with FCFS, SPT, EDD or critical ratio, and decide on overtime and outside help.',
    concept: {
      idea: { title: 'The order of jobs changes lateness and flow time.', html: `<p class="muted"><b style="color:var(--ink)">Scheduling</b> decides which job runs next on each resource. With one machine, simple <b style="color:var(--ink)">priority rules</b> work well. <b style="color:var(--ink)">SPT</b> (shortest processing time) minimises average flow time and work in process. <b style="color:var(--ink)">EDD</b> (earliest due date) minimises the maximum lateness. <b style="color:var(--ink)">Critical ratio</b> (time left ÷ work left) balances urgency and size. <b style="color:var(--ink)">FCFS</b> is fair but rarely efficient.</p>
        <p class="muted" style="margin-top:12px">No rule is best on every measure, so pick the rule that fits your costs. When capacity is short, no rule can fix it: add overtime, move work to another machine or renegotiate dates. <b style="color:var(--ink)">Johnson's rule</b> handles two machines in series, and finite capacity scheduling tools handle larger shops.</p>` },
      formula: { kicker: 'Key measures', f: 'Flow time = Completion time - Start (release) time\nTardiness = max(0, Completion - Due)\nCritical ratio = (Due date - Today) ÷ Work remaining', note: 'CR below 1 means a job is already behind schedule.' },
      terms: [['FCFS', 'first come, first served'], ['SPT', 'shortest processing time first'], ['EDD', 'earliest due date first'], ['Makespan', 'time to finish all jobs'], ['Tardiness', 'how late a job finishes, zero if on time']],
      cases: [['Peenya', 'One of Asia\'s large industrial estates, with many small CNC job shops.'],
        ['Aerospace suppliers', 'Indian machine shops supply parts to global aircraft programmes with tight due dates.'],
        ['Hospitals', 'Theatre scheduling trades off urgency and procedure length.'],
        ['Print shops', 'Often use SPT to clear small jobs quickly.'],
        ['Call centres', 'Prioritise by urgency, like critical ratio.'],
        ['Johnson (1954)', 'Published the optimal rule for two machines in series.']],
      sources: 'Stevenson, Operations Management, scheduling chapter; Jacobs and Chase, OSCM, scheduling; Johnson (1954), Naval Research Logistics Quarterly',
      extra: [{ kicker: 'Which rule when?', title: 'Rules and goals', cols: 3, items: [['SPT', 'Lowest average flow time and WIP'], ['EDD', 'Lowest maximum lateness'], ['CR', 'Good mix when due dates shift']] }]
    },
    quiz: [
      { q: 'Jobs of 5, 2 and 8 hours. SPT order?', o: ['2, 5, 8', '8, 5, 2', '5, 2, 8', '5, 8, 2'], a: 0 },
      { q: 'Due in 6 days, 4 days of work left. Critical ratio?', o: ['1.5', '0.67', '2', '10'], a: 0 },
      { q: 'Which rule minimises average flow time on one machine?', o: ['SPT', 'EDD', 'FCFS', 'LPT'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which rule fits?', bloom: 'L2', pick: 10, panel: 'Which priority rule suits each goal?',
        brief: 'Match each scheduling goal to the rule that best serves it.',
        buckets: [{ id: 's', label: 'SPT' }, { id: 'e', label: 'EDD' }, { id: 'c', label: 'Critical ratio' }, { id: 'f', label: 'FCFS' }],
        items: [{ t: 'Clear as many small jobs as possible today', b: 's', why: 'SPT finishes many jobs fast.' },
          { t: 'Avoid any one customer being very late', b: 'e', why: 'EDD minimises maximum lateness.' },
          { t: 'Due dates and remaining work change every day', b: 'c', why: 'CR updates with both.' },
          { t: 'Customers at a counter expect fairness', b: 'f', why: 'FCFS is seen as fair.' },
          { t: 'Cut work in process on the floor', b: 's', why: 'SPT lowers average WIP.' },
          { t: 'Contract penalties start the day after due', b: 'e', why: 'Focus on due dates.' },
          { t: 'Jobs behind schedule need to jump the queue', b: 'c', why: 'CR below 1 flags them.' },
          { t: 'A ticket queue at a government office', b: 'f', why: 'Order of arrival.' },
          { t: 'Short average waiting time in a print shop', b: 's', why: 'SPT.' },
          { t: 'Delivery promises to an aircraft maker', b: 'e', why: 'Due dates matter most.' },
          { t: 'Hospital lab tests with differing urgency and length', b: 'c', why: 'Balances both.' },
          { t: 'Simple rule with no data needed', b: 'f', why: 'FCFS needs only arrival order.' }],
        debriefTitle: 'Pick the rule for the goal', debrief: 'SPT for flow and WIP, EDD for lateness, CR for dynamic urgency, FCFS for perceived fairness.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Sequence the CNC cell', bloom: 'L4', panel: 'Your schedule', goal: 'min', sharp: 3, metricName: 'total cost (INR thousand)', metricDp: 0,
        brief: 'Eight jobs wait for the CNC cell, which runs FCFS today. Late penalties differ by customer. Choose the priority rule, overtime and whether to send the two longest jobs to a partner.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Rules plus capacity', debrief: 'The cell is overloaded, so capacity matters first: sending the two longest jobs to a partner removes almost all lateness. Then SPT or EDD keep flow time and penalties low. FCFS and LPT leave urgent short jobs waiting, and overtime costs more than it saves once the long jobs are outside.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'The week goes wrong', bloom: 'L5',
        brief: 'Your schedule meets real disruptions.',
        start: { ontime: 50, util: 60, stress: 40 },
        kpis: [{ key: 'ontime', label: 'On-time delivery', suffix: '%' }, { key: 'util', label: 'Machine utilisation', suffix: '%' }, { key: 'stress', label: 'Firefighting', suffix: '%' }],
        rounds: [
          { title: 'Rush order', text: 'A big customer sends a rush job.', options: [
            { t: 'Check the schedule, quote an honest date and charge for expediting', fx: { ontime: 6, stress: -4 }, note: 'Protects other promises.' },
            { t: 'Push it to the front without checking', fx: { ontime: -10, stress: 10 }, note: 'Other jobs slip.' }] },
          { title: 'Breakdown', text: 'The spindle fails for a day.', options: [
            { t: 'Re-run the schedule with CR and tell affected customers early', fx: { ontime: 6, stress: -4 }, note: 'Early warning keeps trust.' },
            { t: 'Hope to catch up', fx: { ontime: -8, stress: 8 }, note: 'Lateness grows.' }] },
          { title: 'Utilisation push', text: 'The owner wants the machine at 100%.', options: [
            { t: 'Explain that queues explode near 100% and keep some slack', fx: { ontime: 8, util: -4 }, note: 'Waiting time rises sharply at high utilisation.' },
            { t: 'Load it fully', fx: { util: 10, ontime: -12 }, note: 'Lead times and lateness balloon.' }] },
          { title: 'Visibility', text: 'Supervisors schedule on paper.', options: [
            { t: 'Use a simple digital board showing the queue and due dates', fx: { ontime: 8, stress: -8 }, note: 'Everyone sees priorities.' },
            { t: 'Keep paper', fx: { stress: 6 }, note: 'Priorities get confused.' }] }],
        score: (s) => 0.45 * Math.min(100, s.ontime) + 0.25 * Math.min(100, s.util) + 0.3 * (100 - s.stress),
        summary: (s) => 'On time ' + s.ontime + '%, utilisation ' + s.util + '%, firefighting ' + s.stress + '%.',
        debriefTitle: 'Schedules need maintenance', debrief: 'Honest quotes, quick rescheduling, slack and visibility keep a job shop on time.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your queue', minutes: 8, bloom: 'L5', panel: 'Your schedule', goal: 'min', sharp: 3, metricName: 'total cost (INR thousand)', metricDp: 0,
      brief: 'Your team code creates a different set of jobs, penalties and costs. Choose the best rule and capacity plan within 8 minutes.',
      controls, model,
      setup: (r) => ({ jobs: 'ABCDEFGH'.split('').map((id, i) => { const p = Math.round(3 + r() * 20); return { id, p, due: Math.max(1, Math.round(p / 8 + r() * 8)), pen: Math.round((3 + r() * 14)) * 1000, arr: i + 1 }; }), wip: Math.round(800 + r() * 2000), otRate: Math.round(1200 + r() * 1500), note: 'Look at which costs dominate before choosing a rule.' }),
      debrief: 'When WIP cost dominates, SPT wins; when penalties dominate, EDD or CR win. Capacity choices matter as much as rules.' },
    reflect: { title: 'Who goes first?', prompts: ['Which rule and capacity plan won in Mission 2, and why?', 'Why can no priority rule rescue a schedule when capacity is too short?', 'Think of a queue you manage (assignments, tasks at work). Which rule do you use, and which would serve you better?'],
      rubric: [['Concepts', 'Correct rules and measures', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear personal example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Project Planner (CPM).' }
  });
})();
