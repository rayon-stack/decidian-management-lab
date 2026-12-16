// @page bs-anova statistics/anova-store-trial ANOVA Store Trial
(function () {
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  // Paulson's approximation to the F distribution: p-value of an observed F
  const pF = (F, a, b) => { const f = Math.cbrt(F), z = ((1 - 2 / (9 * b)) * f - (1 - 2 / (9 * a))) / Math.sqrt(2 / (9 * a) + f * f * 2 / (9 * b)); return 1 - Phi(z); };
  function rng(seed) { let s = seed; const u = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; return () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()); }
  const L = ['A (current)', 'B', 'C', 'D'];
  const controls = [
    { id: 'n', label: 'Trial stores per layout', min: 3, max: 21, step: 2, value: 3, grid: 10 },
    { id: 'a', label: 'Decision rule', options: [['0.01', 'ANOVA at α = 1%'], ['0.05', 'ANOVA at α = 5%'], ['0.1', 'ANOVA at α = 10%'], ['1', 'No test: roll out the top sample mean']], value: '1' }];
  function model(v, c) {
    const z = rng(4242), R = 3000, k = 4, n = v.n, df2 = k * (n - 1), a = +v.a;
    const pick = [0, 0, 0, 0]; let val = 0;
    for (let r = 0; r < R; r++) {
      const U = r < R * c.p0 ? c.u0 : c.u; // in some worlds the new layouts are duds
      const m = U.map(mu => mu + c.sd / Math.sqrt(n) * z());
      const g = m.reduce((s, x) => s + x, 0) / k, ssb = n * m.reduce((s, x) => s + (x - g) ** 2, 0);
      const ssw = c.sd * c.sd * df2 * Math.pow(Math.max(0, 1 - 2 / (9 * df2) + z() * Math.sqrt(2 / (9 * df2))), 3);
      const F = (ssb / (k - 1)) / (ssw / df2);
      let j = 0; if (a >= 1 || pF(F, k - 1, df2) < a) { j = m.indexOf(Math.max(...m)); }
      pick[j]++; val += j === 0 ? 0 : U[j] * c.S * 52 / 100 - c.roll;
    }
    const gain = val / R, test = k * n * c.tc, net = gain - test;
    return { metric: net,
      kpis: [['Expected net gain in year one (INR lakh)', net.toFixed(0)], ['Expected gain from the rollout / trial cost', gain.toFixed(0) + ' / ' + test.toFixed(0)], ['Chance the best layout (C) is chosen', (100 * pick[2] / R).toFixed(0) + '%'], ['Chance a worse-than-current layout is chosen', (100 * c.u.reduce((s, x, i) => s + (x < 0 ? pick[i] : 0), 0) / R).toFixed(0) + '%']],
      chart: { type: 'bar', labels: L, y: 'share of trials (%)', series: [{ name: 'How often each layout is chosen', data: pick.map(p => +(100 * p / R).toFixed(1)) }] },
      note: 'Past layout trials show that about ' + Math.round(100 * c.p0) + '% of new ideas do nothing or hurt. If the ideas work, weekly sales change per store (INR thousand) is ' + L.map((l, i) => l.split(' ')[0] + ' ' + (c.u[i] > 0 ? '+' : '') + c.u[i]).join(', ') + '; if they are duds, ' + L.map((l, i) => l.split(' ')[0] + ' ' + (c.u0[i] > 0 ? '+' : '') + c.u0[i]).join(', ') + '. Store-to-store SD ' + c.sd + '. Rolling out a new layout to ' + c.S + ' stores costs INR ' + c.roll + ' lakh; each trial store costs INR ' + c.tc + ' lakh. Based on 3,000 simulated trials. ' + c.note };
  }
  const BASE = { u: [0, 1, 7, -3], u0: [0, -1, 0, -2], p0: 0.5, sd: 9, S: 300, roll: 300, tc: 2.5, note: 'Case: a value retail chain testing shelf layouts. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'bs-anova', course: 'BS', courseKey: 'bs', module: 'M4', co: '', icon: '🛒', bloom: 'L3 to L5', minutes: 40,
    title: 'ANOVA Store Trial', tagline: 'Test four shelf layouts across stores and decide when the differences are real enough to roll out.',
    concept: {
      idea: { title: 'Several groups, one question: are the means really different?', html: `<p class="muted">With more than two groups, running many t tests inflates the chance of a false alarm. <b style="color:var(--ink)">One-way analysis of variance (ANOVA)</b> tests all the means at once. It splits total variation into variation <b style="color:var(--ink)">between groups</b> (are the layouts different?) and variation <b style="color:var(--ink)">within groups</b> (how much do stores differ anyway?).</p>
        <p class="muted" style="margin-top:12px">The <b style="color:var(--ink)">F statistic</b> is the ratio of the two mean squares. A large F means the group means differ by more than store noise would explain. If F is significant, a <b style="color:var(--ink)">post-hoc test</b> such as Tukey-Kramer shows which pairs differ. With few stores, noise can make a poor layout look best; the test guards against that, and the sample size decides how often you find the real winner.</p>` },
      formula: { kicker: 'One-way ANOVA', f: 'SST = SSB + SSW\nMSB = SSB ÷ (c - 1),   MSW = SSW ÷ (n_total - c)\nF = MSB ÷ MSW,  with (c - 1, n_total - c) degrees of freedom', note: 'c = number of groups. Assumes independent samples, similar spreads and roughly normal data.' },
      terms: [['Factor', 'the variable that defines the groups, here layout'], ['Between-group variation', 'how far group means differ'], ['Within-group variation', 'noise among units in the same group'], ['F statistic', 'between ÷ within mean squares'], ['Post-hoc test', 'finds which pairs of means differ']],
      cases: [['Retail chains', 'Indian value retailers trial layouts and planograms in a few stores first.'],
        ['Agriculture', 'Fisher built ANOVA at Rothamsted to compare fertilisers.'],
        ['Marketing', 'Compare response to three ad versions.'],
        ['Manufacturing', 'Compare yield across four machine settings.'],
        ['Banking', 'Compare service times across branch formats.'],
        ['Education', 'Compare scores across teaching methods.']],
      sources: 'Levine, Stephan and Szabat, Statistics for Managers Using Microsoft Excel, Chapter 11 Analysis of Variance; Translating Statistics to Make Decisions'
    },
    quiz: [
      { q: 'Why not run six t tests to compare four layouts?', o: ['The chance of at least one false alarm grows', 't tests cannot compare means', 'ANOVA is always more powerful', 'It needs more data'], a: 0 },
      { q: 'F is large when...', o: ['Between-group variation is large compared with within-group noise', 'All group means are equal', 'Within-group variation is large', 'Sample sizes are equal'], a: 0 },
      { q: 'A significant F tells you...', o: ['At least one mean differs, not which one', 'Every mean differs', 'Layout C is best', 'Nothing'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Between or within?', bloom: 'L2', pick: 10, panel: 'Which variation is this?',
        brief: 'Classify each source of difference in the store trial.',
        buckets: [{ id: 'b', label: 'Between groups (the layout effect)' }, { id: 'w', label: 'Within groups (noise)' }],
        items: [{ t: 'Layout C stores sell more on average than layout A stores', b: 'b', why: 'Difference between group means.' },
          { t: 'Two layout C stores differ because one is near a bus stand', b: 'w', why: 'Store noise.' },
          { t: 'Local festivals lift one store\'s sales', b: 'w', why: 'Not the layout.' },
          { t: 'Average sales differ across the four layouts', b: 'b', why: 'Factor effect.' },
          { t: 'Store managers vary in skill', b: 'w', why: 'Noise within each group.' },
          { t: 'Mean square for layouts', b: 'b', why: 'MSB.' },
          { t: 'Mean square error', b: 'w', why: 'MSW.' },
          { t: 'Weather differs between towns', b: 'w', why: 'Noise.' },
          { t: 'Layout D lowers basket size everywhere', b: 'b', why: 'A layout effect.' },
          { t: 'Store size differences within one layout group', b: 'w', why: 'Noise (or a blocking factor).' },
          { t: 'The F numerator', b: 'b', why: 'Between-group mean square.' },
          { t: 'The F denominator', b: 'w', why: 'Within-group mean square.' }],
        debriefTitle: 'Signal over noise', debrief: 'ANOVA compares the layout signal with the store-to-store noise. Only a big enough ratio counts as evidence.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the trial', bloom: 'L5', panel: 'Trial size and decision rule', goal: 'max', floorRatio: 0, floor: -100, metricName: 'expected net gain (INR lakh)', metricDp: 0,
        brief: 'The category head wants a quick trial: 3 stores per layout, then roll out whichever layout sells most. A rollout costs INR 300 lakh, a poor layout hurts sales for a year, and about half of past layout ideas turned out to be duds. Choose the trial size and the decision rule.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Enough stores, and let the test speak', debrief: 'The best design is about 15 stores per layout with ANOVA at α = 10%: expected net gain about INR 147 lakh. It rolls out layout C when the ideas work and usually keeps the current layout when they are duds. Three stores with "pick the top mean" earns only about INR 56 lakh: store noise often crowns a dud, and you pay INR 300 lakh to roll it out. A strict 1% level is too cautious here and misses good layouts.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Reading the trial', bloom: 'L5',
        brief: 'Four questions after the trial ends.',
        start: { rigour: 50, risk: 50, value: 50 },
        kpis: [{ key: 'rigour', label: 'Rigour', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'value', label: 'Value index' }],
        rounds: [
          { title: 'Significant F', text: 'F is significant. Marketing wants to launch layout C now.', options: [
            { t: 'Run Tukey-Kramer to confirm C beats the others', fx: { rigour: 12, risk: -6 }, note: 'F says some mean differs, not which.' },
            { t: 'Launch C immediately', fx: { risk: 6 }, note: 'C may not differ from B.' }] },
          { title: 'Unequal spreads', text: 'Layout D stores vary far more than others.', options: [
            { t: 'Check equal variances (Levene test) before trusting F', fx: { rigour: 10 }, note: 'An ANOVA assumption.' },
            { t: 'Ignore it', fx: { rigour: -6 }, note: 'F can mislead.' }] },
          { title: 'Store size', text: 'Big and small stores were mixed at random.', options: [
            { t: 'Block by store size next time (randomised block design)', fx: { rigour: 8, value: 6 }, note: 'Removes a known source of noise.' },
            { t: 'Add more stores only', fx: { value: -2 }, note: 'Costlier than blocking.' }] },
          { title: 'Not significant', text: 'Another trial shows no significant F.', options: [
            { t: 'Keep the current layout; the trial may lack power', fx: { risk: -8 }, note: 'No evidence is not evidence of no effect.' },
            { t: 'Declare all layouts equal forever', fx: { rigour: -8 }, note: 'Overreads a small trial.' }] }],
        score: (s) => 0.4 * Math.min(100, s.rigour) + 0.3 * (100 - s.risk) + 0.3 * Math.min(100, s.value),
        summary: (s) => 'Rigour ' + s.rigour + '%, risk ' + s.risk + '%, value ' + s.value + '.',
        debriefTitle: 'F is the start, not the end', debrief: 'Check assumptions, follow up with post-hoc tests and design trials with enough power.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your stores, your noise', minutes: 10, bloom: 'L5', panel: 'Trial size and decision rule', goal: 'max', floorRatio: 0, floor: -100, metricName: 'expected net gain (INR lakh)', metricDp: 0,
      brief: 'Your team code changes the layout effects, store noise and costs. Design the trial in 10 minutes.',
      controls, model,
      setup: (r) => ({ u: [0, Math.round(-1 + r() * 4), Math.round(5 + r() * 4), Math.round(-5 + r() * 3)], u0: [0, -1, 0, -2], p0: +(0.3 + r() * 0.4).toFixed(2), sd: Math.round(7 + r() * 5), S: 300, roll: Math.round(200 + r() * 150), tc: +(1.5 + r() * 1.5).toFixed(1), note: 'Noisy stores need bigger trials.' }),
      debrief: 'Size the trial to the noise, and let ANOVA stop you rolling out a layout that only looked good by chance.' },
    reflect: { title: 'Real differences', prompts: ['What design did you choose in Mission 2, and how often did it pick layout C?', 'Explain in your own words what F compares.', 'Describe a comparison of three or more groups in your work or studies. What would be the noise?'],
      rubric: [['Concepts', 'Correct use of F, SSB and SSW', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next module: Correlation, Regression and Time Series.' }
  });
})();
