// @page scm-contract scm/supply-contracts Supply Contracts
(function () {
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const invPhi = (p) => { p = Math.min(0.999, Math.max(0.001, p)); let lo = -4, hi = 4; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; };
  const controls = [
    { id: 'type', label: 'Contract type', options: [['whole', 'Wholesale price only (no returns)'], ['buy', 'Buyback: publisher takes back unsold copies'], ['rev', 'Revenue sharing: low wholesale price plus a share of each sale']], value: 'whole' },
    { id: 'w', label: 'Wholesale price per copy (INR)', min: 60, max: 400, step: 20, value: 320 },
    { id: 'b', label: 'Buyback price per unsold copy (INR, buyback only)', min: 0, max: 320, step: 20, value: 0 },
    { id: 'share', label: 'Share of the cover price kept by the bookstore (%, revenue sharing only)', min: 30, max: 100, step: 5, value: 100 }];
  function outcome(v, c) {
    const keep = v.type === 'rev' ? v.share / 100 : 1;
    const back = v.type === 'buy' ? Math.min(v.b, v.w) : 0;
    const rv = Math.max(back, c.salv);                                         // what the store recovers on an unsold copy
    const cu = keep * c.p - v.w, co = v.w - rv;
    const cr = cu <= 0 ? 0 : co <= 0 ? 0.999 : cu / (cu + co);
    const Q = Math.max(0, c.mu + invPhi(cr) * c.sd);                           // the bookstore orders its own best quantity
    const z = (Q - c.mu) / c.sd, short = c.sd * (phi(z) - z * (1 - Phi(z))), sold = c.mu - short, left = Q - sold;
    const store = keep * c.p * sold + rv * left - v.w * Q;
    const pub = (v.w - c.cost) * Q + (1 - keep) * c.p * sold - (back > c.salv ? (back - c.salv) * left : 0);
    return { Q, sold, left, store: store / 100000, pub: pub / 100000, chain: (store + pub) / 100000 };
  }
  function model(v, c) {
    const o = outcome(v, c);
    const ref = outcome({ type: 'whole', w: c.w0, b: 0, share: 100 }, c);
    const ok = o.store >= ref.store - 0.01;                                     // the bookstore signs only if it earns at least as much as today
    const metric = ok ? o.pub : o.pub - 3 * (ref.store - o.store);
    const crc = (c.p - c.cost) / (c.p - c.salv); const Qc = c.mu + invPhi(crc) * c.sd;
    return { metric, kpis: [['Publisher profit (INR lakh)', o.pub.toFixed(2)], ['Bookstore profit (INR lakh)', o.store.toFixed(2) + (ok ? '' : ' (below today: will not sign)')], ['Copies ordered', Math.round(o.Q).toLocaleString('en-IN') + ' (chain best ' + Math.round(Qc).toLocaleString('en-IN') + ')'], ['Whole chain profit', o.chain.toFixed(2)]],
      chart: { type: 'bar', labels: ['Today (wholesale INR ' + c.w0 + ')', 'Your contract'], series: [{ name: 'Publisher', data: [+ref.pub.toFixed(2), +o.pub.toFixed(2)], stack: 'a' }, { name: 'Bookstore', data: [+ref.store.toFixed(2), +o.store.toFixed(2)], stack: 'a' }], stacked: true },
      note: (ok ? '' : '<b style="color:var(--coral)">The bookstore earns less than today and will not sign.</b> ') + c.note };
  }
  const BASE = { mu: 20000, sd: 7000, p: 499, cost: 110, salv: 40, w0: 320, note: 'Case: a Delhi publisher launches a new novel through a national bookstore chain. Demand is uncertain, unsold copies are pulped for INR 40, and the bookstore orders its own best quantity.' };

  SIMKIT.run({
    id: 'scm-contract', course: 'SCM', courseKey: 'scm', module: 'M4', co: '', icon: '📝', bloom: 'L4 to L5', minutes: 45,
    title: 'Supply Contracts', tagline: 'Design a contract between a publisher and a bookstore chain so the store orders more and both partners earn more.',
    concept: {
      idea: { title: 'When each partner optimises alone, the whole chain earns less.', html: `<p class="muted">Under a simple <b style="color:var(--ink)">wholesale price contract</b>, the retailer carries all the risk of unsold stock, so it orders less than the quantity that would maximise profit for the chain as a whole. This is called <b style="color:var(--ink)">double marginalisation</b>: each firm adds its own margin and the total shrinks.</p>
        <p class="muted" style="margin-top:12px">Smarter contracts share risk. In a <b style="color:var(--ink)">buyback</b> contract, the supplier takes back unsold units at an agreed price, which is common in book publishing. In <b style="color:var(--ink)">revenue sharing</b>, the supplier charges a low wholesale price and takes a share of each sale. Blockbuster Video used this with film studios around 1998 and expanded tape availability. Cachon and Lariviere (2005) showed that well-designed contracts can coordinate the chain and let both parties earn more.</p>` },
      formula: { kicker: 'Retailer\'s order under a contract', f: 'Retailer critical ratio = (Retailer\'s revenue per sale - w) ÷ [(Retailer\'s revenue per sale - w) + (w - recovery per unsold unit)]\nChain critical ratio = (p - c) ÷ (p - salvage)', note: 'A contract coordinates the chain when the retailer\'s critical ratio equals the chain\'s critical ratio.' },
      terms: [['Double marginalisation', 'both firms price for their own margin, so the chain sells less than it should'], ['Buyback contract', 'supplier repurchases unsold units at a set price'], ['Revenue sharing', 'low wholesale price plus a share of retail revenue'], ['Participation constraint', 'a partner signs only if it earns at least as much as before'], ['Coordination', 'the contract makes each firm\'s best choice also best for the chain']],
      cases: [['Blockbuster Video', 'Around 1998 Blockbuster adopted revenue sharing with film studios, paying a low price per tape and sharing rental revenue, which let it stock far more copies of new releases.'],
        ['Book publishing', 'Publishers commonly accept returns of unsold books from bookshops, a form of buyback.'],
        ['Indian film distribution', 'Producers and multiplex chains split ticket revenue under revenue-sharing agreements.'],
        ['FMCG returns', 'Some FMCG firms take back expired or damaged stock from distributors to keep shelves full.'],
        ['Electronics', 'Price protection and return policies shift risk from retailers to brand owners.'],
        ['Apparel', 'Some fashion brands sell to department stores on sale-or-return terms.']],
      sources: 'Cachon and Lariviere (2005), Management Science; Chopra and Meindl, chapter on optimal product availability; Simchi-Levi et al., Designing and Managing the Supply Chain, chapter on supply contracts',
      extra: [{ kicker: 'Contract types', title: 'Who carries the risk?', cols: 3, items: [['Wholesale only', 'Retailer carries all leftover risk'], ['Buyback', 'Supplier shares leftover risk'], ['Revenue sharing', 'Supplier shares demand risk and upside']] }]
    },
    quiz: [
      { q: 'Under a wholesale-only contract, why does the retailer order too little for the chain?', o: ['It carries all the risk of unsold stock', 'It has too much cash', 'The supplier forbids larger orders', 'Demand is certain'], a: 0 },
      { q: 'What does a buyback price do to the retailer\'s overage cost?', o: ['Lowers it', 'Raises it', 'No effect', 'Makes it equal to price'], a: 0 },
      { q: 'Which famous firm used revenue sharing with film studios?', o: ['Blockbuster Video', 'Walmart', 'Zara', 'Dell'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which contract is it?', bloom: 'L2', pick: 10, panel: 'Classify each arrangement',
        brief: 'Classify each real arrangement by the contract type it most resembles.',
        buckets: [{ id: 'w', label: 'Wholesale price only' }, { id: 'b', label: 'Buyback or returns' }, { id: 'r', label: 'Revenue sharing' }],
        items: [{ t: 'Bookshop returns unsold copies to the publisher for credit', b: 'b', why: 'Classic buyback.' },
          { t: 'Multiplex and producer split ticket revenue', b: 'r', why: 'Shared revenue.' },
          { t: 'Kirana buys rice at a fixed price, no returns', b: 'w', why: 'All risk with the buyer.' },
          { t: 'Video rental shop pays a low price per tape plus a share of rentals', b: 'r', why: 'Blockbuster-style revenue sharing.' },
          { t: 'Magazine distributor takes back unsold copies', b: 'b', why: 'Returns of unsold units.' },
          { t: 'Apparel brand supplies a store on sale-or-return terms', b: 'b', why: 'Unsold items go back.' },
          { t: 'App store keeps 30 percent of each sale', b: 'r', why: 'Share of revenue.' },
          { t: 'Factory sells steel coils at a list price', b: 'w', why: 'No risk sharing.' },
          { t: 'Pharma company takes back expired medicines from chemists', b: 'b', why: 'Returns protect the retailer.' },
          { t: 'Mall charges shops a share of turnover as rent', b: 'r', why: 'Revenue-based payment.' },
          { t: 'Distributor buys a seasonal toy at a fixed price, cannot return it', b: 'w', why: 'Retailer bears all leftover risk.' },
          { t: 'Music label gets a share of each streaming payment', b: 'r', why: 'Revenue sharing.' }],
        debriefTitle: 'Contracts decide who carries risk', debrief: 'Shifting some risk back to the supplier encourages the retailer to stock more, which can raise profit for both.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the contract', bloom: 'L5', panel: 'Your contract offer', goal: 'max', floorRatio: 0.6, metricName: 'publisher profit (INR lakh), with the bookstore at least as well off as today', metricDp: 2,
        brief: 'Today the publisher sells at INR 320 a copy with no returns. You are the publisher. Design a contract that raises your profit while the bookstore earns at least as much as today, or it will not sign.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Share the risk, grow the pie', debrief: 'A buyback or revenue-sharing contract lets the store order close to the chain\'s best quantity. The bigger total profit can then be split so both partners gain. Simply raising the wholesale price shrinks orders and the bookstore refuses.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Making contracts work', bloom: 'L5',
        brief: 'The new contract is signed. Four practical issues follow.',
        start: { trust: 60, profit: 50, cost: 40 },
        kpis: [{ key: 'trust', label: 'Partner trust', suffix: '%' }, { key: 'profit', label: 'Chain profit index' }, { key: 'cost', label: 'Admin cost index' }],
        rounds: [
          { title: 'Verification', text: 'Revenue sharing depends on knowing true sales.', options: [
            { t: 'Share point-of-sale data automatically with audit rights', fx: { trust: 12, cost: 4, profit: 4 }, note: 'Revenue sharing needs trusted sales data.' },
            { t: 'Rely on monthly self-reported sales', fx: { trust: -10 }, note: 'Under-reporting risk erodes trust.' }] },
          { title: 'Returns handling', text: 'Returned books arrive damaged.', options: [
            { t: 'Agree return condition rules and a reverse logistics process', fx: { cost: 3, profit: 4, trust: 4 }, note: 'Buybacks need a working returns process.' },
            { t: 'Refuse damaged returns without rules', fx: { trust: -12 }, note: 'Disputes undo the benefits.' }] },
          { title: 'Effort', text: 'The store might stop promoting the book because it keeps only part of each sale.', options: [
            { t: 'Add a sales-target bonus to keep promotion effort', fx: { profit: 6 }, note: 'Revenue sharing can weaken retailer effort; incentives restore it.' },
            { t: 'Ignore it', fx: { profit: -5 }, note: 'Lower effort reduces demand.' }] },
          { title: 'Renewal', text: 'Next title, next negotiation.', options: [
            { t: 'Review shared results and adjust terms together', fx: { trust: 8, profit: 4 }, note: 'Contracts improve with joint learning.' },
            { t: 'Push for more share now that the store depends on you', fx: { trust: -12, profit: -3 }, note: 'Short-term gain, long-term damage.' }] }],
        score: (s) => 0.4 * Math.min(100, s.trust) + 0.4 * Math.min(100, s.profit) + 0.2 * (100 - s.cost),
        summary: (s) => 'Trust ' + s.trust + '%, chain profit index ' + s.profit + ', admin cost ' + s.cost + '.',
        debriefTitle: 'Contracts need data, process and trust', debrief: 'Good contract design must be backed by verifiable data, workable returns, aligned effort and a fair renewal process.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your title, your terms', minutes: 10, bloom: 'L5', panel: 'Your contract offer', goal: 'max', floorRatio: 0.6, metricName: 'publisher profit (INR lakh), with the bookstore at least as well off as today', metricDp: 2,
      brief: 'Your team code changes demand, cover price, cost and today\'s wholesale price. Design the best contract within 10 minutes.',
      controls, model,
      setup: (r) => { const p = Math.round(299 + r() * 400); const cost = Math.round(70 + r() * 90); return { mu: Math.round(10000 + r() * 25000), sd: Math.round(3000 + r() * 8000), p, cost, salv: Math.round(20 + r() * 40), w0: Math.round((p * (0.55 + r() * 0.15)) / 20) * 20, note: 'Your title differs. Check whether the store still signs.' }; },
      debrief: 'Whatever the numbers, contracts that share risk grow the total profit; the split then decides who gains.' },
    reflect: { title: 'Who should carry the risk?', prompts: ['Describe your best contract in Mission 2. How much did each partner gain over today?', 'Explain double marginalisation in your own words.', 'Pick a product chain you know (books, films, medicines, fashion). Which contract would suit it, and what would it need to work?'],
      rubric: [['Concepts', 'Correct use of double marginalisation, buyback and revenue sharing', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific chain and workable contract', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 5 turns to transportation and logistics.' }
  });
})();
