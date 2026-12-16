// @page me-capital economics/capital-budgeting-npv Capital Budgeting: NPV, IRR and the Cost of Capital
(function () {
  const ann = (r, n) => (1 - Math.pow(1 + r, -n)) / r;
  const irr = (I, C, n) => { let lo = 0.0001, hi = 1; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (C * ann(m, n) > I) lo = m; else hi = m; } return (lo + hi) / 2; };
  function wacc(d, c) { const ke = c.ke0 + c.kp * d / (1 - d), kd = c.kd0 + c.kx * Math.max(0, d - 0.5); return { ke, kd, w: (1 - d) * ke + d * kd * (1 - c.tax) }; }
  const controls = [
    { id: 'p', label: 'Project to fund (only one team available)', options: [['A', 'A. Rooftop solar portfolio'], ['B', 'B. Utility-scale solar park'], ['C', 'C. Wind farm']], value: 'A' },
    { id: 'd', label: 'Debt share of financing (%)', min: 0, max: 70, step: 10, value: 0, grid: 8 }];
  function model(v, c) {
    const W = wacc(v.d / 100, c), P = c.P, npv = (k) => P[k][1] * ann(W.w, P[k][2]) - P[k][0];
    const x = npv(v.p);
    return { metric: x,
      kpis: [['NPV of chosen project (INR crore)', x.toFixed(1)], ['WACC at this debt share', (100 * W.w).toFixed(2) + '% (equity ' + (100 * W.ke).toFixed(1) + '%, debt ' + (100 * W.kd).toFixed(1) + '% before tax)'], ['IRR: A / B / C', ['A', 'B', 'C'].map(k => (100 * irr(P[k][0], P[k][1], P[k][2])).toFixed(1) + '%').join(' / ')], ['NPV at this WACC: A / B / C', ['A', 'B', 'C'].map(k => npv(k).toFixed(0)).join(' / ')]],
      chart: { type: 'line', labels: [0, 10, 20, 30, 40, 50, 60, 70].map(z => z + '%'), y: 'WACC %', series: [{ name: 'WACC by debt share', data: [0, 10, 20, 30, 40, 50, 60, 70].map(z => +(100 * wacc(z / 100, c).w).toFixed(2)) }] },
      note: 'Projects (investment now, yearly cash flow, years): ' + ['A', 'B', 'C'].map(k => k + ' ' + P[k][0] + ', ' + P[k][1] + ', ' + P[k][2]).join('; ') + ' (INR crore). Tax rate ' + Math.round(100 * c.tax) + '%. More debt is cheap at first, but lenders and shareholders charge more as leverage rises. ' + c.note };
  }
  const BASE = { P: { A: [100, 30, 6], B: [400, 80, 10], C: [300, 52, 12] }, ke0: 0.14, kp: 0.04, kd0: 0.085, kx: 0.12, tax: 0.25, note: 'Case: a renewable energy developer in India. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-capital', course: 'ME', courseKey: 'me', module: 'M5', co: '', icon: '🏗️', bloom: 'L3 to L5', minutes: 40,
    title: 'Capital Budgeting: NPV, IRR and the Cost of Capital', tagline: 'Choose one renewable energy project and how to finance it, when IRR and NPV disagree.',
    concept: {
      idea: { title: 'Long-run investments are judged by the value they add.', html: `<p class="muted"><b style="color:var(--ink)">Capital budgeting</b> decides which long-lived projects to fund. The <b style="color:var(--ink)">net present value (NPV)</b> discounts each future cash flow at the <b style="color:var(--ink)">cost of capital</b> and subtracts the investment. A positive NPV adds value. The <b style="color:var(--ink)">internal rate of return (IRR)</b> is the discount rate that makes NPV zero.</p>
        <p class="muted" style="margin-top:12px">For one project, NPV and IRR usually agree. For <b style="color:var(--ink)">mutually exclusive</b> projects of different size or life, they can conflict: a small project can have the higher IRR while a large one adds more rupees of value. NPV is the right guide. The discount rate is the firm's <b style="color:var(--ink)">weighted average cost of capital (WACC)</b>. Some debt lowers WACC because interest is tax deductible, but too much raises the cost of both debt and equity.</p>` },
      formula: { kicker: 'NPV, IRR and WACC', f: 'NPV = Σₜ CFₜ ÷ (1 + k)ᵗ - I₀\nIRR: the k that makes NPV = 0\nWACC = wₑ·kₑ + w_d·k_d·(1 - tax rate)', note: 'With unequal sizes, choose the project with the highest NPV, not the highest IRR.' },
      terms: [['NPV', 'present value of cash flows minus investment'], ['IRR', 'discount rate at which NPV is zero'], ['Cost of capital', 'return investors require'], ['WACC', 'weighted average of debt and equity costs'], ['Profitability index', 'present value ÷ investment, used under capital rationing']],
      cases: [['Renewable developers', 'Indian solar and wind developers bid tariffs from NPV models at their cost of capital.'],
        ['Eurotunnel', 'Salvatore\'s example of a project whose costs ran far above plan.'],
        ['Metro rail', 'Public projects use cost-benefit NPV with social discount rates.'],
        ['Telecom 5G', 'Spectrum and network spends judged over long lives.'],
        ['Refinery expansions', 'Large, long projects where WACC drives the decision.'],
        ['Green bonds', 'Cheaper debt for green projects lowers WACC.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy, Long-Run Investment Decisions: Capital Budgeting (NPV, IRR, capital rationing, cost of capital)'
    },
    quiz: [
      { q: 'Project X has IRR 20% and NPV 20 crore; project Y has IRR 15% and NPV 50 crore. They are mutually exclusive. Choose...', o: ['Y, the higher NPV', 'X, the higher IRR', 'Both', 'Neither'], a: 0 },
      { q: 'Why does some debt lower WACC?', o: ['Interest is tax deductible and debt is cheaper than equity', 'Debt has no cost', 'Equity becomes free', 'Banks pay the firm'], a: 0 },
      { q: 'At very high debt, WACC rises because...', o: ['Both lenders and shareholders demand more for higher risk', 'Taxes rise', 'IRR falls', 'NPV is zero'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Right or wrong practice?', bloom: 'L3', pick: 10, panel: 'Is this sound capital budgeting?',
        brief: 'Classify each practice.',
        buckets: [{ id: 'g', label: 'Sound' }, { id: 'b', label: 'Unsound' }],
        items: [{ t: 'Rank mutually exclusive projects by NPV', b: 'g', why: 'NPV measures value added.' },
          { t: 'Choose the project with the shortest payback, ignoring later years', b: 'b', why: 'Ignores later cash flows and timing.' },
          { t: 'Discount at the WACC for a project of average risk', b: 'g', why: 'The right hurdle.' },
          { t: 'Use the interest rate on one loan as the discount rate', b: 'b', why: 'Ignores the cost of equity.' },
          { t: 'Include working capital needed at the start', b: 'g', why: 'It is real cash.' },
          { t: 'Count money already spent on a past study as a cost', b: 'b', why: 'Sunk cost.' },
          { t: 'Use incremental after-tax cash flows', b: 'g', why: 'The correct cash flows.' },
          { t: 'Pick the highest IRR among projects of very different size', b: 'b', why: 'Scale problem.' },
          { t: 'Use a profitability index when capital is rationed', b: 'g', why: 'Value per rupee.' },
          { t: 'Ignore the lost rent of land the firm already owns', b: 'b', why: 'Opportunity cost counts.' },
          { t: 'Test NPV with low and high tariffs', b: 'g', why: 'Sensitivity analysis.' },
          { t: 'Add interest payments to the cash flows and also discount at WACC', b: 'b', why: 'Counts financing twice.' }],
        debriefTitle: 'Value, timing and the right rate', debrief: 'Use incremental cash flows, the right discount rate and NPV for ranking. Avoid sunk costs, payback shortcuts and double counting.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Pick the project and the financing', bloom: 'L5', panel: 'Project and debt share', goal: 'max', floorRatio: 0, floor: 0, metricName: 'NPV (INR crore)', metricDp: 1,
        brief: 'The CEO favours project A because its IRR of about 20% is the highest, and wants to fund it fully with equity "to stay safe". Choose the project and debt share that add the most value.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Bigger value beats bigger IRR', debrief: 'The best plan is project B, the solar park, with about 50% debt. WACC falls to about 12.2% and B\'s NPV is about INR 49 crore. Project A has the highest IRR but adds only about INR 23 crore at that WACC, and about INR 17 crore at the all-equity WACC of 14%. Past 50% debt, rising interest and equity costs push WACC up again.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Beyond the spreadsheet', bloom: 'L5',
        brief: 'Four issues from the investment committee.',
        start: { value: 50, risk: 50, rigour: 50 },
        kpis: [{ key: 'value', label: 'Value index' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'rigour', label: 'Rigour', suffix: '%' }],
        rounds: [
          { title: 'Riskier project', text: 'The wind farm faces more uncertain output than solar.', options: [
            { t: 'Use a higher, project-specific discount rate for it', fx: { rigour: 10, risk: -6 }, note: 'WACC fits only average-risk projects.' },
            { t: 'Use the company WACC for everything', fx: { risk: 8 }, note: 'Favours risky projects.' }] },
          { title: 'Tariff falls', text: 'Auction tariffs may fall 10% next year.', options: [
            { t: 'Run NPV under a lower tariff before bidding', fx: { rigour: 8, value: 4 }, note: 'Sensitivity analysis.' },
            { t: 'Assume today\'s tariff for 25 years', fx: { risk: 8 }, note: 'Optimistic.' }] },
          { title: 'Capital rationing', text: 'Lenders cap new borrowing this year.', options: [
            { t: 'Rank by profitability index and fund the best set within the cap', fx: { value: 8 }, note: 'Value per rupee of scarce capital.' },
            { t: 'Fund projects in the order they were proposed', fx: { value: -8 }, note: 'Ignores value.' }] },
          { title: 'Debt covenants', text: 'Lenders want a minimum debt service cover ratio.', options: [
            { t: 'Check cash flows cover debt payments in bad years', fx: { risk: -10 }, note: 'Avoid distress.' },
            { t: 'Push debt to 70% for a lower WACC on paper', fx: { risk: 12 }, note: 'Distress risk.' }] }],
        score: (s) => 0.4 * Math.min(100, s.value) + 0.3 * (100 - s.risk) + 0.3 * Math.min(100, s.rigour),
        summary: (s) => 'Value ' + s.value + ', risk ' + s.risk + '%, rigour ' + s.rigour + '%.',
        debriefTitle: 'NPV with judgement', debrief: 'Match the discount rate to risk, test key assumptions, ration capital by value and keep debt serviceable.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your projects, your markets', minutes: 8, bloom: 'L5', panel: 'Project and debt share', goal: 'max', floorRatio: 0, floor: 0, metricName: 'NPV (INR crore)', metricDp: 1,
      brief: 'Your team code changes the cash flows and the cost of capital. Choose in 8 minutes.',
      controls, model,
      setup: (r) => ({ P: { A: [100, Math.round(26 + r() * 8), 6], B: [400, Math.round(70 + r() * 16), 10], C: [300, Math.round(46 + r() * 12), 12] }, ke0: +(0.12 + r() * 0.04).toFixed(3), kp: +(0.03 + r() * 0.03).toFixed(3), kd0: +(0.075 + r() * 0.025).toFixed(3), kx: +(0.08 + r() * 0.1).toFixed(2), tax: 0.25, note: 'Find the lowest WACC, then the highest NPV at it.' }),
      debrief: 'Find the debt share that minimises WACC, then fund the project with the highest NPV at that rate.' },
    reflect: { title: 'Adding value', prompts: ['Which project and debt share did you choose in Mission 2, and why not project A?', 'Explain why NPV and IRR can rank projects differently.', 'Think of an investment your institution or a firm you know made. How would you estimate its NPV?'],
      rubric: [['Concepts', 'Correct use of NPV, IRR and WACC', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Risk Analysis.' }
  });
})();
