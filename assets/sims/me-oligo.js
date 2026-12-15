// @page me-oligo economics/oligopoly-pricing-game Oligopoly Pricing Game
(function () {
  const STRATS = [['low', 'Always discount (start a price war)'], ['high', 'Always hold the normal price'], ['tft', 'Tit-for-tat: hold, then copy the rival\'s last move'], ['opp', 'Hold, but run a surprise discount every fourth quarter'], ['grim', 'Hold until the rival discounts, then discount for ever']];
  const controls = [
    { id: 's', label: 'Your pricing strategy over 12 quarters', options: STRATS, value: 'low' },
    { id: 'diff', label: 'Invest in service and loyalty to soften price competition (INR 1.5 crore a quarter)', options: [['no', 'No'], ['yes', 'Yes']], value: 'no' }];
  // rival behaviour: tft = copies our last move; grim = discounts for ever once we discount; low = always discounts; mixed = holds but discounts 30% of quarters at random
  function play(c, s, diff) {
    const pay = diff === 'yes' ? c.payD : c.pay;                // [us, rival] per quarter for (us, rival): HH, HL, LH, LL
    let us = [], th = [], tot = 0, rT = 0, a = c.seed;
    const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let t = 0; t < 12; t++) {
      let m;                                                     // our move
      if (s === 'low') m = 'L'; else if (s === 'high') m = 'H';
      else if (s === 'tft') m = t === 0 ? 'H' : th[t - 1];
      else if (s === 'opp') m = (t % 4 === 3) ? 'L' : 'H';
      else m = th.includes('L') ? 'L' : 'H';
      let r;                                                     // rival move
      if (c.rival === 'tft') r = t === 0 ? 'H' : us[t - 1];
      else if (c.rival === 'grim') r = us.includes('L') ? 'L' : 'H';
      else if (c.rival === 'low') r = 'L';
      else r = rnd() < 0.3 ? 'L' : 'H';
      const k = m + r, d = Math.pow(c.disc, t);
      tot += pay[k][0] * d - (diff === 'yes' ? c.diffCost * d : 0); rT += pay[k][1] * d;
      us.push(m); th.push(r);
    }
    return { tot, rT, us, th };
  }
  function model(v, c) {
    const g = play(c, v.s, v.diff);
    return { metric: g.tot,
      kpis: [['Our 12-quarter profit, discounted (INR crore)', g.tot.toFixed(1)], ['Rival\'s profit', g.rT.toFixed(1)], ['Our moves', g.us.join(' ')], ['Rival\'s moves', g.th.join(' ')]],
      chart: { type: 'bar', labels: g.us.map((_, i) => 'Q' + (i + 1)), y: 'Discounting (1 = yes)', series: [{ name: 'Us', data: g.us.map(x => x === 'L' ? 1 : 0) }, { name: 'Rival', data: g.th.map(x => x === 'L' ? 1 : 0) }] },
      note: 'Quarterly profit (INR crore) for (us, rival): both hold ' + c.pay.HH.join(', ') + '; we discount alone ' + c.pay.LH.join(', ') + '; rival discounts alone ' + c.pay.HL.join(', ') + '; both discount ' + c.pay.LL.join(', ') + '. H = hold price, L = discount. Each firm sets its own prices independently: agreeing prices with a rival is illegal under the Competition Act. ' + c.note };
  }
  const BASE = { seed: 99, rival: 'tft', disc: 0.97, diffCost: 1.5, pay: { HH: [50, 50], LH: [65, 15], HL: [15, 65], LL: [30, 30] }, payD: { HH: [54, 50], LH: [62, 22], HL: [25, 60], LL: [38, 30] }, note: 'Case: two airlines dominate a busy domestic route. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-oligo', course: 'ME', courseKey: 'me', module: 'M3', co: '', icon: '♟️', bloom: 'L4 to L5', minutes: 40,
    title: 'Oligopoly Pricing Game', tagline: 'Two airlines share a route. Discounting wins this quarter, but the rival reacts. Choose a pricing strategy for 12 quarters.',
    concept: {
      idea: { title: 'In oligopoly, your best price depends on your rival\'s reaction.', html: `<p class="muted">An <b style="color:var(--ink)">oligopoly</b> has a few large sellers whose decisions affect each other. Pricing becomes a game. In a single round it is a <b style="color:var(--ink)">prisoner's dilemma</b>: each firm gains by discounting whatever the other does, yet both are worse off when both discount. The <b style="color:var(--ink)">Nash equilibrium</b> (no one gains by changing alone) is a price war.</p>
        <p class="muted" style="margin-top:12px">When the game is <b style="color:var(--ink)">repeated</b>, the future matters. Strategies such as <b style="color:var(--ink)">tit-for-tat</b> (start cooperative, then copy the rival) can sustain normal prices without any agreement, because undercutting today triggers retaliation tomorrow. Explicit price-fixing is illegal under India's Competition Act. Firms can soften competition legally by <b style="color:var(--ink)">differentiating</b> their products.</p>` },
      formula: { kicker: 'Repeated game logic', f: 'Gain from discounting once: (65 - 50) = 15\nLoss from the rival\'s retaliation in later quarters: (50 - 30) = 20 each quarter, discounted', note: 'If future losses outweigh today\'s gain, holding price is the better long-run strategy.' },
      terms: [['Oligopoly', 'a market with a few interdependent sellers'], ['Prisoner\'s dilemma', 'individual incentives lead to a worse joint outcome'], ['Nash equilibrium', 'no player gains by changing strategy alone'], ['Tit-for-tat', 'cooperate first, then copy the other player'], ['Tacit collusion', 'similar pricing without any agreement; explicit collusion is illegal']],
      cases: [['Indian airlines', 'Fare wars on busy routes have hurt airline profits.'],
        ['Telecom', 'India\'s mobile price war after 2016 led to consolidation.'],
        ['Cement cartel case', 'The CCI fined cement makers for cartel behaviour.'],
        ['Cola rivals', 'Soft drink makers compete on advertising more than on price.'],
        ['Axelrod tournaments', 'Tit-for-tat won repeated prisoner\'s dilemma tournaments in 1980.'],
        ['OPEC', 'Shows how hard it is to keep members from undercutting.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy; Dixit and Nalebuff, Thinking Strategically; Axelrod, The Evolution of Cooperation',
      extra: [{ kicker: 'Oligopoly models', title: 'Common models', cols: 4, items: [['Cournot', 'Firms choose quantities'], ['Bertrand', 'Firms choose prices'], ['Kinked demand', 'Rivals match cuts but not rises'], ['Price leadership', 'One firm sets prices, others follow']] }]
    },
    quiz: [
      { q: 'In a one-shot prisoner\'s dilemma, each firm\'s dominant strategy is to...', o: ['Discount', 'Hold price', 'Exit', 'Agree prices with the rival'], a: 0 },
      { q: 'Why can repeated play sustain normal prices?', o: ['Undercutting today invites retaliation in future rounds', 'Prices are fixed by law', 'Firms forget past moves', 'Demand rises'], a: 0 },
      { q: 'Two rivals meeting to agree prices is...', o: ['Illegal cartel behaviour under the Competition Act', 'Tacit collusion', 'Price leadership', 'A Nash equilibrium'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the behaviour', bloom: 'L2', pick: 10, panel: 'What is happening?',
        brief: 'Classify each market behaviour.',
        buckets: [{ id: 'war', label: 'Price war' }, { id: 'tit', label: 'Retaliation strategy' }, { id: 'diff', label: 'Differentiation' }, { id: 'ill', label: 'Illegal collusion' }],
        items: [{ t: 'Both airlines keep cutting fares below cost', b: 'war', why: 'Mutual discounting.' },
          { t: 'An airline matches a rival\'s cut the next day, then returns to normal when the rival does', b: 'tit', why: 'Tit-for-tat.' },
          { t: 'An airline adds free meals and better seats instead of cutting price', b: 'diff', why: 'Non-price competition.' },
          { t: 'Managers of two cement firms agree minimum prices', b: 'ill', why: 'Cartel.' },
          { t: 'Telecoms slash data prices again and again', b: 'war', why: 'Price war.' },
          { t: 'A firm announces it will match any competitor\'s price', b: 'tit', why: 'A credible threat to match.' },
          { t: 'A brand builds loyalty points to reduce switching', b: 'diff', why: 'Softens price competition.' },
          { t: 'Bidders in a tender agree who will win', b: 'ill', why: 'Bid rigging.' },
          { t: 'Two delivery apps both give 50% off every week', b: 'war', why: 'Mutual discounting.' },
          { t: 'A firm punishes a discounting rival with a short sharp cut', b: 'tit', why: 'Retaliation.' },
          { t: 'A cola brand spends on celebrity ads, not price', b: 'diff', why: 'Branding.' },
          { t: 'Firms share future price lists through a trade body to align them', b: 'ill', why: 'Information exchange can be collusive.' }],
        debriefTitle: 'Compete hard, but legally', debrief: 'Retaliation and differentiation are legal ways to avoid ruinous price wars; agreements with rivals are not.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Choose a strategy', bloom: 'L5', panel: 'Your 12-quarter plan', goal: 'max', floorRatio: 0.6, metricName: 'our 12-quarter profit (INR crore)', metricDp: 1,
        brief: 'The new commercial head wants to discount every quarter to grab share. Your rival copies your last move (tit-for-tat). Choose a pricing strategy and whether to invest in service.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Do not start a war you cannot win', debrief: 'Discounting every quarter wins only the first quarter; the rival then discounts too and both earn 30 instead of 50. Holding the normal price, or tit-for-tat, keeps 50 a quarter. Surprise discounts trigger retaliation each time and cost more than they gain. Investing in service lifts profits a little further and makes a price war less painful.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Rival moves', bloom: 'L5',
        brief: 'Four situations on the route.',
        start: { profit: 50, share: 50, legal: 80 },
        kpis: [{ key: 'profit', label: 'Profit index' }, { key: 'share', label: 'Market share', suffix: '%' }, { key: 'legal', label: 'Legal safety', suffix: '%' }],
        rounds: [
          { title: 'A one-off cut', text: 'The rival runs a weekend sale.', options: [
            { t: 'Match it for that weekend only, then return to normal', fx: { share: 4, profit: 2 }, note: 'Proportionate response; signals you will not be exploited.' },
            { t: 'Slash fares for three months', fx: { profit: -14 }, note: 'Over-reaction starts a war.' }] },
          { title: 'An invitation', text: 'A rival manager suggests "keeping fares sensible" over dinner.', options: [
            { t: 'Decline and report to legal', fx: { legal: 15 }, note: 'Any price agreement is illegal.' },
            { t: 'Agree informally', fx: { profit: 10, legal: -60 }, note: 'Cartels face heavy CCI penalties.' }] },
          { title: 'New entrant', text: 'A low-cost carrier enters the route.', options: [
            { t: 'Differentiate on schedule and service; match only on key flights', fx: { share: 6, profit: 4 }, note: 'Selective response limits damage.' },
            { t: 'Cut all fares to drive it out', fx: { profit: -12, legal: -10 }, note: 'Predatory pricing by a dominant firm can be illegal.' }] },
          { title: 'Forecast', text: 'The route may lose demand to a new rail link.', options: [
            { t: 'Plan for a shorter horizon: retaliation threats weaken as the end nears', fx: { profit: 6 }, note: 'Cooperation is harder when the future is short.' },
            { t: 'Ignore it', fx: { profit: -4 }, note: 'You may be surprised by a final-period war.' }] }],
        score: (s) => 0.4 * Math.min(100, s.profit) + 0.25 * Math.min(100, s.share) + 0.35 * Math.min(100, s.legal),
        summary: (s) => 'Profit ' + s.profit + ', share ' + s.share + '%, legal safety ' + s.legal + '%.',
        debriefTitle: 'Firm, fair and legal', debrief: 'Respond proportionately, never agree prices, differentiate against entrants and watch the time horizon.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your rival', minutes: 8, bloom: 'L5', panel: 'Your 12-quarter plan', goal: 'max', floorRatio: 0.6, metricName: 'our 12-quarter profit (INR crore)', metricDp: 1,
      brief: 'Your team code gives a different rival type and payoffs (see the note and the rival\'s moves). Find the best strategy within 8 minutes.',
      controls, model,
      setup: (r) => { const t = ['tft', 'grim', 'low', 'mixed'][Math.floor(r() * 4)]; const hh = Math.round(40 + r() * 20), lh = hh + Math.round(10 + r() * 25), hl = Math.round(10 + r() * 15), ll = Math.round(hl + 5 + r() * 15); return { seed: Math.floor(1 + r() * 2e9), rival: t, disc: 0.97, diffCost: +(1 + r() * 2).toFixed(1), pay: { HH: [hh, hh], LH: [lh, hl], HL: [hl, lh], LL: [ll, ll] }, payD: { HH: [hh + 4, hh], LH: [lh - 4, hl + 6], HL: [hl + 10, lh - 6], LL: [ll + 8, ll] }, note: 'Watch the rival\'s moves under each strategy to work out its type.' }; },
      debrief: 'Against a reactive rival, hold price; against a rival that always discounts, you must respond; differentiation helps most in a war.' },
    reflect: { title: 'Thinking two moves ahead', prompts: ['Which strategy did you choose in Mission 2, and what did the rival do in response?', 'Explain why the one-shot prisoner\'s dilemma leads to a price war but the repeated game may not.', 'Describe a price war in India you know of. What would have helped the firms avoid it legally?'],
      rubric: [['Concepts', 'Correct use of Nash equilibrium, prisoner\'s dilemma and repeated games', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real price war', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Price Discrimination.' }
  });
})();
