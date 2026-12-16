// @page me-transfer economics/transfer-pricing Transfer Pricing Between Divisions
(function () {
  const controls = [{ id: 't', label: 'Transfer price for pulp (INR thousand a tonne)', min: 10, max: 60, step: 1, value: 40, grid: 51 }];
  function model(v, c) {
    const qs = Math.min(c.cap, Math.max(0, (v.t - c.u0) / c.u1)), qd = Math.max(0, (c.A - c.d - v.t) / (2 * c.B)), Q = Math.min(qs, qd);
    const P = c.A - c.B * Q, rev = P * Q, dcost = c.d * Q, ucost = c.u0 * Q + c.u1 / 2 * Q * Q;
    const firm = rev - dcost - ucost, up = v.t * Q - ucost, down = rev - dcost - v.t * Q;
    const Qo = (c.A - c.d - c.u0) / (2 * c.B + c.u1), To = c.u0 + c.u1 * Qo;
    return { metric: firm / 10,
      kpis: [['Group profit (INR crore a year)', (firm / 10).toFixed(1)], ['Pulp traded (thousand tonnes)', Q.toFixed(1) + (qs < qd ? ' (pulp division limits it)' : ' (packaging division limits it)')], ['Pulp division / packaging division profit (INR crore)', (up / 10).toFixed(1) + ' / ' + (down / 10).toFixed(1)], ['Packaging price (INR thousand a tonne)', P.toFixed(1)]],
      chart: { type: 'bar', labels: ['Pulp division wants to sell', 'Packaging division wants to buy', 'Group-best quantity'], y: 'thousand tonnes', series: [{ name: 'Quantity', data: [+qs.toFixed(1), +qd.toFixed(1), +Qo.toFixed(1)] }] },
      note: 'Each division maximises its own profit at the transfer price. Pulp marginal cost = ' + c.u0 + ' + ' + c.u1 + ' × tonnes; packaging demand P = ' + c.A + ' - ' + c.B + ' × tonnes; packaging adds INR ' + c.d + ' thousand a tonne in conversion cost. There is no outside market for this grade of pulp. ' + c.note };
  }
  const BASE = { A: 100, B: 0.5, d: 20, u0: 10, u1: 0.2, cap: 120, note: 'Case: an Indian paper and packaging group. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-transfer', course: 'ME', courseKey: 'me', module: 'M3', co: '', icon: '🔁', bloom: 'L3 to L5', minutes: 35,
    title: 'Transfer Pricing Between Divisions', tagline: 'Set the internal price at which a pulp division sells to a packaging division so the whole group earns the most.',
    concept: {
      idea: { title: 'An internal price steers two divisions.', html: `<p class="muted">Large firms run divisions as profit centres. When one division sells to another, the <b style="color:var(--ink)">transfer price</b> sets each division's profit and, more importantly, how much each wants to produce and buy. A wrong transfer price makes divisions act against the group.</p>
        <p class="muted" style="margin-top:12px">Salvatore's rules: if there is <b style="color:var(--ink)">no outside market</b> for the intermediate product, set the transfer price equal to the producing division's <b style="color:var(--ink)">marginal cost</b> at the group's best output, where that marginal cost equals the buying division's net marginal revenue. If a <b style="color:var(--ink)">competitive outside market</b> exists, use the market price. Full-cost-plus-markup transfer prices are common but make the buying division buy too little: the problem of <b style="color:var(--ink)">double marginalisation</b>.</p>` },
      formula: { kicker: 'Transfer price with no outside market', f: 'Group best output Q*:  MCₚᵤₗₚ(Q*) = NMRₚₐ꜀ₖ(Q*) = MR - conversion cost\nTransfer price  T* = MCₚᵤₗₚ(Q*)\nWith a competitive outside market:  T* = market price', note: 'Each division then chooses Q* on its own.' },
      terms: [['Transfer price', 'internal price between divisions'], ['Profit centre', 'a division judged on its own profit'], ['Net marginal revenue', 'marginal revenue minus the buyer\'s own marginal cost'], ['Double marginalisation', 'a markup on a markup that cuts output'], ['Arm\'s length price', 'the price unrelated parties would agree; used by tax authorities']],
      cases: [['Paper and packaging', 'Integrated Indian groups move pulp and board between their own units.'],
        ['Steel to auto', 'Group steel makers supply group carmakers.'],
        ['Oil companies', 'Refining and marketing divisions trade at internal prices.'],
        ['Pharma', 'API units supply formulation units.'],
        ['Tax rules', 'India\'s transfer pricing rules require arm\'s length prices for cross-border group deals.'],
        ['Hirshleifer (1956)', 'Set out the economics of transfer pricing.']],
      sources: 'Salvatore, Managerial Economics: Principles and Worldwide Applications, Chapter 12 Pricing Practices (transfer pricing)'
    },
    quiz: [
      { q: 'With no outside market, the best transfer price equals...', o: ['The producing division\'s marginal cost at the group\'s best output', 'Full cost plus 20%', 'The final product price', 'Zero'], a: 0 },
      { q: 'If a competitive outside market for the input exists, the transfer price should be...', o: ['The market price', 'Average cost', 'Whatever the buyer wants', 'Twice marginal cost'], a: 0 },
      { q: 'A transfer price set too high leads the buying division to...', o: ['Buy and sell too little', 'Buy too much', 'Make no change', 'Raise group profit'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which rule applies?', bloom: 'L3', pick: 10, panel: 'Best transfer price rule',
        brief: 'Pick the transfer pricing rule for each situation.',
        buckets: [{ id: 'm', label: 'Marginal cost' }, { id: 'p', label: 'Market price' }, { id: 'x', label: 'A common but flawed rule' }],
        items: [{ t: 'A special pulp grade that no one else buys or sells', b: 'm', why: 'No outside market.' },
          { t: 'Steel coils traded actively on the open market', b: 'p', why: 'Competitive outside market.' },
          { t: 'Full cost plus 20% markup', b: 'x', why: 'Double marginalisation.' },
          { t: 'Custom engine part made only for the group\'s car', b: 'm', why: 'No outside market.' },
          { t: 'Crude oil moved from upstream to the refinery', b: 'p', why: 'Market price exists.' },
          { t: 'Whatever the stronger division head negotiates', b: 'x', why: 'Politics, not economics.' },
          { t: 'Electricity from a captive plant with grid sale allowed at a fixed tariff', b: 'p', why: 'An outside price exists.' },
          { t: 'Average historical cost from last year', b: 'x', why: 'Ignores the margin.' },
          { t: 'A patented API used only in-house', b: 'm', why: 'No outside market.' },
          { t: 'Wheat bought by a group flour mill from its farm unit', b: 'p', why: 'Market price exists.' },
          { t: 'Price set to shift profit to a low-tax country', b: 'x', why: 'Breaks arm\'s length rules.' },
          { t: 'Software built by a captive unit for group use only', b: 'm', why: 'No outside market.' }],
        debriefTitle: 'Market if there is one, marginal cost if not', debrief: 'Both rules make each division\'s self-interest match the group\'s. Cost-plus and negotiated prices usually do not.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the transfer price', bloom: 'L4', panel: 'Internal price for pulp', goal: 'max', floorRatio: 0.8, metricName: 'group profit (INR crore a year)', metricDp: 0,
        brief: 'Finance sets the transfer price at full cost plus 20%, about INR 40 thousand a tonne. The packaging head complains that board is too dear to sell. Find the transfer price that gives the group the most profit.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Transfer at marginal cost', debrief: 'The best transfer price is about INR 22 thousand a tonne, the pulp division\'s marginal cost at the group-best 58 thousand tonnes. Group profit is about INR 204 crore. At INR 40 thousand, packaging buys only 40 thousand tonnes and group profit falls to about INR 184 crore, even though the pulp division looks very profitable.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'People, tax and incentives', bloom: 'L5',
        brief: 'Four issues after the new transfer price.',
        start: { group: 50, morale: 50, comply: 50 },
        kpis: [{ key: 'group', label: 'Group profit index' }, { key: 'morale', label: 'Division morale', suffix: '%' }, { key: 'comply', label: 'Compliance', suffix: '%' }],
        rounds: [
          { title: 'Pulp head unhappy', text: 'At marginal cost, the pulp division shows little profit.', options: [
            { t: 'Judge the pulp unit on cost and efficiency, or use a two-part price with a fixed fee', fx: { morale: 12, group: 4 }, note: 'Fix the scorecard, not the price.' },
            { t: 'Raise the transfer price to please him', fx: { group: -10 }, note: 'Brings back the output loss.' }] },
          { title: 'Outside market opens', text: 'A spot market for this pulp grade appears.', options: [
            { t: 'Switch to the market price', fx: { group: 8, comply: 4 }, note: 'Salvatore\'s rule.' },
            { t: 'Keep the old internal price', fx: { group: -6 }, note: 'Divisions may trade badly.' }] },
          { title: 'Cross-border unit', text: 'The pulp unit moves to another country.', options: [
            { t: 'Use an arm\'s length price and document it for tax rules', fx: { comply: 14 }, note: 'Required under transfer pricing law.' },
            { t: 'Set a price to book profit in the low-tax unit', fx: { comply: -16 }, note: 'Tax risk and penalties.' }] },
          { title: 'Capacity limit', text: 'The pulp mill reaches its capacity.', options: [
            { t: 'Raise the transfer price to ration pulp to the best use', fx: { group: 8 }, note: 'Scarcity has a shadow price.' },
            { t: 'Allocate pulp first come, first served', fx: { group: -6 }, note: 'Ignores value.' }] }],
        score: (s) => 0.4 * Math.min(100, s.group) + 0.3 * Math.min(100, s.morale) + 0.3 * Math.min(100, s.comply),
        summary: (s) => 'Group ' + s.group + ', morale ' + s.morale + '%, compliance ' + s.comply + '%.',
        debriefTitle: 'Good prices and good scorecards', debrief: 'Set transfer prices for group output, judge divisions fairly and follow tax rules across borders.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your costs, your demand', minutes: 8, bloom: 'L4', panel: 'Internal price for pulp', goal: 'max', floorRatio: 0.8, metricName: 'group profit (INR crore a year)', metricDp: 0,
      brief: 'Your team code changes costs and demand. Set the transfer price in 8 minutes.',
      controls, model,
      setup: (r) => ({ A: Math.round(85 + r() * 30), B: +(0.4 + r() * 0.3).toFixed(2), d: Math.round(15 + r() * 10), u0: Math.round(6 + r() * 8), u1: +(0.15 + r() * 0.15).toFixed(2), cap: 120, note: 'Find where pulp marginal cost meets packaging net marginal revenue.' }),
      debrief: 'Solve MC of pulp = MR of packaging - conversion cost, then set the transfer price at that marginal cost.' },
    reflect: { title: 'Internal prices', prompts: ['What transfer price did you choose in Mission 2, and what happened to the quantity traded?', 'Explain double marginalisation in your own words.', 'Name two divisions in a company you know that trade with each other. Which rule should set their price?'],
      rubric: [['Concepts', 'Correct use of MC, NMR and market-price rules', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Revenue Management Desk, then the Macro Shocks Desk.' }
  });
})();
