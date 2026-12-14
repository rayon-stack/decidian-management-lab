// @page som-learning som/learning-curve-work-study Learning Curve and Work Study
(function () {
  const controls = [
    { id: 'rate', label: 'Learning rate you assume (%)', min: 70, max: 100, step: 1, value: 95 },
    { id: 'margin', label: 'Margin you add over estimated cost (%)', min: 0, max: 30, step: 1, value: 10 },
    { id: 'std', label: 'Work study before bidding', options: [['none', 'None: use the first-unit hours as is'], ['time', 'Time study with allowances (cost INR 4 lakh, removes 6% of wasted motion from every unit)']], value: 'none' }];
  const unitHrs = (T1, r, n) => T1 * Math.pow(n, Math.log(r) / Math.log(2));
  const cumHrs = (T1, r, N) => { let s = 0; for (let n = 1; n <= N; n++) s += unitHrs(T1, r, n); return s; };
  function model(v, c) {
    const T1 = c.T1 * (v.std === 'time' ? 0.94 : 1), studyCost = v.std === 'time' ? 4e5 : 0;
    const estHrs = cumHrs(T1, v.rate / 100, c.N), trueHrs = cumHrs(T1, c.rTrue, c.N);
    const estCost = estHrs * c.wage + c.N * c.mat, bid = estCost * (1 + v.margin / 100);
    const misfit = Math.abs(estHrs - trueHrs) * c.wage * 0.35;                       // crew planned on your curve: idle staff or overtime and late penalties
    const trueCost = trueHrs * c.wage + c.N * c.mat + studyCost + misfit;
    // win chance falls as the bid rises above the rival's price
    const pWin = Math.max(0, Math.min(1, 1 / (1 + Math.exp((bid - c.rival) / (0.025 * c.rival)))));
    const profit = bid - trueCost, ev = pWin * profit / 1e5;
    const lbl = [1, 2, 4, 8, 16, 32, 64, 128, 200].filter(n => n <= c.N);
    return { metric: ev, kpis: [['Expected profit (INR lakh)', ev.toFixed(1)], ['Your bid (INR crore)', (bid / 1e7).toFixed(2)], ['Chance of winning', Math.round(pWin * 100) + '%'], ['Profit if you win (INR lakh)', (profit / 1e5).toFixed(1)], ['Crew planning mismatch (INR lakh)', (misfit / 1e5).toFixed(1)]],
      chart: { type: 'line', labels: lbl.map(String), x: 'Unit number', y: 'Labour hours per unit', series: [{ name: 'Your assumed curve', data: lbl.map(n => +unitHrs(T1, v.rate / 100, n).toFixed(0)) }, { name: 'Actual curve', data: lbl.map(n => +unitHrs(T1, c.rTrue, n).toFixed(0)), dash: [4, 4] }] },
      note: 'Contract: ' + c.N + ' bus bodies. First unit took ' + c.T1 + ' hours. Data from the first units: ' + c.obs + '. Labour INR ' + c.wage + ' an hour; materials INR ' + (c.mat / 1e5).toFixed(1) + ' lakh a body. The rival is expected near INR ' + (c.rival / 1e7).toFixed(2) + ' crore. Your crew plan follows your assumed curve, so a wrong rate costs idle staff or overtime. ' + c.note };
  }
  const obsStr = (T1, r) => [1, 2, 4, 8].map(n => 'unit ' + n + ': ' + Math.round(unitHrs(T1, r, n)) + ' h').join(', ');
  const BASE = { T1: 1800, rTrue: 0.85, N: 200, wage: 450, mat: 2600000, rival: 615000000, obs: obsStr(1800, 0.85), note: 'Case: an Indian bus body builder bids for 200 electric bus bodies for a state transport undertaking.' };

  SIMKIT.run({
    id: 'som-learning', course: 'SOM', courseKey: 'som', module: 'M2', co: '', icon: '📉', bloom: 'L3 to L5', minutes: 40,
    title: 'Learning Curve and Work Study', tagline: 'Estimate how fast workers learn from the first units, set standard times, and bid for an electric bus contract.',
    concept: {
      idea: { title: 'Each doubling of output cuts time per unit by a fixed share.', html: `<p class="muted">The <b style="color:var(--ink)">learning curve</b> says that every time cumulative output doubles, the labour time per unit falls to a fixed percentage of its earlier value. An 85 percent curve means unit 2 takes 85 percent of unit 1, unit 4 takes 85 percent of unit 2, and so on. It was first observed in aircraft building (T. P. Wright, 1936) and is used to price long contracts, plan staffing and set targets.</p>
        <p class="muted" style="margin-top:12px"><b style="color:var(--ink)">Work study</b> sets the <b style="color:var(--ink)">standard time</b> for a task: observe it (time study), adjust for the worker's pace (rating), and add <b style="color:var(--ink)">allowances</b> for rest and delays. Method study first removes wasted motion. Bidding with the wrong learning rate is costly: too slow a rate and you lose the bid; too fast and you win at a loss.</p>` },
      formula: { kicker: 'Learning curve and standard time', f: 'Tₙ = T₁ × n^b, where b = log(r) ÷ log 2\nStandard time = Observed time × Rating × (1 + Allowance)', note: 'Estimate r from early data: r ≈ T₂ ÷ T₁ ≈ T₄ ÷ T₂ ≈ T₈ ÷ T₄.' },
      terms: [['Learning rate r', 'share of time left after output doubles'], ['T₁', 'hours for the first unit'], ['Time study', 'timing a trained worker doing a task'], ['Performance rating', 'adjustment for a faster or slower pace than normal'], ['Allowances', 'extra time for rest, personal needs and delays']],
      cases: [['Aircraft (Wright, 1936)', 'The learning curve was first described in aircraft assembly.'],
        ['Electric buses in India', 'Large tenders for electric buses have drawn bids from several Indian body and bus makers.'],
        ['Solar panels', 'Prices fell steadily as cumulative production grew, a well-known experience curve.'],
        ['Shipbuilding', 'Later ships in a series take far fewer hours than the first.'],
        ['Surgery', 'Hospitals track outcomes as surgeons gain experience with new procedures.'],
        ['Garment lines', 'Indian apparel exporters use standard minute values (SAM) from work study to price orders.']],
      sources: 'Stevenson, Operations Management, learning curves supplement and work design chapter; Jacobs and Chase, OSCM, learning curves; Wright (1936), Journal of the Aeronautical Sciences',
      extra: [{ kicker: 'Learning rates seen in practice', title: 'Typical values', cols: 3, items: [['Aircraft assembly', 'about 80 to 85%'], ['Electronics', 'about 90 to 95%'], ['Simple machining', 'about 90 to 95%']] }]
    },
    quiz: [
      { q: 'With an 80% curve, unit 1 takes 100 hours. Unit 4 takes?', o: ['64 hours', '80 hours', '60 hours', '40 hours'], a: 0 },
      { q: 'Observed time 10 minutes, rating 110%, allowance 15%. Standard time?', o: ['About 12.65 minutes', '10 minutes', '11 minutes', '11.5 minutes'], a: 0 },
      { q: 'Units 1, 2 and 4 took 500, 425 and 361 hours. Learning rate?', o: ['About 85%', 'About 95%', 'About 75%', 'About 65%'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Method study or time study?', bloom: 'L2', pick: 10, panel: 'Which part of work study is this?',
        brief: 'Classify each activity as method study (how the work is done) or work measurement (how long it should take).',
        buckets: [{ id: 'm', label: 'Method study' }, { id: 't', label: 'Work measurement' }],
        items: [{ t: 'Drawing a flow process chart of wiring a bus', b: 'm', why: 'Studies the method.' },
          { t: 'Timing 20 cycles of fitting a window', b: 't', why: 'Measures time.' },
          { t: 'Moving the parts bin closer to the worker', b: 'm', why: 'Improves the method.' },
          { t: 'Rating the worker\'s pace at 110%', b: 't', why: 'Part of time study.' },
          { t: 'Adding a 12% rest allowance', b: 't', why: 'Part of standard time.' },
          { t: 'Removing a double inspection step', b: 'm', why: 'Method improvement.' },
          { t: 'Using predetermined motion times (MTM)', b: 't', why: 'A measurement system.' },
          { t: 'Designing a jig so one person can fit the panel', b: 'm', why: 'Method improvement.' },
          { t: 'Work sampling to find idle time', b: 't', why: 'A measurement technique.' },
          { t: 'Asking "why is this step needed?"', b: 'm', why: 'The core method study question.' },
          { t: 'Calculating normal time', b: 't', why: 'Observed time × rating.' },
          { t: 'Balancing left and right hand motions', b: 'm', why: 'Motion economy.' }],
        debriefTitle: 'Improve first, then measure', debrief: 'Method study removes waste; work measurement sets a fair standard for the improved method.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Bid for 200 electric bus bodies', bloom: 'L5', panel: 'Your bid', goal: 'max', floorRatio: 0, floor: -40, metricName: 'expected profit (INR lakh)', metricDp: 1,
        brief: 'The estimating team wants to assume a 95 percent learning rate to be safe. Read the hours for the first units in the note, estimate the real rate, set your margin and decide on a time study. A high bid loses to the rival; a low bid wins at a loss.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Read the curve from the data', debrief: 'The first units show a rate near 85 percent (each doubling leaves about 85 percent of the hours). Assuming 95 percent overstates cost, so the bid loses. With the right rate and a modest margin, plus a time study to remove waste, you win at a healthy profit.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Running the contract', bloom: 'L5',
        brief: 'You won the order. Four decisions shape whether the learning really happens.',
        start: { hours: 50, morale: 60, quality: 60 },
        kpis: [{ key: 'hours', label: 'Hours vs plan', suffix: '%' }, { key: 'morale', label: 'Morale', suffix: '%' }, { key: 'quality', label: 'Quality', suffix: '%' }],
        rounds: [
          { title: 'Crew', text: 'Staff turnover is high on the shop floor.', options: [
            { t: 'Keep a stable crew on the same stations with a retention bonus', fx: { hours: -12, morale: 10 }, note: 'Learning stays with the people who did the work.' },
            { t: 'Rotate temporary workers', fx: { hours: 12, morale: -8 }, note: 'Each new person starts at unit 1 again.' }] },
          { title: 'Standards', text: 'Workers fear time study will be used against them.', options: [
            { t: 'Explain the study, involve supervisors and use fair allowances', fx: { morale: 10, hours: -4 }, note: 'Trust gives better data and better acceptance.' },
            { t: 'Time them secretly', fx: { morale: -15 }, note: 'This damages trust and data quality.' }] },
          { title: 'Design change', text: 'The client asks for a new battery mounting after unit 60.', options: [
            { t: 'Price the change: learning partly restarts on that task', fx: { hours: -4, quality: 4 }, note: 'Design changes reset part of the curve.' },
            { t: 'Absorb it in the old price', fx: { hours: 10 }, note: 'You pay for the lost learning.' }] },
          { title: 'Speed vs quality', text: 'Supervisors push to beat the curve.', options: [
            { t: 'Hold quality checks at every station', fx: { quality: 12, hours: 2 }, note: 'Speed without quality creates rework.' },
            { t: 'Cut checks to go faster', fx: { quality: -18, hours: -4 }, note: 'Rework and warranty claims follow.' }] }],
        score: (s) => 0.4 * (100 - Math.max(0, s.hours)) + 0.3 * Math.min(100, s.morale) + 0.3 * Math.min(100, s.quality),
        summary: (s) => 'Hours vs plan ' + s.hours + '%, morale ' + s.morale + '%, quality ' + s.quality + '%.',
        debriefTitle: 'Learning must be managed', debrief: 'Stable crews, fair standards, priced design changes and steady quality keep the curve on track.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your tender', minutes: 10, bloom: 'L5', panel: 'Your bid', goal: 'max', floorRatio: 0, floor: -40, metricName: 'expected profit (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the true learning rate, the first-unit hours, contract size and the rival\'s price. Read the early data in the note and bid within 10 minutes.',
      controls, model,
      setup: (r) => { const T1 = Math.round(1400 + r() * 800), rTrue = +(0.78 + r() * 0.15).toFixed(2), N = [100, 150, 200][Math.floor(r() * 3)], wage = Math.round(380 + r() * 160), mat = Math.round(2.2e6 + r() * 0.8e6); const fair = cumHrs(T1, rTrue, N) * wage + N * mat; return { T1, rTrue, N, wage, mat, rival: Math.round(fair * (1.07 + r() * 0.08)), obs: obsStr(T1, rTrue), note: 'Estimate the rate from these figures.' }; },
      debrief: 'Estimating the true rate from early units, then pricing just under the rival, is what wins profitable contracts.' },
    reflect: { title: 'Learning and standards', prompts: ['What learning rate did you estimate in Mission 2, and how did you work it out?', 'Why can assuming a "safe" slow learning rate lose the business?', 'Describe a task you got faster at with repetition. Roughly what was your learning rate?'],
      rubric: [['Concepts', 'Correct learning curve and standard time', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear personal or industry example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: Statistical Process Control.' }
  });
})();
