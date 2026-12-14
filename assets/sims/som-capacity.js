// @page som-capacity som/capacity-decision-trees Capacity and Decision Trees
(function () {
  const controls = [
    { id: 'plan', label: 'Capacity plan', options: [['large', 'Build a large facility now'], ['small', 'Build a small facility now and stay small'], ['smallx', 'Build small now; expand in year 2 only if demand is high'], ['study', 'Pay for a market study first, then build large if it says high, small (with the expand option) if low']], value: 'large' },
    { id: 'p', label: 'Your belief: chance that demand will be high (%)', min: 20, max: 80, step: 5, value: 70 }];
  // values are 10-year present values in INR crore
  function branch(plan, c, pH) {
    const pL = 1 - pH;
    const large = pH * c.LH + pL * c.LL - c.Lcost;
    const small = pH * c.SH + pL * c.SL - c.Scost;
    const smallx = pH * Math.max(c.SH, c.XH - c.Xcost) + pL * c.SL - c.Scost;
    if (plan === 'large') return large; if (plan === 'small') return small; if (plan === 'smallx') return smallx;
    // study: P(signal high | high) = acc, P(signal high | low) = 1 - acc
    const a = c.acc, sH = pH * a + pL * (1 - a), pHgH = pH * a / sH, pHgL = pH * (1 - a) / (1 - sH);
    const bestIf = (q) => Math.max(q * c.LH + (1 - q) * c.LL - c.Lcost, q * Math.max(c.SH, c.XH - c.Xcost) + (1 - q) * c.SL - c.Scost);
    return sH * bestIf(pHgH) + (1 - sH) * bestIf(pHgL) - c.study;
  }
  function model(v, c) {
    const truth = branch(v.plan, c, c.pTrue);                                    // scored on the true probability, not the belief
    const believed = branch(v.plan, c, v.p / 100);
    const plans = ['large', 'small', 'smallx', 'study'], names = ['Large now', 'Small', 'Small + expand', 'Study first'];
    return { metric: truth, kpis: [['Expected value (INR crore, true odds)', truth.toFixed(1)], ['Expected value at your belief', believed.toFixed(1)], ['Value of the expansion option', (branch('smallx', c, c.pTrue) - branch('small', c, c.pTrue)).toFixed(1) + ' crore'], ['Value of the study (net of its cost)', (branch('study', c, c.pTrue) - Math.max(...['large', 'small', 'smallx'].map(p => branch(p, c, c.pTrue)))).toFixed(1) + ' crore']],
      chart: { type: 'bar', labels: names, y: 'INR crore', series: [{ name: 'Expected value at your belief', data: plans.map(p => +branch(p, c, v.p / 100).toFixed(1)) }] },
      note: 'Payoffs (present value, INR crore): Large: high ' + c.LH + ', low ' + c.LL + ', cost ' + c.Lcost + '. Small: high ' + c.SH + ', low ' + c.SL + ', cost ' + c.Scost + '. Expansion: high ' + c.XH + ' for an extra ' + c.Xcost + '. Study cost ' + c.study + ', accuracy ' + Math.round(c.acc * 100) + '%. ' + c.note };
  }
  const BASE = { LH: 330, LL: 95, Lcost: 140, SH: 150, SL: 105, Scost: 70, XH: 245, Xcost: 60, study: 4, acc: 0.85, pTrue: 0.4, note: 'Case: an agri-logistics firm plans a cold storage and grading centre for onions and grapes near Nashik. Analysts disagree on demand. Your score uses the true chance of high demand, 40 percent, which past data supports; the founder believes 70 percent.' };

  SIMKIT.run({
    id: 'som-capacity', course: 'SOM', courseKey: 'som', module: 'M2', co: '', icon: '🌳', bloom: 'L3 to L5', minutes: 45,
    title: 'Capacity and Decision Trees', tagline: 'Build big, build small, keep an option to expand, or buy information first? Value each path with a decision tree.',
    concept: {
      idea: { title: 'Capacity decisions are bets on uncertain demand.', html: `<p class="muted"><b style="color:var(--ink)">Capacity planning</b> asks how much capacity to build, when, and of what type. Building big gains <b style="color:var(--ink)">economies of scale</b> but risks idle capacity if demand is low. Building small is safer but may lose sales. A <b style="color:var(--ink)">decision tree</b> lays out decisions (squares), chance events (circles) and payoffs, then works backwards to find the plan with the highest <b style="color:var(--ink)">expected monetary value (EMV)</b>.</p>
        <p class="muted" style="margin-top:12px">Two ideas often change the answer. An <b style="color:var(--ink)">option to expand later</b> lets you start small and grow if demand proves high, which is a real option. <b style="color:var(--ink)">Information</b>, such as a market study, is worth buying only if it could change your decision; its value is the gain in EMV, minus its cost. Beware of <b style="color:var(--ink)">optimism bias</b>: decisions based on hopeful probabilities often build too much.</p>` },
      formula: { kicker: 'Expected monetary value', f: 'EMV of a chance node = Σ (Probability × Payoff)\nValue of information = EMV with the study - EMV without it', note: 'Roll back from the end of the tree: at a decision node pick the best branch, at a chance node take the expected value.' },
      terms: [['Decision node', 'a point where you choose (square)'], ['Chance node', 'a point where uncertainty resolves (circle)'], ['EMV', 'probability-weighted average payoff'], ['Real option', 'the right, not the duty, to act later, such as expanding'], ['Capacity cushion', 'capacity held above expected demand']],
      cases: [['Cold chain in India', 'Cold storage capacity is unevenly spread, and investors weigh demand from crops, exports and quick commerce.'],
        ['Data centres', 'Operators build in phases on one campus so they can add halls as demand grows.'],
        ['Cement plants', 'Firms often build with space to add a second kiln line later.'],
        ['Airports', 'Modular terminals let operators add capacity as traffic grows.'],
        ['Pharma', 'Contract manufacturers expand when long-term contracts are signed.'],
        ['Optimism bias', 'Studies of large projects (Flyvbjerg) find demand forecasts are often too high.']],
      sources: 'Stevenson, Operations Management, strategic capacity planning and decision theory supplement; Krajewski et al., Operations Management, capacity chapter; Flyvbjerg on optimism bias',
      extra: [{ kicker: 'Capacity strategies', title: 'Lead, lag or match', cols: 3, items: [['Lead', 'Add capacity before demand: no lost sales, risk of idle cost'], ['Lag', 'Add after demand: high use, risk of lost sales'], ['Match', 'Add in small steps close to demand']] }]
    },
    quiz: [
      { q: '40 percent chance of 200, 60 percent chance of 50. EMV?', o: ['110', '125', '200', '50'], a: 0 },
      { q: 'When is a market study worth buying?', o: ['When it could change the decision and its value exceeds its cost', 'Always', 'Never', 'Only if it is free'], a: 0 },
      { q: 'Why is an option to expand valuable?', o: ['You invest more only if demand turns out high', 'It forces you to expand', 'It removes all risk', 'It lowers construction cost'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Lead, lag or match?', bloom: 'L2', pick: 10, panel: 'Which capacity strategy is described?',
        brief: 'Classify each capacity move as lead, lag or match.',
        buckets: [{ id: 'lead', label: 'Lead' }, { id: 'lag', label: 'Lag' }, { id: 'm', label: 'Match' }],
        items: [{ t: 'A metro rail line built before the suburbs fill up', b: 'lead', why: 'Ahead of demand.' },
          { t: 'A restaurant adds tables only after weeks of turning people away', b: 'lag', why: 'Behind demand.' },
          { t: 'A data centre adds one hall at a time as contracts are signed', b: 'm', why: 'Small steps close to demand.' },
          { t: 'A new airport built for 20 years of traffic', b: 'lead', why: 'Ahead.' },
          { t: 'A factory adds a shift after the backlog reaches three months', b: 'lag', why: 'Behind.' },
          { t: 'A cloud provider scales servers with traffic', b: 'm', why: 'Matching.' },
          { t: 'Building a large hospital wing before the population arrives', b: 'lead', why: 'Ahead.' },
          { t: 'A bank opens a branch only after an area has many customers', b: 'lag', why: 'Behind.' },
          { t: 'A warehouse leases extra space month by month', b: 'm', why: 'Matching.' },
          { t: 'A chip maker builds a fab years ahead of orders', b: 'lead', why: 'Ahead.' },
          { t: 'A college adds sections after admissions exceed seats', b: 'lag', why: 'Behind.' },
          { t: 'A bakery adds an oven when weekly orders pass a set level', b: 'm', why: 'Matching in steps.' }],
        debriefTitle: 'Timing is a strategy', debrief: 'Leading protects sales but risks idle capacity; lagging keeps utilisation high but loses customers; matching uses small steps.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Decide the Nashik centre', bloom: 'L5', panel: 'Your decision', goal: 'max', floorRatio: 0, floor: -20, metricName: 'expected value (INR crore, at the true odds)', metricDp: 1,
        brief: 'The founder believes demand will be high with 70 percent probability and wants to build large. Past data suggests 40 percent. Set your belief to see how each plan looks, then choose the plan. You are scored on the true odds.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Keep the option, and do not trust optimism', debrief: 'At a 70 percent belief, building large looks far better than building small. At the true 40 percent, large is the worst choice. Starting small with the option to expand beats it, and because the market study is cheap and accurate, studying first and then deciding is best of all. Optimism leads to overbuilding.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Building in phases', bloom: 'L5',
        brief: 'You chose to start small. Four decisions follow.',
        start: { value: 50, risk: 50, ready: 50 },
        kpis: [{ key: 'value', label: 'Value index' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'ready', label: 'Readiness to expand', suffix: '%' }],
        rounds: [
          { title: 'Design', text: 'The architect can design for future expansion now.', options: [
            { t: 'Buy extra land and design utilities for phase two now', fx: { ready: 18, value: 4 }, note: 'Keeping the option cheap to exercise raises its value.' },
            { t: 'Design only for today', fx: { ready: -12 }, note: 'Expansion later will cost far more.' }] },
          { title: 'Trigger', text: 'When will you expand?', options: [
            { t: 'Set a clear trigger: utilisation above 85 percent for two seasons', fx: { value: 8, risk: -6 }, note: 'Pre-agreed triggers prevent both panic and delay.' },
            { t: 'Decide when it feels right', fx: { risk: 8 }, note: 'Decisions get delayed or rushed.' }] },
          { title: 'Interim capacity', text: 'Demand spikes before expansion is ready.', options: [
            { t: 'Rent capacity from a nearby cold store', fx: { value: 6 }, note: 'Flexible interim capacity bridges the gap.' },
            { t: 'Turn customers away', fx: { value: -8 }, note: 'They may not come back.' }] },
          { title: 'Learning', text: 'Actual demand data is coming in.', options: [
            { t: 'Update the probability estimates every season', fx: { value: 6, risk: -4 }, note: 'Revise beliefs as evidence arrives.' },
            { t: 'Stick to the original plan', fx: { risk: 6 }, note: 'You ignore new information.' }] }],
        score: (s) => 0.4 * Math.min(100, s.value) + 0.3 * (100 - s.risk) + 0.3 * Math.min(100, s.ready),
        summary: (s) => 'Value ' + s.value + ', risk ' + s.risk + '%, readiness ' + s.ready + '%.',
        debriefTitle: 'Options need preparation', debrief: 'Prepare the option, set triggers, bridge with flexible capacity and update beliefs as data arrives.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your project, your odds', minutes: 10, bloom: 'L5', panel: 'Your decision', goal: 'max', floorRatio: 0, floor: -20, metricName: 'expected value (INR crore, at the true odds)', metricDp: 1,
      brief: 'Your team code changes payoffs, costs, the study\'s accuracy and the true odds (shown in the note). Choose the best plan within 10 minutes.',
      controls, model,
      setup: (r) => { const pTrue = +(0.25 + r() * 0.5).toFixed(2); return { LH: Math.round(260 + r() * 140), LL: Math.round(60 + r() * 60), Lcost: Math.round(110 + r() * 60), SH: Math.round(120 + r() * 60), SL: Math.round(80 + r() * 40), Scost: Math.round(50 + r() * 35), XH: Math.round(190 + r() * 90), Xcost: Math.round(40 + r() * 50), study: Math.round(2 + r() * 8), acc: +(0.6 + r() * 0.35).toFixed(2), pTrue, note: 'True chance of high demand: ' + Math.round(pTrue * 100) + '%. Set your belief to it.' }; },
      debrief: 'With honest probabilities, rolling back the tree shows whether to lead, wait or keep an option. Information pays only if it can change the choice.' },
    reflect: { title: 'How big should you build?', prompts: ['Which plan won in Mission 2, and how did your belief change the picture?', 'Explain why the option to expand has value.', 'Pick a capacity decision you have seen (a new college hostel, a metro line, a shop extension). Sketch a simple decision tree for it.'],
      rubric: [['Concepts', 'Correct EMV, options and value of information', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear tree for a real decision', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Location Break-even compares sites.' }
  });
})();
