// @page som-spc som/spc-control-room SPC Control Room
(function () {
  const controls = [
    { id: 'L', label: 'Control limits (± sigma of the sample mean)', min: 1.5, max: 4, step: 0.25, value: 2 },
    { id: 'n', label: 'Sample size per check (pieces)', min: 2, max: 10, step: 1, value: 3 },
    { id: 'h', label: 'Time between checks (hours)', min: 0.5, max: 4, step: 0.5, value: 0.5 },
    { id: 'rules', label: 'Extra run rules', options: [['off', 'Points outside limits only'], ['we', 'Add Western Electric rules (runs and trends)']], value: 'off' }];
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  function model(v, c) {
    const L = v.L, n = v.n, h = v.h, we = v.rules === 'we';
    let alpha = 2 * (1 - Phi(L)); if (we) alpha = alpha + 0.0035;               // extra rules add some false alarms
    const d = c.shift * Math.sqrt(n);                                              // shift in sigma units of the mean
    let pow = (1 - Phi(L - d)) + Phi(-L - d); if (we) pow = Math.min(0.999, pow + (1 - pow) * Math.min(0.6, 0.35 * d));
    const ARL0 = 1 / alpha, ARL1 = 1 / pow;
    const checksPerYear = c.hours / h;
    const falseCost = checksPerYear * alpha * c.falseCost;
    const shiftsPerYear = c.hours / c.mtbs;                                         // how often the process actually shifts
    const delayHrs = ARL1 * h - h / 2;                                              // hours running out of control before detection
    const scrapCost = shiftsPerYear * delayHrs * c.badPerHr;
    const sampleCost = checksPerYear * (c.fixedChk + n * c.perPiece);
    const total = (falseCost + scrapCost + sampleCost) / 1e5;
    const Ls = [1.5, 2, 2.5, 3, 3.5, 4];
    const at = (LL) => { const a = 2 * (1 - Phi(LL)) + (we ? 0.0035 : 0); let p = (1 - Phi(LL - d)) + Phi(-LL - d); if (we) p = Math.min(0.999, p + (1 - p) * Math.min(0.6, 0.35 * d)); return +(((c.hours / h) * a * c.falseCost + shiftsPerYear * (h / p - h / 2) * c.badPerHr + sampleCost) / 1e5).toFixed(1); };
    return { metric: total, kpis: [['Yearly quality-control cost (INR lakh)', total.toFixed(1)], ['False alarms a year', (checksPerYear * alpha).toFixed(0)], ['Average hours to catch a shift', delayHrs.toFixed(1)], ['ARL in control / out of control', ARL0.toFixed(0) + ' / ' + ARL1.toFixed(1)]],
      chart: { type: 'bar', labels: Ls.map(x => '±' + x), x: 'Control limits (sigma)', y: 'INR lakh a year', series: [{ name: 'Total cost at your n, h and rules', data: Ls.map(at) }] },
      note: 'The process mean shifts by ' + c.shift + ' sigma about every ' + c.mtbs + ' running hours. A false alarm stops the line (INR ' + c.falseCost.toLocaleString('en-IN') + '). Each hour out of control costs INR ' + c.badPerHr.toLocaleString('en-IN') + ' in rework. Each check costs INR ' + c.fixedChk + ' plus INR ' + c.perPiece + ' a piece. ' + c.note };
  }
  const BASE = { shift: 1, mtbs: 60, falseCost: 9000, badPerHr: 12000, fixedChk: 150, perPiece: 60, hours: 6000, note: 'Case: a Tier-1 supplier machines brake drums for commercial vehicle makers. The bore diameter is checked with an X-bar chart.' };

  SIMKIT.run({
    id: 'som-spc', course: 'SOM', courseKey: 'som', module: 'M3', co: '', icon: '📈', bloom: 'L3 to L5', minutes: 45,
    title: 'SPC Control Room', tagline: 'Design an X-bar chart for brake drums: set limits, sample size and frequency to balance false alarms against missed shifts.',
    concept: {
      idea: { title: 'Control charts separate signal from noise.', html: `<p class="muted">Every process varies. <b style="color:var(--ink)">Common cause</b> variation is the normal noise of a stable process. <b style="color:var(--ink)">Assignable (special) cause</b> variation comes from something specific, such as tool wear or a new batch of material. <b style="color:var(--ink)">Statistical process control (SPC)</b>, developed by Walter Shewhart at Bell Labs in the 1920s, uses control charts to tell the two apart.</p>
        <p class="muted" style="margin-top:12px">An <b style="color:var(--ink)">X-bar chart</b> plots the mean of small samples against a centre line and upper and lower control limits. Wide limits give few false alarms but catch shifts slowly. Narrow limits catch shifts fast but stop the line for nothing. Larger samples and more frequent checks catch shifts sooner but cost more. The <b style="color:var(--ink)">average run length (ARL)</b> measures how many samples pass before a signal.</p>` },
      formula: { kicker: 'X-bar chart', f: 'UCL, LCL = X̿ ± L × σ ÷ √n   (often L = 3, or X̿ ± A₂R̄)\nARL = 1 ÷ P(signal)', note: 'Type I error: a false alarm when the process is fine. Type II error: missing a real shift.' },
      terms: [['Common cause', 'natural random variation'], ['Assignable cause', 'a specific, fixable source of variation'], ['Control limits', 'the voice of the process, not the specification'], ['ARL', 'average number of samples until a signal'], ['Run rules', 'patterns such as 7 points on one side that also signal trouble']],
      cases: [['Shewhart at Bell Labs', 'Invented the control chart in 1924.'],
        ['Western Electric rules', 'The 1956 Western Electric handbook added run rules that are still used.'],
        ['Indian auto suppliers', 'Suppliers to vehicle makers submit SPC data as part of quality approval (IATF 16949 practice).'],
        ['Deming in Japan', 'Taught SPC to Japanese managers after 1950.'],
        ['Pharma', 'Uses control charts to monitor tablet weight and content.'],
        ['Hospitals', 'Track infection rates and waiting times with control charts.']],
      sources: 'Stevenson, Operations Management, quality control chapter; Montgomery, Introduction to Statistical Quality Control; Jacobs and Chase, OSCM, statistical quality control',
      extra: [{ kicker: 'Western Electric rules', title: 'Common signals', cols: 2, items: [['Rule 1', 'One point beyond 3 sigma'], ['Rule 2', 'Two of three points beyond 2 sigma on one side'], ['Rule 3', 'Four of five beyond 1 sigma on one side'], ['Rule 4', 'Eight in a row on one side of the centre line']] }]
    },
    quiz: [
      { q: 'Process mean 50, sigma 2, sample size 4, 3-sigma limits. UCL?', o: ['53', '56', '52', '51'], a: 0 },
      { q: 'Narrowing control limits from 3 to 2 sigma will...', o: ['Raise false alarms but catch shifts faster', 'Lower false alarms', 'Have no effect', 'Change the specification'], a: 0 },
      { q: 'A point inside the limits but specification is violated means...', o: ['The process is stable but not capable', 'The process is out of control', 'The chart is wrong', 'Nothing'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Common or assignable cause?', bloom: 'L2', pick: 10, panel: 'What kind of variation is this?',
        brief: 'Classify each source of variation in brake drum machining.',
        buckets: [{ id: 'c', label: 'Common cause' }, { id: 'a', label: 'Assignable cause' }],
        items: [{ t: 'Tiny random differences in material hardness within a batch', b: 'c', why: 'Natural noise.' },
          { t: 'A cutting tool that is worn out', b: 'a', why: 'A specific fixable cause.' },
          { t: 'A new operator who skipped training', b: 'a', why: 'Specific cause.' },
          { t: 'Small vibration of a well-maintained machine', b: 'c', why: 'Normal.' },
          { t: 'A batch of castings from a new foundry', b: 'a', why: 'Specific cause.' },
          { t: 'Normal room temperature changes during the day', b: 'c', why: 'Part of the system.' },
          { t: 'Gauge knocked out of calibration', b: 'a', why: 'Specific.' },
          { t: 'Coolant pump failure', b: 'a', why: 'Specific.' },
          { t: 'Slight differences in clamping each time', b: 'c', why: 'Built-in variation.' },
          { t: 'Program changed by mistake', b: 'a', why: 'Specific.' },
          { t: 'Measurement noise within gauge spec', b: 'c', why: 'Normal.' },
          { t: 'Power surge that stopped the spindle', b: 'a', why: 'Specific event.' }],
        debriefTitle: 'Do not tamper with common cause', debrief: 'Reacting to common cause variation (tampering) makes things worse. Hunt assignable causes when the chart signals; reduce common cause only by changing the system.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the chart', bloom: 'L4', panel: 'Your chart design', goal: 'min', sharp: 3, metricName: 'yearly quality-control cost (INR lakh)', metricDp: 1,
        brief: 'The quality engineer uses ±2 sigma limits with samples of 3 every half hour, and the line stops for false alarms often. Redesign the chart to minimise the total cost of false alarms, missed shifts and sampling.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Balance two kinds of error', debrief: 'Limits near 3 sigma cut false alarms sharply. Checking every half hour wastes money here; one check every one to two hours is enough. Run rules catch the shift sooner for little extra cost. Larger samples help most when shifts are small.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'The chart signals', bloom: 'L5',
        brief: 'The chart is live. Four situations arise.',
        start: { stable: 50, trust: 50, waste: 50 },
        kpis: [{ key: 'stable', label: 'Process stability', suffix: '%' }, { key: 'trust', label: 'Operator trust', suffix: '%' }, { key: 'waste', label: 'Waste', suffix: '%' }],
        rounds: [
          { title: 'Point outside the UCL', text: 'One sample mean is above the upper limit.', options: [
            { t: 'Stop, find the cause, fix it and record it', fx: { stable: 12, waste: -8 }, note: 'Out-of-control action plans make SPC work.' },
            { t: 'Adjust the machine down by the same amount', fx: { stable: -6 }, note: 'Adjusting without finding the cause is tampering.' }] },
          { title: 'Seven points above the centre', text: 'All inside the limits.', options: [
            { t: 'Investigate: a run is a signal', fx: { stable: 10, waste: -6 }, note: 'Run rules catch small shifts.' },
            { t: 'Ignore it; all points are inside', fx: { waste: 8 }, note: 'A small shift is producing drift.' }] },
          { title: 'Operators adjust after every sample', text: 'They "correct" each small move.', options: [
            { t: 'Train them not to adjust unless the chart signals', fx: { stable: 10, trust: 6 }, note: 'Deming\'s funnel experiment shows tampering increases variation.' },
            { t: 'Let them continue', fx: { stable: -10 }, note: 'Variation rises.' }] },
          { title: 'Limits from specifications', text: 'A manager wants limits set at the drawing tolerances.', options: [
            { t: 'Keep limits from process data', fx: { stable: 6, trust: 4 }, note: 'Control limits are the voice of the process.' },
            { t: 'Use tolerances as limits', fx: { stable: -10, waste: 6 }, note: 'Shifts go unnoticed until parts fail.' }] }],
        score: (s) => 0.4 * Math.min(100, s.stable) + 0.3 * Math.min(100, s.trust) + 0.3 * (100 - s.waste),
        summary: (s) => 'Stability ' + s.stable + '%, trust ' + s.trust + '%, waste ' + s.waste + '%.',
        debriefTitle: 'React to signals, not noise', debrief: 'Investigate signals and runs, stop tampering, and keep limits based on the process.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your line, your costs', minutes: 8, bloom: 'L5', panel: 'Your chart design', goal: 'min', sharp: 3, metricName: 'yearly quality-control cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the shift size, how often it happens and the costs. Design the chart within 8 minutes.',
      controls, model,
      setup: (r) => ({ shift: +(0.75 + r() * 1.25).toFixed(2), mtbs: Math.round(30 + r() * 90), falseCost: Math.round(5000 + r() * 12000), badPerHr: Math.round(6000 + r() * 16000), fixedChk: Math.round(80 + r() * 200), perPiece: Math.round(30 + r() * 90), hours: 6000, note: 'Check how big the shift is: small shifts need larger samples or run rules.' }),
      debrief: 'Big shifts are caught with small samples; small shifts need larger samples or run rules. Costs decide how wide the limits should be.' },
    reflect: { title: 'Signal and noise', prompts: ['What chart design did you choose in Mission 2, and why?', 'Explain the trade-off between false alarms and missed shifts.', 'Name a process in your life or work you could track on a control chart. What would count as a signal?'],
      rubric: [['Concepts', 'Correct use of limits, ARL and run rules', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real process', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Process Capability and Six Sigma.' }
  });
})();
