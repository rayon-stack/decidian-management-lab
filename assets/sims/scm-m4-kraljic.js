// @page scm-m4-kraljic scm/kraljic-sorter Kraljic Sorter
(function () {
  const Q = [{ id: 'lev', label: 'Leverage' }, { id: 'str', label: 'Strategic' }, { id: 'non', label: 'Non-critical' }, { id: 'bot', label: 'Bottleneck' }];
  const ITEMS = [{ t: 'Steel sheet for scooter frames, bought from several mills', b: 'lev', why: 'High spend and many suppliers: use competition and volume.' },
    { t: 'Engine control chips from two global makers', b: 'str', why: 'High impact on the product and few suppliers: build partnerships.' },
    { t: 'Office stationery', b: 'non', why: 'Low value and easy to buy: simplify with catalogues.' },
    { t: 'A special sensor made by one supplier abroad', b: 'bot', why: 'Low spend, but only one source: secure supply.' },
    { t: 'Tyres bought in large volumes from four Indian makers', b: 'lev', why: 'Big spend with a competitive market.' },
    { t: 'Lithium-ion battery cells for an electric scooter', b: 'str', why: 'Large share of cost, few qualified sources, technology risk.' },
    { t: 'Cleaning services for the factory', b: 'non', why: 'Routine service with many providers.' },
    { t: 'Rare-earth magnets for electric motors', b: 'bot', why: 'Supply is concentrated in very few countries; a small part can stop the line.' },
    { t: 'Packaging cartons bought from many local vendors', b: 'lev', why: 'Commodity with volume: negotiate and consolidate.' },
    { t: 'A licensed engine design from a technology partner', b: 'str', why: 'Core to the product, hard to replace.' },
    { t: 'Safety gloves and masks', b: 'non', why: 'Standard items, many suppliers, low impact.' },
    { t: 'A patented paint additive from one chemical firm', b: 'bot', why: 'Small spend, single source.' },
    { t: 'Diesel for the plant\'s generator sets', b: 'lev', why: 'Commodity with high spend and several suppliers.' },
    { t: 'Custom moulds made by one specialist toolmaker', b: 'bot', why: 'Hard to switch and long to replace.' },
    { t: 'Cloud ERP system running the whole plant', b: 'str', why: 'High impact and costly to switch.' },
    { t: 'Printer toner cartridges', b: 'non', why: 'Simple, low-value items.' }];
  const STRATS = [['bid', 'Competitive bidding and e-auctions'], ['part', 'Long-term partnership and joint planning'], ['cat', 'Simplify: catalogues, cards, automatic ordering'], ['secure', 'Secure supply: buffer stock, second source, substitutes']];
  const BEST = { lev: 'bid', str: 'part', non: 'cat', bot: 'secure' };
  const FIT = { lev: { bid: 10, part: 5, cat: 4, secure: 2 }, str: { bid: 1, part: 10, cat: 2, secure: 6 }, non: { bid: 4, part: 2, cat: 10, secure: 2 }, bot: { bid: 1, part: 6, cat: 1, secure: 10 } };
  const controls = [['lev', 'Leverage items (high spend, many suppliers)'], ['str', 'Strategic items (high spend, high supply risk)'], ['non', 'Non-critical items (low spend, low risk)'], ['bot', 'Bottleneck items (low spend, high supply risk)']]
    .map(([id, label]) => ({ id, label: 'Strategy for ' + label, options: STRATS, value: 'bid' }));
  function model(v, c) {
    let tot = 0; const parts = [];
    for (const k of ['lev', 'str', 'non', 'bot']) { const s = FIT[k][v[k]] * c.w[k]; tot += s; parts.push(+s.toFixed(1)); }
    return { metric: tot, kpis: [['Portfolio value score', tot.toFixed(1)], ['Leverage fit', FIT.lev[v.lev] + ' / 10'], ['Strategic fit', FIT.str[v.str] + ' / 10'], ['Bottleneck fit', FIT.bot[v.bot] + ' / 10']],
      chart: { type: 'bar', labels: ['Leverage', 'Strategic', 'Non-critical', 'Bottleneck'], series: [{ name: 'Value created by your strategy', data: parts }] }, note: c.note };
  }
  SIMKIT.run({
    id: 'scm-m4-kraljic', course: 'SCM', courseKey: 'scm', module: 'M4', co: 'CO4', icon: '🧩', bloom: 'L2 to L4', minutes: 45,
    title: 'Kraljic Sorter', tagline: 'Segment an Indian two-wheeler maker\'s buying portfolio by profit impact and supply risk, and pick the right strategy for each quadrant.',
    concept: {
      idea: { title: 'Not every purchase deserves the same strategy.', html: `<p class="muted">In 1983 Peter Kraljic argued in Harvard Business Review that purchasing must become supply management. His matrix sorts everything a firm buys on two axes: <b style="color:var(--ink)">profit impact</b> (how much it costs or how much it affects the product) and <b style="color:var(--ink)">supply risk</b> (how hard it is to buy, given few suppliers, scarce materials or long lead times).</p>
        <p class="muted" style="margin-top:12px">The four quadrants need different strategies. <b style="color:var(--ink)">Leverage</b> items: use buying power and competition. <b style="color:var(--ink)">Strategic</b> items: build long-term partnerships. <b style="color:var(--ink)">Non-critical</b> items: simplify and automate. <b style="color:var(--ink)">Bottleneck</b> items: secure supply, even at a cost. A common mistake is to run e-auctions on strategic items or to ignore a small bottleneck part until it stops the line.</p>
        <div class="grid g2" style="margin-top:16px"><div class="term"><b>High impact, low risk: Leverage</b><br>Competitive bidding, volume deals, e-auctions</div><div class="term"><b>High impact, high risk: Strategic</b><br>Partnerships, joint planning, early supplier involvement</div><div class="term"><b>Low impact, low risk: Non-critical</b><br>Catalogues, purchase cards, automatic reordering</div><div class="term"><b>Low impact, high risk: Bottleneck</b><br>Buffer stock, second sources, redesign to remove the item</div></div>` },
      formula: { kicker: 'Two questions', f: 'Profit impact: how much of cost or product value?  ×  Supply risk: how hard to replace or secure?', note: 'Items can move between quadrants. Chips moved from routine to strategic for car makers during the 2021 shortage.' },
      terms: [['Profit impact', 'spend volume, share of product cost and effect on quality'], ['Supply risk', 'number of suppliers, scarcity, switching cost and lead time'], ['E-auction', 'online reverse auction where suppliers bid prices down'], ['Single sourcing', 'buying an item from one supplier, by choice or necessity'], ['Early supplier involvement', 'bringing key suppliers into product design']],
      cases: [['2021 chip shortage', 'Car makers worldwide, including Maruti Suzuki and Tata Motors, cut production when chips ran short. Chips that once looked routine behaved like strategic or bottleneck items.'],
        ['Rare-earth magnets', 'In 2025, export controls on rare-earth magnets from China worried Indian electric vehicle and two-wheeler makers, showing how a small part can carry huge supply risk.'],
        ['Toyota and Aisin, 1997', 'A fire at Aisin, the main source of a brake valve, threatened Toyota\'s production. Suppliers in its network rebuilt the part in days, a lesson in strategic partnerships.'],
        ['Government e-Marketplace (GeM)', 'India\'s public procurement portal, launched in 2016, uses online buying and bidding for many standard items, a good fit for leverage and non-critical goods.'],
        ['Apple and suppliers', 'Apple works closely with key suppliers such as Foxconn and chip makers, a classic strategic relationship.'],
        ['Office supplies', 'Many large firms buy stationery and consumables through punch-out catalogues to cut buying effort, a non-critical strategy.']],
      sources: 'Kraljic (1983), Harvard Business Review; news coverage of the 2021 chip shortage and 2025 rare-earth export controls; GeM portal; Nishiguchi and Beaudet (1998) on the Aisin fire',
      extra: []
    },
    quiz: [
      { q: 'Which strategy fits a leverage item?', o: ['Competitive bidding and volume deals', 'A long partnership with joint design', 'Buffer stock and a second source', 'Ignoring it because it is low value'], a: 0 },
      { q: 'A small part with only one supplier in the world is which kind of item?', o: ['Bottleneck', 'Leverage', 'Non-critical', 'Commodity'], a: 0 },
      { q: 'Why is an e-auction risky for a strategic item?', o: ['It can damage a partnership the firm depends on', 'It always raises the purchase price', 'It is not allowed for any industrial goods', 'It takes longer than any other method'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Sort the buying portfolio', bloom: 'L2', pick: 10,
        brief: 'You join procurement at an Indian two-wheeler maker building petrol and electric scooters. Place each item in its Kraljic quadrant.',
        buckets: Q, items: ITEMS,
        debriefTitle: 'Impact and risk, item by item', debrief: 'The same plant buys steel like a commodity, chips like a partner and magnets like a hostage. Sorting first stops you from using one buying style for everything.' },
      { type: 'sliders', level: 'Applied · Apply', title: 'Match strategy to quadrant', bloom: 'L3', panel: 'Pick a strategy for each quadrant', goal: 'max', floorRatio: 0.3, metricName: 'portfolio value score', metricDp: 1,
        brief: 'Choose one buying strategy for each quadrant. The model scores how much value each strategy creates for that type of item.',
        controls, setup: () => ({ w: { lev: 1.2, str: 1.4, non: 0.5, bot: 1.0 }, note: 'Leverage and strategic items carry most of the spend; bottleneck items carry most of the line-stop risk.' }), model,
        debriefTitle: 'One matrix, four strategies', debrief: 'The highest score comes from bidding on leverage items, partnering on strategic items, simplifying non-critical items and securing bottleneck items. Each quadrant has its own playbook.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'When items change quadrant', bloom: 'L4',
        brief: 'Markets move. Four real-world events shift items across the matrix. Decide how to respond.',
        start: { cost: 100, risk: 50, rel: 60 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'risk', label: 'Supply risk', suffix: '%' }, { key: 'rel', label: 'Supplier relationships', suffix: '%' }],
        rounds: [
          { title: 'Chips turn scarce', text: 'As in 2021, chip lead times stretch beyond 40 weeks. Your chips were bought quarter by quarter on price.', options: [
            { t: 'Sign multi-year capacity agreements and share forecasts', fx: { cost: 4, risk: -15, rel: 12 }, note: 'Chips became strategic. Firms that shared long forecasts with suppliers were often served first.' },
            { t: 'Keep buying on spot price', fx: { cost: -2, risk: 18, rel: -6 }, note: 'Cheap until the shortage stops the line.' },
            { t: 'Double every order to secure more', fx: { cost: 8, risk: 5, rel: -8 }, note: 'Phantom orders worsen the shortage and leave you with excess later, the bullwhip again.' }] },
          { title: 'Magnet export curbs', text: 'A key country restricts rare-earth magnet exports.', options: [
            { t: 'Build buffer stock and qualify a second source or a magnet-free design', fx: { cost: 5, risk: -14 }, note: 'Classic bottleneck strategy: secure supply and reduce dependence.' },
            { t: 'Wait for the restriction to end', fx: { risk: 16 }, note: 'A small part can stop the whole scooter line.' }] },
          { title: 'Steel prices fall', text: 'New capacity cuts steel prices and many mills compete.', options: [
            { t: 'Run an e-auction among qualified mills', fx: { cost: -8, rel: -1 }, note: 'Leverage items reward competition.' },
            { t: 'Stay with one mill out of loyalty', fx: { cost: 5, rel: 4 }, note: 'Loyalty is valuable for strategic items, less so for commodities.' }] },
          { title: 'Battery partner proposal', text: 'Your battery cell supplier proposes a joint design team for the next scooter.', options: [
            { t: 'Accept and set joint targets for cost and range', fx: { cost: -4, risk: -6, rel: 14 }, note: 'Early supplier involvement on strategic items often cuts cost and time to market.' },
            { t: 'Decline and run a price tender instead', fx: { cost: -1, risk: 8, rel: -12 }, note: 'You may save a little and lose a strategic ally.' }] }],
        score: (s) => 0.35 * (150 - s.cost) + 0.4 * (100 - s.risk) + 0.25 * s.rel,
        summary: (s) => 'Cost index ' + s.cost + ', supply risk ' + s.risk + '%, relationships ' + s.rel + '%.',
        debriefTitle: 'The matrix is a film, not a photo', debrief: 'Items move as markets change. Strong buyers review the matrix every year and after every shock, and change strategy with the quadrant.' }
    ],
    challenge: { type: 'sort', level: 'Timed · Evaluate', title: 'A fresh portfolio', minutes: 8, bloom: 'L4', pick: 12,
      brief: 'Your team code draws a different set of 12 items. Classify all of them within 8 minutes.',
      buckets: Q, items: ITEMS,
      debrief: 'Fast, accurate classification is the first skill of a category manager. The strategy follows from the quadrant.' },
    reflect: { title: 'How would you buy differently?', prompts: ['Which item in Mission 1 was hardest to place, and why?', 'Explain why an e-auction can be right for steel but wrong for battery cells.', 'Pick a manufacturer you know, in India or your own country. Name one item in each quadrant of its matrix and the strategy you would use.'],
      rubric: [['Matrix accuracy', 'All four quadrants correctly reasoned', 'Three correct', 'Two correct', 'One or none'], ['Strategy logic', 'Clear strategy per quadrant with reasons', 'Strategies without full reasons', 'Generic strategies', 'Missing'], ['Real-world link', 'Uses a real event such as chips or magnets', 'General example', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Total Landed Cost Challenge shows why the cheapest quote is often not the cheapest part.' }
  });
})();
