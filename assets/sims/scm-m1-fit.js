// @page scm-m1-fit scm/strategic-fit Strategic Fit Lab
(function () {
  // Two product lines, three design choices each. Profit model: margin minus mismatch (markdown and stock-out) cost.
  const LINE = (p) => ({
    basics: { name: 'Everyday basics', vol: p.bv, price: p.bp, cv: p.bcv, far: p.bp * 0.56, near: p.bp * 0.66 },
    festive: { name: 'Festive collection', vol: p.fv, price: p.fp, cv: p.fcv, far: p.fp * 0.46, near: p.fp * 0.54 }
  });
  function lineProfit(L, loc, batch, mode) {
    const cost = loc === 'far' ? L.far : L.near;
    let lt = loc === 'far' ? 12 : 4; if (mode === 'fast') lt = Math.max(1, lt - (loc === 'far' ? 9 : 2));
    const horizon = batch === 'big' ? lt + 16 : lt * 1.5 + 3;      // weeks between commitment and the end of selling
    const mismatch = L.cv * Math.sqrt(horizon / 12) * 0.5;          // share of units sold at markdown or lost
    const extra = (batch === 'small' ? 0.03 : 0) * L.price + (mode === 'fast' ? (loc === 'far' ? 0.07 : 0.025) * L.price : 0);
    const unitProfit = L.price - cost - extra - mismatch * L.price * 0.8;
    return { profit: L.vol * unitProfit / 1e7, mismatch, lt };      // INR crore
  }
  const opts = [
    { id: 'bl', label: 'Basics: where to make', options: [['far', 'Bangladesh (low cost, 12 weeks)'], ['near', 'Tiruppur (higher cost, 4 weeks)']], value: 'near' },
    { id: 'bb', label: 'Basics: how to commit', options: [['big', 'One big season order'], ['small', 'Small batches, reorder on sales']], value: 'small' },
    { id: 'bm', label: 'Basics: transport', options: [['slow', 'Sea or road'], ['fast', 'Air or express road']], value: 'fast' },
    { id: 'fl', label: 'Festive: where to make', options: [['far', 'Bangladesh (low cost, 12 weeks)'], ['near', 'Tiruppur (higher cost, 4 weeks)']], value: 'far' },
    { id: 'fb', label: 'Festive: how to commit', options: [['big', 'One big season order'], ['small', 'Small batches, reorder on sales']], value: 'big' },
    { id: 'fm', label: 'Festive: transport', options: [['slow', 'Sea or road'], ['fast', 'Air or express road']], value: 'slow' }
  ];
  function model(v, ctx) {
    const L = LINE(ctx);
    const b = lineProfit(L.basics, v.bl, v.bb, v.bm), f = lineProfit(L.festive, v.fl, v.fb, v.fm);
    const tot = b.profit + f.profit;
    return { metric: tot, kpis: [['Total profit (INR crore)', tot.toFixed(1)], ['Basics: unsold or lost', Math.round(b.mismatch * 100) + '%'], ['Festive: unsold or lost', Math.round(f.mismatch * 100) + '%'], ['Festive commit-to-sell time', (v.fb === 'big' ? f.lt + 16 : Math.round(f.lt * 1.5 + 3)) + ' weeks']],
      chart: { type: 'bar', labels: ['Everyday basics', 'Festive collection'], series: [{ name: 'Profit (INR crore)', data: [+b.profit.toFixed(2), +f.profit.toFixed(2)] }] },
      note: 'Your brand: basics sell ' + (ctx.bv / 1e5).toFixed(1) + ' lakh units at INR ' + ctx.bp + ' with demand uncertainty ' + Math.round(ctx.bcv * 100) + '%. Festive sells ' + (ctx.fv / 1e5).toFixed(1) + ' lakh units at INR ' + ctx.fp + ' with uncertainty ' + Math.round(ctx.fcv * 100) + '%.' };
  }
  const base = { bv: 900000, bp: 450, bcv: 0.12, fv: 160000, fp: 2200, fcv: 0.6 };

  SIMKIT.run({
    id: 'scm-m1-fit', course: 'SCM', courseKey: 'scm', module: 'M1', co: 'CO1', icon: '🎯', bloom: 'L2 to L4', minutes: 60,
    title: 'Strategic Fit Lab', tagline: 'Match an efficient or a responsive chain to each product, the way Zara, Walmart and Dell did.',
    concept: {
      idea: { title: 'There is no single best supply chain. There is only the right chain for a product.', html: `<p class="muted">In 1997 Marshall Fisher asked a simple question in Harvard Business Review: what is the right supply chain for your product? He split products into two kinds. <b style="color:var(--ink)">Functional products</b> such as toothpaste, rice or cement have steady, predictable demand, long life cycles and thin margins. <b style="color:var(--ink)">Innovative products</b> such as new phones, fashion or festive gifts have uncertain demand, short lives and high margins.</p>
        <p class="muted" style="margin-top:12px">Functional products need an <b style="color:var(--ink)">efficient</b> chain: low cost, full factories, low inventory. Innovative products need a <b style="color:var(--ink)">responsive</b> chain: spare capacity, short lead times and the ability to react once real demand is seen. Chopra and Meindl call this match <b style="color:var(--ink)">strategic fit</b>. Most failures come from a mismatch, such as running a fashion line on a slow, cheap chain.</p>
        <div class="grid g2" style="margin-top:16px"><div class="term"><b>Efficient chain</b><br>Goal: lowest cost. Large batches, sea freight, distant low-cost factories, high utilisation.</div><div class="term"><b>Responsive chain</b><br>Goal: speed and flexibility. Small batches, near factories, buffer capacity, fast transport.</div></div>` },
      formula: { kicker: 'Measure the risk', f: 'Mismatch cost ≈ Demand uncertainty × √(commit-to-sell time) × Margin', note: 'The longer you must commit before you see demand, and the more uncertain demand is, the more you lose to markdowns and stock-outs. Responsive chains shrink the time; efficient chains shrink the cost.' },
      terms: [['Functional product', 'stable demand, long life, margin often 5 to 20 percent'], ['Innovative product', 'uncertain demand, short life, margin often 20 to 60 percent'], ['Implied demand uncertainty', 'the uncertainty the chain must handle, given the customers it serves (Chopra and Meindl)'], ['Zone of strategic fit', 'the band where responsiveness rises with implied uncertainty'], ['Postponement', 'delaying the final form of a product until demand is known']],
      cases: [['Zara (Inditex)', 'Designs and makes much of its fashion close to Spain and ships to stores twice a week. It commits only part of a season in advance and reacts to what sells. A responsive chain for an innovative product.'],
        ['Walmart', 'Built its strength on everyday low prices for functional goods, with cross-docking, full trucks and supplier data sharing. An efficient chain for functional products.'],
        ['Dell', 'Built PCs to order in the 1990s and early 2000s. Customers configured the product, and Dell assembled after the order. Component stock stayed low and fit was high while the model suited its customers.'],
        ['Campbell Soup', 'Soup is a functional product. Fisher described how promotions made demand swing, which hurt an efficient chain. Steadier pricing and continuous replenishment restored fit.'],
        ['Sport Obermeyer', 'A ski-wear maker facing very uncertain fashion demand. It used early orders to read demand and kept fast production for the rest. This "accurate response" cut markdowns and stock-outs.'],
        ['Amul', 'Milk is functional and perishable. Amul\'s cooperative network collects milk twice a day from villages and runs an efficient, high-volume cold chain to cities.']],
      sources: 'Fisher (1997), Harvard Business Review; Fisher, Hammond, Obermeyer and Raman (1994), Harvard Business Review; Chopra and Meindl, Supply Chain Management; company reports',
      extra: [{ kicker: 'Fisher\'s matrix', title: 'Four combinations, two of them a mismatch', cols: 2, items: [['Functional product + efficient chain', 'Match. Cost wins. Example: detergent or biscuits.'], ['Innovative product + responsive chain', 'Match. Speed wins. Example: fast fashion or a new phone.'], ['Innovative product + efficient chain', 'Mismatch. Big markdowns and missed sales. The most common failure.'], ['Functional product + responsive chain', 'Mismatch. You pay for speed nobody needs.']] }]
    },
    quiz: [
      { q: 'Which product is functional in Fisher\'s sense?', o: ['A 1 kg pack of iodised salt sold all year', 'A limited Diwali gift hamper sold for four weeks', 'A newly launched foldable smartphone model', 'A designer lehenga for one wedding season'], a: 0 },
      { q: 'An innovative product with uncertain demand fits best with which chain?', o: ['A responsive chain with short lead times', 'An efficient chain with large sea shipments', 'A chain that builds the whole season in advance', 'A chain chosen only on the lowest unit cost'], a: 0 },
      { q: 'Why do long lead times hurt innovative products more?', o: ['You must commit before seeing uncertain demand', 'Transport prices always rise every single week', 'Functional products need no inventory at all', 'Long lead times reduce the product margin rate'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Functional or innovative?', bloom: 'L2', pick: 10,
        brief: 'Classify ten real Indian products using Fisher\'s test: how predictable is demand, how long is the life cycle, and how high is the margin?',
        buckets: [{ id: 'f', label: 'Functional' }, { id: 'i', label: 'Innovative' }],
        items: [{ t: 'Colgate toothpaste, 100 g', b: 'f', why: 'Bought every month by millions of homes. Demand is steady and margins are thin.' },
          { t: 'Basmati rice, 5 kg bag', b: 'f', why: 'A staple with steady demand and a long product life.' },
          { t: 'Latest iPhone in its launch month', b: 'i', why: 'Demand is hard to predict and the model is replaced within a year.' },
          { t: 'A fast-fashion kurti print for this summer', b: 'i', why: 'Short season, uncertain taste and high markdown risk.' },
          { t: 'OPC cement, 50 kg bag', b: 'f', why: 'A commodity with steady demand. Cost and logistics efficiency win.' },
          { t: 'Diwali dry-fruit gift hamper', b: 'i', why: 'Sold for a few weeks only. Leftovers must be discounted after the festival.' },
          { t: 'Parle-G biscuits', b: 'f', why: 'One of India\'s most stable mass products. Efficiency is everything.' },
          { t: 'Official merchandise for a new film release', b: 'i', why: 'Demand depends on the film\'s success and fades in weeks.' },
          { t: 'Pampers diapers', b: 'f', why: 'Babies use them at a steady rate. This is the classic functional product.' },
          { t: 'A designer lehenga for the wedding season', b: 'i', why: 'High margin, uncertain demand and a short season.' },
          { t: 'Petrol at a fuel station', b: 'f', why: 'Steady daily demand and a commodity product.' },
          { t: 'A new smartwatch model from an Indian start-up', b: 'i', why: 'New product with unknown demand and fast obsolescence.' }],
        debriefTitle: 'Products differ, so chains must differ', debrief: 'Fisher\'s first step is always to classify the product honestly. Many firms treat a festive or fashion line as if it were a staple, and then wonder why markdowns eat the margin.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design two chains for one apparel firm', bloom: 'L3', panel: 'Six design choices', goal: 'max', metricName: 'total profit (INR crore)', metricDp: 1,
        brief: 'An Indian apparel brand sells everyday basics (steady demand) and a festive collection (very uncertain demand). For each line choose where to make it, how much to commit up front, and how to ship it. Try as many designs as you like, then lock in your best.',
        controls: opts, setup: () => base, model,
        formula: 'Profit = Volume × (Price - Make cost - Extras - Mismatch × Price × 0.8)',
        debriefTitle: 'Fit beats cost', debrief: 'The best design runs basics on the efficient chain: low-cost factory, one big order, sea freight. The festive line needs a responsive chain: small commitments and fast flow, so you see demand before you commit most of the stock. Speed can come from a near factory or from air freight; the numbers decide which. This is Zara\'s logic, and it is why Walmart does the opposite for staples.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'A season of shocks', bloom: 'L4',
        brief: 'You are the supply chain head of the same apparel brand. Four real-world style events hit during the festive season. Keep profit up without losing service.',
        start: { profit: 100, service: 90, stock: 60 },
        kpis: [{ key: 'profit', label: 'Profit index', dp: 0 }, { key: 'service', label: 'Service level', suffix: '%' }, { key: 'stock', label: 'Inventory days' }],
        rounds: [
          { title: 'A print goes viral', when: 'Week 2', text: 'One festive print sells out in three days after an influencer post. Your Bangladesh supplier needs 12 weeks. Tiruppur can make it in 3 weeks at 18 percent higher cost.', options: [
            { t: 'Reorder in Tiruppur now at higher cost', fx: { profit: 12, service: 6, stock: 2 }, note: 'Good. On an innovative product, a fast response to real demand is worth more than unit cost. This is Zara\'s playbook.' },
            { t: 'Reorder from Bangladesh to save cost', fx: { profit: -6, service: -5, stock: 10 }, note: 'The stock arrives after the trend has passed. You save on cost but lose the sales and risk markdowns.' },
            { t: 'Do nothing and accept the stock-out', fx: { profit: -4, service: -8, stock: -4 }, note: 'You avoid risk but leave high-margin sales on the table.' }] },
          { title: 'Basics prices under attack', when: 'Week 4', text: 'A rival cuts prices on plain T-shirts by 10 percent. Basics are a functional product with stable demand.', options: [
            { t: 'Move basics to one big low-cost order and full trucks', fx: { profit: 8, service: 0, stock: 6 }, note: 'Right. Functional products compete on cost, so the efficient chain is the answer.' },
            { t: 'Ship basics by express to look premium', fx: { profit: -9, service: 1, stock: -3 }, note: 'Customers do not pay for speed on a staple. This is a fit mismatch.' },
            { t: 'Run a deep promotion to win share', fx: { profit: -5, service: -4, stock: -8 }, note: 'Promotions on functional goods create demand swings, the Campbell Soup problem Fisher described.' }] },
          { title: 'Port congestion', when: 'Week 6', text: 'Congestion at Chittagong delays sea shipments by 2 weeks. Your festive stock from Bangladesh is on the water.', options: [
            { t: 'Air-freight the top-selling festive items only', fx: { profit: 4, service: 5, stock: 0 }, note: 'A targeted response. You pay for speed only where the margin and uncertainty justify it.' },
            { t: 'Air-freight the whole festive shipment', fx: { profit: -8, service: 6, stock: 3 }, note: 'Service holds, but air freight on slow movers wipes out the margin.' },
            { t: 'Wait for the ship', fx: { profit: -6, service: -7, stock: 4 }, note: 'The stock lands after the peak week. Expect markdowns.' }] },
          { title: 'After Diwali', when: 'Week 9', text: 'The festival is over. You hold unsold festive stock worth 15 days of sales.', options: [
            { t: 'Clear it fast with a planned end-of-season sale', fx: { profit: -2, service: 0, stock: -10 }, note: 'Innovative products lose value fast. A quick, planned markdown recovers the most cash.' },
            { t: 'Hold it for next year', fx: { profit: -7, service: 0, stock: 12 }, note: 'Fashion ages. Next year it sells at an even bigger discount, and you pay to store it.' },
            { t: 'Move it to factory outlets in Tier-2 cities', fx: { profit: 1, service: 0, stock: -7 }, note: 'A sensible channel move that many Indian brands use for end-of-season stock.' }] }],
        score: (s) => 0.6 * Math.min(100, s.profit - 20) + 0.3 * s.service + 0.1 * (100 - Math.abs(s.stock - 50) * 2),
        summary: (s) => 'Profit index ' + s.profit + ', service ' + s.service + '%, inventory ' + s.stock + ' days. Strong players match the response to the product: fast for innovative lines, lean for functional ones.',
        debriefTitle: 'Fit is a daily decision, not a one-time design', debrief: 'Each shock asked the same question: is this a functional or an innovative product, and what kind of response does it deserve? Firms that ask this every time keep their fit.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your own brand, your own numbers', minutes: 12, bloom: 'L5', panel: 'Six design choices', goal: 'max', metricName: 'total profit (INR crore)', metricDp: 1,
      brief: 'Your team code gives your brand its own volumes, prices and demand uncertainty. Read the numbers, design both chains and lock in within 12 minutes.',
      controls: opts, model,
      setup: (r) => ({ bv: Math.round(600000 + r() * 600000), bp: Math.round(300 + r() * 300), bcv: +(0.08 + r() * 0.15).toFixed(2), fv: Math.round(80000 + r() * 160000), fp: Math.round(1200 + r() * 2000), fcv: +(0.3 + r() * 0.5).toFixed(2) }),
      formula: 'Your numbers appear in the result notes after the first run.',
      debrief: 'Strategic fit is not about choosing the cheapest or the fastest chain. It is about matching the chain to how uncertain each product really is. When your festive demand was only mildly uncertain, the efficient chain could win even there. Fit follows the numbers, not the label.' },
    reflect: { title: 'Where is your fit, and where is it missing?', prompts: ['Which product in Mission 1 surprised you, and why?', 'In Mission 2, what did your best design do differently for the two lines?', 'Pick a real company in India or your own country that sells both functional and innovative products (for example a fashion, FMCG or electronics brand). Where might it have a fit mismatch, and what one change would fix it?'],
      rubric: [['Use of the framework', 'Applies Fisher\'s criteria (demand, life cycle, margin) precisely', 'Applies two criteria', 'Names the framework only', 'Missing'], ['Evidence', 'Uses own mission numbers', 'Uses one number', 'General statements', 'None'], ['Real company insight', 'Specific, realistic mismatch and fix', 'Realistic but general', 'Vague example', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Six Drivers Mixer shows how facilities, inventory, transport, information, sourcing and pricing move a chain toward efficiency or responsiveness.' }
  });
})();
