// @page scm-m3-3pl scm/3pl-contract 3PL Contract and SLA
(function () {
  const controls = [
    { id: 'rate', label: 'Rate vs market (%)', min: -10, max: 10, step: 2, value: -10, grid: 11, fmt: (v) => (v > 0 ? '+' : '') + v + '%' },
    { id: 'pen', label: 'Penalty per point of on-time shortfall (% of monthly bill)', min: 0, max: 3, step: 0.5, value: 3, grid: 7 },
    { id: 'gain', label: 'Gain-share on savings the 3PL creates', options: [['0', 'None'], ['30', '30% to the 3PL'], ['50', '50% to the 3PL']], value: '0' },
    { id: 'data', label: 'Data sharing', options: [['none', 'Emails and phone calls'], ['edi', 'EDI dispatch advice'], ['api', 'Live API and shared dashboard']], value: 'none' },
    { id: 'term', label: 'Contract term', options: [['1', '1 year'], ['3', '3 years']], value: '1' }];
  function model(v, c) {
    const rate = v.rate / 100, pen = v.pen, gain = +v.gain / 100, data = v.data, term = +v.term;
    const margin = c.margin + rate;                                   // 3PL margin on this contract
    // the 3PL invests effort when it earns a fair margin, sees long-term business and shares gains; a squeezed 3PL cuts corners
    let effort = 0.5 + (margin - 0.05) * 4 + (term === 3 ? 0.15 : 0) + gain * 0.5 + Math.min(pen, 1.5) * 0.06;
    if (margin < 0.03) effort -= (0.03 - margin) * 10;                // loss-making contract: drivers and trucks go elsewhere
    effort = Math.max(0, Math.min(1.3, effort));
    const dataFx = data === 'api' ? 5 : data === 'edi' ? 2.5 : 0;
    const otd = Math.min(99, c.base + effort * 8 + dataFx);
    const savings = effort * 0.06 * c.bill + (data === 'api' ? 0.03 : data === 'edi' ? 0.015 : 0) * c.bill;   // better loads and routes
    const bill = c.bill * (1 + rate) + savings * gain - savings;
    const penalty = Math.min(0.08 * c.bill, Math.max(0, c.sla - otd) * pen / 100 * c.bill);   // penalties are usually capped, here at 8% of the bill
    const lateCost = (100 - otd) / 100 * c.lateCost;                  // line stoppages and expediting
    const dataCost = data === 'api' ? 0.4 : data === 'edi' ? 0.2 : 0;
    const total = bill - penalty + lateCost + dataCost;
    return { metric: total, kpis: [['Your total monthly cost (INR lakh)', total.toFixed(1)], ['Expected on-time delivery', otd.toFixed(1) + '%'], ['3PL margin on the contract', (margin * 100).toFixed(1) + '%'], ['Savings the 3PL creates', savings.toFixed(1)]],
      chart: { type: 'bar', labels: ['Freight bill', 'Late-delivery cost', 'Penalties received', 'Data system'], series: [{ name: 'INR lakh a month', data: [+bill.toFixed(1), +lateCost.toFixed(1), -penalty.toFixed(1), dataCost] }] },
      note: (margin < 0.03 ? '<b style="color:var(--coral)">The 3PL is losing money on your contract.</b> Expect weak service and an early exit. ' : '') + c.note };
  }
  const BASE = { bill: 60, margin: 0.06, base: 84, sla: 95, lateCost: 260, note: 'Case: an auto component maker near Pune outsources 6,500 tonnes a month of outbound transport to a 3PL. Monthly freight bill at market rates is about INR 60 lakh.' };

  SIMKIT.run({
    id: 'scm-m3-3pl', course: 'SCM', courseKey: 'scm', module: 'M3', co: 'CO3', icon: '🤝', bloom: 'L4 to L5', minutes: 55,
    title: '3PL Contract and SLA', tagline: 'Design a logistics outsourcing contract that a 3PL can deliver on, as Indian manufacturers do with partners such as TVS Supply Chain Solutions or Mahindra Logistics.',
    concept: {
      idea: { title: 'A 3PL contract is a relationship, not just a rate card.', html: `<p class="muted">A <b style="color:var(--ink)">third-party logistics provider (3PL)</b> runs transport, warehousing or both for a client. Firms outsource to gain scale, expertise and flexibility, and to focus on their core business. Many Indian manufacturers and retailers now work with large 3PLs.</p>
        <p class="muted" style="margin-top:12px">The contract decides behaviour. A <b style="color:var(--ink)">service level agreement (SLA)</b> sets targets such as on-time delivery and damage. Penalties punish misses, but a rate squeezed too low leaves the 3PL no margin to invest, and service falls. <b style="color:var(--ink)">Gain-sharing</b>, longer terms and <b style="color:var(--ink)">shared data</b> give the 3PL reasons and tools to improve. The best contracts align incentives so both sides win when the chain gets better.</p>` },
      formula: { kicker: 'Total cost of outsourcing', f: 'Total = Freight bill - Penalties received + Cost of late deliveries + Cost of data systems', note: 'The cheapest rate is not the cheapest contract. Late deliveries that stop a customer\'s assembly line can cost far more than the freight saved.' },
      terms: [['2PL', 'an asset-based carrier that moves goods, such as a trucking company'], ['3PL', 'a provider that runs logistics activities for the client, often transport plus warehousing'], ['4PL', 'an integrator that designs and manages the whole logistics network, often using several 3PLs'], ['SLA', 'service level agreement with measurable targets and remedies'], ['Gain-sharing', 'splitting savings that the provider creates between client and provider']],
      cases: [['TVS Supply Chain Solutions', 'An Indian 3PL that serves automotive and industrial clients with transport, warehousing and in-plant logistics.'],
        ['Mahindra Logistics', 'Provides supply chain and transport services to auto, consumer and e-commerce clients across India.'],
        ['Allcargo and Gati', 'Offer contract logistics and express services, showing the range of 3PL models in India.'],
        ['DHL Supply Chain', 'A large global contract logistics provider that runs warehouses and transport for many multinational firms in India.'],
        ['Outsourcing failures', 'Industry surveys over many years report that poor communication and misaligned incentives are common reasons 3PL relationships fail.'],
        ['Control towers', 'Many shippers and 3PLs now share live dashboards of shipments, so both see problems at the same time.']],
      sources: 'Company websites and annual reports; annual third-party logistics studies; Chopra and Meindl and Coyle et al. on outsourcing',
      extra: [{ kicker: 'A good SLA', title: 'What strong contracts include', cols: 2, items: [['Clear KPIs', 'on-time delivery, damage, documentation accuracy, tracking coverage'], ['Fair rate', 'a margin that lets the 3PL invest and keep good drivers'], ['Balanced remedies', 'penalties for misses and bonuses or gain-share for improvement'], ['Joint reviews', 'monthly or quarterly reviews with data both sides trust']] }]
    },
    quiz: [
      { q: 'What usually happens if a 3PL contract leaves the provider no margin?', o: ['Service falls as the provider cuts corners', 'Service rises because penalties are larger', 'The client pays more freight each month', 'The provider invests in new trucks quickly'], a: 0 },
      { q: 'What does gain-sharing do?', o: ['Splits savings the provider creates', 'Doubles the penalty for each delay', 'Fixes the freight rate for ten years', 'Moves all risk to the client firm'], a: 0 },
      { q: 'Which provider designs and manages a whole network using several 3PLs?', o: ['A 4PL integrator', 'A 2PL carrier', 'A 1PL shipper', 'A customs broker'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: '1PL, 2PL, 3PL or 4PL?', bloom: 'L2', pick: 10,
        brief: 'Classify each logistics arrangement.',
        buckets: [{ id: '1', label: '1PL: own logistics' }, { id: '2', label: '2PL: carrier' }, { id: '3', label: '3PL: outsourced operations' }, { id: '4', label: '4PL: integrator' }],
        items: [{ t: 'A dairy runs its own fleet of milk vans', b: '1', why: 'The firm does its own logistics.' },
          { t: 'A trucking company moves loads for anyone who books', b: '2', why: 'An asset-based carrier selling transport.' },
          { t: 'A provider runs a client\'s warehouse and outbound trucks', b: '3', why: 'Outsourced logistics operations.' },
          { t: 'A firm designs the client\'s network and manages five 3PLs', b: '4', why: 'An integrator above several providers.' },
          { t: 'A shipping line carries containers port to port', b: '2', why: 'A carrier moving goods.' },
          { t: 'A provider handles in-plant logistics on an assembly line', b: '3', why: 'Running an operation inside the client\'s site.' },
          { t: 'A retailer runs its own distribution centres and trucks', b: '1', why: 'Logistics kept in-house.' },
          { t: 'A lead logistics provider runs a control tower for the whole chain', b: '4', why: 'A 4PL coordinating partners and data.' },
          { t: 'An airline sells cargo space to forwarders', b: '2', why: 'A carrier.' },
          { t: 'A provider runs warehousing, kitting and returns for an e-commerce seller', b: '3', why: 'Several outsourced activities, a classic 3PL scope.' },
          { t: 'A rail operator moves container trains', b: '2', why: 'A carrier.' },
          { t: 'An advisor plus platform manages all freight procurement and carriers for a client', b: '4', why: 'Integrator role across carriers.' }],
        debriefTitle: 'More scope, more dependence', debrief: 'As you move from 2PL to 4PL, the provider takes on more of the work and more of the thinking. That raises the value of trust, data and good contracts.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Write the contract', bloom: 'L4', panel: 'Contract terms', goal: 'min', metricName: 'total monthly cost (INR lakh)', metricDp: 1,
        brief: 'Procurement has pushed the 3PL rate 10 percent below market with heavy penalties. On-time delivery is stuck in the mid-80s against an SLA of 95 percent. Redesign the contract to cut your total cost, including the cost of late deliveries to car makers.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Pay fairly, share gains, share data', debrief: 'The lowest total cost comes from a fair rate, a longer term, gain-sharing and live data sharing. Heavy penalties on a squeezed provider look tough but buy little service. This matches what many joint 3PL studies report.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Quarterly business review', bloom: 'L5',
        brief: 'Four quarters into the new contract, you chair the quarterly reviews with the 3PL. Decide how to respond to each issue.',
        start: { cost: 100, otd: 89, trust: 60 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'otd', label: 'On-time delivery', suffix: '%' }, { key: 'trust', label: 'Partnership trust', suffix: '%' }],
        rounds: [
          { title: 'Disputed data', text: 'Your on-time figure is 89 percent. The 3PL reports 93 percent. Each uses its own spreadsheet.', options: [
            { t: 'Agree one definition and one shared data source', fx: { trust: 12, otd: 2 }, note: 'You cannot manage what you cannot agree on. Shared definitions end the arguments.' },
            { t: 'Insist on your number and apply penalties', fx: { trust: -12, cost: -2 }, note: 'You win the argument and lose the partner\'s goodwill.' }] },
          { title: 'Diesel price rise', text: 'Diesel prices rise 8 percent. The 3PL asks for a rate change.', options: [
            { t: 'Use a fuel surcharge formula linked to a published price', fx: { cost: 3, trust: 8 }, note: 'Fuel-linked clauses are common and fair. They remove a recurring fight.' },
            { t: 'Refuse; the rate is fixed', fx: { trust: -10, otd: -3 }, note: 'A squeezed provider shifts its best trucks to other clients.' }] },
          { title: 'Damage claims', text: 'Damage claims take 48 days to settle.', options: [
            { t: 'Agree a 15-day claims process with photos at loading', fx: { cost: -2, trust: 5 }, note: 'Fast, evidence-based claims cut cost and friction.' },
            { t: 'Deduct claims from invoices without discussion', fx: { cost: -3, trust: -9 }, note: 'Unilateral deductions poison the relationship.' }] },
          { title: 'Renewal', text: 'The contract comes up for renewal. A rival 3PL offers a rate 7 percent lower.', options: [
            { t: 'Renew with the improving partner on a 3-year term with gain-share', fx: { cost: -3, otd: 3, trust: 10 }, note: 'Switching costs, learning curves and risk often outweigh a lower quoted rate.' },
            { t: 'Switch to the cheaper rival', fx: { cost: 4, otd: -6, trust: -15 }, note: 'Transition months are costly, and the new provider must learn your network from zero.' },
            { t: 'Run a fair tender, including total cost and transition risk', fx: { cost: -1, otd: 0, trust: 2 }, note: 'A tender on total cost of ownership is a sound practice, as long as transition risk is priced in.' }] }],
        score: (s) => 0.3 * (150 - s.cost) + 0.4 * s.otd + 0.3 * s.trust,
        summary: (s) => 'Cost index ' + s.cost + ', on-time ' + s.otd + '%, trust ' + s.trust + '%.',
        debriefTitle: 'Relationships run on data and fairness', debrief: 'Good 3PL relationships rest on agreed data, fair clauses for shared risks such as fuel, fast claims and stable terms that reward improvement.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your contract, your numbers', minutes: 10, bloom: 'L5', panel: 'Contract terms', goal: 'min', metricName: 'total monthly cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the size of the bill, the 3PL\'s base margin, its starting service and the cost of late deliveries. Design the lowest-cost contract within 10 minutes.',
      controls, model,
      setup: (r) => ({ bill: Math.round(20 + r() * 100), margin: +(0.04 + r() * 0.08).toFixed(3), base: Math.round(78 + r() * 10), sla: 95, lateCost: Math.round(40 + r() * 200), note: 'Your contract has its own bill size, margin and late-delivery cost. Watch the 3PL margin and on-time result as you change terms.' }),
      debrief: 'When late deliveries are very costly, paying for a motivated, well-informed partner wins. When they are cheap, a tighter rate can work, but never one that leaves the provider at a loss.' },
    reflect: { title: 'What makes outsourcing work?', prompts: ['How did your best contract in Mission 2 differ from the starting contract?', 'Why can heavy penalties fail to improve service?', 'Choose a firm in India or your own country that outsources logistics (or could). Draft three SLA terms you would put in its contract and explain each.'],
      rubric: [['Incentive reasoning', 'Explains margin, term, gain-share and data together', 'Explains two or three', 'One factor', 'Missing'], ['Evidence', 'Uses own mission numbers', 'One number', 'General', 'None'], ['SLA quality', 'Three measurable, fair terms', 'Two good terms', 'Vague terms', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Monsoon Maritime Trade looks at how ancient Indian sailors planned transport around nature.' }
  });
})();
