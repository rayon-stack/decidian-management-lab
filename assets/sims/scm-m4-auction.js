// @page scm-m4-auction scm/auction-scorecard Reverse Auction and Scorecard
(function () {
  const W = (id, label) => ({ id, label: 'Weight on ' + label, min: 0, max: 50, step: 10, value: id === 'price' ? 50 : 0, grid: 6, fmt: (v) => v + ' points' });
  const controls = [W('price', 'price'), W('qual', 'quality'), W('del', 'delivery reliability'), W('esg', 'sustainability and compliance')];
  const mkSup = (r) => { const j = (x, a) => r ? Math.max(1, Math.min(5, x + (r() - 0.5) * 2 * a)) : x; const p = (x) => r ? Math.round(x * (0.92 + r() * 0.16)) : x;
    return [{ n: 'Supplier A (lowest bid)', price: p(91), q: j(2, 0.8), d: j(2.5, 0.8), e: j(2, 0.8) }, { n: 'Supplier B', price: p(97), q: j(4.5, 0.5), d: j(4, 0.6), e: j(4, 0.6) },
      { n: 'Supplier C', price: p(95), q: j(3.5, 0.6), d: j(4.5, 0.5), e: j(3, 0.6) }, { n: 'Supplier D', price: p(103), q: j(5, 0.3), d: j(4.5, 0.4), e: j(5, 0.3) }]; };
  function trueCost(s, c) {                                          // INR lakh a year for the contract
    const defects = (5 - s.q) * 0.9 * c.qualK, late = (5 - s.d) * 0.8 * c.delK, esg = (5 - s.e) * 0.5 * c.esgK;
    return { tot: s.price + defects + late + esg, defects, late, esg };
  }
  function model(v, c) {
    const sum = v.price + v.qual + v.del + v.esg;
    if (!sum) return { valid: false, metric: 1e9, kpis: [['Error', 'All weights are zero']], note: 'Give at least one criterion some weight.' };
    const pmin = Math.min(...c.S.map(s => s.price));
    const score = (s) => (v.price * (pmin / s.price) * 5 + v.qual * s.q + v.del * s.d + v.esg * s.e) / sum;
    const ranked = c.S.map(s => ({ s, sc: score(s) })).sort((a, b) => b.sc - a.sc);
    const win = ranked[0].s, tc = trueCost(win, c);
    return { metric: tc.tot, kpis: [['Supplier your scorecard picks', win.n], ['True yearly cost of that choice (INR lakh)', tc.tot.toFixed(1)], ['Bid price', win.price], ['Hidden cost: defects, delays, compliance', (tc.tot - win.price).toFixed(1)]],
      chart: { type: 'bar', labels: c.S.map(s => s.n.split(' (')[0]), series: [{ name: 'Your weighted score (out of 5)', data: c.S.map(s => +score(s).toFixed(2)) }, { name: 'True cost / 25', data: c.S.map(s => +(trueCost(s, c).tot / 25).toFixed(2)) }] },
      note: 'Ratings out of 5: ' + c.S.map(s => s.n.split(' (')[0] + ' quality ' + s.q.toFixed(1) + ', delivery ' + s.d.toFixed(1) + ', ESG ' + s.e.toFixed(1) + ', bid ' + s.price).join('; ') + '. ' + c.note };
  }
  const BASE = { S: mkSup(null), qualK: 5, delK: 4, esgK: 3, note: 'Contract: wiring harnesses for a car maker, about INR 1 crore a year at the lowest bid.' };

  SIMKIT.run({
    id: 'scm-m4-auction', course: 'SCM 26MBADSE236', courseKey: 'scm', module: 'M4', co: 'CO4', icon: '🔨', bloom: 'L3 to L5', minutes: 50,
    title: 'Reverse Auction and Scorecard', tagline: 'Run online sourcing like GeM and large corporate buyers, then choose suppliers on a weighted scorecard instead of price alone.',
    concept: {
      idea: { title: 'Price is one criterion. A scorecard holds the others.', html: `<p class="muted">In a <b style="color:var(--ink)">reverse auction</b>, pre-qualified suppliers bid prices down online in real time. It works well for standard, well-specified items with many capable suppliers, the leverage items of the Kraljic matrix. India's <b style="color:var(--ink)">Government e-Marketplace (GeM)</b> uses online bidding and reverse auctions for many public purchases.</p>
        <p class="muted" style="margin-top:12px">For items where quality, delivery or compliance failures are costly, buyers use a <b style="color:var(--ink)">weighted supplier scorecard</b>. Each criterion gets a weight, each supplier a rating, and the weighted total decides. The right weights reflect the true cost of failure. A low bid from a supplier with poor quality can cost far more once defects, delays and compliance risks are counted.</p>` },
      formula: { kicker: 'Weighted score', f: 'Score = Σ (Weight of criterion × Rating on criterion) / Σ Weights', note: 'Choose weights from the cost of failure on each criterion, not from habit. Test whether the winner also has the lowest true cost.' },
      terms: [['Reverse auction', 'suppliers bid down; the lowest acceptable bid wins'], ['Pre-qualification', 'checking suppliers can meet specifications before they may bid'], ['Reserve price', 'the highest price the buyer will accept'], ['Weighted scorecard', 'a multi-criteria rating used to compare or select suppliers'], ['ESG compliance', 'environmental, social and governance standards a supplier must meet']],
      cases: [['Government e-Marketplace (GeM)', 'India\'s public procurement portal, launched in 2016, lets government buyers purchase goods and services online, including through bids and reverse auctions.'],
        ['Mattel, 2007', 'Mattel recalled millions of toys after lead paint was found in products from a supplier\'s sub-contractor, showing the cost of weak supplier control.'],
        ['Rana Plaza, 2013', 'The collapse of a garment factory building in Bangladesh led global apparel brands to tighten supplier safety audits.'],
        ['Car makers\' supplier ratings', 'Automotive buyers rate suppliers on quality (defects per million), delivery and cost, and use the ratings in sourcing decisions.'],
        ['Walmart and sustainability', 'Walmart asks suppliers to report emissions reductions through its Project Gigaton programme, bringing sustainability into supplier management.'],
        ['E-auction pitfalls', 'Buyers who auction complex or strategic items risk winning a price that the supplier cannot deliver, followed by quality problems or renegotiation.']],
      sources: 'GeM portal; company reports and news coverage of the Mattel recall and Rana Plaza; Monczka et al. on supplier evaluation',
      extra: [{ kicker: 'When to auction', title: 'Good and poor fits', cols: 2, items: [['Good fit', 'Clear specifications, many qualified suppliers, high spend, low switching cost'], ['Poor fit', 'Custom designs, few suppliers, high quality risk, need for joint work'], ['Before bidding', 'Pre-qualify suppliers, set a reserve price, publish clear rules'], ['After bidding', 'Check the winner can deliver at that price; track performance on a scorecard']] }]
    },
    quiz: [
      { q: 'For which item is a reverse auction most suitable?', o: ['Standard packaging cartons with many suppliers', 'A custom engine part made by one supplier', 'A strategic chip under joint design', 'A new product still being designed'], a: 0 },
      { q: 'Weights: price 50, quality 50. Ratings: price 4, quality 2. What is the weighted score?', o: ['3.0', '2.0', '4.0', '6.0'], a: 0 },
      { q: 'Why can the lowest bid have the highest true cost?', o: ['Defects, delays and compliance failures add cost', 'Low bids always include higher taxes', 'The buyer must pay the bid price twice', 'Low bidders cannot be paid online'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Auction or not?', bloom: 'L2', pick: 10,
        brief: 'Decide whether each purchase is a good fit for a reverse auction.',
        buckets: [{ id: 'y', label: 'Good fit for an e-auction' }, { id: 'n', label: 'Poor fit' }],
        items: [{ t: 'Standard A4 paper for 40 offices', b: 'y', why: 'Clear specs and many suppliers.' },
          { t: 'A custom gearbox designed with one supplier', b: 'n', why: 'Joint design and few sources.' },
          { t: 'Diesel for a truck fleet in one region', b: 'y', why: 'A commodity with several qualified suppliers.' },
          { t: 'A new battery chemistry still in testing', b: 'n', why: 'Specifications are not fixed.' },
          { t: 'Corrugated cartons in standard sizes', b: 'y', why: 'Leverage item, easy to specify.' },
          { t: 'Cleanroom services for a pharma plant', b: 'n', why: 'Quality and compliance risk is high; capability matters more than price.' },
          { t: 'Office laptops of a fixed configuration', b: 'y', why: 'Standard product with many resellers.' },
          { t: 'A long-term logistics partnership with shared systems', b: 'n', why: 'Relationship and integration matter more.' },
          { t: 'Steel bars of a standard grade', b: 'y', why: 'Commodity with clear grades.' },
          { t: 'Specialist software built around your processes', b: 'n', why: 'Custom work and high switching cost.' },
          { t: 'Security guard services across sites', b: 'y', why: 'Well-specified service with many providers, if quality checks are built in.' },
          { t: 'Single-source rare earth magnets', b: 'n', why: 'There is no competition to auction.' }],
        debriefTitle: 'Competition needs comparability', debrief: 'Auctions work when suppliers sell comparable products. Where quality, design or relationships differ, price competition alone can mislead.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Build the scorecard', bloom: 'L4', panel: 'Set criterion weights', goal: 'min', sharp: 8, metricName: 'true yearly cost (INR lakh)', metricDp: 1,
        brief: 'Four suppliers bid for wiring harnesses for a car maker. Purchasing wants to choose on price alone. Set weights for price, quality, delivery and sustainability so that your scorecard picks the supplier with the lowest true cost, including defects, line stoppages and compliance risks.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Weights should follow the cost of failure', debrief: 'A price-only scorecard picks the lowest bid, which has the highest true cost here. Giving quality and delivery real weight picks a supplier whose bid is higher but whose total cost is lower.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Run a fair e-auction', bloom: 'L5',
        brief: 'You will run an e-auction for packaging cartons, a leverage item. Make four design decisions.',
        start: { saving: 0, quality: 80, trust: 60 },
        kpis: [{ key: 'saving', label: 'Price saving', suffix: '%' }, { key: 'quality', label: 'Quality risk control', suffix: '%' }, { key: 'trust', label: 'Supplier trust', suffix: '%' }],
        rounds: [
          { title: 'Who may bid', text: 'Twelve suppliers want to bid. Four have never supplied you.', options: [
            { t: 'Pre-qualify all on specs, capacity and audits first', fx: { saving: 2, quality: 12, trust: 6 }, note: 'Only qualified suppliers should bid, so the lowest bid is one you can accept.' },
            { t: 'Let anyone bid to maximise competition', fx: { saving: 6, quality: -15, trust: -3 }, note: 'You may win a price from a supplier who cannot deliver.' }] },
          { title: 'Lots', text: 'You buy 40 carton sizes.', options: [
            { t: 'Group them into four sensible lots', fx: { saving: 5, quality: 2, trust: 4 }, note: 'Good lot design attracts strong bids and keeps logistics simple.' },
            { t: 'Auction all 40 sizes separately', fx: { saving: 3, quality: -4, trust: -4 }, note: 'Fragmented awards raise handling and supplier management costs.' }] },
          { title: 'Reserve price', text: 'You must set the highest price you will accept.', options: [
            { t: 'Set it from a should-cost model of materials and conversion', fx: { saving: 4, trust: 2 }, note: 'Should-cost models give a fair, defensible ceiling.' },
            { t: 'Set it 30 percent below last year to force cuts', fx: { saving: 1, quality: -6, trust: -10 }, note: 'An unrealistic reserve leads to no bids or to cut corners later.' }] },
          { title: 'Award', text: 'The lowest bid is 12 percent below the next one.', options: [
            { t: 'Check the low bid against should-cost before awarding', fx: { quality: 8, trust: 4 }, note: 'A bid far below others may hide errors or quality shortcuts.' },
            { t: 'Award immediately to the lowest bid', fx: { saving: 3, quality: -10 }, note: 'Fast, but risky if the bid is not sustainable.' }] }],
        score: (s) => 3 * s.saving + 0.4 * s.quality + 0.3 * s.trust,
        summary: (s) => 'Price saving ' + s.saving + '%, quality risk control ' + s.quality + '%, supplier trust ' + s.trust + '%.',
        debriefTitle: 'Process makes auctions work', debrief: 'Pre-qualification, sensible lots, a should-cost reserve and a sanity check on the winner turn an auction from a price fight into a fair, reliable sourcing tool.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'New bids, new risks', minutes: 10, bloom: 'L5', panel: 'Set criterion weights', goal: 'min', sharp: 8, metricName: 'true yearly cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the bids, supplier ratings and the cost of quality, delivery and compliance failures. Set weights that pick the lowest true-cost supplier within 10 minutes. Read the ratings in the note.',
      controls, model,
      setup: (r) => ({ S: mkSup(r), qualK: +(2 + r() * 5).toFixed(1), delK: +(2 + r() * 5).toFixed(1), esgK: +(1 + r() * 4).toFixed(1), note: 'Failure costs differ this time, so the right weights differ too.' }),
      debrief: 'There is no universal set of weights. Good buyers derive weights from what failure costs in their own business.' },
    reflect: { title: 'How should firms choose suppliers?', prompts: ['What weights did your best scorecard use, and why?', 'When is a reverse auction a good idea, and when is it a mistake?', 'Design a four-criterion scorecard for a real Indian purchase (for example hospital consumables, auto parts or packaging). Give weights and explain them.'],
      rubric: [['Weighting logic', 'Weights follow the cost of failure', 'Weights with partial reasons', 'Weights without reasons', 'Missing'], ['Auction judgement', 'Clear conditions for and against', 'One side explained', 'Vague', 'Missing'], ['Scorecard design', 'Four measurable criteria with weights', 'Three criteria', 'Vague criteria', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Bottleneck Factory moves from buying to making. Where does output really get decided?' }
  });
})();
