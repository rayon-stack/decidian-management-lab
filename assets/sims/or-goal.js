// @page or-goal or/goal-programming Goal Programming
(function () {
  const controls = [
    { id: 'x', label: 'Basic T-shirts (thousand a week)', min: 0, max: 50, step: 2, value: 20, grid: 26 },
    { id: 'y', label: 'Polo shirts (thousand a week)', min: 0, max: 40, step: 2, value: 30, grid: 21 }];
  function model(v, c) {
    const profit = c.px * v.x + c.py * v.y, hours = c.hx * v.x + c.hy * v.y;
    const pS = Math.max(0, c.P - profit), ot = Math.max(0, hours - c.L), idle = Math.max(0, c.L - hours), eS = Math.max(0, c.E - v.x);
    const D = c.w[0] * pS + c.w[1] * ot + c.w[2] * idle + c.w[3] * eS;
    const ok = v.x + v.y <= c.cut;
    return { metric: Math.max(0, 100 - D), valid: ok,
      kpis: [['Goal attainment index', Math.max(0, 100 - D).toFixed(0) + ' / 100'], ['Profit (INR lakh)', profit.toFixed(0) + ' vs goal ' + c.P], ['Labour hours (hundred)', hours.toFixed(0) + ' vs goal ' + c.L], ['Export T-shirts (thousand)', v.x + ' vs order ' + c.E]],
      chart: { type: 'bar', labels: ['Profit shortfall', 'Overtime', 'Idle hours', 'Export shortfall'], y: 'weighted penalty points', series: [{ name: 'Penalty', data: [c.w[0] * pS, c.w[1] * ot, c.w[2] * idle, c.w[3] * eS].map(z => +z.toFixed(1)) }] },
      note: (ok ? '' : '<b style="color:var(--coral)">Cutting capacity is only ' + c.cut + ' thousand pieces a week. This plan is not possible.</b> ') + 'Penalty weights per unit missed: profit ' + c.w[0] + ' per lakh, overtime ' + c.w[1] + ' and idle time ' + c.w[2] + ' per hundred hours, export shortfall ' + c.w[3] + ' per thousand. Margins INR ' + c.px + ' and ' + c.py + ' lakh per thousand pieces; hours ' + c.hx + ' and ' + c.hy + ' hundred per thousand. ' + c.note };
  }
  const BASE = { px: 4, py: 7, hx: 2, hy: 4, P: 270, L: 140, E: 30, cut: 52, w: [2, 1, 2, 4], note: 'Case: a Tiruppur knitwear exporter. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-goal', course: 'OR', courseKey: 'or', module: 'M1', co: '', icon: '🎯', bloom: 'L3 to L5', minutes: 35,
    title: 'Goal Programming', tagline: 'Balance profit, full employment and an export order when you cannot hit every target at once.',
    concept: {
      idea: { title: 'Real managers chase several goals, not one.', html: `<p class="muted">Linear programming maximises one objective. Firms usually have several targets: a profit goal, stable jobs, an export commitment, a pollution limit. <b style="color:var(--ink)">Goal programming</b> turns each target into a soft constraint with two <b style="color:var(--ink)">deviation variables</b>: d⁻ for falling short and d⁺ for going over.</p>
        <p class="muted" style="margin-top:12px">The model then minimises the weighted sum of the deviations you dislike. Missing profit is bad; going over profit is fine, so only d⁻ is penalised. For labour, both overtime (d⁺) and idle time (d⁻) cost money. In <b style="color:var(--ink)">pre-emptive</b> goal programming, higher priorities are met first. In <b style="color:var(--ink)">weighted</b> goal programming, weights set the trade-off. Hard limits such as machine capacity stay as normal constraints.</p>` },
      formula: { kicker: 'Weighted goal programming', f: 'Goal i:  aᵢx + dᵢ⁻ - dᵢ⁺ = Targetᵢ\nMinimise  Σ wᵢ⁻ dᵢ⁻ + wᵢ⁺ dᵢ⁺\nHard constraints stay as  ≤  or  ≥', note: 'Penalise only the direction you do not want.' },
      terms: [['Goal', 'a target that may be missed at a cost'], ['Deviation variable', 'how far a goal is missed or exceeded'], ['Underachievement d⁻', 'falling short of the target'], ['Overachievement d⁺', 'going over the target'], ['Pre-emptive priority', 'meet goal 1 fully before looking at goal 2']],
      cases: [['Garment exporters', 'Tiruppur units balance buyer orders, wages and margins every season.'],
        ['Hospital rosters', 'Cover every shift while keeping nurses\' preferred hours.'],
        ['Public budgets', 'Governments weigh growth, deficit and welfare goals.'],
        ['Media planning', 'Reach, frequency and budget goals in one model.'],
        ['Charnes and Cooper (1961)', 'Introduced goal programming.'],
        ['Power planning', 'Cost, emissions and reliability goals for India\'s grid.']],
      sources: 'Taha, Operations Research: An Introduction, goal programming; J. K. Sharma, Operations Research: Theory and Applications, goal programming; Carter, Price and Rabadi, Operations Research: A Practical Approach'
    },
    quiz: [
      { q: 'For a profit goal, which deviation should be penalised?', o: ['Only the shortfall d⁻', 'Only the excess d⁺', 'Both equally', 'Neither'], a: 0 },
      { q: 'Machine capacity that can never be exceeded should be...', o: ['A hard constraint', 'A goal with a small weight', 'Left out', 'Added to the objective'], a: 0 },
      { q: 'In pre-emptive goal programming, a priority 2 goal is considered...', o: ['Only after priority 1 is as good as it can be', 'Before priority 1', 'At the same time with equal weight', 'Never'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Goal or hard limit?', bloom: 'L2', pick: 10, panel: 'How should this enter the model?',
        brief: 'Classify each requirement of the knitwear exporter.',
        buckets: [{ id: 'h', label: 'Hard constraint' }, { id: 'g', label: 'Goal (soft target)' }],
        items: [{ t: 'Cutting tables can handle 52 thousand pieces a week', b: 'h', why: 'Physical limit.' },
          { t: 'Earn at least INR 270 lakh a week', b: 'g', why: 'A target the owner wants but may miss.' },
          { t: 'Keep the 140 hundred labour hours busy', b: 'g', why: 'Both idle time and overtime cost.' },
          { t: 'Ship the 30 thousand T-shirts promised to a European buyer', b: 'g', why: 'Missing it costs penalties and goodwill.' },
          { t: 'Yarn stock cannot go below zero', b: 'h', why: 'Physical fact.' },
          { t: 'Hold dyeing effluent within the pollution board limit', b: 'h', why: 'A legal limit, not a wish.' },
          { t: 'Keep overtime under 10% if possible', b: 'g', why: 'Preference with a cost.' },
          { t: 'Grow polo sales to build the brand', b: 'g', why: 'Strategic aim.' },
          { t: 'The factory runs at most six days a week', b: 'h', why: 'Law and shift pattern.' },
          { t: 'Reach 25% women supervisors', b: 'g', why: 'Policy target.' },
          { t: 'Sewing machines available: 400', b: 'h', why: 'Physical limit.' },
          { t: 'Keep the cash buffer near one month of wages', b: 'g', why: 'Soft financial target.' }],
        debriefTitle: 'Limits stay hard, wishes become goals', debrief: 'Physical and legal limits are hard constraints. Business targets become goals with deviation variables and weights.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Plan the weekly mix', bloom: 'L4', panel: 'Weekly production plan', goal: 'max', floorRatio: 0, floor: 0, metricName: 'goal attainment index', metricDp: 0,
        brief: 'The owner wants profit of INR 270 lakh, full use of 140 hundred labour hours and the 30 thousand T-shirt export order. Polos earn more per piece, so the sales head wants to push polos. Choose the mix that best meets all three goals.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Meet the heavy goals, accept a small miss on the light one', debrief: 'The best plan is 30 thousand T-shirts and 22 thousand polos. The export order is met exactly, profit reaches INR 274 lakh, and the cost is 8 hundred hours of overtime, the lightest penalty. Pushing polos earns more but cuts T-shirts below the export order, which carries the heaviest weight.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Setting the weights', bloom: 'L5',
        brief: 'Weights decide the answer. Four questions from the board.',
        start: { fit: 50, trust: 50, value: 50 },
        kpis: [{ key: 'fit', label: 'Fit with strategy', suffix: '%' }, { key: 'trust', label: 'Stakeholder trust', suffix: '%' }, { key: 'value', label: 'Value index' }],
        rounds: [
          { title: 'Where do weights come from?', text: 'The owner asks how you chose the weights.', options: [
            { t: 'Tie each weight to a real cost: overtime premium, buyer penalty, lost margin', fx: { fit: 10, trust: 10 }, note: 'Weights you can defend.' },
            { t: 'Set them all to 1 to stay neutral', fx: { fit: -8 }, note: 'Equal weights on different units mean nothing.' }] },
          { title: 'Union talks', text: 'The union asks for no idle time at all.', options: [
            { t: 'Make full employment priority 1 and re-solve to show the profit cost', fx: { trust: 12, value: -2 }, note: 'Pre-emptive priority makes the trade-off visible.' },
            { t: 'Ignore it; profit comes first', fx: { trust: -12 }, note: 'Labour peace has value.' }] },
          { title: 'Buyer raises the order', text: 'The buyer asks for 36 thousand T-shirts.', options: [
            { t: 'Re-solve with the new target before agreeing', fx: { value: 8, fit: 6 }, note: 'See what it does to profit and hours first.' },
            { t: 'Agree at once', fx: { value: -6 }, note: 'You may break the cutting limit.' }] },
          { title: 'Reporting', text: 'The board wants one number.', options: [
            { t: 'Show each goal and its miss, not just one index', fx: { trust: 8, fit: 6 }, note: 'Goals are separate for a reason.' },
            { t: 'Report only profit', fx: { fit: -6 }, note: 'Hides the other goals.' }] }],
        score: (s) => 0.35 * Math.min(100, s.fit) + 0.35 * Math.min(100, s.trust) + 0.3 * Math.min(100, s.value),
        summary: (s) => 'Fit ' + s.fit + '%, trust ' + s.trust + '%, value ' + s.value + '.',
        debriefTitle: 'Weights are management choices', debrief: 'Goal programming makes value judgements explicit. Link weights to real costs and show the trade-offs.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your targets, your weights', minutes: 8, bloom: 'L5', panel: 'Weekly production plan', goal: 'max', floorRatio: 0, floor: 0, metricName: 'goal attainment index', metricDp: 0,
      brief: 'Your team code changes margins, targets and weights. Find the best mix in 8 minutes.',
      controls, model,
      setup: (r) => ({ px: Math.round(3 + r() * 3), py: Math.round(6 + r() * 3), hx: 2, hy: Math.round(3 + r() * 2), P: Math.round(230 + r() * 70), L: Math.round(120 + r() * 40), E: 20 + 2 * Math.round(r() * 8), cut: 50 + 2 * Math.round(r() * 3), w: [Math.round(1 + r() * 3), 1, Math.round(1 + r() * 2), Math.round(2 + r() * 3)], note: 'Find where the heavy goals are met first.' }),
      debrief: 'Meet the goals with the heaviest weights first, then use what is left to reduce the lighter misses.' },
    reflect: { title: 'More than one target', prompts: ['What mix did you choose in Mission 2, and which goal did you let slip?', 'How would the answer change if idle time carried a weight of 5?', 'Pick an organisation you know with three competing targets. Write them as goals with deviation variables.'],
      rubric: [['Concepts', 'Correct goals, deviations and weights', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: the Transportation Problem.' }
  });
})();
