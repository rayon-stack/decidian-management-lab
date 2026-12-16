// @page dt-m2-twin som/digital-twin-what-if Digital Twin What-if
(function () {
  const controls = [
    { id: 's', label: 'Filler speed (bottles a minute)', min: 80, max: 140, step: 5, value: 135 },
    { id: 'b', label: 'Accumulation buffer before the labeller (bottles)', min: 0, max: 400, step: 50, value: 0 },
    { id: 'o', label: 'Operators on the line', min: 3, max: 6, step: 1, value: 3 },
    { id: 'k', label: 'Product changeovers a shift', min: 1, max: 6, step: 1, value: 1 }];
  function model(v, c) {
    const lab = c.lab + 4 * (v.o - 3);                                         // more operators clear labeller jams faster
    const rate = Math.min(v.s, c.cap, lab);
    const flow = 1 - 0.2 * Math.exp(-v.b / 90);                               // buffers absorb short stops between machines
    const rej = 0.008 + 0.0009 * Math.pow(Math.max(0, v.s - 110), 1.35);       // filling too fast spills and underfills
    const mins = c.shift - v.k * c.chg;
    const good = rate * flow * mins * (1 - rej) * 3;                           // three shifts a day
    const mixShort = Math.max(0, c.skus - v.k) * c.mixPen * 3;                     // too few changeovers means some products run out
    const profit = (good * c.margin - v.o * 3 * c.wage - v.b * c.bufCost - mixShort) / 1000;   // INR thousand a day
    return { metric: profit, kpis: [['Daily contribution (INR thousand)', profit.toFixed(1)], ['Good bottles a day', Math.round(good).toLocaleString('en-IN')], ['Reject rate', (rej * 100).toFixed(1) + '%'], ['Slowest machine', rate === v.s ? 'Filler' : rate === c.cap ? 'Capper' : 'Labeller']],
      chart: { type: 'bar', labels: ['Filler', 'Capper', 'Labeller', 'Line rate after stops'], series: [{ name: 'Bottles a minute', data: [v.s, c.cap, lab, +(rate * flow).toFixed(0)] }] },
      note: c.note };
  }
  const BASE = { cap: 120, lab: 104, shift: 450, chg: 22, skus: 4, mixPen: 12000, margin: 3.2, wage: 900, bufCost: 25, note: 'Twin of a syrup bottling line at a pharma plant in Baddi, Himachal Pradesh. Four products must all be made every shift. Every run here is on the twin, so you can try as many plans as you like.' };

  SIMKIT.run({
    id: 'dt-m2-twin', course: 'SOM', courseKey: 'som', module: 'M2', co: 'CO2', icon: '🖥️', bloom: 'L3 to L4', minutes: 45,
    title: 'Digital Twin What-if', tagline: 'Test speed, buffer, staffing and changeover plans on a digital twin of a Baddi pharma bottling line before touching the real one.',
    concept: {
      idea: { title: 'Try it on the twin, not on the floor.', html: `<p class="muted">A <b style="color:var(--ink)">digital twin</b> is a virtual model of a physical asset, line or network that is kept in step with real data. Michael Grieves introduced the concept in the early 2000s, and NASA used similar ideas for spacecraft. Today twins model machines, factories, warehouses, ports and whole supply chains.</p>
        <p class="muted" style="margin-top:12px">The big value is <b style="color:var(--ink)">what-if testing</b>. Changing speeds, buffers or crew sizes on a real pharma line risks lost batches and compliance issues. On the twin, managers can try dozens of options in minutes. A twin is only as good as its <b style="color:var(--ink)">fidelity</b>: it must be calibrated with real cycle times, failure data and reject rates, and checked against reality.</p>` },
      formula: { kicker: 'Line output', f: 'Good output = Rate of slowest machine × Flow efficiency × Available minutes × (1 - Reject rate)', note: 'Speeding up a machine that is not the bottleneck only adds rejects and stress. Buffers protect the bottleneck from short stops.' },
      terms: [['Digital twin', 'a virtual model kept in step with a real system by data'], ['Fidelity', 'how closely the twin behaves like the real system'], ['What-if analysis', 'testing changes on a model before acting'], ['Accumulation buffer', 'a space that holds product between machines to absorb short stops'], ['Discrete-event simulation', 'a modelling method that tracks events such as arrivals and machine stops']],
      cases: [['Siemens and BMW', 'Automakers use plant twins to plan new lines and test changes virtually before building.'],
        ['Port of Rotterdam', 'Has described a digital twin programme for port operations and planning.'],
        ['Unilever', 'Has reported using digital twins of factories to improve production.'],
        ['DHL', 'Uses warehouse twins to test layouts and robot deployments.'],
        ['Indian pharma', 'Baddi and other hubs make most of India\'s medicines; line changes must respect GMP validation, which makes virtual testing valuable.'],
        ['Smart cities', 'Some Indian cities have explored twins for traffic and utility planning.']],
      sources: 'Grieves and Vickers (2017) on digital twins; company descriptions of twin programmes',
      extra: [{ kicker: 'Levels of twin', title: 'From model to autonomy', cols: 3, items: [['Digital model', 'No live link to the real asset'], ['Digital shadow', 'Live data flows from the asset to the model'], ['Digital twin', 'Two-way link: insights flow back to control the asset']] }]
    },
    quiz: [
      { q: 'Filler 130, capper 120, labeller 104 bottles a minute. What limits the line?', o: ['The labeller', 'The filler', 'The capper', 'Nothing'], a: 0 },
      { q: 'What makes a model a digital twin rather than a plain simulation?', o: ['A live data link with the real system', 'A 3D animation', 'A high price', 'Use of Excel'], a: 0 },
      { q: 'Why test on a twin in pharma?', o: ['Real trials risk lost batches and validation issues', 'Twins are required by law for all lines', 'Twins remove the need for operators', 'Twins make products cheaper to buy'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Model, shadow or twin?', bloom: 'L2', pick: 10, panel: 'Classify each system',
        brief: 'Kritzinger and colleagues (2018) separate digital models, digital shadows and digital twins by how data flows. Classify each system.',
        buckets: [{ id: 'm', label: 'Digital model' }, { id: 's', label: 'Digital shadow' }, { id: 't', label: 'Digital twin' }],
        items: [{ t: 'A CAD layout of the line used to plan floor space', b: 'm', why: 'No live data link.' },
          { t: 'A dashboard showing live machine speeds and stops', b: 's', why: 'Data flows one way, from line to screen.' },
          { t: 'A model that adjusts filler speed automatically from live data', b: 't', why: 'Data flows both ways.' },
          { t: 'A spreadsheet simulation of line capacity', b: 'm', why: 'Offline model.' },
          { t: 'A warehouse view updated by RFID scans', b: 's', why: 'Live data, no control back.' },
          { t: 'An HVAC model that sets cleanroom airflow from live sensor data', b: 't', why: 'Two-way control.' },
          { t: 'A 3D walkthrough for training new staff', b: 'm', why: 'No live data.' },
          { t: 'A fleet map showing truck positions', b: 's', why: 'One-way data.' },
          { t: 'A port model that reassigns cranes based on live ship arrivals', b: 't', why: 'Insight flows back to operations.' },
          { t: 'A one-time study simulating a new conveyor', b: 'm', why: 'Offline.' },
          { t: 'Energy meters streaming to an analytics screen', b: 's', why: 'Monitoring only.' },
          { t: 'A twin that changes a robot\'s path after detecting congestion', b: 't', why: 'Closed loop.' }],
        debriefTitle: 'The data link defines the twin', debrief: 'Many products called "digital twins" are really models or shadows. The two-way link is what makes a true twin.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Find the best line setup on the twin', bloom: 'L4', panel: 'Line settings', goal: 'max', floorRatio: 0.5, metricName: 'daily contribution (INR thousand)', metricDp: 1,
        brief: 'The plant head wants more output. The default plan runs the filler flat out with no buffer, three operators and one changeover a shift. Test plans on the twin and lock in the best.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Balance, buffer, then mix', debrief: 'The best plans run the filler just above the labeller\'s pace, add a buffer, staff the labeller enough to cut jams, and keep enough changeovers to make every product. Running the filler flat out only adds rejects.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Can we trust the twin?', bloom: 'L4',
        brief: 'Before using the twin for a real change, the quality head raises questions.',
        start: { fidelity: 50, trust: 50, speed: 50 },
        kpis: [{ key: 'fidelity', label: 'Twin fidelity', suffix: '%' }, { key: 'trust', label: 'Management trust', suffix: '%' }, { key: 'speed', label: 'Speed of decisions' }],
        rounds: [
          { title: 'Calibration', text: 'The twin used vendor cycle times, not measured ones.', options: [
            { t: 'Recalibrate with two weeks of real line data', fx: { fidelity: 18, trust: 8, speed: -3 }, note: 'Vendor data is often optimistic. Real data makes the twin credible.' },
            { t: 'Use vendor data to save time', fx: { fidelity: -10, trust: -6, speed: 5 }, note: 'A wrong twin gives confident wrong answers.' }] },
          { title: 'Validation', text: 'How will you know the twin is right?', options: [
            { t: 'Compare twin output with last month\'s actual output', fx: { fidelity: 10, trust: 12 }, note: 'Back-testing against history is the standard check.' },
            { t: 'Trust the software vendor', fx: { trust: -8 }, note: 'Validation is your responsibility.' }] },
          { title: 'Change control', text: 'The twin suggests a new filler speed.', options: [
            { t: 'Run a controlled trial under GMP change control', fx: { trust: 10, fidelity: 4 }, note: 'Regulated plants still need validated trials. The twin narrows the options.' },
            { t: 'Change the real line immediately', fx: { trust: -12, speed: 8 }, note: 'Skipping change control risks compliance.' }] },
          { title: 'Upkeep', text: 'Who keeps the twin up to date?', options: [
            { t: 'Assign an owner and a monthly data refresh', fx: { fidelity: 10, speed: 4 }, note: 'Twins drift if no one maintains them.' },
            { t: 'Nobody, it was a project', fx: { fidelity: -15 }, note: 'An outdated twin is worse than none.' }] }],
        score: (s) => 0.4 * Math.min(100, s.fidelity) + 0.4 * Math.min(100, s.trust) + 0.2 * Math.min(100, s.speed),
        summary: (s) => 'Fidelity ' + s.fidelity + '%, management trust ' + s.trust + '%, decision speed ' + s.speed + '.',
        debriefTitle: 'A twin earns trust through data', debrief: 'Calibrate with real data, validate against history, respect change control and keep the twin maintained.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your line, your twin', minutes: 10, bloom: 'L5', panel: 'Line settings', goal: 'max', floorRatio: 0.5, metricName: 'daily contribution (INR thousand)', metricDp: 1,
      brief: 'Your team code changes machine speeds, changeover times, margins and product count. Use the twin to find the best setup within 10 minutes.',
      controls, model,
      setup: (r) => ({ cap: Math.round(105 + r() * 25), lab: Math.round(90 + r() * 25), shift: 450, chg: Math.round(15 + r() * 20), skus: 2 + Math.floor(r() * 4), mixPen: Math.round(9000 + r() * 8000), margin: +(2.5 + r() * 1.5).toFixed(2), wage: Math.round(800 + r() * 300), bufCost: Math.round(18 + r() * 15), note: 'Your line is different. Find the slowest machine first.' }),
      debrief: 'Every line has its own bottleneck and economics. The twin lets you find them without risking a single batch.' },
    reflect: { title: 'Where would a twin help?', prompts: ['Which settings gave your best result in Mission 2, and why?', 'Why must a twin be calibrated and validated before it is trusted?', 'Suggest a digital twin for an operation in India or your own country (a metro depot, a port terminal, a hospital OPD, a warehouse). What would you test on it first?'],
      rubric: [['Twin concepts', 'Correct use of model, shadow, twin and fidelity', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific twin and realistic what-if', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: AI Forecast Duel compares a learning model with a simple forecast.' }
  });
})();
