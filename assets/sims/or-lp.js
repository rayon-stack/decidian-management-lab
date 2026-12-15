// @page or-lp or/product-mix-lp Product Mix LP
(function () {
  const controls = [
    { id: 'x', label: 'Premium emulsion to make (thousand litres a week)', min: 0, max: 70, step: 1, value: 50, grid: 71 },
    { id: 'y', label: 'Economy distemper to make (thousand litres a week)', min: 0, max: 70, step: 1, value: 0, grid: 71 }];
  const controlsCh = controls.map(c => ({ ...c, value: 20 }));
  // constraints: [label, a (per x), b (per y), capacity, unit]
  function model(v, c) {
    const use = c.cons.map(k => k[1] * v.x + k[2] * v.y);
    const over = c.cons.map((k, i) => use[i] - k[3]).map(d => Math.max(0, d));
    const valid = over.every(d => d < 1e-9);
    const profit = c.px * v.x + c.py * v.y;
    return { metric: profit, valid,
      kpis: [['Weekly contribution (INR lakh)', (profit / 100).toFixed(2)], ['Plan', v.x + ' emulsion, ' + v.y + ' distemper'],
        ['Binding constraints', c.cons.filter((k, i) => Math.abs(use[i] - k[3]) < 1e-9).map(k => k[0]).join(', ') || 'none'],
        ['Feasible?', valid ? 'Yes' : 'No: ' + c.cons.filter((k, i) => over[i] > 0).map(k => k[0]).join(', ') + ' over capacity']],
      chart: { type: 'bar', horizontal: true, labels: c.cons.map(k => k[0]), x: 'Share of capacity used (%)', series: [{ name: 'Used', data: use.map((u, i) => +(100 * u / c.cons[i][3]).toFixed(0)) }] },
      note: 'Contribution: INR ' + c.px + ' thousand per thousand litres of emulsion, INR ' + c.py + ' thousand of distemper. Limits: ' + c.cons.map(k => k[0] + ' ' + k[1] + 'x + ' + k[2] + 'y ≤ ' + k[3] + ' ' + k[4]).join('; ') + '. ' + c.note };
  }
  const BASE = { px: 12, py: 8, cons: [['Mixing', 2, 1, 100, 'hours'], ['Filling line', 1, 1, 70, 'hours'], ['Titanium dioxide', 3, 2, 180, 'tonnes'], ['Distemper demand', 0, 1, 60, 'thousand litres']],
    note: 'Case: a decorative paint plant in India makes two products on shared mixers and one filling line. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-lp', course: 'OR', courseKey: 'or', module: 'M1', co: '', icon: '📐', bloom: 'L3 to L4', minutes: 40,
    title: 'Product Mix LP', tagline: 'Choose how much of each paint to make so weekly contribution is highest within mixing, filling, material and demand limits.',
    concept: {
      idea: { title: 'The best plan sits on a corner of the feasible region.', html: `<p class="muted"><b style="color:var(--ink)">Linear programming (LP)</b> finds the best value of a linear objective, such as profit, subject to linear constraints, such as machine hours and materials. The plans that satisfy every constraint form the <b style="color:var(--ink)">feasible region</b>. With two products you can draw it on a graph.</p>
        <p class="muted" style="margin-top:12px">The optimum is always at a <b style="color:var(--ink)">corner point</b> of the region (or along an edge if two corners tie). This is why a good plan rarely makes only the highest-margin product: that product uses the scarce resource heavily. The constraints that are fully used at the optimum are <b style="color:var(--ink)">binding</b>; the rest have <b style="color:var(--ink)">slack</b>. Software uses the <b style="color:var(--ink)">simplex method</b> to walk from corner to corner for problems with thousands of variables.</p>` },
      formula: { kicker: 'LP model', f: 'Maximise Z = 12x + 8y\nsubject to  2x + y ≤ 100,  x + y ≤ 70,  3x + 2y ≤ 180,  y ≤ 60,  x, y ≥ 0', note: 'Check each corner point of the feasible region; the highest Z wins.' },
      terms: [['Decision variable', 'what you choose, here x and y'], ['Objective function', 'what you maximise or minimise'], ['Constraint', 'a limit on resources or demand'], ['Binding constraint', 'fully used at the optimum'], ['Slack', 'unused capacity of a constraint']],
      cases: [['Paint and coatings', 'Indian paint makers plan product mix across shared mixing and filling lines.'],
        ['Refineries', 'Refiners such as Indian Oil use LP models to choose crude mixes and product slates.'],
        ['Animal feed', 'Feed makers use LP to meet nutrient needs at least cost.'],
        ['Airlines', 'Crew and fleet planning use large linear and integer programs.'],
        ['Dantzig', 'George Dantzig developed the simplex method in 1947.'],
        ['Kantorovich', 'Leonid Kantorovich used LP ideas for production planning in 1939 and later won the Nobel Prize.']],
      sources: 'Taha, Operations Research: An Introduction; Hillier and Lieberman, Introduction to Operations Research; Vohra, Operations Research',
      extra: [{ kicker: 'Graphical method', title: 'Four steps', cols: 2, items: [['1. Plot each constraint', 'Draw it as a line and shade the allowed side'], ['2. Find the feasible region', 'The area allowed by all constraints'], ['3. List the corner points', 'Solve pairs of lines'], ['4. Evaluate Z at each corner', 'Pick the best']] }]
    },
    quiz: [
      { q: 'Max Z = 3x + 2y. Corners: (0,0), (4,0), (2,3), (0,4). Optimum?', o: ['(2,3) with Z = 12', '(4,0) with Z = 12', '(0,4) with Z = 8', '(0,0)'], a: 0 },
      { q: 'A constraint that is not fully used at the optimum has...', o: ['Slack', 'A shadow price above zero', 'No effect on the region', 'An error'], a: 0 },
      { q: 'Where does an LP optimum always occur?', o: ['At a corner point of the feasible region', 'At the centre of the region', 'Outside the region', 'Where x = y'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Build the model', bloom: 'L2', pick: 10, panel: 'Which part of an LP model is this?',
        brief: 'Classify each statement about the paint plant as a decision variable, the objective, a constraint or a non-negativity condition.',
        buckets: [{ id: 'v', label: 'Decision variable' }, { id: 'o', label: 'Objective' }, { id: 'c', label: 'Constraint' }, { id: 'n', label: 'Non-negativity' }],
        items: [{ t: 'Thousand litres of emulsion made per week', b: 'v', why: 'The plant chooses it.' },
          { t: 'Maximise total weekly contribution', b: 'o', why: 'What we optimise.' },
          { t: 'Mixing hours used cannot exceed 100', b: 'c', why: 'A resource limit.' },
          { t: 'Production of distemper cannot be negative', b: 'n', why: 'x, y ≥ 0.' },
          { t: 'Thousand litres of distemper made per week', b: 'v', why: 'A choice.' },
          { t: 'Distemper sales are at most 60 thousand litres', b: 'c', why: 'A demand limit.' },
          { t: 'Minimise cost of raw materials', b: 'o', why: 'An objective for a cost model.' },
          { t: 'Titanium dioxide used cannot exceed 180 tonnes', b: 'c', why: 'Material limit.' },
          { t: 'Emulsion output must be zero or more', b: 'n', why: 'Non-negativity.' },
          { t: 'Filling line hours cannot exceed 70', b: 'c', why: 'Capacity.' },
          { t: 'Number of tins of each size to fill', b: 'v', why: 'Another possible decision.' },
          { t: 'Maximise market share', b: 'o', why: 'An objective, though harder to make linear.' }],
        debriefTitle: 'Model first, solve second', debrief: 'Every LP has variables, one objective, constraints and non-negativity. Getting the model right is most of the work.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Plan the week', bloom: 'L4', panel: 'Your production plan', goal: 'max', floorRatio: 0.8, metricName: 'weekly contribution (INR thousand)', metricDp: 0,
        brief: 'The sales head wants to fill the plant with premium emulsion because it earns the most per litre. Choose how much of each paint to make. An infeasible plan cannot be locked.',
        controls, setup: () => BASE, model,
        debriefTitle: 'The highest margin is not the best mix', debrief: 'Making only emulsion uses up the mixers at 50 thousand litres. The best corner is 30 emulsion and 40 distemper, where mixing and filling are both fully used. Contribution rises from INR 6.0 lakh to 6.8 lakh a week. Titanium dioxide and distemper demand have slack.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'LP in the real plant', bloom: 'L5',
        brief: 'The plan goes to the plant. Four issues come up.',
        start: { fit: 50, trust: 50, profit: 50 },
        kpis: [{ key: 'fit', label: 'Model realism', suffix: '%' }, { key: 'trust', label: 'Manager trust', suffix: '%' }, { key: 'profit', label: 'Profit index' }],
        rounds: [
          { title: 'Fractions', text: 'The model says 30.4 thousand litres, but batches are 2 thousand litres.', options: [
            { t: 'Round to whole batches and check feasibility, or use integer programming', fx: { fit: 10 }, note: 'Rounding can break constraints; integer models handle this properly.' },
            { t: 'Tell the plant to make 30.4 exactly', fx: { trust: -8 }, note: 'Plans must fit reality.' }] },
          { title: 'Data', text: 'Mixing hours per batch were estimated five years ago.', options: [
            { t: 'Re-measure the key coefficients before trusting the answer', fx: { fit: 12, profit: 4 }, note: 'An LP is only as good as its numbers.' },
            { t: 'Use the old numbers', fx: { fit: -10 }, note: 'Garbage in, garbage out.' }] },
          { title: 'Explaining it', text: 'The sales head is unhappy that emulsion is cut.', options: [
            { t: 'Show the graph: mixing hours, not margin per litre, decide the mix', fx: { trust: 14 }, note: 'Contribution per unit of the scarce resource is what matters.' },
            { t: 'Say "the model says so"', fx: { trust: -10 }, note: 'Black boxes lose support.' }] },
          { title: 'Change', text: 'Prices change every month.', options: [
            { t: 'Rerun the model monthly and track which constraints bind', fx: { profit: 10, fit: 4 }, note: 'Plans must follow the data.' },
            { t: 'Keep this mix for the year', fx: { profit: -8 }, note: 'The optimum moves when prices move.' }] }],
        score: (s) => 0.35 * Math.min(100, s.fit) + 0.3 * Math.min(100, s.trust) + 0.35 * Math.min(100, s.profit),
        summary: (s) => 'Realism ' + s.fit + '%, trust ' + s.trust + '%, profit index ' + s.profit + '.',
        debriefTitle: 'Models support decisions', debrief: 'Respect whole batches, check the data, explain the logic and rerun when conditions change.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Apply', title: 'Your plant, your numbers', minutes: 8, bloom: 'L4', panel: 'Your production plan', goal: 'max', floorRatio: 0.8, metricName: 'weekly contribution (INR thousand)', metricDp: 0,
      brief: 'Your team code changes the contributions and capacities. Find the best feasible plan within 8 minutes.',
      controls: controlsCh, model,
      setup: (r) => ({ px: Math.round(9 + r() * 7), py: Math.round(5 + r() * 5), cons: [['Mixing', 2, 1, Math.round(85 + r() * 30), 'hours'], ['Filling line', 1, 1, Math.round(55 + r() * 15), 'hours'], ['Titanium dioxide', 3, 2, Math.round(150 + r() * 40), 'tonnes'], ['Distemper demand', 0, 1, Math.round(40 + r() * 25), 'thousand litres']], note: 'Find the corner where the binding limits meet.' }),
      debrief: 'Solve pairs of binding constraints to find the corners, then compare contribution at each.' },
    reflect: { title: 'Corners and constraints', prompts: ['What plan did you choose in Mission 2, and which constraints were binding?', 'Why is making only the highest-margin product usually not optimal?', 'Name a decision in a business you know that could be written as an LP. What are its variables and constraints?'],
      rubric: [['Concepts', 'Correct use of objective, constraints and corner points', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real LP example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Shadow Price Desk asks which extra resource is worth buying.' }
  });
})();
