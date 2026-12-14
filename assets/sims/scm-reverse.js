// @page scm-reverse scm/returns-reverse-logistics Returns and Reverse Logistics
(function () {
  const controls = [
    { id: 'gate', label: 'Gatekeeping at pickup', options: [['none', 'Accept every return as is'], ['check', 'Doorstep check with photos and a simple checklist']], value: 'none' },
    { id: 'hub', label: 'Where returns go', options: [['back', 'Back to the main warehouse in Bhiwandi'], ['regional', 'Four regional returns centres that grade and route items']], value: 'back' },
    { id: 'refurb', label: 'Share of grade B items refurbished and resold (%)', min: 0, max: 100, step: 10, value: 0 },
    { id: 'policy', label: 'Return window', options: [['30', '30 days, free returns'], ['10', '10 days, free returns'], ['10fee', '10 days, small fee unless the item is faulty']], value: '30' }];
  function model(v, c) {
    const rate = c.rate * { '30': 1, '10': 0.82, '10fee': 0.62 }[v.policy];
    const lostSales = c.sales * { '30': 0, '10': 0.04, '10fee': 0.15 }[v.policy] * c.margin;       // strict policies lose some buyers
    const R = c.orders * rate;
    const fraud = v.gate === 'check' ? 0.02 : 0.07;
    const gradeA = 0.45, gradeB = 0.35 - (v.gate === 'check' ? 0 : 0.03), scrap = 1 - gradeA - gradeB;
    const days = v.hub === 'regional' ? 6 : 18;
    const decay = 1 - days * 0.008;                                                                 // value falls while items wait
    const rec = R * (gradeA * c.val * 0.92 * decay + gradeB * (v.refurb / 100) * (c.val * 0.6 - c.refurbCost) * decay + gradeB * (1 - v.refurb / 100) * c.val * 0.15 + scrap * c.val * 0.05);
    const transport = R * (v.hub === 'regional' ? c.tr * 0.65 : c.tr);
    const handle = R * c.handle + (v.hub === 'regional' ? c.hubFix : 0) + (v.gate === 'check' ? R * 25 : 0);
    const fraudLoss = R * fraud * c.val * 0.7;
    const refund = R * c.val;
    const net = (rec - transport - handle - fraudLoss - refund - lostSales) / 100000;
    return { metric: net, kpis: [['Net cost of returns (INR lakh a year)', (-net).toFixed(1)], ['Returns a year', Math.round(R).toLocaleString('en-IN')], ['Value recovered', (rec / 1e5).toFixed(1) + ' lakh'], ['Days to resale', days]],
      chart: { type: 'bar', labels: ['Refunds', 'Transport', 'Handling', 'Fraud', 'Lost sales', 'Recovered'], series: [{ name: 'INR lakh a year', data: [-refund, -transport, -handle, -fraudLoss, -lostSales, rec].map(x => +(x / 1e5).toFixed(1)) }] },
      note: c.note };
  }
  const BASE = { orders: 400000, rate: 0.18, sales: 400000 * 1500, margin: 0.22, val: 1500, tr: 140, handle: 60, hubFix: 45e5, refurbCost: 220, note: 'Case: an online fashion and lifestyle brand ships 4 lakh orders a year at about INR 1,500 each. Around 18 percent come back under the current 30-day free returns policy.' };

  SIMKIT.run({
    id: 'scm-reverse', course: 'SCM', courseKey: 'scm', module: 'M5', co: '', icon: '↩️', bloom: 'L3 to L5', minutes: 45,
    title: 'Returns and Reverse Logistics', tagline: 'Design the returns network for an online fashion brand: gatekeeping, regional centres, refurbishing and the returns policy.',
    concept: {
      idea: { title: 'Every return is a cost, a customer moment and a chance to recover value.', html: `<p class="muted"><b style="color:var(--ink)">Reverse logistics</b> moves products back from customers for return, repair, resale, recycling or disposal. In online fashion, return rates can be high, and every return costs pickup, handling and lost value while the item waits. Rogers and Tibben-Lembke defined reverse logistics as planning and controlling the flow of goods from the point of consumption back to recapture value or dispose of them properly.</p>
        <p class="muted" style="margin-top:12px">Good returns systems use <b style="color:var(--ink)">gatekeeping</b> (screening at the point of return), <b style="color:var(--ink)">fast disposition</b> (grade and route items quickly, often at regional centres), <b style="color:var(--ink)">refurbishing</b> and resale channels, and a <b style="color:var(--ink)">returns policy</b> that balances customer trust with cost. In India, Extended Producer Responsibility (EPR) rules for plastic packaging, e-waste and batteries add legal duties to take products back.</p>` },
      formula: { kicker: 'Returns economics', f: 'Net returns cost = Refunds + Transport + Handling + Fraud losses + Lost sales - Value recovered', note: 'Speed matters: many returned items lose value every day they wait, especially fashion and electronics.' },
      terms: [['Reverse logistics', 'flows from customers back through the chain'], ['Gatekeeping', 'screening returns at the entry point to stop unwanted or fraudulent returns'], ['Disposition', 'deciding what to do with a return: restock, refurbish, liquidate, recycle'], ['Refurbishing', 'restoring a returned item to sell again'], ['EPR', 'extended producer responsibility for collecting and recycling products after use']],
      cases: [['Indian e-commerce', 'Online fashion platforms face high return rates and have tightened policies and added doorstep checks.'],
        ['EPR in India', 'Rules for plastic packaging, e-waste and batteries require producers to arrange collection and recycling.'],
        ['Refurbished phones', 'Platforms resell graded, refurbished smartphones with warranties.'],
        ['Liquidation', 'Liquidation firms buy returned and excess stock in bulk for resale through other channels.'],
        ['Return fraud', 'Retailers report wardrobing (wear and return) and item swaps as common forms of return abuse.'],
        ['Circular economy', 'Take-back and resale programmes extend product life and cut waste.']],
      sources: 'Rogers and Tibben-Lembke, Going Backwards: Reverse Logistics Trends and Practices; Langley et al., Supply Chain Management: A Logistics Perspective; India\'s EPR rules',
      extra: [{ kicker: 'Disposition options', title: 'Best to worst value', cols: 3, items: [['Restock', 'Item is as new: resell at full price'], ['Refurbish or outlet', 'Fix and resell at a discount'], ['Recycle or dispose', 'Recover materials responsibly']] }]
    },
    quiz: [
      { q: 'What is gatekeeping in reverse logistics?', o: ['Screening returns at the point of entry', 'Locking the warehouse', 'Charging customers twice', 'Stopping all returns'], a: 0 },
      { q: 'Why do regional returns centres often recover more value?', o: ['Items are graded and resold faster, before they lose value', 'They charge customers more', 'They refuse returns', 'They avoid refunds'], a: 0 },
      { q: 'Which Indian rule makes producers responsible for collecting e-waste?', o: ['Extended Producer Responsibility (EPR)', 'GST', 'FDI policy', 'Companies Act CSR rules'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Disposition decisions', bloom: 'L2', pick: 10, panel: 'What should happen to each returned item?',
        brief: 'Decide the best disposition for each returned item.',
        buckets: [{ id: 'r', label: 'Restock as new' }, { id: 'f', label: 'Refurbish or sell at outlet' }, { id: 'x', label: 'Recycle or dispose' }],
        items: [{ t: 'Shirt returned unworn with tags', b: 'r', why: 'As new.' },
          { t: 'Phone with a scratched screen', b: 'f', why: 'Repair and resell as refurbished.' },
          { t: 'Broken glass dinner set', b: 'x', why: 'No resale value.' },
          { t: 'Shoes tried once, box damaged', b: 'f', why: 'Sell at outlet price.' },
          { t: 'Sealed headphones, wrong colour', b: 'r', why: 'Unopened.' },
          { t: 'Laptop with a faulty battery', b: 'f', why: 'Replace battery, resell.' },
          { t: 'Expired cosmetics', b: 'x', why: 'Cannot be sold legally.' },
          { t: 'Kurta with a small stain', b: 'f', why: 'Clean and sell at a discount.' },
          { t: 'Dead mobile batteries', b: 'x', why: 'Recycle under battery EPR rules.' },
          { t: 'Book returned in perfect condition', b: 'r', why: 'Restock.' },
          { t: 'Furniture with a broken leg', b: 'f', why: 'Repair and sell.' },
          { t: 'Torn, worn-out jeans', b: 'x', why: 'Textile recycling.' }],
        debriefTitle: 'Route each item to its best value', debrief: 'Fast, correct grading sends each item to the highest-value channel. Delay and poor grading push items down the value ladder.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Design the returns system', bloom: 'L4', panel: 'Your returns design', goal: 'max', floorRatio: 1.5, metricName: 'net result of returns (INR lakh, less negative is better)', metricDp: 1,
        brief: 'Today every return is accepted as is, shipped back to the main warehouse and graded weeks later. Nothing is refurbished. Choose gatekeeping, the network, the refurbishing share and the returns policy.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Screen, route fast, refurbish, set a fair policy', debrief: 'Doorstep checks cut fraud. Regional centres resell items before they lose value. Refurbishing grade B items recovers more than liquidating them. A shorter window with a fee for non-faulty returns cuts volume, but too strict a policy loses buyers.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Returns, customers and the planet', bloom: 'L5',
        brief: 'Four decisions shape your returns strategy.',
        start: { cost: 60, loyalty: 60, waste: 50 },
        kpis: [{ key: 'cost', label: 'Returns cost index' }, { key: 'loyalty', label: 'Customer loyalty', suffix: '%' }, { key: 'waste', label: 'Waste to landfill', suffix: '%' }],
        rounds: [
          { title: 'Root cause', text: 'Half of returns say "size did not fit".', options: [
            { t: 'Add size guides, fit reviews and a size recommender', fx: { cost: -10, loyalty: 6 }, note: 'Preventing returns beats processing them.' },
            { t: 'Process them faster', fx: { cost: -3 }, note: 'Faster, but the cause remains.' }] },
          { title: 'Serial returners', text: 'A small group returns most items they buy.', options: [
            { t: 'Flag them and limit free returns for that group only', fx: { cost: -6, loyalty: -1 }, note: 'Targeted rules protect margins without punishing everyone.' },
            { t: 'Ban free returns for all', fx: { cost: -8, loyalty: -12 }, note: 'Good customers leave.' }] },
          { title: 'Unsaleable items', text: 'Some returned textiles cannot be sold.', options: [
            { t: 'Send them to textile recyclers and report it', fx: { waste: -15, cost: 2 }, note: 'Circular options reduce landfill and support sustainability goals.' },
            { t: 'Send to landfill', fx: { waste: 12 }, note: 'Cheaper today; reputational and legal risk.' }] },
          { title: 'Packaging', text: 'EPR rules apply to your plastic packaging.', options: [
            { t: 'Register and meet collection targets with a recycler partner', fx: { waste: -8, cost: 2 }, note: 'Compliance avoids penalties.' },
            { t: 'Ignore until audited', fx: { cost: 10, waste: 5 }, note: 'Penalties and brand damage.' }] }],
        score: (s) => 0.35 * (100 - Math.max(0, s.cost - 20)) + 0.35 * Math.min(100, s.loyalty) + 0.3 * (100 - s.waste),
        summary: (s) => 'Cost index ' + s.cost + ', loyalty ' + s.loyalty + '%, waste ' + s.waste + '%.',
        debriefTitle: 'Prevent, target, recover, comply', debrief: 'Cut avoidable returns at the source, target abuse narrowly, recover value circularly and meet EPR duties.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your category, your returns', minutes: 10, bloom: 'L5', panel: 'Your returns design', goal: 'max', floorRatio: 1.5, metricName: 'net result of returns (INR lakh, less negative is better)', metricDp: 1,
      brief: 'Your team code changes the category: order value, return rate, margin and costs. Find the best returns design within 10 minutes.',
      controls, model,
      setup: (r) => { const orders = Math.round(100000 + r() * 600000), val = Math.round(500 + r() * 4000); return { orders, rate: +(0.06 + r() * 0.22).toFixed(3), sales: orders * val, margin: +(0.12 + r() * 0.25).toFixed(2), val, tr: Math.round(90 + r() * 120), handle: Math.round(40 + r() * 60), hubFix: Math.round(25e5 + r() * 50e5), refurbCost: Math.round(val * (0.08 + r() * 0.2)), note: 'Your category differs. High-value items reward refurbishing; low return rates may not justify regional centres.' }; },
      debrief: 'Regional centres and refurbishing pay when volumes and item values are high. Policy changes must weigh lost buyers against saved returns.' },
    reflect: { title: 'What should happen to a return?', prompts: ['Describe your design in Mission 2 and how much it saved.', 'Why does the speed of handling returns matter so much in fashion and electronics?', 'Think of something you returned online. Trace what probably happened to it and suggest one improvement.'],
      rubric: [['Concepts', 'Correct use of gatekeeping, disposition and EPR', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific return journey and improvement', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Monsoon Maritime Trade looks at trade with the trade winds.' }
  });
})();
