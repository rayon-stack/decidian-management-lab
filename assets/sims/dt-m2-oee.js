// @page dt-m2-oee dt/smart-factory-oee Smart Factory OEE
(function () {
  const LOSS = { brk: 0.08, chg: 0.10, minor: 0.07, slow: 0.05, scrap: 0.03, rework: 0.02 };
  const PROJ = (r) => {
    const j = (v) => r ? Math.max(2, Math.round(v * (0.75 + r() * 0.5))) : v;
    return [
      { t: 'IoT downtime tracking with reason codes on every machine', d: 'Real data on where time is lost. Makes every other fix about 25 percent more effective', cost: j(6), base: 1 },
      { t: 'Vibration and temperature sensors for predictive maintenance', d: 'Cuts breakdown time by about half', cost: j(12), cut: { brk: 0.5 } },
      { t: 'Digital changeover checklists and SMED workshops', d: 'Cuts changeover time by about 40 percent', cost: j(8), cut: { chg: 0.4 } },
      { t: 'Micro-stop sensors with andon alerts', d: 'Cuts minor stops by about 45 percent', cost: j(7), cut: { minor: 0.45 } },
      { t: 'Cycle-time monitoring per machine', d: 'Shows machines running below rated speed; cuts slow-cycle loss by half', cost: j(5), cut: { slow: 0.5 } },
      { t: 'Machine vision inspection at the final station', d: 'Cuts scrap by 60 and rework by 40 percent', cost: j(15), cut: { scrap: 0.6, rework: 0.4 } },
      { t: 'SPC dashboards on critical dimensions', d: 'Cuts scrap by 25 and rework by 30 percent', cost: j(5), cut: { scrap: 0.25, rework: 0.3 } },
      { t: 'Large OEE screens in the canteen and lobby', d: 'Looks impressive to visitors', cost: j(4) },
      { t: 'Full 3D digital twin of the plant', d: 'Useful later, but gives little OEE gain in year one', cost: j(20), cut: { brk: 0.05, chg: 0.05 } }];
  };
  const oee = (L) => (1 - L.brk - L.chg) * (1 - L.minor - L.slow) * (1 - L.scrap - L.rework);
  function model(sel, items) {
    const boost = items.some((x, i) => sel[i] && x.base) ? 1.25 : 1;
    const L = { ...LOSS };
    items.forEach((x, i) => { if (sel[i] && x.cut) Object.entries(x.cut).forEach(([k, f]) => L[k] *= (1 - Math.min(0.9, f * boost))); });
    const o0 = oee(LOSS), o1 = oee(L); const A = 1 - L.brk - L.chg, P = 1 - L.minor - L.slow, Q = 1 - L.scrap - L.rework;
    const gain = (o1 - o0) * 100 * 4.5;                                   // each OEE point is worth about INR 4.5 lakh a year
    return { metric: gain, kpis: [['OEE', (o1 * 100).toFixed(1) + '% (was ' + (o0 * 100).toFixed(1) + '%)'], ['Yearly gain (INR lakh)', gain.toFixed(1)], ['Availability · Performance · Quality', (A * 100).toFixed(0) + ' · ' + (P * 100).toFixed(0) + ' · ' + (Q * 100).toFixed(0)], ['Data foundation', boost > 1 ? 'Yes' : 'No']],
      note: boost > 1 ? 'Reason-coded downtime data makes every fix sharper, because you attack the real causes.' : 'Without reason-coded downtime data, teams often fix the loudest problem rather than the biggest one.' };
  }

  SIMKIT.run({
    id: 'dt-m2-oee', course: 'DT 25MBADSE456', courseKey: 'dt', module: 'M2', co: 'CO2', icon: '📡', bloom: 'L3 to L4', minutes: 45,
    title: 'Smart Factory OEE', tagline: 'Use IoT data to find where a Hosur machining line loses time and quality, then fund the fixes that lift OEE the most.',
    concept: {
      idea: { title: 'You cannot improve what you cannot see.', html: `<p class="muted"><b style="color:var(--ink)">Overall equipment effectiveness (OEE)</b> combines three ratios: <b style="color:var(--ink)">availability</b> (was the machine running when planned?), <b style="color:var(--ink)">performance</b> (did it run at rated speed?) and <b style="color:var(--ink)">quality</b> (were the parts good first time?). Nakajima\'s <b style="color:var(--ink)">six big losses</b> explain the gap: breakdowns, setups and changeovers, minor stops, reduced speed, startup rejects and production rejects.</p>
        <p class="muted" style="margin-top:12px">Many plants estimate OEE from paper logs and overstate it. <b style="color:var(--ink)">IoT sensors</b> and machine connectivity measure it automatically, with reason codes for every stop. That data shows which loss is biggest, so improvement money goes to the right place. World-class OEE is often quoted at about 85 percent; many plants run well below that.</p>` },
      formula: { kicker: 'OEE', f: 'OEE = Availability × Performance × Quality', note: 'Example: 0.82 × 0.88 × 0.95 = 0.686, so 68.6 percent. A small gain in each factor multiplies.' },
      terms: [['Availability', 'run time ÷ planned production time'], ['Performance', '(ideal cycle time × total count) ÷ run time'], ['Quality', 'good count ÷ total count'], ['Six big losses', 'breakdowns, setups, minor stops, reduced speed, startup rejects, production rejects'], ['Andon', 'a signal that calls for help when a problem occurs']],
      cases: [['Lighthouse factories in India', 'The World Economic Forum has recognised several Indian plants for using IoT and analytics to raise productivity.'],
        ['TPM in Indian auto', 'Many Indian auto and component makers run total productive maintenance programmes built around OEE.'],
        ['Machine connectivity', 'Modern CNC controllers support standard protocols such as MTConnect and OPC UA for data collection.'],
        ['Retrofit sensors', 'Low-cost sensors let MSMEs monitor older machines without replacing them.'],
        ['Machine vision', 'Camera inspection is now common for checking labels, dimensions and surface defects on fast lines.'],
        ['SAMARTH Udyog', 'Indian Industry 4.0 demonstration centres show MSMEs how to connect and monitor machines.']],
      sources: 'Nakajima (1988), Introduction to TPM; WEF Global Lighthouse Network; standard OEE definitions',
      extra: [{ kicker: 'Six big losses', title: 'Where they sit', cols: 3, items: [['Availability', 'Breakdowns; setups and changeovers'], ['Performance', 'Minor stops; reduced speed'], ['Quality', 'Startup rejects; production rejects and rework']] }]
    },
    quiz: [
      { q: 'Availability 0.90, performance 0.80, quality 0.95. What is OEE?', o: ['68.4 percent', '88.3 percent', '72.0 percent', '85.5 percent'], a: 0 },
      { q: 'A machine runs slower than its rated speed. Which factor falls?', o: ['Performance', 'Availability', 'Quality', 'None'], a: 0 },
      { q: 'Why do sensors often show a lower OEE than paper logs?', o: ['Paper logs miss short stops and slow running', 'Sensors are always wrong', 'Paper logs count scrap twice', 'Sensors ignore breakdowns'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the loss', bloom: 'L2', pick: 10, panel: 'Which OEE factor does each event hurt?',
        brief: 'Sensor events from a Hosur machining line. Decide which OEE factor each one hurts.',
        buckets: [{ id: 'a', label: 'Availability' }, { id: 'p', label: 'Performance' }, { id: 'q', label: 'Quality' }],
        items: [{ t: 'Spindle bearing fails; line down 3 hours', b: 'a', why: 'Breakdown.' },
          { t: 'Changeover from part A to part B takes 50 minutes', b: 'a', why: 'Setup loss.' },
          { t: 'Chips jam the conveyor for 2 minutes, 15 times a shift', b: 'p', why: 'Minor stops.' },
          { t: 'Operator runs the machine at 80 percent feed to avoid tool wear', b: 'p', why: 'Reduced speed.' },
          { t: 'First 20 parts after setup are out of tolerance', b: 'q', why: 'Startup rejects.' },
          { t: 'Burrs found at final inspection need hand deburring', b: 'q', why: 'Rework.' },
          { t: 'Waiting for a crane to lift a fixture for 40 minutes', b: 'a', why: 'Stoppage while planned to run.' },
          { t: 'Robot slows down because of a worn gripper', b: 'p', why: 'Reduced speed.' },
          { t: 'Coolant leak stops the machine for repair', b: 'a', why: 'Breakdown.' },
          { t: 'Wrong thread pitch found on 300 parts', b: 'q', why: 'Production rejects.' },
          { t: 'Sensor blocked by dust causes repeated 30-second stops', b: 'p', why: 'Minor stops.' },
          { t: 'Tool change takes 25 minutes because tools are not preset', b: 'a', why: 'Setup and adjustment loss.' }],
        debriefTitle: 'Every event has a home', debrief: 'Classifying losses correctly is what makes OEE data useful. Reason codes on every stop turn sensor data into decisions.' },
      { type: 'allocate', level: 'Applied · Apply and Analyze', title: 'Spend INR 40 lakh on the line', bloom: 'L4', panel: 'Budget: INR 40 lakh', budget: 40, unit: 'lakh', costLabel: 'Cost INR', metricName: 'Yearly gain (INR lakh)',
        brief: 'The line runs at about 69 percent OEE. Losses: breakdowns 8, changeovers 10, minor stops 7, slow cycles 5, scrap 3 and rework 2 percent. Choose projects within INR 40 lakh for the largest yearly gain.',
        items: PROJ(null), model,
        debriefTitle: 'Data first, then the biggest losses', debrief: 'Strong portfolios start with reason-coded downtime tracking, then attack changeovers, breakdowns and minor stops. Canteen screens and a full plant twin look modern but add little OEE in year one.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Reading the dashboard', bloom: 'L4',
        brief: 'Three months after go-live, the OEE dashboard shows surprises. Four decisions follow.',
        start: { oee: 69, trust: 50, cost: 50 },
        kpis: [{ key: 'oee', label: 'OEE', suffix: '%' }, { key: 'trust', label: 'Operator trust in data', suffix: '%' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'Lower than expected', text: 'Sensor OEE is 61 percent, not the 75 percent in paper reports.', options: [
            { t: 'Accept the sensor figure as the new baseline and explain why', fx: { trust: 12 }, note: 'Paper logs missed short stops. Honest baselines build trust.' },
            { t: 'Adjust the sensor data to match old reports', fx: { trust: -15, oee: -2 }, note: 'Hiding the truth wastes the investment.' }] },
          { title: 'Blame', text: 'A supervisor wants to rank operators by OEE.', options: [
            { t: 'Use OEE to find process problems, not to blame people', fx: { trust: 10, oee: 3 }, note: 'Most losses come from methods, tools and machines.' },
            { t: 'Rank and publish operator scores', fx: { trust: -18, oee: -1 }, note: 'Fear leads people to game or hide data.' }] },
          { title: 'Top loss', text: 'Changeovers are the biggest loss.', options: [
            { t: 'Run a SMED project on the top two parts', fx: { oee: 5, cost: 3 }, note: 'Attack the biggest loss first.' },
            { t: 'Buy a new machine', fx: { cost: 20, oee: 2 }, note: 'Capital is costly when the loss is about method.' }] },
          { title: 'Next step', text: 'The CFO asks what comes next.', options: [
            { t: 'Extend sensors to the next line using the same playbook', fx: { oee: 3, cost: 4, trust: 4 }, note: 'Scale what works.' },
            { t: 'Stop: the dashboard is done', fx: { oee: -3 }, note: 'Dashboards decay without action routines.' }] }],
        score: (s) => 0.45 * Math.min(100, (s.oee - 55) * 4) + 0.35 * s.trust + 0.2 * (100 - s.cost),
        summary: (s) => 'OEE ' + s.oee + '%, operator trust ' + s.trust + '%, cost index ' + s.cost + '.',
        debriefTitle: 'Data needs a culture to work', debrief: 'Honest baselines, no-blame use of data and focus on the biggest loss turn IoT dashboards into real OEE gains.' }
    ],
    challenge: { type: 'allocate', level: 'Timed · Evaluate', title: 'Your quotes, your line', minutes: 10, bloom: 'L5', panel: 'Budget: INR 40 lakh', budget: 40, unit: 'lakh', costLabel: 'Cost INR', metricName: 'Yearly gain (INR lakh)',
      brief: 'Your team code changes the quoted cost of each project. Build the best portfolio within 10 minutes.',
      items: (r) => PROJ(r), model,
      debrief: 'Prices change, but the logic holds: measure first, then fund the fixes with the most OEE gain per rupee.' },
    reflect: { title: 'Where does your plant lose time?', prompts: ['Which projects did you fund in Mission 2 and why?', 'Why can a sensor-based OEE be lower than a paper one, and why is that good news?', 'Pick a plant or service process you know (a hospital lab, a bottling line, a print shop). Name its likely biggest OEE loss and one digital tool to reduce it.'],
      rubric: [['OEE concepts', 'Correct use of A, P, Q and the six losses', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific loss and realistic tool', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Predictive Maintenance asks when to stop a machine based on its signals.' }
  });
})();
