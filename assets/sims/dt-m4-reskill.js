// @page dt-m4-reskill som/reskilling-planner Reskilling Planner
(function () {
  const ROLES = [['op', 'Machine operators (240 people)'], ['mt', 'Maintenance technicians (40)'], ['pl', 'Planners and supervisors (30)'], ['mg', 'Managers (15)'], ['hire', 'Hire external data specialists']];
  const controls = ROLES.map(([id, l]) => ({ id, label: 'INR lakh for: ' + l, min: 0, max: 30, step: 5, value: id === 'hire' ? 30 : id === 'mg' ? 10 : 0 }));
  function model(v, c) {
    const used = ROLES.reduce((a, [k]) => a + v[k], 0);
    const g = {}; ['op', 'mt', 'pl', 'mg'].forEach(k => g[k] = 1 - Math.exp(-c.k[k] * v[k]));          // share of the skills gap closed, with diminishing returns
    const hires = v.hire / c.hireCost;
    const absorb = 0.4 + 0.6 * Math.min(1, (g.pl + g.mt) / 1.2);                                     // specialists need trained colleagues to turn insight into action
    const value = c.w.op * g.op + c.w.mt * g.mt + c.w.pl * g.pl + c.w.mg * g.mg + c.w.hire * Math.min(2, hires) / 2 * absorb;
    const over = Math.max(0, used - c.budget);
    const metric = value - over * 3;
    return { metric, kpis: [['Capability index (0 to 100)', metric.toFixed(1)], ['Budget used', used + ' / ' + c.budget + ' lakh'], ['Data specialists hired', hires.toFixed(1)], ['Gap closed: operators · maintenance · planners', Math.round(g.op * 100) + '% · ' + Math.round(g.mt * 100) + '% · ' + Math.round(g.pl * 100) + '%']],
      chart: { type: 'bar', labels: ['Operators', 'Maintenance', 'Planners', 'Managers'], ymax: 100, series: [{ name: 'Skills gap closed (%)', data: ['op', 'mt', 'pl', 'mg'].map(k => Math.round(g[k] * 100)) }] },
      note: (over ? '<b style="color:var(--coral)">Over budget by ' + over + ' lakh.</b> ' : '') + (hires > 0 && absorb < 0.7 ? 'Your new specialists struggle: planners and technicians are not trained to act on their insights. ' : '') + c.note };
  }
  const BASE = { budget: 50, k: { op: 0.07, mt: 0.11, pl: 0.12, mg: 0.15 }, w: { op: 30, mt: 25, pl: 22, mg: 8, hire: 28 }, hireCost: 15, note: 'Case: a Sriperumbudur electronics plant is connecting its lines and adding analytics. Capability weights reflect how much each group affects results.' };

  SIMKIT.run({
    id: 'dt-m4-reskill', course: 'SOM', courseKey: 'som', module: 'M4', co: 'CO4', icon: '🎓', bloom: 'L4 to L5', minutes: 45,
    title: 'Reskilling Planner', tagline: 'Close the digital skills gap at a Sriperumbudur electronics plant with INR 50 lakh: train, hire or both?',
    concept: {
      idea: { title: 'Technology moves only as fast as people learn.', html: `<p class="muted">Digital operations need new skills: operators who read dashboards, technicians who work with sensors and PLC data, planners who use analytics, and managers who decide with data. The World Economic Forum\'s <b style="color:var(--ink)">Future of Jobs</b> reports have repeatedly found that employers expect a large share of workers to need reskilling within a few years.</p>
        <p class="muted" style="margin-top:12px">Firms can <b style="color:var(--ink)">build</b> skills (train existing staff), <b style="color:var(--ink)">buy</b> them (hire), or <b style="color:var(--ink)">borrow</b> them (consultants and partners). The <b style="color:var(--ink)">70-20-10</b> idea suggests most learning comes from on-the-job experience, some from colleagues and a little from formal courses. India\'s <b style="color:var(--ink)">Skill India</b> programmes and sector skill councils support industry training. Hired specialists add value only when the people around them can act on their insights.</p>` },
      formula: { kicker: 'Diminishing returns', f: 'Gap closed = 1 - e^(-k × Spend)', note: 'The first rupees of training close the gap quickly; later rupees add less. Spread the budget where it closes the most valuable gaps.' },
      terms: [['Reskilling', 'learning new skills for a different or changed role'], ['Upskilling', 'deepening skills in the current role'], ['Build, buy, borrow', 'train, hire or bring in outside help'], ['70-20-10', 'learning mostly on the job, some from others, a little from courses'], ['Absorptive capacity', 'a team\'s ability to use new knowledge']],
      cases: [['WEF Future of Jobs', 'The World Economic Forum surveys employers on changing skill needs every two years.'],
        ['Skill India', 'Government programmes and sector skill councils fund and certify industry skills in India.'],
        ['Electronics in Tamil Nadu', 'Sriperumbudur and nearby areas host large electronics plants that train thousands of workers.'],
        ['Tata STRIVE and others', 'Indian corporate skilling initiatives train youth for industry roles.'],
        ['Digital academies', 'Many large firms run internal academies for analytics and automation skills.'],
        ['Apprenticeships', 'India\'s apprenticeship schemes link formal learning with on-the-job training.']],
      sources: 'World Economic Forum, Future of Jobs reports; Cohen and Levinthal (1990) on absorptive capacity; Skill India',
      extra: [{ kicker: 'Build, buy, borrow', title: 'Three ways to get skills', cols: 3, items: [['Build', 'Train your people; slower, builds loyalty'], ['Buy', 'Hire experts; fast, costly, may not fit'], ['Borrow', 'Partners and consultants; flexible, temporary']] }]
    },
    quiz: [
      { q: 'What does "absorptive capacity" mean here?', o: ['The team\'s ability to use new knowledge', 'The size of the training room', 'The number of new hires', 'The plant\'s storage capacity'], a: 0 },
      { q: 'In 70-20-10, where does most learning come from?', o: ['On-the-job experience', 'Formal courses', 'Online videos', 'Annual reviews'], a: 0 },
      { q: 'Why can hiring data scientists alone disappoint?', o: ['Colleagues may not be able to act on their insights', 'They are never useful', 'Hiring is illegal', 'They replace all operators'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Build, buy or borrow?', bloom: 'L2', pick: 10, panel: 'Choose the best way to get each skill',
        brief: 'The plant needs many skills. For each, decide whether to build (train staff), buy (hire) or borrow (partner).',
        buckets: [{ id: 'b', label: 'Build' }, { id: 'y', label: 'Buy' }, { id: 'w', label: 'Borrow' }],
        items: [{ t: 'Operators reading OEE dashboards', b: 'b', why: 'Many people, core skill: train.' },
          { t: 'A one-time cybersecurity audit', b: 'w', why: 'Specialist, temporary.' },
          { t: 'A head of data science to build a team', b: 'y', why: 'Scarce senior skill needed permanently.' },
          { t: 'Technicians using vibration sensors', b: 'b', why: 'Core skill for existing staff.' },
          { t: 'Designing the data platform architecture', b: 'w', why: 'A partner can design; your team runs it.' },
          { t: 'Supervisors running data-based daily meetings', b: 'b', why: 'Leadership habit, learned on the job.' },
          { t: 'A PLC programmer for a new robot line', b: 'y', why: 'Specialist needed full time.' },
          { t: 'Training the trainers in a new MES', b: 'w', why: 'Vendor-led, then internal.' },
          { t: 'Planners using a new scheduling tool', b: 'b', why: 'Existing people, new tool.' },
          { t: 'A six-month AI pilot', b: 'w', why: 'Test with a partner before hiring.' },
          { t: 'A permanent cybersecurity lead', b: 'y', why: 'Ongoing critical role.' },
          { t: 'Managers interpreting analytics', b: 'b', why: 'Existing leaders need the skill.' }],
        debriefTitle: 'Mostly build, selectively buy', debrief: 'Wide, core skills are best built. Scarce, permanent specialist roles may be bought. Temporary or experimental needs can be borrowed.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Spend INR 50 lakh', bloom: 'L4', panel: 'Training and hiring budget (INR 50 lakh)', goal: 'max', floorRatio: 0.5, metricName: 'capability index', metricDp: 1,
        brief: 'The default plan spends most of the budget hiring data specialists and some on manager workshops. Rebalance the INR 50 lakh to raise the plant\'s digital capability the most.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Train the many, hire the few', debrief: 'The best plans spread training across operators, technicians and planners, where gaps are wide and valuable. A small hiring budget pays only when planners and technicians can act on the specialists\' work.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Making learning stick', bloom: 'L5',
        brief: 'Training is under way. Four decisions follow.',
        start: { skill: 50, retention: 60, cost: 50 },
        kpis: [{ key: 'skill', label: 'Skill applied on the job', suffix: '%' }, { key: 'retention', label: 'Staff retention', suffix: '%' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'Format', text: 'How should operators learn?', options: [
            { t: 'Short sessions at the line with real dashboards, plus buddies', fx: { skill: 12 }, note: '70-20-10: learning by doing with peers sticks.' },
            { t: 'A two-day classroom course', fx: { skill: 3, cost: 4 }, note: 'Classroom alone fades without practice.' }] },
          { title: 'Language', text: 'Many operators prefer Tamil.', options: [
            { t: 'Deliver content in Tamil and English with visuals', fx: { skill: 8, retention: 4 }, note: 'Learning in your own language works better.' },
            { t: 'English only', fx: { skill: -4 }, note: 'Language barriers block learning.' }] },
          { title: 'Recognition', text: 'Trained staff ask what is in it for them.', options: [
            { t: 'Certify skills and link them to pay grades', fx: { retention: 10, cost: 4 }, note: 'Recognition motivates and retains.' },
            { t: 'Nothing extra', fx: { retention: -6 }, note: 'Skilled staff may leave for better offers.' }] },
          { title: 'Poaching', text: 'A competitor hires two of your best trained technicians.', options: [
            { t: 'Build a career path and a skills pipeline, not just bonds', fx: { retention: 8, skill: 4 }, note: 'Growth paths retain better than penalties.' },
            { t: 'Stop training so people do not leave', fx: { skill: -12, retention: -4 }, note: 'Untrained staff hold the whole plant back.' }] }],
        score: (s) => 0.45 * Math.min(100, s.skill) + 0.35 * s.retention + 0.2 * (100 - s.cost),
        summary: (s) => 'Skill applied ' + s.skill + '%, retention ' + s.retention + '%, cost index ' + s.cost + '.',
        debriefTitle: 'Learning must be used and rewarded', debrief: 'On-the-job formats, local language, recognition and career paths turn training spend into lasting capability.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your plant, your gaps', minutes: 10, bloom: 'L5', panel: 'Training and hiring budget', goal: 'max', floorRatio: 0.5, metricName: 'capability index', metricDp: 1,
      brief: 'Your team code changes the budget, how valuable each group is, how fast each learns and the cost of hiring. Build the best plan within 10 minutes.',
      controls, model,
      setup: (r) => ({ budget: 35 + 5 * Math.floor(r() * 6), k: { op: +(0.04 + r() * 0.06).toFixed(3), mt: +(0.07 + r() * 0.08).toFixed(3), pl: +(0.08 + r() * 0.08).toFixed(3), mg: +(0.1 + r() * 0.1).toFixed(3) }, w: { op: Math.round(18 + r() * 20), mt: Math.round(15 + r() * 20), pl: Math.round(12 + r() * 20), mg: Math.round(5 + r() * 10), hire: Math.round(18 + r() * 22) }, hireCost: Math.round(10 + r() * 10), note: 'Your plant\'s gaps differ. Watch the chart and the budget line.' }),
      debrief: 'Spend where the gap is widest and most valuable, and make sure people can use what specialists produce.' },
    reflect: { title: 'Who needs to learn what?', prompts: ['How did you split the budget in Mission 2, and why?', 'Explain why hiring specialists without training others can disappoint.', 'For an organisation you know, in India or your own country, list three roles, the digital skill each needs, and whether you would build, buy or borrow it.'],
      rubric: [['Skills concepts', 'Correct use of build/buy/borrow, 70-20-10, absorptive capacity', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific roles and choices', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 5 looks ahead to Industry 5.0 and AI agents.' }
  });
})();
