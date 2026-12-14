// @page scm-m4-tlc scm/landed-cost Total Landed Cost Challenge
(function () {
  const controls = [
    { id: 'sup', label: 'Supplier', options: [['in', 'India supplier (Tamil Nadu)'], ['cn', 'China supplier (Guangdong)'], ['vn', 'Vietnam supplier (Bac Ninh)']], value: 'cn' },
    { id: 'mode', label: 'Transport', options: [['sea', 'Sea freight (or road for India)'], ['air', 'Air freight (or express road for India)']], value: 'sea' },
    { id: 'lot', label: 'Order lot (weeks of demand per order)', min: 2, max: 16, step: 2, value: 16, grid: 8 }];
  function model(v, c) {
    const S = c.S[v.sup], air = v.mode === 'air';
    const freight = air ? S.fa : S.fs, lead = air ? S.la : S.ls;
    const assess = S.p + freight;
    const duty = assess * S.duty;
    const port = S.port;
    const wk = c.demand / 52;
    const cycle = v.lot * wk / 2;                                   // average cycle stock in units
    const safety = 1.65 * c.sigmaWk * Math.sqrt(lead / 7 + S.var);   // safety stock grows with lead time and its variability
    const carry = (cycle + safety + wk * lead / 7) * (assess + duty) * c.rate / c.demand;   // per unit, includes stock in transit
    const orderCost = (c.demand / (v.lot * wk)) * S.oc / c.demand;
    const quality = S.def * c.defCost;
    const risk = S.risk * assess;                                   // disruption and currency risk premium
    const tlc = assess + duty + port + carry + orderCost + quality + risk;
    return { metric: tlc, kpis: [['Total landed cost per unit (INR)', tlc.toFixed(1)], ['Quoted price', S.p.toFixed(0)], ['Hidden costs above the quote', (tlc - S.p).toFixed(1)], ['Lead time', lead + ' days']],
      chart: { type: 'bar', stacked: true, labels: ['Your choice'], horizontal: true, series: [['Price', S.p], ['Freight', freight], ['Duty', duty], ['Port and clearing', port], ['Inventory carrying', carry], ['Ordering', orderCost], ['Quality', quality], ['Risk premium', risk]].map(([n, d]) => ({ name: n, data: [+d.toFixed(1)], stack: 'a' })) },
      note: c.note };
  }
  const mkS = (r) => { const j = (x, a = 0.12) => r ? x * (1 - a + r() * 2 * a) : x; return {
    in: { p: j(412, 0.18), fs: j(14), fa: j(30), ls: 12, la: 4, var: 0.1, duty: 0, port: 0, oc: 60000, def: j(0.008, 0.3), risk: 0.01 },
    cn: { p: j(338, 0.18), fs: j(22), fa: j(95), ls: 55, la: 9, var: 1.2, duty: +(r ? 0.05 + r() * 0.15 : 0.18).toFixed(3), port: j(9), oc: 150000, def: j(0.029, 0.3), risk: 0.04 },
    vn: { p: j(355, 0.18), fs: j(25), fa: j(100), ls: 48, la: 8, var: 0.9, duty: +(r ? 0 + r() * 0.1 : 0.075).toFixed(3), port: j(9), oc: 150000, def: j(0.016, 0.3), risk: 0.03 } }; };
  const BASE = { S: mkS(null), demand: 600000, sigmaWk: 3500, rate: 0.14, defCost: 600, note: 'Part: a BLDC fan motor, 600,000 units a year. Duty rates, freight and defect costs are simplified assumptions for the game, not official tariffs.' };

  SIMKIT.run({
    id: 'scm-m4-tlc', course: 'SCM', courseKey: 'scm', module: 'M4', co: 'CO4', icon: '🧮', bloom: 'L3 to L5', minutes: 55,
    title: 'Total Landed Cost Challenge', tagline: 'Three quotes for a fan motor from India, China and Vietnam. Find the true cost, the way buyers weighed China plus one and the PLI schemes.',
    concept: {
      idea: { title: 'The quote is where the cost begins, not where it ends.', html: `<p class="muted"><b style="color:var(--ink)">Total landed cost (TLC)</b> is the full cost of getting a part to your plant and keeping it ready for use. It adds freight, insurance, customs duty, port and clearing charges, the cost of money tied up in stock in transit and in safety stock, ordering costs, the cost of defects, and a premium for risks such as delays and currency swings.</p>
        <p class="muted" style="margin-top:12px">A far-away supplier with a lower price often loses once these are counted, especially when lead times are long and variable, duty is high or quality is weaker. This is one reason many firms adopted a <b style="color:var(--ink)">China plus one</b> strategy, and why India's <b style="color:var(--ink)">Production Linked Incentive (PLI)</b> schemes, launched from 2020, aimed to make local manufacturing more competitive.</p>` },
      formula: { kicker: 'Total landed cost per unit', f: 'TLC = Price + Freight + Duty + Port + Inventory carrying + Ordering + Quality + Risk', note: 'Inventory carrying grows with lead time (stock in transit) and with lead-time variability (safety stock). Duty is charged on the assessable value, price plus freight here.' },
      terms: [['Incoterms', 'standard trade terms (such as FOB or CIF) that split cost and risk between buyer and seller'], ['Assessable value', 'the value on which customs duty is calculated'], ['Inventory carrying cost', 'cost of money, storage and obsolescence on stock, often 15 to 25 percent a year'], ['China plus one', 'adding a second country to reduce dependence on China'], ['PLI scheme', 'Indian government incentives linked to incremental production in chosen sectors']],
      cases: [['Apple in India', 'Apple\'s contract manufacturers expanded iPhone assembly in India in the early 2020s, part of a move to diversify beyond China.'],
        ['PLI schemes', 'India launched Production Linked Incentive schemes from 2020 for sectors such as mobile phones, electronics components and white goods, to make local production more competitive.'],
        ['Air-conditioner and fan makers', 'Several Indian appliance brands increased local sourcing of components such as motors and compressors after PLI incentives for white goods.'],
        ['Container freight in 2021', 'Global container rates rose several times over during the pandemic, raising the landed cost of imported parts sharply.'],
        ['Red Sea disruption, 2024', 'Attacks on shipping pushed many vessels around the Cape of Good Hope, adding days and cost to Asia to Europe routes.'],
        ['Quality cost', 'A defect found at the customer can cost many times the part price, through warranty, recall and lost trust.']],
      sources: 'Government of India PLI notifications; company and news reports on Apple supply chain diversification; container freight indices; Chopra and Meindl on sourcing',
      extra: [{ kicker: 'Worked example', title: 'Why the cheaper quote lost', html: '<div class="formula">Overseas: price 100 + freight 8 + duty 10% of 108 = 10.8 + port 3 + stock in transit 1.5 + defects 1.0 = 124.3<br>India: price 118 + freight 2 + stock 0.3 + defects 0.5 = 120.8</div><p class="tiny" style="margin-top:10px">Illustrative numbers. The quote was 15 percent cheaper overseas, but the landed cost was 3 percent higher.</p>' }]
    },
    quiz: [
      { q: 'Which cost is part of total landed cost but not of the quoted price?', o: ['Customs duty and inventory carrying', 'The supplier\'s own labour cost', 'The buyer\'s marketing budget', 'The supplier\'s factory rent'], a: 0 },
      { q: 'Why does a long, variable lead time raise landed cost?', o: ['It needs more stock in transit and safety stock', 'It lowers the customs duty on the part', 'It removes the need for quality checks', 'It reduces the ordering cost to zero'], a: 0 },
      { q: 'What is the aim of a China plus one strategy?', o: ['Reduce dependence on a single sourcing country', 'Buy only from China at lower prices', 'Move all production back to the home plant', 'Avoid paying any freight on imports'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the hidden cost', bloom: 'L2', pick: 10,
        brief: 'Each line is a cost a buyer found after choosing a supplier. Which part of total landed cost is it?',
        buckets: [{ id: 'log', label: 'Freight and logistics' }, { id: 'duty', label: 'Duties and clearing' }, { id: 'inv', label: 'Inventory carrying' }, { id: 'q', label: 'Quality and risk' }],
        items: [{ t: 'Container freight from Shenzhen to Chennai', b: 'log', why: 'International transport is a logistics cost.' },
          { t: 'Basic customs duty on imported motors', b: 'duty', why: 'A duty charged at import.' },
          { t: 'Money tied up in 8 weeks of goods on the water', b: 'inv', why: 'Stock in transit costs interest.' },
          { t: 'Replacing 3 percent of motors that fail at testing', b: 'q', why: 'Defects are a quality cost.' },
          { t: 'Custom broker fees and terminal handling', b: 'duty', why: 'Clearing and port charges.' },
          { t: 'Extra safety stock because ships arrive late', b: 'inv', why: 'Lead-time variability raises safety stock.' },
          { t: 'Air-freighting parts after a ship delay', b: 'log', why: 'Expediting is a logistics cost caused by risk.' },
          { t: 'A rupee fall makes the dollar invoice dearer', b: 'q', why: 'Currency risk.' },
          { t: 'Inland trucking from the port to the plant', b: 'log', why: 'Inland freight.' },
          { t: 'Warehouse space for a larger import lot', b: 'inv', why: 'Storage is part of carrying cost.' },
          { t: 'A recall after field failures', b: 'q', why: 'Quality failures can cost far more than the part.' },
          { t: 'Anti-dumping duty on a product category', b: 'duty', why: 'Trade remedy duties raise import cost.' }],
        debriefTitle: 'Four families of hidden cost', debrief: 'Logistics, duties, inventory and quality or risk sit between the quote and the true cost. A buyer who counts only the quote is counting the smallest picture.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Choose a supplier on landed cost', bloom: 'L4', panel: 'Supplier, transport and lot size', goal: 'min', sharp: 4, metricName: 'landed cost per unit (INR)', metricDp: 1,
        brief: 'An Indian fan maker needs 600,000 BLDC motors a year. Quotes: India INR 412, China INR 338, Vietnam INR 355. Choose the supplier, transport and order lot that give the lowest landed cost per unit.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Cheapest quote, dearest part', debrief: 'Once duty, long and variable lead times, safety stock and defects are counted, the local supplier is competitive or cheaper, even with an 18 percent higher quote. Lot size matters too: big lots cut ordering cost but raise stock.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'China plus one decisions', bloom: 'L5',
        brief: 'You lead sourcing for the motor programme. Four decisions shape your supply base over the next two years.',
        start: { tlc: 100, risk: 55, rel: 50 },
        kpis: [{ key: 'tlc', label: 'Landed cost index' }, { key: 'risk', label: 'Supply risk', suffix: '%' }, { key: 'rel', label: 'Supplier development', suffix: '%' }],
        rounds: [
          { title: 'Split the volume', text: 'You can buy all motors from one country or split them.', options: [
            { t: '70 percent India, 30 percent Vietnam', fx: { tlc: 1, risk: -15, rel: 8 }, note: 'Dual sourcing across countries cuts disruption risk at a small cost.' },
            { t: '100 percent from the cheapest landed source', fx: { tlc: -2, risk: 10 }, note: 'Cheapest today, fragile tomorrow.' },
            { t: '100 percent China on the lowest quote', fx: { tlc: 5, risk: 16, rel: -4 }, note: 'Lowest quote, not lowest landed cost, and high concentration risk.' }] },
          { title: 'Local supplier quality', text: 'The Indian supplier\'s defect rate is good but its tooling is old.', options: [
            { t: 'Co-invest in tooling under a 3-year agreement', fx: { tlc: -4, risk: -5, rel: 15 }, note: 'Supplier development is a strategic investment, like Maruti Suzuki\'s long work with Indian vendors.' },
            { t: 'Demand a 5 percent price cut instead', fx: { tlc: -1, rel: -10 }, note: 'Squeezing a supplier you depend on can backfire.' }] },
          { title: 'Freight spike', text: 'Container rates jump, as in 2021.', options: [
            { t: 'Shift more volume to the local supplier for now', fx: { tlc: -3, risk: -4 }, note: 'Local sourcing shields you from sea freight swings.' },
            { t: 'Pay spot rates and keep the split', fx: { tlc: 6 }, note: 'Spot freight at peak rates erodes the import advantage.' }] },
          { title: 'Incentive scheme', text: 'A PLI-type incentive rewards local production of components above a base year.', options: [
            { t: 'Help the local supplier qualify and share the benefit', fx: { tlc: -5, rel: 8 }, note: 'Incentives can tip landed cost further toward local supply.' },
            { t: 'Ignore it; incentives are uncertain', fx: { tlc: 1 }, note: 'You may miss a structural cost advantage.' }] }],
        score: (s) => 0.4 * (150 - s.tlc) + 0.35 * (100 - s.risk) + 0.25 * s.rel,
        summary: (s) => 'Landed cost index ' + s.tlc + ', risk ' + s.risk + '%, supplier development ' + s.rel + '%.',
        debriefTitle: 'Landed cost plus resilience', debrief: 'The best supply bases balance landed cost with risk: a strong local source, a second country and active supplier development.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'New quotes, new duties', minutes: 10, bloom: 'L5', panel: 'Supplier, transport and lot size', goal: 'min', sharp: 4, metricName: 'landed cost per unit (INR)', metricDp: 1,
      brief: 'Your team code changes prices, freight, duty and defect rates. Find the lowest landed cost per unit within 10 minutes. The cheapest quote may or may not win this time.',
      controls, model,
      setup: (r) => ({ S: mkS(r), demand: Math.round(200000 + r() * 800000), sigmaWk: Math.round(1500 + r() * 4000), rate: +(0.1 + r() * 0.1).toFixed(2), defCost: Math.round(300 + r() * 700), note: 'Your quotes, duties and defect rates are different this time. Compare all three suppliers before you lock in.' }),
      debrief: 'Landed cost changes with every input. Professional buyers rebuild the TLC model for each decision instead of trusting the quote.' },
    reflect: { title: 'What is the true cost of a part?', prompts: ['Which hidden cost changed your Mission 2 decision the most?', 'When can the cheaper overseas quote still be the right choice?', 'Choose a product a firm in India or your own country imports today. List its landed cost elements and say whether local sourcing could win.'],
      rubric: [['TLC elements', 'Names and explains all major elements', 'Most elements', 'A few elements', 'Quote only'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Judgement', 'Balances cost with risk and relationships', 'Cost with risk', 'Cost only', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Reverse Auction and Scorecard shows how to choose suppliers on more than price.' }
  });
})();
