// @page or-assign or/assignment-problem Assignment Problem
(function () {
  const ENG = ['Asha', 'Bilal', 'Chitra', 'Dev'];
  const SITES = ['Mysuru hospital', 'Hosur factory', 'Tumakuru mall', 'Whitefield tech park'];
  const controls = SITES.map((s, i) => ({ id: 's' + i, label: s + ': send', options: ENG.map((e, k) => [k, e]), value: i }));
  function model(v, c) {
    const pick = SITES.map((_, i) => +v['s' + i]);
    const valid = new Set(pick).size === pick.length;
    const total = pick.reduce((a, e, i) => a + c.T[e][i], 0);
    return { metric: valid ? total : 1e6, valid,
      kpis: [['Total hours (travel plus job)', valid ? total : 'not valid'], ['Plan', SITES.map((s, i) => s.split(' ')[0] + ': ' + ENG[pick[i]]).join(', ')], ['Overtime cost (INR)', valid ? Math.max(0, total - c.std) * c.ot : '-']],
      chart: { type: 'bar', labels: SITES.map(s => s.split(' ')[0]), y: 'Hours', series: [{ name: 'Hours for the chosen engineer', data: SITES.map((_, i) => c.T[pick[i]][i]) }, { name: 'Fastest possible at this site', data: SITES.map((_, i) => Math.min(...c.T.map(r => r[i]))) }] },
      note: (valid ? '' : '<b style="color:var(--coral)">Each engineer can take only one site.</b> ') + 'Hours (rows: engineers, columns: ' + SITES.map(s => s.split(' ')[0]).join(', ') + '): ' + c.T.map((r, k) => ENG[k] + ' ' + r.join(' / ')).join('; ') + '. ' + c.note };
  }
  const BASE = { T: [[9, 7, 8, 12], [11, 6, 10, 9], [8, 9, 11, 13], [12, 8, 9, 7]], std: 32, ot: 900, note: 'Case: a lift and escalator service firm in Bengaluru sends four engineers to four breakdown calls. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-assign', course: 'OR', courseKey: 'or', module: 'M2', co: '', icon: '👷', bloom: 'L3 to L4', minutes: 35,
    title: 'Assignment Problem', tagline: 'Match four service engineers to four breakdown calls so the total time is lowest, the way the Hungarian method does.',
    concept: {
      idea: { title: 'One person, one job, least total cost.', html: `<p class="muted">The <b style="color:var(--ink)">assignment problem</b> matches n agents to n tasks, one each, at least total cost or time. It is a special transportation problem where every supply and demand is 1. Greedy choices fail: giving each site its fastest engineer can leave the last site with a very slow one.</p>
        <p class="muted" style="margin-top:12px">The <b style="color:var(--ink)">Hungarian method</b> (Kuhn, 1955) solves it quickly: subtract each row minimum, then each column minimum, cover all zeros with the fewest lines, and adjust until n independent zeros exist. Those zeros give the optimal assignment. To maximise (for example sales), convert profits to regrets first. Unequal numbers of agents and tasks need a dummy row or column.</p>` },
      formula: { kicker: 'Hungarian method', f: '1. Row reduction  2. Column reduction  3. Cover zeros with minimum lines\n4. If lines < n: subtract the smallest uncovered value, add it at intersections, repeat', note: 'An optimal assignment uses only zero cells, one in each row and column.' },
      terms: [['Assignment', 'one agent to one task'], ['Row reduction', 'subtract the row minimum from each row'], ['Independent zeros', 'zeros in different rows and columns'], ['Dummy', 'an extra row or column with zero cost to balance'], ['Opportunity cost', 'the extra cost of not using the best option']],
      cases: [['Field service', 'Lift, AC and telecom firms assign technicians to calls each day.'],
        ['Ride hailing', 'Apps match drivers to riders, an assignment problem solved in seconds.'],
        ['Hospitals', 'Nurse-to-ward and surgeon-to-theatre allocation.'],
        ['Sports', 'Coaches assign players to positions or relay legs.'],
        ['Kuhn (1955)', 'Harold Kuhn named the Hungarian method after two Hungarian mathematicians.'],
        ['Exam duty', 'Colleges assign invigilators to halls the same way.']],
      sources: 'Taha, Operations Research: An Introduction, assignment model; Hillier and Lieberman; Kuhn (1955), Naval Research Logistics Quarterly',
      extra: [{ kicker: 'Variants', title: 'Common twists', cols: 3, items: [['Maximisation', 'Subtract every value from the largest'], ['Unbalanced', 'Add a dummy row or column'], ['Forbidden pairs', 'Give them a very large cost']] }]
    },
    quiz: [
      { q: 'Costs: A-1 = 4, A-2 = 6, B-1 = 5, B-2 = 9. Best assignment?', o: ['A-2 and B-1, total 11', 'A-1 and B-2, total 13', 'A-1 and B-1', 'A-2 and B-2'], a: 0 },
      { q: 'Five jobs and four workers. What do you add?', o: ['A dummy worker row with zero costs', 'A dummy job', 'Nothing', 'A fifth worker at high cost'], a: 0 },
      { q: 'To maximise sales with the Hungarian method, you first...', o: ['Subtract each value from the largest value', 'Add a dummy', 'Take the reciprocal', 'Nothing'], a: 0 }
    ],
    missions: [
      { type: 'sequence', level: 'Guided · Understand', title: 'Run the Hungarian method', bloom: 'L2', panel: 'Order the steps',
        brief: 'Put the steps of the Hungarian method in order.',
        steps: [{ t: 'Balance the matrix with a dummy row or column if needed', why: 'It must be square.' },
          { t: 'Subtract the smallest value in each row from that row', why: 'Row reduction.' },
          { t: 'Subtract the smallest value in each column from that column', why: 'Column reduction.' },
          { t: 'Cover all zeros with the fewest straight lines', why: 'Test for optimality.' },
          { t: 'If fewer than n lines, adjust using the smallest uncovered value', why: 'Create new zeros.' },
          { t: 'Pick n independent zeros, one per row and column', why: 'That is the optimal assignment.' }],
        debriefTitle: 'Reduce, cover, adjust, assign', debrief: 'The method works on opportunity costs, so it never needs to try every combination.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Dispatch the engineers', bloom: 'L4', panel: 'Your dispatch plan', goal: 'min', sharp: 6, metricName: 'total hours', metricDp: 0,
        brief: 'The dispatcher sends engineers in alphabetical order to the calls in the order they came in. Assign each engineer to one site to minimise total hours.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Look at the whole matrix', debrief: 'The best plan sends Chitra to Mysuru, Bilal to Hosur, Asha to Tumakuru and Dev to Whitefield, for 29 hours. The arrival-order plan takes 33 hours because Chitra is slow at Tumakuru (11 hours). Swapping Asha and Chitra saves 4 hours. Row and column reduction reveals this without trying every combination.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Dispatch in real time', bloom: 'L5',
        brief: 'The day goes on. Four decisions follow.',
        start: { time: 50, fair: 50, sla: 50 },
        kpis: [{ key: 'time', label: 'Total time', suffix: '%' }, { key: 'fair', label: 'Fairness to staff', suffix: '%' }, { key: 'sla', label: 'SLA met', suffix: '%' }],
        rounds: [
          { title: 'Skills', text: 'Only Dev is certified for the tech park\'s high-speed lifts.', options: [
            { t: 'Give all other engineers a very large cost at that site', fx: { sla: 10 }, note: 'Forbidden pairs are handled with big costs.' },
            { t: 'Ignore it and fix later', fx: { sla: -12 }, note: 'An unqualified engineer cannot finish the job.' }] },
          { title: 'Urgent call', text: 'A hospital lift with a patient inside breaks down.', options: [
            { t: 'Weight the hospital call by urgency before solving', fx: { sla: 12, time: 4 }, note: 'The objective should reflect priorities, not only hours.' },
            { t: 'Treat it like any other call', fx: { sla: -12 }, note: 'Equal weights ignore critical needs.' }] },
          { title: 'Workload', text: 'The same engineer gets the longest jobs every day.', options: [
            { t: 'Add a fairness rule across the week', fx: { fair: 14, time: 2 }, note: 'Constraints can protect staff.' },
            { t: 'Always use the optimal plan', fx: { fair: -12 }, note: 'Burnout and attrition follow.' }] },
          { title: 'New calls', text: 'Two new calls arrive mid-morning.', options: [
            { t: 'Re-solve with engineers\' current locations', fx: { time: -10 }, note: 'Dynamic re-assignment beats fixed plans.' },
            { t: 'Queue them for tomorrow', fx: { sla: -10 }, note: 'Customers wait.' }] }],
        score: (s) => 0.3 * (100 - Math.max(0, s.time)) + 0.3 * Math.min(100, s.fair) + 0.4 * Math.min(100, s.sla),
        summary: (s) => 'Time ' + s.time + '%, fairness ' + s.fair + '%, SLA ' + s.sla + '%.',
        debriefTitle: 'Model the real objective', debrief: 'Use big costs for forbidden pairs, weight urgent jobs, add fairness constraints and re-solve as new calls arrive.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Apply', title: 'Your calls', minutes: 8, bloom: 'L4', panel: 'Your dispatch plan', goal: 'min', sharp: 6, metricName: 'total hours', metricDp: 0,
      brief: 'Your team code creates a new time table. Find the best assignment within 8 minutes.',
      controls, model,
      setup: (r) => ({ T: ENG.map(() => SITES.map(() => Math.round(5 + r() * 9))), std: 32, ot: 900, note: 'Try row and column reduction on paper first.' }),
      debrief: 'Reducing rows and columns shows the opportunity costs; the best plan uses the cheapest independent cells.' },
    reflect: { title: 'Who does what?', prompts: ['What assignment did you choose in Mission 2, and why did greedy choices fail?', 'How would you handle an engineer who is not qualified for one site?', 'Describe an assignment problem in your college or workplace. What is the cost or time matrix?'],
      rubric: [['Concepts', 'Correct use of the Hungarian method and variants', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: Capital Budgeting with integer programming.' }
  });
})();
