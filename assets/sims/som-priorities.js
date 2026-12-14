// @page som-priorities som/competitive-priorities Competitive Priorities
(function () {
  const P = [['cost', 'Low cost'], ['qual', 'Quality'], ['speed', 'Delivery speed'], ['dep', 'Delivery reliability'], ['flex', 'Flexibility and variety']];
  const controls = P.map(([id, l]) => ({ id, label: 'Improvement budget for ' + l + ' (INR crore)', min: 0, max: 10, step: 1, value: id === 'flex' ? 6 : id === 'speed' ? 4 : 0 }));
  function model(v, c) {
    const used = P.reduce((a, [k]) => a + v[k], 0);
    const lvl = {}; P.forEach(([k]) => lvl[k] = c.base[k] + 30 * (1 - Math.exp(-v[k] / 4)));     // capability 0-100 with diminishing returns
    // qualifiers: below the threshold, customers do not consider you at all
    const qualPen = P.reduce((a, [k]) => a + (c.qual[k] ? Math.max(0, c.qual[k] - lvl[k]) * 2.2 : 0), 0);
    const win = P.reduce((a, [k]) => a + c.w[k] * lvl[k], 0);
    const share = Math.max(0, (win - 50) * 0.9 - qualPen) - Math.max(0, used - c.budget) * 4;
    return { metric: share, kpis: [['Market share in the segment', share.toFixed(1) + '%'], ['Budget used', used + ' / ' + c.budget + ' crore'], ['Qualifiers missed', P.filter(([k]) => c.qual[k] && lvl[k] < c.qual[k]).map(p => p[1]).join(', ') || 'None'], ['Strongest capability', P.reduce((a, [k, l]) => lvl[k] > a[0] ? [lvl[k], l] : a, [0, ''])[1]]],
      chart: { type: 'bar', labels: P.map(p => p[1]), ymax: 100, series: [{ name: 'Your capability', data: P.map(([k]) => +lvl[k].toFixed(0)) }, { name: 'Qualifier threshold', data: P.map(([k]) => c.qual[k] || 0) }, { name: 'Weight customers give (× 100)', data: P.map(([k]) => Math.round(c.w[k] * 100)) }] },
      note: c.note };
  }
  const BASE = { budget: 10, base: { cost: 50, qual: 55, speed: 50, dep: 52, flex: 45 }, qual: { qual: 70, dep: 65 }, w: { cost: 0.4, qual: 0.15, speed: 0.1, dep: 0.25, flex: 0.1 }, note: 'Segment: commuter motorcycles in rural and semi-urban India. Buyers want low price and a bike that never lets them down. Quality and reliability are qualifiers; price is the main order winner.' };

  SIMKIT.run({
    id: 'som-priorities', course: 'SOM', courseKey: 'som', module: 'M1', co: '', icon: '🏁', bloom: 'L2 to L4', minutes: 40,
    title: 'Competitive Priorities', tagline: 'Decide what operations should be best at. Meet the qualifiers, then win on the order winners customers value most.',
    concept: {
      idea: { title: 'Operations strategy turns a market position into capabilities.', html: `<p class="muted">Operations can compete on <b style="color:var(--ink)">cost</b>, <b style="color:var(--ink)">quality</b>, <b style="color:var(--ink)">delivery speed</b>, <b style="color:var(--ink)">delivery reliability</b> and <b style="color:var(--ink)">flexibility</b>. Terry Hill introduced <b style="color:var(--ink)">order qualifiers</b> (what you must have just to be considered) and <b style="color:var(--ink)">order winners</b> (what makes customers choose you). Skinner's idea of the <b style="color:var(--ink)">focused factory</b> warns that trying to be best at everything usually makes you best at nothing.</p>
        <p class="muted" style="margin-top:12px">Qualifiers do not win orders, but missing one loses them. Once qualifiers are met, extra money should go to the order winners of your target segment. Different segments of the same industry, such as commuter and premium motorcycles, need different priorities, and sometimes different plants.</p>` },
      formula: { kicker: 'A simple rule', f: 'First: reach every qualifier threshold\nThen: invest in order winners by the weight customers give them', note: 'Order winners and qualifiers change over time; yesterday\'s winner (quality in the 1980s) can become today\'s qualifier.' },
      terms: [['Order qualifier', 'a minimum standard needed to be considered'], ['Order winner', 'a feature that makes customers choose you over rivals'], ['Trade-off', 'improving one priority may cost another'], ['Focused factory', 'a plant designed around a limited set of priorities'], ['Operations strategy', 'how operations resources support the business strategy']],
      cases: [['Hero and Bajaj commuter bikes', 'In the commuter segment, price, fuel economy and reliability matter most.'],
        ['Royal Enfield', 'Competes on brand, design and experience rather than lowest cost.'],
        ['Zara', 'Competes on speed and flexibility with short design-to-shelf cycles.'],
        ['Southwest and IndiGo', 'Low-cost airlines focus on cost and on-time performance.'],
        ['Aravind Eye Care', 'Delivers high-quality cataract surgery at very low cost through standardised, high-volume processes.'],
        ['Toyota', 'Built quality and reliability that became qualifiers for the whole car industry.']],
      sources: 'Hill, Manufacturing Strategy; Skinner (1974), The Focused Factory, HBR; Krajewski, Malhotra and Ritzman, Operations Management; Jacobs and Chase, Operations and Supply Chain Management',
      extra: [{ kicker: 'Five priorities', title: 'What operations can compete on', cols: 3, items: [['Cost', 'Low unit cost, efficient processes'], ['Quality', 'Consistent, high-performance products'], ['Time', 'Fast and reliable delivery'], ['Flexibility', 'Variety, customisation and volume changes'], ['Innovation', 'Speed of new products']] }]
    },
    quiz: [
      { q: 'What happens if a firm misses an order qualifier?', o: ['Customers do not consider it at all', 'It wins more orders', 'Nothing changes', 'Its costs fall'], a: 0 },
      { q: 'Who introduced order winners and qualifiers?', o: ['Terry Hill', 'Henry Ford', 'Peter Drucker', 'Michael Porter'], a: 0 },
      { q: 'What does the focused factory idea suggest?', o: ['Design each plant around a limited set of priorities', 'Make every plant best at everything', 'Close small plants', 'Outsource all production'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Winner or qualifier?', bloom: 'L2', pick: 10, panel: 'For the segment named, is each item an order winner or a qualifier?',
        brief: 'For each segment, decide whether the named feature is an order winner or an order qualifier.',
        buckets: [{ id: 'w', label: 'Order winner' }, { id: 'q', label: 'Order qualifier' }],
        items: [{ t: 'Budget airline: low fare', b: 'w', why: 'Price wins the booking.' },
          { t: 'Budget airline: safety certification', b: 'q', why: 'Required, but it does not win bookings.' },
          { t: 'Quick commerce: 10-minute delivery', b: 'w', why: 'Speed is the reason to choose it.' },
          { t: 'Quick commerce: correct items', b: 'q', why: 'Expected by all.' },
          { t: 'Luxury watch: craftsmanship', b: 'w', why: 'Wins the sale.' },
          { t: 'Pharma supplier: GMP compliance', b: 'q', why: 'Needed to sell at all.' },
          { t: 'Commuter bike: low price and mileage', b: 'w', why: 'Main choice factor.' },
          { t: 'Commuter bike: a dealer service network', b: 'q', why: 'Buyers expect it.' },
          { t: 'Custom furniture: design flexibility', b: 'w', why: 'Customisation wins.' },
          { t: 'Cement for builders: meeting BIS standards', b: 'q', why: 'Basic requirement.' },
          { t: 'Hospital emergency: speed of care', b: 'w', why: 'Time is critical.' },
          { t: 'Hospital emergency: hygiene', b: 'q', why: 'Non-negotiable baseline.' }],
        debriefTitle: 'Know what gets you considered and what gets you chosen', debrief: 'Qualifiers are the entry ticket. Order winners decide the choice among firms that qualify.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Invest INR 10 crore', bloom: 'L4', panel: 'Your improvement budget (INR 10 crore)', goal: 'max', floorRatio: 0.3, metricName: 'market share in the segment (%)', metricDp: 1,
        brief: 'A two-wheeler maker wants to grow in commuter motorcycles. The default plan spends on variety and speed. Use the chart to see qualifiers and customer weights, then spend INR 10 crore for the highest market share.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Qualifiers first, then the big order winner', debrief: 'The best plans lift quality and reliability just past their thresholds, then put the rest into cost, the main order winner. Variety and speed matter little to this segment.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Two segments, one plant?', bloom: 'L4',
        brief: 'The firm also wants to sell premium bikes. Four decisions follow.',
        start: { fit: 50, cost: 50, share: 50 },
        kpis: [{ key: 'fit', label: 'Strategic fit', suffix: '%' }, { key: 'cost', label: 'Cost index' }, { key: 'share', label: 'Share index' }],
        rounds: [
          { title: 'Plant', text: 'Premium bikes need fine finishing and more variants.', options: [
            { t: 'Create a separate focused line (plant within a plant)', fx: { fit: 15, cost: 4, share: 6 }, note: 'Different priorities, different processes.' },
            { t: 'Mix both on the commuter line', fx: { fit: -12, cost: 6 }, note: 'The line is good at neither.' }] },
          { title: 'Metrics', text: 'Managers are measured only on cost per bike.', options: [
            { t: 'Use segment-specific metrics: cost for commuter, quality and lead time for premium', fx: { fit: 10, share: 4 }, note: 'Metrics must match priorities.' },
            { t: 'Keep one cost metric', fx: { fit: -8 }, note: 'Premium quality suffers.' }] },
          { title: 'Shifting qualifiers', text: 'Fuel injection and ABS are becoming standard.', options: [
            { t: 'Treat them as new qualifiers and plan to meet them', fx: { share: 8, cost: 3 }, note: 'Yesterday\'s winners become tomorrow\'s qualifiers.' },
            { t: 'Ignore until regulation forces it', fx: { share: -8 }, note: 'Buyers drop you first.' }] },
          { title: 'Trade-offs', text: 'Engineers say lower cost will reduce quality.', options: [
            { t: 'Use lean and design changes that cut cost without hurting quality', fx: { cost: -6, fit: 5 }, note: 'Some trade-offs can be broken by better processes.' },
            { t: 'Accept lower quality', fx: { share: -10 }, note: 'You fall below the qualifier.' }] }],
        score: (s) => 0.4 * Math.min(100, s.fit) + 0.25 * (100 - Math.max(0, s.cost - 20)) + 0.35 * Math.min(100, s.share),
        summary: (s) => 'Fit ' + s.fit + '%, cost index ' + s.cost + ', share index ' + s.share + '.',
        debriefTitle: 'Focus and fit', debrief: 'Separate operations for different priorities, align metrics, track shifting qualifiers and break trade-offs with process improvement.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your segment, your priorities', minutes: 10, bloom: 'L5', panel: 'Your improvement budget', goal: 'max', floorRatio: 0.3, metricName: 'market share in the segment (%)', metricDp: 1,
      brief: 'Your team code gives a different segment with its own weights and qualifiers. Spend the budget for the highest share within 10 minutes.',
      controls, model,
      setup: (r) => { const w = {}; let s = 0; P.forEach(([k]) => { w[k] = 0.05 + r(); s += w[k]; }); P.forEach(([k]) => w[k] = +(w[k] / s).toFixed(2)); const base = {}; P.forEach(([k]) => base[k] = Math.round(40 + r() * 20)); const ks = P.map(p => p[0]).sort(() => r() - 0.5); const qual = {}; qual[ks[0]] = Math.round(62 + r() * 10); qual[ks[1]] = Math.round(60 + r() * 10); return { budget: 8 + Math.floor(r() * 5), base, qual, w, note: 'Your segment differs. Check which bars have a qualifier threshold.' }; },
      debrief: 'Every segment has its own qualifiers and winners. Meeting qualifiers is cheap insurance; winners deserve the rest.' },
    reflect: { title: 'What should your operations be best at?', prompts: ['How did you split the budget in Mission 2, and why?', 'Explain the difference between order winners and qualifiers with an example.', 'Pick a company you know. List two qualifiers and two order winners for its main customers, and one operations decision that supports them.'],
      rubric: [['Concepts', 'Correct use of priorities, winners and qualifiers', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific company and decision', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Productivity Tracker measures how well inputs become outputs.' }
  });
})();
