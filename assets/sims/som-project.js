// @page som-project som/project-planner-cpm Project Planner (CPM)
(function () {
  // activity: [id, name, preds, normal days, crash days, crash cost per day (INR thousand)]
  const ACTS = [['A', 'Site survey and permits', [], 10, 7, 40], ['B', 'Civil foundation', ['A'], 24, 17, 60], ['C', 'Order machines (import)', ['A'], 48, 38, 90],
    ['D', 'Building shell', ['B'], 32, 24, 55], ['E', 'Utilities and power', ['B'], 15, 11, 35], ['F', 'Install machines', ['C', 'D'], 14, 10, 70],
    ['G', 'Hire and train staff', ['A'], 30, 22, 25], ['H', 'Trial runs and approval', ['E', 'F', 'G'], 10, 7, 80]];
  const controls = ACTS.map(a => ({ id: a[0], label: a[0] + ': ' + a[1] + ' (normal ' + a[3] + ' days, can crash to ' + a[4] + ')', min: 0, max: a[3] - a[4], step: 1, value: 0 }));
  function cpm(dur) {
    const ES = {}, EF = {};
    for (const a of ACTS) { ES[a[0]] = Math.max(0, ...a[2].map(p => EF[p])); EF[a[0]] = ES[a[0]] + dur[a[0]]; }
    const T = Math.max(...Object.values(EF)), LF = {}, LS = {};
    for (const a of ACTS.slice().reverse()) { const succ = ACTS.filter(b => b[2].includes(a[0])); LF[a[0]] = succ.length ? Math.min(...succ.map(b => LS[b[0]])) : T; LS[a[0]] = LF[a[0]] - dur[a[0]]; }
    return { T, ES, EF, LS, slack: Object.fromEntries(ACTS.map(a => [a[0], LS[a[0]] - ES[a[0]]])) };
  }
  function model(v, c) {
    const dur = {}; let crash = 0;
    for (const a of ACTS) { const k = Math.min(v[a[0]], a[3] - a[4]); dur[a[0]] = a[3] - k; crash += k * a[5] * c.mult[a[0]]; }
    const r = cpm(dur), late = Math.max(0, r.T - c.deadline), early = Math.max(0, c.deadline - r.T);
    const total = crash + r.T * c.indirect + late * c.penalty - early * c.bonus;
    const crit = ACTS.filter(a => r.slack[a[0]] === 0).map(a => a[0]).join(' → ');
    return { metric: total / 100, kpis: [['Total project cost (INR lakh)', (total / 100).toFixed(1)], ['Project duration', r.T + ' days (deadline ' + c.deadline + ')'], ['Critical activities', crit.replace(/ → /g, ', ')], ['Crashing spend (INR lakh)', (crash / 100).toFixed(1)]],
      chart: { type: 'bar', horizontal: true, stacked: true, labels: ACTS.map(a => a[0] + ' ' + a[1]), x: 'Days', series: [{ name: 'Start (ES)', data: ACTS.map(a => r.ES[a[0]]), stack: 'a', color: 'rgba(0,0,0,0)' }, { name: 'Duration', data: ACTS.map(a => dur[a[0]]), stack: 'a' }, { name: 'Slack', data: ACTS.map(a => r.slack[a[0]]), stack: 'a' }] },
      note: 'Indirect costs (site team, rent, interest) run at INR ' + c.indirect + 'k a day. Missing the deadline costs INR ' + c.penalty + 'k a day in lost orders; each day early earns INR ' + c.bonus + 'k. Crash cost per day is shown per activity (INR thousand): ' + ACTS.map(a => a[0] + ' ' + Math.round(a[5] * c.mult[a[0]])).join(', ') + '. ' + c.note };
  }
  const ones = Object.fromEntries(ACTS.map(a => [a[0], 1]));
  const BASE = { deadline: 80, indirect: 45, penalty: 120, bonus: 20, mult: ones, note: 'Case: a medical device maker sets up a new plant in an Andhra Pradesh medical devices park and must start supplying a hospital chain.' };

  SIMKIT.run({
    id: 'som-project', course: 'SOM', courseKey: 'som', module: 'M4', co: '', icon: '🏗️', bloom: 'L3 to L5', minutes: 45,
    title: 'Project Planner (CPM)', tagline: 'Find the critical path for a new plant, then crash the right activities to meet the deadline at the lowest total cost.',
    concept: {
      idea: { title: 'The critical path sets the project length.', html: `<p class="muted">The <b style="color:var(--ink)">critical path method (CPM)</b> lays out activities and their dependencies as a network. A forward pass gives each activity's earliest start and finish; a backward pass gives its latest start and finish. <b style="color:var(--ink)">Slack</b> is how much an activity can slip without delaying the project. Activities with zero slack form the <b style="color:var(--ink)">critical path</b>.</p>
        <p class="muted" style="margin-top:12px"><b style="color:var(--ink)">Crashing</b> shortens activities by adding resources at extra cost. Crash only critical activities, cheapest per day first, and stop when the cost of crashing exceeds the indirect cost and penalty it saves. As you crash, other paths can become critical. <b style="color:var(--ink)">PERT</b> adds uncertainty using optimistic, most likely and pessimistic times.</p>` },
      formula: { kicker: 'CPM', f: 'ES = max(EF of predecessors);  EF = ES + duration\nLF = min(LS of successors);  LS = LF - duration;  Slack = LS - ES', note: 'Crash the critical activity with the lowest cost per day, one day at a time, while that cost is below the daily saving.' },
      terms: [['Critical path', 'the longest path; zero slack'], ['Slack (float)', 'allowed delay without delaying the project'], ['Crashing', 'buying time with extra resources'], ['Indirect cost', 'costs that grow with project length'], ['PERT', 'three-time estimates for uncertain durations']],
      cases: [['DuPont and Remington Rand', 'Developed CPM in the late 1950s.'],
        ['Polaris (US Navy)', 'Developed PERT in 1958.'],
        ['Medical device parks', 'Indian states have set up parks for medical device makers, such as AMTZ in Visakhapatnam.'],
        ['Metro rail projects', 'Use critical path schedules to track hundreds of activities.'],
        ['Plant start-ups', 'Imported machine lead times often sit on the critical path.'],
        ['Software releases', 'Teams manage dependencies the same way.']],
      sources: 'Stevenson, Operations Management, project management chapter; Jacobs and Chase, OSCM, projects; Kelley and Walker (1959) on CPM',
      extra: [{ kicker: 'Crashing rules', title: 'Step by step', cols: 2, items: [['1. Find the critical path', 'Only it sets the duration'], ['2. Pick the cheapest critical activity per day', 'Crash one day'], ['3. Recompute paths', 'A new path may become critical'], ['4. Stop when cost per day > saving per day', 'Further crashing loses money']] }]
    },
    quiz: [
      { q: 'Path 1: 10 + 15 days. Path 2: 12 + 8 days. Project length?', o: ['25 days', '20 days', '45 days', '15 days'], a: 0 },
      { q: 'An activity has ES 5 and LS 9. Slack?', o: ['4 days', '9 days', '5 days', '14 days'], a: 0 },
      { q: 'Crashing a non-critical activity...', o: ['Costs money but does not shorten the project', 'Always shortens the project', 'Lowers indirect costs', 'Is free'], a: 0 }
    ],
    missions: [
      { type: 'sequence', level: 'Guided · Understand', title: 'Plan the plant', bloom: 'L2', panel: 'Order the activities by earliest start',
        brief: 'Using the dependencies, order these activities from the earliest possible start to the latest.',
        steps: [{ t: 'Site survey and permits', why: 'Nothing can start before it.' },
          { t: 'Order machines (import), as soon as permits allow', why: 'Long lead time; start at once.' },
          { t: 'Civil foundation', why: 'After the survey.' },
          { t: 'Utilities and power', why: 'After the foundation.' },
          { t: 'Building shell', why: 'After the foundation; runs longer than utilities.' },
          { t: 'Install machines', why: 'Needs both machines and the shell.' },
          { t: 'Trial runs and approval', why: 'Last: needs everything.' }],
        debriefTitle: 'Dependencies drive the network', debrief: 'Activities with long lead times, such as imported machines, should start as early as their predecessors allow.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Crash to the deadline', bloom: 'L4', panel: 'Days to crash per activity', goal: 'min', sharp: 3, metricName: 'total project cost (INR lakh)', metricDp: 1,
        brief: 'The plan runs 90 days against an 80-day deadline. Each day of delay costs lost orders, and the site team costs money every day. Crash the right activities. The chart shows each activity\'s start, duration and slack.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Crash the critical path, cheapest first', debrief: 'The path through the survey, foundation, shell, installation and trials is critical. Crash its cheapest days first (survey, then shell and foundation) until the import path also becomes critical at about 79 days. Beyond that you must crash both paths at once, which costs more than it saves. Crashing staff training or utilities, which have slack, only wastes money.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Keeping the project on track', bloom: 'L5',
        brief: 'Execution throws up four issues.',
        start: { time: 50, budget: 50, quality: 60 },
        kpis: [{ key: 'time', label: 'Schedule health', suffix: '%' }, { key: 'budget', label: 'Budget health', suffix: '%' }, { key: 'quality', label: 'Quality', suffix: '%' }],
        rounds: [
          { title: 'Customs delay', text: 'The imported machines are stuck at the port.', options: [
            { t: 'Use a customs broker and pre-filed documents; update the critical path', fx: { time: 10, budget: -2 }, note: 'Protect the critical path first.' },
            { t: 'Wait', fx: { time: -14 }, note: 'Every day on the critical path delays the plant.' }] },
          { title: 'Uncertain durations', text: 'Contractors give ranges, not single numbers.', options: [
            { t: 'Use PERT estimates and a project buffer', fx: { time: 8 }, note: 'Planning with uncertainty gives realistic dates.' },
            { t: 'Use the optimistic numbers', fx: { time: -10 }, note: 'Projects run late.' }] },
          { title: 'Scope change', text: 'The client asks for a clean room upgrade.', options: [
            { t: 'Run change control: assess time and cost, then agree', fx: { budget: 8, quality: 4 }, note: 'Avoids scope creep.' },
            { t: 'Add it quietly', fx: { budget: -12, time: -6 }, note: 'Scope creep.' }] },
          { title: 'Corner cutting', text: 'A contractor offers to skip curing time on concrete.', options: [
            { t: 'Refuse: quality and safety come first', fx: { quality: 12 }, note: 'Some activities cannot be crashed safely.' },
            { t: 'Accept to save days', fx: { time: 6, quality: -20 }, note: 'Defects appear later.' }] }],
        score: (s) => 0.35 * Math.min(100, s.time) + 0.3 * Math.min(100, s.budget) + 0.35 * Math.min(100, s.quality),
        summary: (s) => 'Schedule ' + s.time + '%, budget ' + s.budget + '%, quality ' + s.quality + '%.',
        debriefTitle: 'Control as well as plan', debrief: 'Protect the critical path, plan for uncertainty, control scope and never crash quality away.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your project costs', minutes: 10, bloom: 'L5', panel: 'Days to crash per activity', goal: 'min', sharp: 3, metricName: 'total project cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the deadline, indirect cost, penalty and crash costs. Find the cheapest schedule within 10 minutes.',
      controls, model,
      setup: (r) => ({ deadline: Math.round(72 + r() * 16), indirect: Math.round(25 + r() * 45), penalty: Math.round(60 + r() * 140), bonus: Math.round(r() * 30), mult: Object.fromEntries(ACTS.map(a => [a[0], +(0.6 + r() * 0.9).toFixed(2)])), note: 'Crash costs differ from Mission 2. Recheck which critical activity is cheapest.' }),
      debrief: 'Crash only while each day bought costs less than the indirect cost, penalty or bonus it gains.' },
    reflect: { title: 'Time and money', prompts: ['Which activities did you crash in Mission 2, and why those?', 'Why can crashing one path make another path critical?', 'Pick a project you have done (an event, a thesis). What was its critical path?'],
      rubric: [['Concepts', 'Correct CPM, slack and crashing', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real project', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Queue Lab.' }
  });
})();
