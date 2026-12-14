// @page scm-sop scm/sop-aggregate-planning S&OP Planning Room
(function () {
  const MON = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const controls = [
    { id: 'strat', label: 'Strategy', options: [['chase', 'Chase: hire and lay off to match demand each month'], ['level', 'Level: constant workforce, build stock in quiet months'], ['mixed', 'Mixed: constant workforce plus overtime and subcontracting']], value: 'chase' },
    { id: 'w', label: 'Core workforce for level and mixed plans (workers)', min: 60, max: 200, step: 10, value: 200 },
    { id: 'ot', label: 'Maximum overtime (% of regular hours, mixed only)', min: 0, max: 30, step: 5, value: 0 },
    { id: 'sub', label: 'Subcontracting (mixed only)', options: [['no', 'Not allowed'], ['yes', 'Allowed with a partner plant']], value: 'no' }];
  function plan(v, c) {
    const D = c.dem, k = c.k; let inv = c.inv0, back = 0, work = v.strat === 'chase' ? Math.round(c.w0) : v.w, cost = { wage: 0, hire: 0, fire: 0, ot: 0, sub: 0, hold: 0, back: 0 };
    const prod = [], invs = [];
    if (v.strat !== 'chase') { const diff = v.w - c.w0; if (diff > 0) cost.hire += diff * c.hire; else cost.fire += -diff * c.fire; }
    D.forEach((d, i) => {
      let p = 0;
      if (v.strat === 'chase') {
        const need = Math.max(0, d + back - inv); const W = Math.ceil(need / k);
        if (W > work) cost.hire += (W - work) * c.hire; else cost.fire += (work - W) * c.fire;
        work = W; p = W * k;
      } else {
        p = work * k;
        if (v.strat === 'mixed') {
          const gap = Math.max(0, d + back - inv - p);
          const o = Math.min(gap, work * k * v.ot / 100); p += o; cost.ot += o * c.otc;
          const g2 = gap - o; if (g2 > 0 && v.sub === 'yes') { p += g2; cost.sub += g2 * c.subc; }
          if (gap === 0 && inv > d * 1.2) p = Math.max(0, p - (inv - d * 1.2));        // a mixed plan does not keep building stock it will not need
        }
      }
      cost.wage += work * c.wage;
      const avail = inv + p - back;
      if (avail >= d) { inv = avail - d; back = 0; } else { back = d - avail; inv = 0; }
      cost.hold += inv * c.hold; cost.back += back * c.bo;
      prod.push(Math.round(p)); invs.push(Math.round(inv - back));
    });
    cost.back += back * c.lost;                                                     // orders still unmet at year end are lost
    const total = Object.values(cost).reduce((a, b) => a + b, 0) / 100000;
    return { total, cost, prod, invs, lost: back };
  }
  function model(v, c) {
    const P = plan(v, c), L = (x) => (x / 100000).toFixed(1);
    return { metric: P.total, kpis: [['Total yearly cost (INR lakh)', P.total.toFixed(1)], ['Hiring and layoff', L(P.cost.hire + P.cost.fire)], ['Overtime and subcontract', L(P.cost.ot + P.cost.sub)], ['Holding and backorders', L(P.cost.hold + P.cost.back)]],
      chart: { type: 'line', labels: MON, y: 'Units', series: [{ name: 'Demand', data: c.dem }, { name: 'Production', data: P.prod, dash: [6, 4] }, { name: 'Stock (minus backorders)', data: P.invs, dash: [2, 3] }] },
      note: 'Wages ' + L(P.cost.wage) + ' lakh. ' + c.note };
  }
  const BASE = { dem: [5200, 5800, 3400, 2200, 1800, 1900, 2400, 2300, 2100, 2500, 3600, 4800], k: 30, w0: 110, inv0: 1500, wage: 22000, hire: 30000, fire: 45000, otc: 1100, subc: 1250, hold: 120, bo: 500, lost: 2600,
    note: 'Case: an air-conditioner assembly plant near Chennai. Each worker assembles about 30 units a month. Laying off workers costs INR 45,000 each, including severance, hiring INR 30,000 including training.' };

  SIMKIT.run({
    id: 'scm-sop', course: 'SCM', courseKey: 'scm', module: 'M3', co: '', icon: '🗓️', bloom: 'L3 to L5', minutes: 50,
    title: 'S&OP Planning Room', tagline: 'Turn a seasonal demand forecast into a 12-month production plan: chase, level or mixed, with hiring, overtime, stock and subcontracting.',
    concept: {
      idea: { title: 'Capacity is fixed in the short run. Demand is not.', html: `<p class="muted"><b style="color:var(--ink)">Aggregate planning</b> decides how much to produce, how many people to employ and how much stock to carry, month by month, for a product family over 3 to 18 months. <b style="color:var(--ink)">Sales and operations planning (S&OP)</b> is the monthly business process where sales, operations, finance and leadership agree one plan.</p>
        <p class="muted" style="margin-top:12px">Three pure strategies exist. A <b style="color:var(--ink)">chase</b> strategy changes capacity to follow demand, which keeps stock low but costs hiring, layoffs and lost skills. A <b style="color:var(--ink)">level</b> strategy keeps capacity steady and uses inventory or backorders to absorb swings. A <b style="color:var(--ink)">mixed</b> strategy combines a stable core with overtime, temporary workers or subcontracting. The right mix depends on the relative costs.</p>` },
      formula: { kicker: 'Aggregate plan cost', f: 'Total cost = Regular wages + Hiring + Layoffs + Overtime + Subcontracting + Holding + Backorders', note: 'Inventory balance: Ending stock = Starting stock + Production - Demand. Capacity = Workers × Units per worker.' },
      terms: [['Aggregate plan', 'production and workforce plan for a product family over the medium term'], ['S&OP', 'monthly cross-functional process that agrees one plan'], ['Chase strategy', 'capacity follows demand'], ['Level strategy', 'constant output; stock absorbs swings'], ['Backorder', 'an order filled late; costly in goodwill']],
      cases: [['AC makers in India', 'Room AC demand peaks before summer; makers build stock in winter and use temporary labour for the peak.'],
        ['Fertiliser companies', 'Plants run steadily while demand follows sowing seasons, so stock is pre-positioned near farmers.'],
        ['Chocolate makers', 'Production for festival and gifting seasons is built up months ahead.'],
        ['Indian IT services', 'Firms keep a bench of staff as a level strategy against variable project demand.'],
        ['Apparel exporters', 'Exporters in Tiruppur and elsewhere use subcontracting to handle peak orders.'],
        ['S&OP adoption', 'Many global firms run monthly S&OP meetings to align sales and supply.']],
      sources: 'Chopra and Meindl, chapters on aggregate planning and S&OP; Stevenson, Operations Management, aggregate planning chapter; Jacobs and Chase, Operations and Supply Chain Management',
      extra: [{ kicker: 'The monthly S&OP cycle', title: 'Five steps', cols: 3, items: [['1. Data gathering', 'Sales history and open orders'], ['2. Demand review', 'Agree the unconstrained forecast'], ['3. Supply review', 'Check capacity and materials'], ['4. Pre-S&OP', 'Resolve gaps and options'], ['5. Executive S&OP', 'Approve one plan and budget']] }]
    },
    quiz: [
      { q: 'Which strategy keeps inventory lowest?', o: ['Chase', 'Level', 'Building stock early', 'Backordering everything'], a: 0 },
      { q: '80 workers × 30 units each. Monthly regular capacity?', o: ['2,400 units', '110 units', '80 units', '30 units'], a: 0 },
      { q: 'When is a level strategy attractive?', o: ['When hiring and layoff costs are high and holding cost is low', 'When storage is very expensive', 'When demand is flat anyway', 'When skills are easy to hire'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Chase or level?', bloom: 'L2', pick: 10, panel: 'Which strategy does each condition favour?',
        brief: 'For each condition, decide whether it favours a chase or a level strategy.',
        buckets: [{ id: 'c', label: 'Favours chase' }, { id: 'l', label: 'Favours level' }],
        items: [{ t: 'Product spoils quickly', b: 'c', why: 'You cannot build stock ahead.' },
          { t: 'Skilled workers take six months to train', b: 'l', why: 'Hiring and firing is costly.' },
          { t: 'Storage space is cheap and plentiful', b: 'l', why: 'Holding cost is low.' },
          { t: 'Services such as call centres, where output cannot be stored', b: 'c', why: 'No inventory buffer exists.' },
          { t: 'Union rules make layoffs very expensive', b: 'l', why: 'Workforce changes cost a lot.' },
          { t: 'Seasonal workers are easy to hire locally', b: 'c', why: 'Flexible labour is cheap.' },
          { t: 'Products are customised to order', b: 'c', why: 'Cannot pre-build.' },
          { t: 'Capital equipment sits idle when output drops', b: 'l', why: 'Steady output uses assets well.' },
          { t: 'Fashion items go out of style quickly', b: 'c', why: 'Stock becomes obsolete.' },
          { t: 'Standard spare parts with stable design', b: 'l', why: 'Safe to build ahead.' },
          { t: 'Quality depends on experienced operators', b: 'l', why: 'Stable teams keep skills.' },
          { t: 'Gig platforms supply delivery riders on demand', b: 'c', why: 'Capacity flexes easily.' }],
        debriefTitle: 'Costs decide the strategy', debrief: 'High workforce-change costs push towards level; high holding or obsolescence costs push towards chase. Most firms use a mix.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Plan the year', bloom: 'L5', panel: 'Your aggregate plan', goal: 'min', sharp: 3, metricName: 'total yearly cost (INR lakh)', metricDp: 1,
        brief: 'Demand for the next 12 months peaks in April-May and again in March. The plant has 110 workers and 1,500 units in stock. Choose a strategy, core workforce, overtime and subcontracting to meet demand at the lowest cost.',
        controls, setup: () => BASE, model,
        debriefTitle: 'A stable core with flexible add-ons', debrief: 'The best plans keep a core workforce a little below average demand, use overtime and a subcontractor for the peaks, and avoid repeated hiring and layoffs. Pure chase pays heavily for layoffs; pure level with too few workers backorders the peak.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'The S&OP meeting', bloom: 'L5',
        brief: 'It is the monthly executive S&OP meeting. Four issues come up.',
        start: { align: 50, cost: 50, service: 70 },
        kpis: [{ key: 'align', label: 'Team alignment', suffix: '%' }, { key: 'cost', label: 'Cost index' }, { key: 'service', label: 'Service level', suffix: '%' }],
        rounds: [
          { title: 'Two numbers', text: 'Sales brings a forecast 20 percent above operations\' forecast.', options: [
            { t: 'Agree one consensus number with assumptions written down', fx: { align: 15, service: 4 }, note: 'S&OP exists to produce one agreed plan.' },
            { t: 'Let each team plan with its own number', fx: { align: -12, cost: 8 }, note: 'Two plans create stock and shortages at the same time.' }] },
          { title: 'Promotion', text: 'Marketing plans a summer promotion not in the forecast.', options: [
            { t: 'Add it to demand and check capacity before launch', fx: { service: 6, align: 6 }, note: 'Promotions must go through S&OP.' },
            { t: 'Launch and let the plant cope', fx: { service: -8, cost: 6 }, note: 'Surprise peaks cost overtime and stockouts.' }] },
          { title: 'Capacity gap', text: 'May demand is 15 percent above capacity.', options: [
            { t: 'Choose between pre-build, overtime and subcontract on cost', fx: { cost: -5, service: 4 }, note: 'Compare the options on total cost.' },
            { t: 'Accept backorders', fx: { service: -10 }, note: 'Customers buy competitors\' ACs.' }] },
          { title: 'Finance', text: 'Finance asks for the plan in rupees.', options: [
            { t: 'Show volume and financial plans together', fx: { align: 10 }, note: 'Integrated business planning links S&OP to the budget.' },
            { t: 'Keep S&OP in units only', fx: { align: -4 }, note: 'Leadership cannot see the money.' }] }],
        score: (s) => 0.35 * Math.min(100, s.align) + 0.3 * (100 - Math.max(0, s.cost - 20)) + 0.35 * Math.min(100, s.service),
        summary: (s) => 'Alignment ' + s.align + '%, cost index ' + s.cost + ', service ' + s.service + '%.',
        debriefTitle: 'One plan, agreed by all', debrief: 'S&OP works when teams agree one number, run promotions through the plan, close gaps on cost and link volumes to money.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your plant, your season', minutes: 10, bloom: 'L5', panel: 'Your aggregate plan', goal: 'min', sharp: 3, metricName: 'total yearly cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes demand, productivity and every cost. Find the cheapest plan within 10 minutes.',
      controls, model,
      setup: (r) => { const amp = 0.3 + r() * 0.6, peak = Math.floor(r() * 12), base = 2500 + r() * 2000; return { dem: MON.map((_, m) => Math.round(base * (1 + amp * Math.cos(2 * Math.PI * (m - peak) / 12)))), k: Math.round(25 + r() * 10), w0: Math.round(90 + r() * 40), inv0: Math.round(500 + r() * 2000), wage: Math.round(18000 + r() * 8000), hire: Math.round(15000 + r() * 30000), fire: Math.round(20000 + r() * 50000), otc: Math.round(900 + r() * 400), subc: Math.round(1000 + r() * 500), hold: Math.round(60 + r() * 140), bo: Math.round(300 + r() * 500), lost: Math.round(1500 + r() * 2500), note: 'Your plant\'s costs differ. Cheap layoffs favour chase; cheap storage favours level.' }; },
      debrief: 'The right plan changes with relative costs. That is why S&OP revisits the plan every month.' },
    reflect: { title: 'How should capacity meet demand?', prompts: ['Which plan won in Mission 2, and what made it cheaper than chase?', 'Why does S&OP need sales, operations and finance in the same room?', 'Pick a seasonal business you know (sweets, ACs, tourism, tax filing). Which strategy fits it and why?'],
      rubric: [['Concepts', 'Correct use of chase, level, mixed and S&OP', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific business and justified strategy', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Revenue Management Desk decides who gets scarce capacity.' }
  });
})();
