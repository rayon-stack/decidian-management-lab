// @page or-dp or/dynamic-programming Dynamic Programming: Allocate the Sales Force
(function () {
  const controls = [
    { id: 'a', label: 'Reps in Mumbai metro', min: 0, max: 8, step: 1, value: 3, grid: 9 },
    { id: 'b', label: 'Reps in Uttar Pradesh tier-2 towns', min: 0, max: 8, step: 1, value: 3, grid: 9 },
    { id: 'c', label: 'Reps in Kerala', min: 0, max: 8, step: 1, value: 2, grid: 9 }];
  function model(v, c) {
    const used = v.a + v.b + v.c, ok = used <= c.N;
    const s = [c.tab[0][v.a], c.tab[1][v.b], c.tab[2][v.c]], tot = s[0] + s[1] + s[2];
    return { metric: tot, valid: ok,
      kpis: [['Annual sales (INR crore)', tot.toFixed(1)], ['Reps used', used + ' of ' + c.N], ['By territory', s.map(x => x.toFixed(1)).join(' / ')]],
      chart: { type: 'line', labels: Array.from({ length: 9 }, (_, i) => i + ' reps'), y: 'sales INR crore', series: [{ name: 'Mumbai', data: c.tab[0] }, { name: 'UP tier-2', data: c.tab[1] }, { name: 'Kerala', data: c.tab[2] }] },
      note: (ok ? '' : '<b style="color:var(--coral)">You have only ' + c.N + ' reps.</b> ') + 'The chart shows sales in each territory for 0 to 8 reps. ' + c.note };
  }
  const BASE = { N: 8, tab: [[0, 12, 20, 25, 28, 30, 31, 31.5, 32], [0, 2, 5, 10, 20, 29, 35, 38, 40], [0, 9, 16, 21, 24, 26, 27, 27.5, 28]], note: 'Case: a pharma company placing new medical representatives. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-dp', course: 'OR', courseKey: 'or', module: 'M5', co: '', icon: '🪜', bloom: 'L3 to L5', minutes: 40,
    title: 'Dynamic Programming: Allocate the Sales Force', tagline: 'Split eight medical reps across three territories when returns are uneven and one market needs critical mass.',
    concept: {
      idea: { title: 'Solve a big decision as a chain of small ones.', html: `<p class="muted"><b style="color:var(--ink)">Dynamic programming (DP)</b> breaks a problem into <b style="color:var(--ink)">stages</b>. At each stage you make one decision, and the <b style="color:var(--ink)">state</b> records what is left (here, reps not yet placed). Working backwards, you find the best value for every possible state, then read the plan forwards.</p>
        <p class="muted" style="margin-top:12px">Bellman's <b style="color:var(--ink)">principle of optimality</b> says: whatever the first decision, the remaining decisions must be optimal for the state it leaves. Greedy rules ("give the next rep to the territory with the biggest next gain") fail when returns are S-shaped, because a market that needs critical mass looks poor one rep at a time. DP checks whole blocks of reps.</p>` },
      formula: { kicker: 'Bellman recursion', f: 'fₖ(s) = max over x ≤ s of [ Rₖ(x) + fₖ₊₁(s - x) ]\nf after the last stage = 0;  answer = f₁(N)', note: 'k = territory (stage), s = reps still free (state), x = reps placed here (decision).' },
      terms: [['Stage', 'one step of the decision, here one territory'], ['State', 'what is left to allocate'], ['Decision', 'how much to allocate at this stage'], ['Recursion', 'the formula linking one stage to the next'], ['Principle of optimality', 'the rest of an optimal plan is optimal for what is left']],
      cases: [['Pharma field forces', 'Indian drug makers allocate reps across territories and doctor segments.'],
        ['Advertising', 'Splitting a budget across media with diminishing returns.'],
        ['Reservoir release', 'Water released month by month for power and irrigation.'],
        ['Equipment replacement', 'Keep or replace at each age is a DP.'],
        ['Bellman (1957)', 'Richard Bellman named and developed dynamic programming.'],
        ['Route finding', 'Shortest path apps use DP ideas.']],
      sources: 'Hillier and Lieberman, Introduction to Operations Research, dynamic programming (distributing medical teams example); Taha, Operations Research: An Introduction; J. K. Sharma, Operations Research: Theory and Applications'
    },
    quiz: [
      { q: 'In this problem, the state at each stage is...', o: ['The number of reps not yet placed', 'The sales so far', 'The territory name', 'The best answer'], a: 0 },
      { q: 'Why can a greedy one-rep-at-a-time rule fail?', o: ['Some markets give little until they reach critical mass', 'Greedy rules are illegal', 'DP is always greedy', 'Sales cannot be added'], a: 0 },
      { q: 'DP usually solves the stages...', o: ['Backwards from the last stage', 'At random', 'Only the first stage', 'All at once by guessing'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the parts', bloom: 'L2', pick: 10, panel: 'Which part of a DP model is this?',
        brief: 'Classify each element of DP models from different businesses.',
        buckets: [{ id: 'st', label: 'Stage' }, { id: 's', label: 'State' }, { id: 'd', label: 'Decision' }],
        items: [{ t: 'Each of the three territories', b: 'st', why: 'One decision per territory.' },
          { t: 'Reps still unassigned', b: 's', why: 'What is left.' },
          { t: 'How many reps go to Kerala', b: 'd', why: 'The choice at that stage.' },
          { t: 'Each month of the year for a reservoir', b: 'st', why: 'Time periods are stages.' },
          { t: 'Water level at the start of the month', b: 's', why: 'Summarises the past.' },
          { t: 'Water released this month', b: 'd', why: 'The choice.' },
          { t: 'Age of the machine at the start of the year', b: 's', why: 'State in replacement.' },
          { t: 'Keep or replace the machine', b: 'd', why: 'The choice.' },
          { t: 'Each year of a five-year plan', b: 'st', why: 'Time stage.' },
          { t: 'Budget left for advertising', b: 's', why: 'Resource left.' },
          { t: 'Spend on TV this quarter', b: 'd', why: 'The choice.' },
          { t: 'Each city on a route', b: 'st', why: 'Stage in a shortest path.' }],
        debriefTitle: 'Stage, state, decision', debrief: 'Every DP model needs these three. The state must hold everything the future needs to know.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Place eight reps', bloom: 'L4', panel: 'Reps per territory (8 in total)', goal: 'max', floorRatio: 0.7, metricName: 'annual sales (INR crore)', metricDp: 1,
        brief: 'The sales head suggests three, three and two. Another manager says to skip Uttar Pradesh because one rep there sells only INR 2 crore. Use the return curves to find the allocation with the highest total sales.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Critical mass beats one-at-a-time logic', debrief: 'The best plan is 2 reps in Mumbai, 5 in Uttar Pradesh and 1 in Kerala: INR 58 crore. Uttar Pradesh looks weak one rep at a time, but five reps there earn INR 29 crore. The even split of three, three and two earns 51. Giving each next rep to the biggest next gain puts four in Mumbai and four in Kerala, skips Uttar Pradesh and earns only 52.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Using DP in practice', bloom: 'L5',
        brief: 'Four questions from the sales leadership.',
        start: { insight: 50, risk: 50, value: 50 },
        kpis: [{ key: 'insight', label: 'Insight', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'value', label: 'Value index' }],
        rounds: [
          { title: 'Where do the curves come from?', text: 'The CFO doubts the return curves.', options: [
            { t: 'Estimate them from past territory data and pilot results, and test a range', fx: { insight: 10, risk: -8 }, note: 'The answer is only as good as the curves.' },
            { t: 'Use the sales heads\' guesses as given', fx: { risk: 10 }, note: 'Biased inputs give biased plans.' }] },
          { title: 'Two more reps next year', text: 'HR may add two reps.', options: [
            { t: 'Read the answer from the same DP table for N = 10', fx: { insight: 10, value: 6 }, note: 'DP solves every state at once.' },
            { t: 'Add them to the biggest territory', fx: { value: -6 }, note: 'Ignores the curves.' }] },
          { title: 'A fourth territory', text: 'Gujarat is opening.', options: [
            { t: 'Add one more stage and re-solve', fx: { insight: 8 }, note: 'DP grows one stage at a time.' },
            { t: 'Take reps from Kerala by rule of thumb', fx: { value: -4 }, note: 'May lose sales.' }] },
          { title: 'Morale', text: 'Kerala reps fear cuts.', options: [
            { t: 'Explain the model and phase moves over two quarters', fx: { risk: -6, value: 4 }, note: 'People matter in the rollout.' },
            { t: 'Move them overnight', fx: { risk: 10 }, note: 'Attrition risk.' }] }],
        score: (s) => 0.4 * Math.min(100, s.insight) + 0.3 * (100 - s.risk) + 0.3 * Math.min(100, s.value),
        summary: (s) => 'Insight ' + s.insight + '%, risk ' + s.risk + '%, value ' + s.value + '.',
        debriefTitle: 'DP answers a family of questions', debrief: 'One backward pass gives the best plan for every number of reps. Good inputs and a careful rollout make it work.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your curves, your reps', minutes: 8, bloom: 'L5', panel: 'Reps per territory', goal: 'max', floorRatio: 0.7, metricName: 'annual sales (INR crore)', metricDp: 1,
      brief: 'Your team code changes the return curves, and the market that needs critical mass may be a different one. Find the best allocation in 8 minutes.',
      controls, model,
      setup: (r) => { const sc = () => 0.7 + r() * 0.6, o = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [0, 2, 1], [1, 2, 0], [2, 0, 1]][Math.floor(r() * 6)]; const tab = o.map(i => { const k = sc(); return BASE.tab[i].map(x => +(x * k).toFixed(1)); }); return { N: 8, tab, note: 'Look for critical mass before you spread reps thin.' }; },
      debrief: 'Compare whole blocks of reps, not just the next rep. That is what the DP recursion does.' },
    reflect: { title: 'Stages and states', prompts: ['What allocation did you choose in Mission 2, and why did Uttar Pradesh get more reps than its first rep suggests?', 'Write the DP recursion for this problem in your own words.', 'Name a decision in your field that happens in stages. What would the state be?'],
      rubric: [['Concepts', 'Correct stage, state and recursion', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Replacement Model.' }
  });
})();
