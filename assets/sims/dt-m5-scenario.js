// @page dt-m5-scenario som/industry-5-scenarios Industry 5.0 Scenarios
(function () {
  const SC = [['boom', 'Tech boom'], ['climate', 'Climate shock'], ['split', 'Geopolitical split']];
  const controls = [
    { id: 'auto', label: 'Automation level', options: [['low', 'Low: mostly manual'], ['cobot', 'Cobots alongside skilled workers'], ['lights', 'Lights-out: fully automated']], value: 'lights' },
    { id: 'ren', label: 'Renewable power share (%)', min: 0, max: 100, step: 25, value: 0 },
    { id: 'src', label: 'Share of critical parts sourced in India (%)', min: 20, max: 80, step: 20, value: 20 },
    { id: 'skill', label: 'Workforce model', options: [['min', 'Minimum staff, contract labour'], ['up', 'Upskilled core team with career paths']], value: 'min' }];
  function score(v, s) {
    const a = { low: 0, cobot: 1, lights: 2 }[v.auto];
    let x = 50;
    x += s === 'boom' ? [ -10, 12, 18 ][a] : s === 'climate' ? [ 0, 6, -2 ][a] : [ 2, 8, -10 ][a];             // lights-out plants depend on imported tech and parts
    x += v.ren / 100 * (s === 'climate' ? 30 : s === 'boom' ? 6 : 10) - v.ren / 100 * 6;                      // renewables cost a little but hedge energy and carbon shocks
    x += (v.src - 20) / 60 * (s === 'split' ? 28 : s === 'climate' ? 6 : 4) - (v.src - 20) / 60 * 6;      // PLI-backed local suppliers grow in a boom too
    x += v.skill === 'up' ? (s === 'boom' ? 8 : 10) - 4 : (a === 1 ? -6 : 0);                                  // cobots need skilled people
    return Math.max(0, Math.min(100, x));
  }
  function model(v, c) {
    const sc = SC.map(([k]) => score(v, k));
    const ev = sc.reduce((a, x, i) => a + x * c.p[i], 0);
    const worst = Math.min(...sc);
    const metric = 0.6 * ev + 0.4 * worst;                                                        // robust choice: good on average and not terrible in any future
    return { metric, kpis: [['Robustness score', metric.toFixed(1)], ['Expected score', ev.toFixed(1)], ['Worst scenario', SC[sc.indexOf(worst)][1] + ' (' + worst.toFixed(0) + ')'], ['Scenario weights', c.p.map(p => Math.round(p * 100) + '%').join(' · ')]],
      chart: { type: 'bar', labels: SC.map(s => s[1]), ymax: 100, series: [{ name: 'Plant performance in 2030', data: sc.map(x => Math.round(x)) }] },
      note: c.note };
  }
  const BASE = { p: [0.4, 0.3, 0.3], note: 'Case: a Pune EV component maker designs its 2030 plant. Three futures are plausible. The robustness score rewards a plan that does well on average and avoids a bad outcome in any future.' };

  SIMKIT.run({
    id: 'dt-m5-scenario', course: 'SOM', courseKey: 'som', module: 'M5', co: 'CO5', icon: '🔭', bloom: 'L4 to L6', minutes: 50,
    title: 'Industry 5.0 Scenarios', tagline: 'Design a 2030 EV component plant that holds up in a tech boom, a climate shock and a geopolitical split.',
    concept: {
      idea: { title: 'Industry 5.0 puts people, planet and resilience next to productivity.', html: `<p class="muted"><b style="color:var(--ink)">Industry 4.0</b> focused on connecting machines and data for efficiency. In 2021 the European Commission described <b style="color:var(--ink)">Industry 5.0</b> as adding three values: <b style="color:var(--ink)">human-centric</b> work (technology that supports workers, such as cobots), <b style="color:var(--ink)">sustainable</b> operations (renewable energy, circularity) and <b style="color:var(--ink)">resilient</b> supply chains that can absorb shocks.</p>
        <p class="muted" style="margin-top:12px">Because the future is uncertain, strategists use <b style="color:var(--ink)">scenario planning</b>, made famous by Shell in the 1970s. Instead of betting on one forecast, they test plans against several plausible futures and prefer <b style="color:var(--ink)">robust</b> plans that do well enough in all of them. For India, scenarios might include rapid EV adoption, climate shocks such as heatwaves and floods, and shifts in global trade.</p>` },
      formula: { kicker: 'Robust choice', f: 'Robustness = 0.6 × Expected score across scenarios + 0.4 × Worst-case score', note: 'A plan that wins big in one future but fails in another is fragile. Robust plans avoid disaster everywhere.' },
      terms: [['Industry 5.0', 'human-centric, sustainable and resilient industry, as framed by the European Commission in 2021'], ['Cobot', 'a collaborative robot designed to work alongside people'], ['Scenario planning', 'testing strategies against several plausible futures'], ['Robust strategy', 'a plan that performs acceptably across many futures'], ['Lights-out factory', 'a highly automated plant that can run with very few people']],
      cases: [['Shell scenarios', 'Shell\'s scenario team is widely credited with helping the company prepare for the 1973 oil shock.'],
        ['European Commission, 2021', 'Published "Industry 5.0: Towards a sustainable, human-centric and resilient European industry".'],
        ['Cobots in India', 'Indian auto and electronics plants are adding collaborative robots for tasks such as screwing and inspection.'],
        ['Renewable power', 'Many Indian manufacturers buy rooftop and open-access solar to cut cost and emissions.'],
        ['PLI schemes', 'India\'s production-linked incentives encourage local manufacturing of batteries, electronics and EV parts.'],
        ['Heatwaves', 'Recent Indian heatwaves have affected worker health and power supply, a reminder of climate risk to plants.']],
      sources: 'European Commission (2021), Industry 5.0; Schwartz, The Art of the Long View; public descriptions of Shell scenario planning',
      extra: [{ kicker: 'Three futures in this game', title: 'Plausible 2030 scenarios', cols: 3, items: [['Tech boom', 'Fast EV growth, cheap automation, open trade'], ['Climate shock', 'Heat, water stress and carbon costs bite'], ['Geopolitical split', 'Trade blocs, import curbs, part shortages']] }]
    },
    quiz: [
      { q: 'Which value did the European Commission NOT list as part of Industry 5.0?', o: ['Maximum labour cost cutting', 'Human-centric', 'Sustainable', 'Resilient'], a: 0 },
      { q: 'What is a robust strategy?', o: ['One that performs acceptably across many futures', 'One that is best in the most likely future only', 'One with the lowest cost', 'One with the most robots'], a: 0 },
      { q: 'Which company is famous for scenario planning?', o: ['Shell', 'Amazon', 'Zara', 'Toyota'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: '4.0 or 5.0?', bloom: 'L2', pick: 10, panel: 'Which idea fits each practice?',
        brief: 'Classify each practice as mainly Industry 4.0 (efficiency through connectivity) or Industry 5.0 (human-centric, sustainable, resilient).',
        buckets: [{ id: '4', label: 'Industry 4.0' }, { id: '5', label: 'Industry 5.0' }],
        items: [{ t: 'Connecting every machine to measure OEE', b: '4', why: 'Connectivity for efficiency.' },
          { t: 'Cobots that take heavy lifting off workers', b: '5', why: 'Human-centric.' },
          { t: 'Real-time production dashboards', b: '4', why: 'Data and visibility.' },
          { t: 'Designing products for repair and recycling', b: '5', why: 'Sustainable and circular.' },
          { t: 'Cloud ERP integration', b: '4', why: 'Digital integration.' },
          { t: 'Dual sourcing critical chips from two regions', b: '5', why: 'Resilience.' },
          { t: 'Exoskeletons for warehouse staff', b: '5', why: 'Worker well-being.' },
          { t: 'Predictive maintenance with sensors', b: '4', why: 'Efficiency through data.' },
          { t: 'Running the plant on solar plus storage', b: '5', why: 'Sustainability.' },
          { t: 'Automated guided vehicles moving parts', b: '4', why: 'Automation for efficiency.' },
          { t: 'Jobs redesigned so workers supervise and improve AI systems', b: '5', why: 'Human-centric.' },
          { t: 'Digital twin of a production line', b: '4', why: 'Digital modelling for efficiency.' }],
        debriefTitle: '5.0 builds on 4.0', debrief: 'Industry 5.0 does not replace Industry 4.0. It adds people, planet and resilience to the goals that technology serves.' },
      { type: 'sliders', level: 'Applied · Analyze and Create', title: 'Design a robust 2030 plant', bloom: 'L6', panel: 'Your 2030 plant design', goal: 'max', floorRatio: 0.6, metricName: 'robustness score', metricDp: 1,
        brief: 'The default design is a lights-out plant on grid power with mostly imported parts and minimum staff. It looks great in a tech boom. Test it against all three futures and build a more robust design.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Robust beats optimal', debrief: 'Robust designs use cobots with an upskilled team, a high renewable share and more local sourcing. They give up a little in the tech boom but avoid failure in a climate shock or a trade split.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Signposts', bloom: 'L5',
        brief: 'Your plan is approved. Over the next years, early signals appear. Four decisions follow.',
        start: { fit: 50, cost: 50, people: 50 },
        kpis: [{ key: 'fit', label: 'Fit with the future', suffix: '%' }, { key: 'cost', label: 'Cost index' }, { key: 'people', label: 'Workforce engagement', suffix: '%' }],
        rounds: [
          { title: 'Signposts', text: 'How will you know which future is arriving?', options: [
            { t: 'Track signposts: EV sales, carbon prices, import curbs, heat days', fx: { fit: 12 }, note: 'Signposts tell you when to shift the plan.' },
            { t: 'Review the plan every five years', fx: { fit: -8 }, note: 'Too slow for a fast-changing world.' }] },
          { title: 'Import curbs', text: 'New rules limit some imported battery parts.', options: [
            { t: 'Activate the local supplier development plan you prepared', fx: { fit: 10, cost: 4 }, note: 'Pre-planned options let you move fast.' },
            { t: 'Wait and see', fx: { fit: -10 }, note: 'Competitors with local suppliers win orders.' }] },
          { title: 'Automation pressure', text: 'A board member wants to cut 40 percent of staff with robots.', options: [
            { t: 'Automate dull and dangerous tasks; redeploy and reskill people', fx: { people: 15, fit: 5, cost: 2 }, note: 'Human-centric automation keeps skills and goodwill.' },
            { t: 'Cut staff as fast as possible', fx: { people: -18, cost: -4 }, note: 'Savings now, skills and trust lost.' }] },
          { title: 'Heatwave', text: 'Shop-floor temperatures reach 42°C in May.', options: [
            { t: 'Invest in cooling, shift timing and worker health checks', fx: { people: 10, fit: 6, cost: 3 }, note: 'Climate adaptation protects people and output.' },
            { t: 'Keep normal shifts', fx: { people: -12, fit: -6 }, note: 'Heat stress hurts safety and productivity.' }] }],
        score: (s) => 0.4 * Math.min(100, s.fit) + 0.2 * (100 - s.cost) + 0.4 * Math.min(100, s.people),
        summary: (s) => 'Future fit ' + s.fit + '%, cost index ' + s.cost + ', engagement ' + s.people + '%.',
        debriefTitle: 'Plan, watch, adapt', debrief: 'Scenario planning works when you track signposts, prepare options in advance and keep people at the centre.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Create', title: 'Your board\'s view of the future', minutes: 10, bloom: 'L6', panel: 'Your 2030 plant design', goal: 'max', floorRatio: 0.6, metricName: 'robustness score', metricDp: 1,
      brief: 'Your team code gives your board different beliefs about which future is likely. Design the most robust plant within 10 minutes.',
      controls, model,
      setup: (r) => { const a = 0.15 + r() * 0.6, b = (1 - a) * (0.2 + r() * 0.6); return { p: [+a.toFixed(2), +b.toFixed(2), +(1 - a - b).toFixed(2)], note: 'Your board weighs the futures differently. The worst case still counts for 40 percent.' }; },
      debrief: 'Different beliefs shift the best design, but robust plans change less than you might expect.' },
    reflect: { title: 'Which future are you ready for?', prompts: ['Describe your robust design in Mission 2. What did you give up for robustness?', 'Explain the difference between Industry 4.0 and Industry 5.0 with a example.', 'Write three short scenarios for an industry you know, in India or your own country (pharma, textiles, IT services, food) and one robust move that works in all three.'],
      rubric: [['Concepts', 'Correct use of Industry 5.0 and scenario planning', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own scenario scores', 'Some numbers', 'General', 'None'], ['Creativity and rigour', 'Distinct, plausible scenarios and a truly robust move', 'Plausible scenarios', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Human or AI Agent? Decide which control-room calls an AI agent can take.' }
  });
})();
