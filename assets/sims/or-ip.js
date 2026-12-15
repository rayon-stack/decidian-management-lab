// @page or-ip or/capital-budgeting-integer Capital Budgeting (Integer)
(function () {
  // [key, title, description, cost INR crore, NPV INR crore]
  const P = [['A', 'Cardiac cath lab', 'New interventional cardiology unit', 18, 14], ['B', 'Cath lab team training', 'Needs the cath lab (B ≤ A)', 4, 6],
    ['C', 'MRI machine', 'Shares the one radiology room with the CT upgrade (C + D ≤ 1)', 16, 11], ['D', 'CT scanner upgrade', 'Shares the radiology room with the MRI', 12, 8],
    ['E', 'Solar rooftop', 'Cuts power bills for 25 years', 8, 5], ['F', 'Hospital information system', 'Digital records and billing', 14, 9],
    ['G', 'Telemedicine for district clinics', 'Needs the information system (G ≤ F)', 6, 5], ['H', 'Pharmacy automation', 'Robotic dispensing', 10, 6]];
  const items0 = P.map(p => ({ k: p[0], t: p[0] + '. ' + p[1], d: p[2] + ' · NPV INR ' + p[4] + ' crore', cost: p[3], npv: p[4] }));
  function model(sel, items) {
    const has = (k) => sel[items.findIndex(x => x.k === k)] === 1;
    const broken = [];
    if (has('B') && !has('A')) broken.push('training without the cath lab');
    if (has('G') && !has('F')) broken.push('telemedicine without the information system');
    if (has('C') && has('D')) broken.push('MRI and CT both need the one radiology room');
    const npv = items.reduce((a, x, i) => a + sel[i] * x.npv, 0);
    return { metric: npv, valid: broken.length === 0,
      kpis: [['Total NPV (INR crore)', npv.toFixed(1)], ['Rules broken', broken.length ? broken.join('; ') : 'none']],
      note: broken.length ? '<b style="color:var(--coral)">This portfolio breaks a rule: ' + broken.join('; ') + '.</b>' : 'Budget INR 50 crore. Projects are all-or-nothing (0 or 1), so this is an integer program. Numbers are simplified for teaching.' };
  }

  SIMKIT.run({
    id: 'or-ip', course: 'OR', courseKey: 'or', module: 'M3', co: '', icon: '🧱', bloom: 'L3 to L5', minutes: 40,
    title: 'Capital Budgeting (Integer)', tagline: 'Choose whole projects for a hospital chain within a fixed budget, respecting dependencies and either-or choices.',
    concept: {
      idea: { title: 'When decisions are yes or no, LP is not enough.', html: `<p class="muted"><b style="color:var(--ink)">Integer programming (IP)</b> is LP where some variables must be whole numbers. In <b style="color:var(--ink)">binary (0-1) programming</b>, each variable is a yes-or-no decision: build the project or not. Capital budgeting, facility opening and scheduling are classic examples.</p>
        <p class="muted" style="margin-top:12px">Binary variables make logical rules easy to write. "B needs A" becomes B ≤ A. "Only one of C and D" becomes C + D ≤ 1. "At least two of three" becomes x + y + z ≥ 2. Picking projects by the best NPV per rupee (a greedy rule) often fails because whole projects do not fit the budget neatly. Solvers use <b style="color:var(--ink)">branch and bound</b> to search efficiently.</p>` },
      formula: { kicker: 'Binary capital budgeting', f: 'Maximise Σ NPVᵢ xᵢ   subject to  Σ Costᵢ xᵢ ≤ Budget,   xᵢ ∈ {0, 1}\nB ≤ A (dependency);  C + D ≤ 1 (either-or)', note: 'Rounding an LP answer can be infeasible or far from the integer optimum.' },
      terms: [['Integer program', 'an LP with whole-number variables'], ['Binary variable', 'takes only 0 or 1'], ['Contingent project', 'can be done only if another is done'], ['Mutually exclusive', 'at most one of a set'], ['Branch and bound', 'a search method for integer programs']],
      cases: [['Hospital chains', 'Indian hospital groups choose among equipment and expansion projects each year.'],
        ['Railways', 'Project selection for new lines and doubling under budget limits.'],
        ['IT portfolios', 'Firms choose which software projects to fund.'],
        ['Airlines', 'Crew pairing uses huge 0-1 models.'],
        ['Land and Doig (1960)', 'Introduced branch and bound for integer programs.'],
        ['Knapsack problem', 'The simplest IP: pack the most value within a weight limit.']],
      sources: 'Taha, Operations Research: An Introduction, integer programming; Hillier and Lieberman; Brealey, Myers and Allen on capital rationing',
      extra: [{ kicker: 'Logical rules with binary variables', title: 'Common forms', cols: 2, items: [['If A then B', 'A ≤ B'], ['At most one', 'x + y + z ≤ 1'], ['Exactly one', 'x + y + z = 1'], ['At least k', 'Σ x ≥ k']] }]
    },
    quiz: [
      { q: 'Project B can be done only if A is done. The constraint is...', o: ['B ≤ A', 'A ≤ B', 'A + B ≤ 1', 'A + B = 2'], a: 0 },
      { q: 'Why can picking projects by NPV per rupee fail?', o: ['Whole projects may not fill the budget well', 'NPV is always wrong', 'Ratios are not allowed', 'It always works'], a: 0 },
      { q: 'At most one of projects X, Y and Z may be chosen:', o: ['X + Y + Z ≤ 1', 'X + Y + Z ≥ 1', 'X = Y = Z', 'X ≤ Y ≤ Z'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Write the rule', bloom: 'L2', pick: 10, panel: 'Which constraint type is this?',
        brief: 'Classify each business rule by the kind of binary constraint it needs.',
        buckets: [{ id: 'd', label: 'Dependency (B ≤ A)' }, { id: 'x', label: 'Either-or (A + B ≤ 1)' }, { id: 'k', label: 'At least k' }, { id: 'b', label: 'Budget or capacity' }],
        items: [{ t: 'Telemedicine needs the information system', b: 'd', why: 'Contingent.' },
          { t: 'Build the plant in Pune or in Chennai, not both', b: 'x', why: 'Mutually exclusive.' },
          { t: 'Total spend cannot exceed INR 50 crore', b: 'b', why: 'Budget.' },
          { t: 'Open at least two of four new clinics', b: 'k', why: 'Minimum count.' },
          { t: 'Training is useful only if the machine is bought', b: 'd', why: 'Contingent.' },
          { t: 'Choose one ERP vendor out of three', b: 'x', why: 'At most (here exactly) one.' },
          { t: 'Engineering staff hours are limited to 400', b: 'b', why: 'Capacity.' },
          { t: 'Fund at least one sustainability project', b: 'k', why: 'At least one.' },
          { t: 'The app needs the payment gateway', b: 'd', why: 'Contingent.' },
          { t: 'Only one project can use the single cleanroom', b: 'x', why: 'Shared resource.' },
          { t: 'At least three projects must be in Tier-2 cities', b: 'k', why: 'Policy rule.' },
          { t: 'Capex in year one cannot exceed INR 20 crore', b: 'b', why: 'Budget by period.' }],
        debriefTitle: 'Logic becomes algebra', debrief: 'Binary variables turn policy rules into simple linear constraints that a solver can handle.' },
      { type: 'allocate', level: 'Applied · Apply and Analyze', title: 'Fund the projects', bloom: 'L4', panel: 'Capital budget: INR 50 crore', budget: 50, unit: 'crore', costLabel: 'Cost INR', metricName: 'Total NPV (INR crore)', sharp: 4,
        brief: 'A hospital chain has INR 50 crore for new projects. The CFO wants to rank by NPV per rupee and fund from the top. Pick the portfolio with the highest total NPV that obeys the rules.',
        items: items0, model,
        debriefTitle: 'Rules and whole projects change the answer', debrief: 'The best portfolio is the cath lab with training, the information system with telemedicine, and solar: NPV INR 39 crore using all INR 50 crore. Leaving out the MRI looks odd, but it does not fit well with the rest. Ranking by NPV per rupee alone gives a lower total.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Beyond the numbers', bloom: 'L5',
        brief: 'The board reviews your portfolio. Four questions follow.',
        start: { value: 50, risk: 50, buyin: 50 },
        kpis: [{ key: 'value', label: 'Value index' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'buyin', label: 'Board support', suffix: '%' }],
        rounds: [
          { title: 'Uncertain NPVs', text: 'The MRI\'s NPV could be much higher if a new insurer contract is signed.', options: [
            { t: 'Run the model for each scenario and see how stable the choice is', fx: { value: 8, risk: -10 }, note: 'Sensitivity analysis matters for integer models too.' },
            { t: 'Use one point estimate', fx: { risk: 10 }, note: 'You hide the uncertainty.' }] },
          { title: 'Strategic project', text: 'The chairman wants telemedicine for district outreach regardless of NPV.', options: [
            { t: 'Add it as a must-do constraint and show its cost in lost NPV', fx: { buyin: 12, value: -2 }, note: 'Make strategic choices explicit and priced.' },
            { t: 'Ignore the request', fx: { buyin: -12 }, note: 'Models serve strategy, not the reverse.' }] },
          { title: 'Phasing', text: 'Some projects could start next year.', options: [
            { t: 'Build a two-year model with a budget per year', fx: { value: 10 }, note: 'Multi-period IP captures timing.' },
            { t: 'Treat it as one year', fx: { value: -4 }, note: 'You lose timing options.' }] },
          { title: 'Solver result', text: 'An analyst rounded an LP answer to get the portfolio.', options: [
            { t: 'Re-solve as a true 0-1 model', fx: { value: 8, risk: -6 }, note: 'Rounding is not optimal and may break rules.' },
            { t: 'Accept the rounded answer', fx: { risk: 8 }, note: 'It may be infeasible or poor.' }] }],
        score: (s) => 0.4 * Math.min(100, s.value) + 0.3 * (100 - s.risk) + 0.3 * Math.min(100, s.buyin),
        summary: (s) => 'Value ' + s.value + ', risk ' + s.risk + '%, support ' + s.buyin + '%.',
        debriefTitle: 'Models inform, people decide', debrief: 'Test scenarios, price strategic must-dos, model timing and always solve integer problems as integers.' }
    ],
    challenge: { type: 'allocate', level: 'Timed · Evaluate', title: 'Your hospital, your numbers', minutes: 8, bloom: 'L5', panel: 'Capital budget: INR 50 crore', budget: 50, unit: 'crore', costLabel: 'Cost INR', metricName: 'Total NPV (INR crore)', sharp: 4,
      brief: 'Your team code changes the costs and NPVs. The rules are the same. Choose within 8 minutes.',
      items: (r) => P.map(p => { const cost = Math.max(3, Math.round(p[3] * (0.7 + r() * 0.6))), npv = Math.max(2, Math.round(p[4] * (0.6 + r() * 0.8))); return { k: p[0], t: p[0] + '. ' + p[1], d: p[2] + ' · NPV INR ' + npv + ' crore', cost, npv }; }),
      model,
      debrief: 'Check the rules first, then look for combinations that use the budget fully with the highest total NPV.' },
    reflect: { title: 'All or nothing', prompts: ['Which projects did you fund in Mission 2, and why was the MRI left out?', 'Why does ranking by NPV per rupee fail when projects are indivisible?', 'Name a set of yes-or-no decisions in an organisation you know. Write two of its rules as binary constraints.'],
      rubric: [['Concepts', 'Correct binary constraints and IP logic', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: CPM and Route Builder, shared from other courses, then Markov chains.' }
  });
})();
