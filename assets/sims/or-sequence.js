// @page or-sequence or/johnson-sequencing Job Sequencing (Johnson's Rule)
(function () {
  const J = ['A', 'B', 'C', 'D', 'E', 'F'];
  const opts = J.map(j => [j, 'Job ' + j]);
  const controls = J.map((j, i) => ({ id: 's' + (i + 1), label: 'Slot ' + (i + 1), options: opts, value: j }));
  function model(v, c) {
    const seq = controls.map(k => v[k.id]);
    const dup = new Set(seq).size < seq.length;
    let t1 = 0, t2 = 0, idle = 0; const end1 = [], end2 = [];
    if (!dup) seq.forEach(j => { const [p, b] = c.t[j]; t1 += p; if (t1 > t2) idle += t1 - t2; t2 = Math.max(t1, t2) + b; end1.push(t1); end2.push(t2); });
    const mk = dup ? 999 : t2;
    return { metric: mk, valid: !dup,
      kpis: [['Makespan (hours)', dup ? 'not a valid sequence' : mk], ['Binding machine idle (hours)', dup ? '-' : idle], ['Sequence', seq.join(' → ')]],
      chart: dup ? undefined : { type: 'bar', labels: seq.map(j => 'Job ' + j), y: 'hours from start', series: [{ name: 'Printing ends', data: end1 }, { name: 'Binding ends', data: end2 }] },
      note: (dup ? '<b style="color:var(--coral)">Each job must appear exactly once.</b> ' : '') + 'Times (printing, binding) in hours: ' + J.map(j => j + ' (' + c.t[j][0] + ', ' + c.t[j][1] + ')').join(', ') + '. ' + c.note };
  }
  const BASE = { t: { A: [7, 1], B: [2, 8], C: [9, 6], D: [3, 9], E: [10, 3], F: [5, 4] }, note: 'Case: a Sivakasi printing house with one press and one binding line. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-sequence', course: 'OR', courseKey: 'or', module: 'M3', co: '', icon: '🗂️', bloom: 'L3 to L4', minutes: 35,
    title: 'Job Sequencing (Johnson\'s Rule)', tagline: 'Order six print jobs through printing and binding so the last job finishes as early as possible.',
    concept: {
      idea: { title: 'The order of jobs changes when the last one is done.', html: `<p class="muted">When every job passes through the same two machines in the same order, the sequence decides how long the second machine sits idle. The total time to finish all jobs is the <b style="color:var(--ink)">makespan</b>.</p>
        <p class="muted" style="margin-top:12px"><b style="color:var(--ink)">Johnson's rule</b> (1954) gives the optimal sequence for two machines. Find the smallest time in the table. If it is on machine 1, put that job as early as possible. If it is on machine 2, put it as late as possible. Cross the job out and repeat. The idea: start with jobs that free machine 2 quickly, and finish with jobs that need little time on machine 2.</p>` },
      formula: { kicker: 'Johnson\'s rule for n jobs on 2 machines', f: 'Pick the smallest tᵢⱼ among the jobs left\nIf on machine 1 → place the job first in the open slots\nIf on machine 2 → place it last in the open slots\nRepeat until all jobs are placed', note: 'Ties can go either way. Optimal for minimising makespan on two machines.' },
      terms: [['Makespan', 'time from the start of the first job to the end of the last'], ['Flow shop', 'every job visits machines in the same order'], ['Idle time', 'time a machine waits for work'], ['Johnson\'s rule', 'optimal two-machine sequencing method'], ['Dispatching rule', 'a simple rule to pick the next job, such as shortest processing time']],
      cases: [['Printing houses', 'Sivakasi printers sequence diary and calendar jobs through press and binding before the year-end rush.'],
        ['Garment units', 'Cutting then stitching follows a two-stage flow.'],
        ['Pharma packing', 'Blister packing then cartoning lines.'],
        ['Auto service centres', 'Washing then servicing bays.'],
        ['Johnson (1954)', 'S. M. Johnson published the two-machine rule.'],
        ['Labs', 'Sample preparation then testing in pathology labs.']],
      sources: 'J. K. Sharma, Operations Research: Theory and Applications, sequencing problems; Taha, Operations Research: An Introduction; Carter, Price and Rabadi, Operations Research: A Practical Approach'
    },
    quiz: [
      { q: 'The smallest time in the table is job D on machine 1. Where does D go?', o: ['As early as possible', 'As late as possible', 'In the middle', 'It does not matter'], a: 0 },
      { q: 'The smallest time is job A on machine 2. Where does A go?', o: ['As late as possible', 'First', 'Second', 'Anywhere'], a: 0 },
      { q: 'Makespan means...', o: ['Time until the last job finishes on the last machine', 'Average job time', 'Time on machine 1 only', 'Number of jobs'], a: 0 }
    ],
    missions: [
      { type: 'sequence', level: 'Guided · Understand', title: 'Apply the rule step by step', bloom: 'L3',
        brief: 'Put the steps of Johnson\'s rule in the right order.',
        steps: [{ t: 'List each job\'s time on machine 1 and machine 2', why: 'You need the full table.' },
          { t: 'Find the smallest time among the remaining jobs', why: 'The rule always starts from the minimum.' },
          { t: 'If it is on machine 1, place the job in the first open slot', why: 'Feeds machine 2 quickly.' },
          { t: 'If it is on machine 2, place the job in the last open slot', why: 'Leaves little work at the end.' },
          { t: 'Remove that job and repeat until all are placed', why: 'Each pass fills one slot.' },
          { t: 'Draw the timeline and compute makespan and idle time', why: 'Check the result.' }],
        debriefTitle: 'A simple rule that is provably optimal', debrief: 'For two machines, Johnson\'s rule always gives the minimum makespan.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Sequence the print jobs', bloom: 'L4', panel: 'Job order through press and binding', goal: 'min', sharp: 6, metricName: 'makespan (hours)', metricDp: 0, chart: true,
        brief: 'Six orders arrived this morning in the order A to F. The supervisor wants to run them first come, first served. Set a better order using the times shown under the chart.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Johnson\'s order cuts the idle binding time', debrief: 'Johnson\'s rule gives B, D, C, F, E, A with a makespan of 37 hours, the minimum. First come, first served takes 40 hours: job A blocks the press for 7 hours while binding sits idle, and long press jobs leave binding waiting again later.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Sequencing on a real floor', bloom: 'L5',
        brief: 'Four situations from the shop floor.',
        start: { speed: 50, service: 50, cost: 50 },
        kpis: [{ key: 'speed', label: 'Throughput', suffix: '%' }, { key: 'service', label: 'On-time delivery', suffix: '%' }, { key: 'cost', label: 'Cost control', suffix: '%' }],
        rounds: [
          { title: 'Due dates', text: 'Job F is for a client who needs it by noon.', options: [
            { t: 'Check due dates: makespan is not the only goal', fx: { service: 12 }, note: 'Use earliest due date or add a due-date constraint.' },
            { t: 'Stick to Johnson\'s order', fx: { service: -10, speed: 4 }, note: 'Optimal makespan can still miss a due date.' }] },
          { title: 'A third machine', text: 'Lamination is added after binding.', options: [
            { t: 'Check if Johnson\'s three-machine condition holds, or use a heuristic', fx: { speed: 8, cost: 4 }, note: 'The rule extends only under conditions.' },
            { t: 'Use the two-machine order unchanged', fx: { speed: -6 }, note: 'May no longer be optimal.' }] },
          { title: 'Rush order', text: 'A short job arrives mid-morning.', options: [
            { t: 'Re-sequence the jobs not yet started', fx: { speed: 6, service: 6 }, note: 'Sequencing is a rolling decision.' },
            { t: 'Put it at the end of the queue', fx: { service: -6 }, note: 'Ignores a quick win.' }] },
          { title: 'Setup times', text: 'Changing paper type takes 2 hours.', options: [
            { t: 'Group jobs on the same paper, then sequence', fx: { cost: 10, speed: 6 }, note: 'Setups can matter more than run times.' },
            { t: 'Ignore setups', fx: { cost: -8 }, note: 'The model misses real time.' }] }],
        score: (s) => 0.35 * Math.min(100, s.speed) + 0.35 * Math.min(100, s.service) + 0.3 * Math.min(100, s.cost),
        summary: (s) => 'Throughput ' + s.speed + '%, on-time ' + s.service + '%, cost ' + s.cost + '%.',
        debriefTitle: 'Rules are tools, not laws', debrief: 'Johnson\'s rule minimises makespan for two machines. Due dates, setups and new jobs need judgement and re-sequencing.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your jobs, your order', minutes: 8, bloom: 'L4', panel: 'Job order through press and binding', goal: 'min', sharp: 6, metricName: 'makespan (hours)', metricDp: 0,
      brief: 'Your team code changes all processing times. Find the best order in 8 minutes.',
      controls, model,
      setup: (r) => { const t = {}; J.forEach(j => { t[j] = [1 + Math.round(r() * 10), 1 + Math.round(r() * 10)]; }); return { t, note: 'Apply Johnson\'s rule.' }; },
      debrief: 'Smallest time on machine 1 goes early, smallest time on machine 2 goes late, repeat.' },
    reflect: { title: 'Order matters', prompts: ['What sequence did you choose in Mission 2, and how many hours did it save?', 'Why does Johnson\'s rule put jobs with short machine 2 times at the end?', 'Describe a two-step process you know. How would you sequence its jobs?'],
      rubric: [['Concepts', 'Correct use of the rule and makespan', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: CPM and Route Builder, shared from other courses, then Markov chains.' }
  });
})();
