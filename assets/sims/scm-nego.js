// @page scm-nego scm/supplier-negotiation Supplier Negotiation
(function () {
  const controls = [
    { id: 'batna', label: 'Preparation of your alternative (BATNA)', options: [['none', 'No alternative prepared'], ['quote', 'Two qualified alternative suppliers have quoted']], value: 'none' },
    { id: 'open', label: 'Opening offer: price cut asked (%)', min: 0, max: 30, step: 2, value: 30 },
    { id: 'pat', label: 'Concession pattern', options: [['big', 'Large early concessions'], ['small', 'Small, shrinking concessions, each traded for something']], value: 'big' },
    { id: 'pkg', label: 'What you offer in exchange', options: [['none', 'Nothing: price only'], ['pay', 'Faster payment: 30 days instead of 75'], ['vol', 'Two-year volume commitment'], ['both', 'Faster payment and a two-year commitment']], value: 'none' }];
  function model(v, c) {
    // supplier's lowest acceptable price falls when the buyer offers things that cost the buyer little but are worth a lot to the supplier
    const relief = { none: 0, pay: c.payV, vol: c.volV, both: c.payV + c.volV }[v.pkg];
    const sMin = c.sMin + relief;                                            // % cut the supplier can accept at most
    const bOwn = { none: 0, pay: c.payC, vol: c.volC, both: c.payC + c.volC }[v.pkg];   // what the package costs the buyer, in % of spend
    const batna = v.batna === 'quote' ? c.alt : 0;                           // cut available elsewhere
    // settlement: anchoring pulls towards the opening ask; BATNA and concession style shift power
    const anchor = Math.min(v.open, sMin + 8);
    let deal = 0.45 * anchor + 0.35 * sMin + 0.2 * batna + (v.pat === 'small' ? 1.5 : -1.5);
    deal = Math.max(0, Math.min(deal, sMin));
    const extreme = Math.max(0, v.open - (sMin + 6));                       // asks far beyond what is possible damage trust
    const pBreak = Math.min(0.85, 0.04 * extreme * extreme / 4 + (v.batna === 'quote' ? 0 : 0.05));
    const breakCut = Math.max(batna, 0) - (v.batna === 'quote' ? 1.5 : 4);   // if talks fail: switch cost or emergency buy
    const expCut = (1 - pBreak) * deal + pBreak * breakCut - bOwn - extreme * 0.25;   // relationship damage shows up later as lost cooperation
    const save = expCut / 100 * c.spend;
    return { metric: save, kpis: [['Expected yearly saving (INR lakh)', save.toFixed(1)], ['Expected price cut agreed', deal.toFixed(1) + '%'], ['Chance talks break down', Math.round(pBreak * 100) + '%'], ['Supplier\'s walk-away cut', sMin.toFixed(1) + '%']],
      chart: { type: 'bar', horizontal: true, labels: ['Your BATNA', 'Deal reached', 'Supplier limit', 'Your opening ask'], series: [{ name: 'Price cut (%)', data: [batna, +deal.toFixed(1), +sMin.toFixed(1), v.open] }] },
      note: c.note };
  }
  const BASE = { spend: 2400, sMin: 9, payV: 3, volV: 4, payC: 0.8, volC: 0.6, alt: 6, note: 'Case: a Haridwar FMCG plant buys INR 24 crore a year of corrugated boxes from one supplier. Paper prices have fallen. The supplier can cut about 9 percent at most on price alone, but values faster payment and a longer commitment.' };

  SIMKIT.run({
    id: 'scm-nego', course: 'SCM', courseKey: 'scm', module: 'M6', co: '', icon: '🤝', bloom: 'L3 to L5', minutes: 45,
    title: 'Supplier Negotiation', tagline: 'Prepare your BATNA, set your opening, trade concessions and build a package deal with a packaging supplier.',
    concept: {
      idea: { title: 'Good negotiations are won in preparation.', html: `<p class="muted"><b style="color:var(--ink)">BATNA</b> (best alternative to a negotiated agreement), from Fisher and Ury's <b style="color:var(--ink)">Getting to Yes</b>, is your walk-away option. The stronger it is, the more power you bring. The <b style="color:var(--ink)">ZOPA</b> (zone of possible agreement) lies between the buyer's and the seller's walk-away points. Monczka and colleagues stress fact-based preparation: cost analysis, market prices and alternative suppliers.</p>
        <p class="muted" style="margin-top:12px">An ambitious but credible <b style="color:var(--ink)">opening offer</b> anchors the talks; an extreme one can break them. Make <b style="color:var(--ink)">small, shrinking concessions</b> and trade each for something. Above all, look for <b style="color:var(--ink)">integrative</b> trades: items that cost you little but are worth a lot to the other side, such as faster payment or a longer contract. These expand the pie instead of only splitting it.</p>` },
      formula: { kicker: 'Negotiation zone', f: 'ZOPA = between the buyer\'s walk-away price and the supplier\'s walk-away price\nValue of a package = Value to the supplier - Cost to you', note: 'Trades that lower the supplier\'s costs or risks move its walk-away point and widen the ZOPA.' },
      terms: [['BATNA', 'best alternative if no deal is reached'], ['Reservation price', 'the walk-away point of each side'], ['ZOPA', 'zone where both sides prefer a deal to no deal'], ['Anchoring', 'the first number strongly shapes the outcome'], ['Integrative bargaining', 'creating value by trading items valued differently']],
      cases: [['Getting to Yes', 'Fisher and Ury (1981) set out principled negotiation: separate people from the problem, focus on interests, invent options and use objective criteria.'],
        ['Packaging buyers', 'FMCG companies negotiate corrugated box prices often, using paper price indices as objective criteria.'],
        ['MSME payment terms', 'India\'s MSMED Act requires payment to registered micro and small suppliers within agreed limits (up to 45 days), so faster payment has real value to them.'],
        ['Long-term agreements', 'Volume commitments let suppliers plan capacity and buy raw materials better.'],
        ['E-auctions vs negotiation', 'Firms use auctions for commodities and negotiation where relationships and innovation matter.'],
        ['Cost breakdowns', 'Should-cost models give buyers facts to anchor talks.']],
      sources: 'Fisher and Ury, Getting to Yes; Monczka, Handfield, Giunipero and Patterson, Purchasing and Supply Chain Management, negotiation chapter',
      extra: [{ kicker: 'Preparation checklist', title: 'Before you sit down', cols: 2, items: [['Know your BATNA', 'Get real alternative quotes'], ['Estimate theirs', 'What happens to them without you?'], ['Facts', 'Cost models, market indices'], ['Tradeables', 'List what is cheap to give and valuable to get']] }]
    },
    quiz: [
      { q: 'What does BATNA stand for?', o: ['Best alternative to a negotiated agreement', 'Basic agreement terms and notes', 'Buyer\'s annual target net amount', 'Bid and tender negotiation approach'], a: 0 },
      { q: 'Buyer will pay at most 100; supplier will accept at least 90. What is the ZOPA?', o: ['90 to 100', '0 to 90', '100 to 110', 'There is none'], a: 0 },
      { q: 'Which is an integrative trade?', o: ['Faster payment in return for a lower price', 'Shouting louder', 'Hiding information', 'Splitting the difference only'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Strengthens or weakens you?', bloom: 'L2', pick: 10, panel: 'Does this strengthen or weaken the buyer?',
        brief: 'For each situation, decide whether it strengthens or weakens the buyer in the negotiation.',
        buckets: [{ id: 's', label: 'Strengthens the buyer' }, { id: 'w', label: 'Weakens the buyer' }],
        items: [{ t: 'Two qualified suppliers have quoted', b: 's', why: 'Strong BATNA.' },
          { t: 'The plant will stop in three days without boxes', b: 'w', why: 'Urgency weakens your position.' },
          { t: 'A paper price index shows costs fell 12 percent', b: 's', why: 'Objective criteria.' },
          { t: 'The buyer reveals the budget limit early', b: 'w', why: 'Gives away your walk-away point.' },
          { t: 'You are the supplier\'s largest customer', b: 's', why: 'They need you.' },
          { t: 'The item needs a special die only this supplier owns', b: 'w', why: 'Switching costs are high.' },
          { t: 'A should-cost model of the box', b: 's', why: 'Facts anchor the talks.' },
          { t: 'Your boss tells the supplier you must close today', b: 'w', why: 'Deadline pressure.' },
          { t: 'You can offer faster payment', b: 's', why: 'A valuable tradeable.' },
          { t: 'No one knows the supplier\'s capacity situation', b: 'w', why: 'Poor preparation.' },
          { t: 'Several plants pool their volumes', b: 's', why: 'Larger volume.' },
          { t: 'Quality approval for a new supplier takes nine months', b: 'w', why: 'Weak short-term alternative.' }],
        debriefTitle: 'Power comes from alternatives and facts', debrief: 'Alternatives, facts and valuable tradeables strengthen you. Urgency, dependence and leaked limits weaken you.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Negotiate the box contract', bloom: 'L4', panel: 'Your negotiation plan', goal: 'max', floorRatio: 0.3, metricName: 'expected yearly saving (INR lakh)', metricDp: 1,
        brief: 'Paper prices have fallen. You buy INR 24 crore of boxes a year. The default plan has no alternative, opens with a 30 percent cut, concedes big and offers nothing in exchange. Build a better plan.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Prepare, anchor credibly, trade value', debrief: 'Get alternative quotes, open ambitiously but within reach, concede slowly and in exchange for something, and offer faster payment and a longer commitment. These lower the supplier\'s costs, so it can give a bigger cut.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'At the table', bloom: 'L5',
        brief: 'The negotiation is live. Four moments test you.',
        start: { value: 50, trust: 60, time: 50 },
        kpis: [{ key: 'value', label: 'Value for your firm' }, { key: 'trust', label: 'Relationship trust', suffix: '%' }, { key: 'time', label: 'Time used' }],
        rounds: [
          { title: 'Their opening', text: 'The supplier says costs went up and asks for a 5 percent rise.', options: [
            { t: 'Show the paper price index and ask them to explain their cost', fx: { value: 10, trust: 2 }, note: 'Objective criteria move talks from positions to facts.' },
            { t: 'Get angry and threaten to switch', fx: { trust: -15, value: 2 }, note: 'Threats harden positions.' }] },
          { title: 'Deadlock', text: 'They will not go below a 6 percent cut on price alone.', options: [
            { t: 'Ask what else matters to them, then offer faster payment', fx: { value: 12, trust: 8 }, note: 'Exploring interests finds value.' },
            { t: 'Split the difference immediately', fx: { value: -2 }, note: 'Leaves value on the table.' }] },
          { title: 'Last-minute ask', text: 'At the end they ask for an extra 1 percent "for the director".', options: [
            { t: 'Agree only if they add free delivery or a quality guarantee', fx: { value: 4, trust: 2 }, note: 'Never give a concession without getting one.' },
            { t: 'Give it to close', fx: { value: -4 }, note: 'The nibble works on you.' }] },
          { title: 'After the deal', text: 'How do you close?', options: [
            { t: 'Write a clear summary with all terms and a review date', fx: { trust: 6, time: 4 }, note: 'Clear terms prevent later disputes.' },
            { t: 'Rely on the handshake', fx: { trust: -6, value: -4 }, note: 'Memories differ later.' }] }],
        score: (s) => 0.5 * Math.min(100, s.value) + 0.35 * s.trust + 0.15 * (100 - s.time),
        summary: (s) => 'Value ' + s.value + ', trust ' + s.trust + '%, time used ' + s.time + '.',
        debriefTitle: 'Interests, facts and fair trades', debrief: 'Use facts, explore interests, trade every concession and document the agreement.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your supplier, your numbers', minutes: 10, bloom: 'L5', panel: 'Your negotiation plan', goal: 'max', floorRatio: 0.3, metricName: 'expected yearly saving (INR lakh)', metricDp: 1,
      brief: 'Your team code changes spend, the supplier\'s limits, the value of your tradeables and your alternatives. Build the best plan within 10 minutes.',
      controls, model,
      setup: (r) => ({ spend: Math.round(800 + r() * 4000), sMin: +(4 + r() * 10).toFixed(1), payV: +(0.5 + r() * 4).toFixed(1), volV: +(0.5 + r() * 5).toFixed(1), payC: +(0.3 + r() * 2).toFixed(1), volC: +(0.2 + r() * 2.5).toFixed(1), alt: +(r() * 9).toFixed(1), note: 'Your supplier differs. Offer a tradeable only if it is worth more to them than it costs you.' }),
      debrief: 'A package pays only when its value to the supplier exceeds its cost to you. Your BATNA sets how hard you can push.' },
    reflect: { title: 'How do you get a good deal and keep a good supplier?', prompts: ['Describe your plan in Mission 2. Which element added the most saving?', 'Explain the difference between splitting value and creating value.', 'Recall a negotiation you were part of (buying a phone, renting a flat, a group project). What was each side\'s BATNA, and what could have been traded?'],
      rubric: [['Concepts', 'Correct use of BATNA, ZOPA, anchoring and integrative trades', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific negotiation analysed well', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Bottleneck Factory looks at production constraints.' }
  });
})();
