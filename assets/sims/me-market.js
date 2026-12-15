// @page me-market economics/market-power-pricing Market Power Pricing
(function () {
  const controls = [
    { id: 'p', label: 'Price per test kit (INR)', min: 60, max: 240, step: 5, value: 150, grid: 37 },
    { id: 'cap', label: 'Build spare capacity to show you can flood the market if a rival enters (INR 2 lakh a year)', options: [['no', 'No'], ['yes', 'Yes']], value: 'no' }];
  function model(v, c) {
    const Q = (p) => Math.max(0, c.a - c.b * p);
    const limit = c.limit + (v.cap === 'yes' ? c.capLift : 0), capCost = v.cap === 'yes' ? c.capCost : 0;
    const monoP = (c.a / c.b + c.mc) / 2;
    const y1 = (v.p - c.mc) * Q(v.p) - capCost;
    const entry = v.p > limit;
    const later = entry ? (c.duoP - c.mc) * Q(c.duoP) / 2 - capCost : y1;
    const total = (y1 + later / (1 + c.r) + later / Math.pow(1 + c.r, 2)) / 1e5;
    const ps = [60, 80, 100, 120, 140, 160, 180, 200, 220, 240];
    return { metric: total,
      kpis: [['Three-year profit, discounted (INR lakh)', total.toFixed(1)], ['Year 1 profit', (y1 / 1e5).toFixed(1) + ' lakh at ' + Math.round(Q(v.p)).toLocaleString('en-IN') + ' kits'], ['Does a rival enter?', entry ? 'Yes, from year 2: price falls to INR ' + c.duoP + ' and you keep half the market' : 'No: your price stays below the entry trigger of INR ' + limit], ['Monopoly price (MR = MC)', 'INR ' + monoP.toFixed(0)]],
      chart: { type: 'line', labels: ps.map(String), x: 'Price (INR)', y: 'Year-1 profit (INR lakh)', series: [{ name: 'Year-1 profit at each price', data: ps.map(p => +(((p - c.mc) * Q(p)) / 1e5).toFixed(1)) }] },
      note: 'Demand: Q = ' + c.a.toLocaleString('en-IN') + ' - ' + c.b + ' × Price kits a year. Marginal cost INR ' + c.mc + '. A rival with slightly higher costs will enter if your price is above INR ' + limit + ', because it can then make money. After entry, prices settle near INR ' + c.duoP + '. Discount rate ' + Math.round(c.r * 100) + '%. ' + c.note };
  }
  const BASE = { a: 100000, b: 400, mc: 50, limit: 110, capLift: 15, capCost: 200000, duoP: 100, r: 0.12, note: 'Case: an Indian diagnostics firm is the only maker of a rapid test kit for a common infection. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-market', course: 'ME', courseKey: 'me', module: 'M3', co: '', icon: '👑', bloom: 'L3 to L5', minutes: 40,
    title: 'Market Power Pricing', tagline: 'Price a test kit with no rivals yet: the monopoly price earns most this year, but it may invite entry.',
    concept: {
      idea: { title: 'Market power lets you choose price; entry limits how high it should be.', html: `<p class="muted">Market structure runs from <b style="color:var(--ink)">perfect competition</b> (many sellers, price = marginal cost) through <b style="color:var(--ink)">monopolistic competition</b> and <b style="color:var(--ink)">oligopoly</b> to <b style="color:var(--ink)">monopoly</b>. A monopolist faces the whole downward-sloping demand curve. It maximises profit where <b style="color:var(--ink)">marginal revenue = marginal cost</b>, charging above MC and creating a deadweight loss for society.</p>
        <p class="muted" style="margin-top:12px">High profits attract entry unless <b style="color:var(--ink)">barriers to entry</b> protect them: patents, scale, licences or control of inputs. Without strong barriers, a firm may choose <b style="color:var(--ink)">limit pricing</b>: a price low enough that entry is not worth it. This gives up some profit today to keep the market tomorrow. In India, the Competition Commission (CCI) watches for abuse of dominance.</p>` },
      formula: { kicker: 'Monopoly pricing', f: 'Demand Q = a - bP;  Revenue = P × Q;  MR = a ÷ b - 2Q ÷ b\nProfit max: MR = MC  →  P* = (a ÷ b + MC) ÷ 2', note: 'Lerner index (P - MC) ÷ P measures market power.' },
      terms: [['Monopoly', 'a single seller with no close substitutes'], ['Marginal revenue', 'extra revenue from one more unit'], ['Barrier to entry', 'anything that stops rivals entering'], ['Limit pricing', 'pricing low to deter entry'], ['Deadweight loss', 'value lost because output is below the competitive level']],
      cases: [['Diagnostic kits', 'Indian firms launched low-cost rapid test kits after imported kits were priced high.'],
        ['Patented drugs', 'Prices fall sharply when patents expire and generics enter.'],
        ['Indian Railways', 'A near monopoly in long-distance rail, though it competes with buses and flights.'],
        ['Telecom 2016', 'A new entrant with low prices reshaped India\'s mobile market.'],
        ['CCI cases', 'The Competition Commission has penalised firms for abusing dominance.'],
        ['De Beers', 'Controlled diamond supply for much of the 20th century.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy; Dwivedi, Managerial Economics; Pindyck and Rubinfeld, Microeconomics',
      extra: [{ kicker: 'Market structures', title: 'Compared', cols: 4, items: [['Perfect competition', 'Many sellers, P = MC'], ['Monopolistic competition', 'Many sellers, differentiated'], ['Oligopoly', 'Few sellers, interdependent'], ['Monopoly', 'One seller, MR = MC']] }]
    },
    quiz: [
      { q: 'Demand Q = 1,000 - 10P and MC = 20. The monopoly price is...', o: ['INR 60', 'INR 50', 'INR 20', 'INR 100'], a: 0 },
      { q: 'A monopolist produces where...', o: ['MR = MC', 'P = MC', 'P = ATC', 'MR = 0'], a: 0 },
      { q: 'Limit pricing means...', o: ['Pricing low enough that entry is unprofitable for rivals', 'Charging the highest legal price', 'Pricing at marginal cost', 'Limiting output to raise price'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which market structure?', bloom: 'L2', pick: 10, panel: 'Classify the market',
        brief: 'Classify each Indian market by its closest structure.',
        buckets: [{ id: 'pc', label: 'Near-perfect competition' }, { id: 'mc', label: 'Monopolistic competition' }, { id: 'ol', label: 'Oligopoly' }, { id: 'mo', label: 'Monopoly or near monopoly' }],
        items: [{ t: 'Vegetable sellers in a large city market', b: 'pc', why: 'Many sellers, same product.' },
          { t: 'Restaurants in a busy neighbourhood', b: 'mc', why: 'Many, differentiated.' },
          { t: 'Mobile telecom operators', b: 'ol', why: 'A few big firms.' },
          { t: 'Electricity distribution in a city', b: 'mo', why: 'One licensee.' },
          { t: 'Wheat sold at a mandi', b: 'pc', why: 'Homogeneous product.' },
          { t: 'Hair salons', b: 'mc', why: 'Differentiated services.' },
          { t: 'Cement in a region', b: 'ol', why: 'Few large producers.' },
          { t: 'A patented drug before generics', b: 'mo', why: 'Patent protection.' },
          { t: 'Clothing boutiques', b: 'mc', why: 'Branding and style.' },
          { t: 'Domestic airlines', b: 'ol', why: 'A few carriers.' },
          { t: 'Long-distance passenger rail', b: 'mo', why: 'Near monopoly.' },
          { t: 'Foreign exchange trading of major currencies', b: 'pc', why: 'Many traders, same product.' }],
        debriefTitle: 'Structure shapes pricing power', debrief: 'The fewer and less differentiated the rivals, the more pricing power a firm has, and the more entry threats matter.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Price the test kit', bloom: 'L5', panel: 'Your pricing plan', goal: 'max', floorRatio: 0.6, metricName: 'three-year profit (INR lakh)', metricDp: 1,
        brief: 'The CFO wants the textbook monopoly price of INR 150 to maximise this year\'s profit. A rival is watching. Choose the price and whether to build spare capacity as a signal.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Today\'s profit or tomorrow\'s market?', debrief: 'INR 150 maximises year-1 profit but pulls in a rival, after which prices fall and you keep only half the market. Pricing just under the entry trigger (about INR 110) earns less in year 1 but far more over three years. Spare capacity raises the trigger to about INR 125, which pays for itself here. A price below the trigger is safe; going much lower just gives money away.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Power and responsibility', bloom: 'L5',
        brief: 'Four decisions about using market power.',
        start: { profit: 50, risk: 50, reputation: 50 },
        kpis: [{ key: 'profit', label: 'Profit index' }, { key: 'risk', label: 'Regulatory risk', suffix: '%' }, { key: 'reputation', label: 'Reputation', suffix: '%' }],
        rounds: [
          { title: 'Outbreak', text: 'An outbreak makes the kit essential; demand triples.', options: [
            { t: 'Keep prices stable and expand supply', fx: { reputation: 16, risk: -10, profit: 4 }, note: 'Price gouging in emergencies invites price controls and backlash.' },
            { t: 'Triple the price', fx: { profit: 10, risk: 20, reputation: -20 }, note: 'Governments may cap prices.' }] },
          { title: 'Exclusive deals', text: 'You could sign hospitals to exclusive contracts.', options: [
            { t: 'Avoid exclusivity that blocks rivals unfairly', fx: { risk: -10 }, note: 'Exclusive dealing by a dominant firm can breach competition law.' },
            { t: 'Lock in every major hospital', fx: { profit: 6, risk: 16 }, note: 'CCI may see abuse of dominance.' }] },
          { title: 'Innovation', text: 'Profits are high.', options: [
            { t: 'Reinvest in a next-generation kit', fx: { profit: 8, reputation: 6 }, note: 'Innovation is the most lasting barrier.' },
            { t: 'Pay it all out', fx: { profit: -4 }, note: 'Rivals catch up.' }] },
          { title: 'Tender', text: 'The government runs a bulk tender for public health centres.', options: [
            { t: 'Bid a lower price for the tender market', fx: { profit: 6, reputation: 8 }, note: 'Price discrimination between segments can be legitimate.' },
            { t: 'Refuse to bid below list price', fx: { reputation: -8, profit: -4 }, note: 'You leave a large market to rivals.' }] }],
        score: (s) => 0.35 * Math.min(100, s.profit) + 0.35 * (100 - s.risk) + 0.3 * Math.min(100, s.reputation),
        summary: (s) => 'Profit ' + s.profit + ', risk ' + s.risk + '%, reputation ' + s.reputation + '%.',
        debriefTitle: 'Use power with care', debrief: 'Avoid gouging and exclusionary deals, keep innovating and serve price-sensitive segments.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your market', minutes: 8, bloom: 'L5', panel: 'Your pricing plan', goal: 'max', floorRatio: 0.6, metricName: 'three-year profit (INR lakh)', metricDp: 1,
      brief: 'Your team code changes demand, cost, the entry trigger and post-entry price. Price within 8 minutes.',
      controls, model,
      setup: (r) => { const mc = Math.round(35 + r() * 30); const a = Math.round(70000 + r() * 60000), b = 400; return { a, b, mc, limit: Math.round(mc + 25 + r() * 60), capLift: Math.round(5 + r() * 20), capCost: Math.round(1e5 + r() * 4e5), duoP: Math.round(mc + 20 + r() * 30), r: 0.12, note: 'If the entry trigger is above the monopoly price, there is no conflict: just charge the monopoly price.' }; },
      debrief: 'Compare the monopoly price with the entry trigger; when entry is costly to you, price below the trigger.' },
    reflect: { title: 'Pricing with power', prompts: ['What price did you choose in Mission 2, and did a rival enter?', 'Explain the trade-off between the monopoly price and limit pricing.', 'Name a market in India where a new entrant changed prices. What did the incumbent do, and what could it have done?'],
      rubric: [['Concepts', 'Correct use of MR = MC, barriers and limit pricing', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real market', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Oligopoly Pricing Game.' }
  });
})();
