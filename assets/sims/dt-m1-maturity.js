// @page dt-m1-maturity som/maturity-diagnostic Maturity Diagnostic
(function () {
  const DIMS = [['strat', 'Strategy and leadership'], ['people', 'People and skills'], ['proc', 'Process integration'], ['data', 'Data and analytics'], ['tech', 'Technology and automation'], ['cust', 'Customer and supplier connection']];
  const controls = DIMS.map(([id, l]) => ({ id, label: 'Levels to add: ' + l, min: 0, max: 3, step: 1, value: id === 'tech' ? 3 : id === 'cust' ? 2 : 0 }));
  function model(v, c) {
    const L = {}; DIMS.forEach(([k]) => L[k] = Math.min(5, c.cur[k] + v[k]));
    const used = DIMS.reduce((a, [k]) => a + v[k], 0);
    const eff = { strat: L.strat, people: L.people, data: L.data,
      tech: Math.min(L.tech, L.data + 1, L.people + 1),                  // machines and software pay only if data and skills keep up
      proc: Math.min(L.proc, L.strat + 1),                               // integration needs a clear strategy and owner
      cust: Math.min(L.cust, L.proc + 1) };                              // you cannot promise customers what your processes cannot deliver
    let value = DIMS.reduce((a, [k]) => a + c.w[k] * eff[k], 0);
    const over = Math.max(0, used - c.budget); value -= over * 6;
    const wasted = DIMS.reduce((a, [k]) => a + (L[k] - eff[k]) * c.w[k], 0);
    return { metric: value, kpis: [['Operational value index', value.toFixed(1)], ['Budget points used', used + ' / ' + c.budget], ['Value wasted on levels that cannot pay yet', wasted.toFixed(1)], ['Weakest dimension now', DIMS.reduce((a, [k, l]) => L[k] < a[0] ? [L[k], l] : a, [9, ''])[1]]],
      chart: { type: 'bar', labels: DIMS.map(d => d[1].split(' ')[0]), series: [{ name: 'Today', data: DIMS.map(([k]) => c.cur[k]) }, { name: 'After your plan', data: DIMS.map(([k]) => L[k]) }, { name: 'Level that pays off', data: DIMS.map(([k]) => eff[k]) }], ymax: 5 },
      note: (over ? '<b style="color:var(--coral)">Over budget by ' + over + ' points.</b> ' : '') + c.note };
  }
  const BASE = { cur: { strat: 2, people: 1, proc: 2, data: 1, tech: 3, cust: 2 }, w: { strat: 1, people: 1.5, proc: 2, data: 2, tech: 3, cust: 1.5 }, budget: 8, note: 'Plant: a Chennai auto-component maker. Levels run from 1 (basic) to 5 (leading), in the spirit of indices such as SIRI and acatech.' };

  SIMKIT.run({
    id: 'dt-m1-maturity', course: 'SOM', courseKey: 'som', module: 'M1', co: 'CO1', icon: '📊', bloom: 'L3 to L4', minutes: 45,
    title: 'Maturity Diagnostic', tagline: 'Score a Chennai auto-component plant on six dimensions of digital maturity, then spend a limited budget where it pays.',
    concept: {
      idea: { title: 'A chain is only as strong as its weakest link, and so is digital maturity.', html: `<p class="muted">Maturity models help a firm see where it stands and what to do next. Well known ones include the <b style="color:var(--ink)">acatech Industrie 4.0 Maturity Index</b> from Germany and the <b style="color:var(--ink)">Smart Industry Readiness Index (SIRI)</b>, launched in Singapore and used by manufacturers in many countries. They rate dimensions such as strategy, people, processes, data and technology on a ladder from basic to leading.</p>
        <p class="muted" style="margin-top:12px">The key lesson is <b style="color:var(--ink)">balance</b>. New machines and software give little value if data quality and skills lag behind. A common mistake is to spend first on visible technology, such as robots and dashboards, while master data and training stay weak.</p>` },
      formula: { kicker: 'Weakest link rule', f: 'Usable technology level ≈ min(Technology, Data + 1, People + 1)', note: 'Raise the lagging dimensions first. Technology only pays off when data and people can use it.' },
      terms: [['Maturity model', 'a staged scale that describes capability from basic to leading'], ['SIRI', 'Smart Industry Readiness Index, a widely used manufacturing assessment'], ['acatech index', 'a German Industrie 4.0 maturity model with six stages from computerisation to adaptability'], ['Capability gap', 'the distance between the current and target level'], ['Quick win', 'a low-cost step that shows value early']],
      cases: [['SIRI', 'Created by Singapore\'s Economic Development Board with industry partners and adopted by firms in many countries.'],
        ['acatech', 'The German academy of science and engineering published a six-stage Industrie 4.0 maturity index.'],
        ['SAMARTH Udyog Bharat 4.0', 'An Indian government initiative supporting Industry 4.0 adoption through demonstration centres.'],
        ['Indian MSMEs', 'Many small manufacturers start with basic digitisation of records before investing in automation.'],
        ['Lighthouse factories', 'The World Economic Forum\'s Global Lighthouse Network recognises leading digital factories, including several in India.'],
        ['Auto suppliers', 'OEMs increasingly expect tier-1 suppliers to share digital quality and delivery data.']],
      sources: 'acatech Industrie 4.0 Maturity Index; Smart Industry Readiness Index; World Economic Forum Global Lighthouse Network',
      extra: [{ kicker: 'Six dimensions in this game', title: 'What each covers', cols: 3, items: [['Strategy', 'Vision, owner, budget'], ['People', 'Skills, training, culture'], ['Process', 'Standard, integrated workflows'], ['Data', 'Quality, access, analytics'], ['Technology', 'Sensors, software, automation'], ['Customer', 'Digital links with buyers and suppliers']] }]
    },
    quiz: [
      { q: 'A plant has level 4 technology, level 1 data and level 2 people. Using the weakest-link rule, what technology level pays off?', o: ['2', '4', '1', '3'], a: 0 },
      { q: 'What is a common mistake in digital investment?', o: ['Buying visible technology before fixing data and skills', 'Training people first', 'Cleaning master data', 'Setting a clear owner'], a: 0 },
      { q: 'What does SIRI stand for?', o: ['Smart Industry Readiness Index', 'Supply Industry Risk Index', 'Systems Integration Readiness Indicator', 'Standard Industrial Rating of India'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which dimension?', bloom: 'L2', pick: 10, panel: 'Match each finding to a dimension',
        brief: 'An assessor visits the Chennai plant. Match each finding to the dimension it describes.',
        buckets: [{ id: 's', label: 'Strategy' }, { id: 'p', label: 'People' }, { id: 'd', label: 'Data' }, { id: 't', label: 'Technology' }],
        items: [{ t: 'No one at board level owns the digital plan', b: 's', why: 'Leadership and ownership.' },
          { t: 'Operators cannot read the new OEE dashboards', b: 'p', why: 'Skills gap.' },
          { t: 'Item codes differ between ERP and the MES', b: 'd', why: 'Data consistency.' },
          { t: 'Three CNC machines have no network port', b: 't', why: 'Technology and connectivity.' },
          { t: 'Digital spending is decided project by project, with no roadmap', b: 's', why: 'Strategy.' },
          { t: 'Maintenance staff distrust sensor alerts', b: 'p', why: 'Culture and trust.' },
          { t: 'Downtime reasons are typed free-form, so cannot be analysed', b: 'd', why: 'Data quality.' },
          { t: 'Robots installed but often bypassed', b: 'p', why: 'Adoption is a people issue, not a robot issue.' },
          { t: 'The plant runs an ERP version that is no longer supported', b: 't', why: 'Technology.' },
          { t: 'Quality data sits in paper files for six months', b: 'd', why: 'Data capture.' },
          { t: 'No budget line for training on new systems', b: 's', why: 'Strategic resource allocation.' },
          { t: 'Wi-Fi does not cover the press shop', b: 't', why: 'Infrastructure.' }],
        debriefTitle: 'Most problems are not about machines', debrief: 'Many findings are about strategy, people and data. Technology is only one of six dimensions.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Spend 8 points wisely', bloom: 'L4', panel: 'Raise the plant\'s levels (8 points in total)', goal: 'max', floorRatio: 0.5, metricName: 'operational value index', metricDp: 1,
        brief: 'You have a budget of 8 level points for the next 18 months. The default plan puts 5 into technology and the customer portal. Use the chart to see which levels can actually pay off, then build the best plan.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Fix data and people first', debrief: 'The best plans lift data and people first. Only then can more technology pay off. Adding technology or customer portals on weak data and skills gives little.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Presenting the diagnosis', bloom: 'L4',
        brief: 'You present the results to the plant\'s leadership. Four reactions follow.',
        start: { clarity: 50, support: 50, speed: 50 },
        kpis: [{ key: 'clarity', label: 'Clarity of plan' }, { key: 'support', label: 'Leadership support', suffix: '%' }, { key: 'speed', label: 'Speed to value' }],
        rounds: [
          { title: 'Scores', text: 'The plant head wants one overall score to put in the annual report.', options: [
            { t: 'Give the profile across six dimensions and explain the gaps', fx: { clarity: 12, support: 4 }, note: 'An average hides the weak links that block value.' },
            { t: 'Give one average score', fx: { clarity: -8, support: 3 }, note: 'Simple, but it hides where to act.' }] },
          { title: 'Benchmark', text: 'A director asks how you compare with a WEF Lighthouse plant.', options: [
            { t: 'Compare with similar Indian suppliers and set a 3-year target', fx: { support: 8, clarity: 6 }, note: 'A realistic peer benchmark motivates without discouraging.' },
            { t: 'Show the gap to the world\'s best plants only', fx: { support: -6 }, note: 'The gap looks impossible and support drops.' }] },
          { title: 'First moves', text: 'What should start next month?', options: [
            { t: 'Master data clean-up and operator training in one line', fx: { speed: 12, clarity: 6 }, note: 'Quick wins on the weakest links.' },
            { t: 'Tender for a plant-wide robot programme', fx: { speed: -8, support: 3 }, note: 'Slow and risky while data and skills lag.' }] },
          { title: 'Review', text: 'How will you track progress?', options: [
            { t: 'Re-assess every six months with the same tool', fx: { clarity: 8, support: 4 }, note: 'Repeated assessment shows progress and shifts in the weakest link.' },
            { t: 'Re-assess only if problems arise', fx: { clarity: -6 }, note: 'Without measurement, drift goes unseen.' }] }],
        score: (s) => 0.4 * Math.min(100, s.clarity) + 0.3 * s.support + 0.3 * Math.min(100, s.speed),
        summary: (s) => 'Clarity ' + s.clarity + ', leadership support ' + s.support + '%, speed to value ' + s.speed + '.',
        debriefTitle: 'A diagnosis is a starting point', debrief: 'Share the full profile, benchmark realistically, start with quick wins on weak links and re-assess regularly.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your plant, your profile', minutes: 10, bloom: 'L5', panel: 'Raise the plant\'s levels', goal: 'max', floorRatio: 0.5, metricName: 'operational value index', metricDp: 1,
      brief: 'Your team code gives a different plant with a different profile and budget. Find the weak links and spend the budget for the most value within 10 minutes.',
      controls, model,
      setup: (r) => { const cur = {}; DIMS.forEach(([k]) => cur[k] = 1 + Math.floor(r() * 3)); return { cur, w: BASE.w, budget: 6 + Math.floor(r() * 4), note: 'Your plant\'s profile is different. Read the chart before you spend.' }; },
      debrief: 'Different plants have different weak links, but the rule holds: lift what holds the rest back.' },
    reflect: { title: 'What would you fix first?', prompts: ['Where did you spend your points in Mission 2, and why?', 'Explain the weakest-link idea in your own words with an example.', 'Assess a firm you know (or the company of your internship or job) on the six dimensions, from 1 to 5. Which two would you raise first and how?'],
      rubric: [['Maturity concepts', 'Correct use of dimensions and weakest link', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own scores and results', 'Some numbers', 'General', 'None'], ['Application', 'Specific, realistic assessment and actions', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Product to Service tests a pump-as-a-service business model.' }
  });
})();
