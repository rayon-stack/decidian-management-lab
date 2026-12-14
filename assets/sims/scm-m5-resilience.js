// @page scm-m5-resilience scm/disruption-resilience Disruption and Resilience
(function () {
  const controls = [
    { id: 'ss', label: 'Safety stock of the critical component (weeks)', min: 0, max: 8, step: 1, value: 1 },
    { id: 'dual', label: 'Share bought from a second supplier in another region (%)', min: 0, max: 50, step: 10, value: 0 },
    { id: 'flex', label: 'Flexible capacity: plants able to make each product', options: [['1', 'One plant per product'], ['2', 'Two plants per product (chaining)'], ['all', 'Every plant can make every product']], value: '1' },
    { id: 'vis', label: 'Visibility into tier-2 suppliers', options: [['no', 'None, tier 1 only'], ['map', 'Mapped tier-2 suppliers with early-warning alerts']], value: 'no' }];
  function model(v, c) {
    const hold = v.ss * c.hold * (1 + v.ss / 6);                                     // INR crore a year; chips age and tie up cash, so cost rises faster than stock
    const dualCost = (v.dual / 100) * c.premium * (1 + 2 * v.dual / 100);            // a small second supplier charges more as its share grows
    const flexCost = { '1': 0, '2': c.flex * 0.4, all: c.flex }[v.flex];
    const visCost = v.vis === 'map' ? 0.6 : 0;
    const detect = v.vis === 'map' ? 2 : 0;                                         // weeks of early warning
    const flexCut = { '1': 1, '2': 0.45, all: 0.35 }[v.flex];                       // chaining gets most of the benefit of full flexibility
    const dualCut = 1 - v.dual / 100 * 1.3;                                          // the second supplier keeps part of output running
    const outs = [0.5, 1, 2].map(k => Math.max(0, c.weeks * k - v.ss - detect) * dualCut);   // short, typical and long disruption
    const outage = 0.3 * outs[0] + 0.4 * outs[1] + 0.3 * outs[2];
    const lossIf = outage * c.weekly * flexCut;
    const expLoss = c.p * lossIf;
    const cost = hold + dualCost + flexCost + visCost + expLoss;
    return { metric: cost, kpis: [['Expected yearly cost (INR crore)', cost.toFixed(2)], ['Loss if disruption hits', lossIf.toFixed(1)], ['Expected weeks of lost supply', outage.toFixed(1)], ['Spent on resilience', (hold + dualCost + flexCost + visCost).toFixed(2)]],
      chart: { type: 'bar', stacked: true, labels: ['Your plan'], horizontal: true, series: [{ name: 'Safety stock', data: [+hold.toFixed(2)], stack: 'a' }, { name: 'Second supplier', data: [+dualCost.toFixed(2)], stack: 'a' }, { name: 'Flexible capacity', data: [+flexCost.toFixed(2)], stack: 'a' }, { name: 'Visibility', data: [visCost], stack: 'a' }, { name: 'Expected disruption loss', data: [+expLoss.toFixed(2)], stack: 'a' }] },
      note: c.note };
  }
  const BASE = { weeks: 8, p: 0.3, weekly: 6, hold: 0.35, premium: 3, flex: 4, note: 'Case: an Indian two-wheeler maker depends on one chip supplier. A disruption of about 8 weeks (it could be half or double that) has a 30 percent chance in the coming year, as in the 2021 chip shortage.' };

  SIMKIT.run({
    id: 'scm-m5-resilience', course: 'SCM', courseKey: 'scm', module: 'M5', co: 'CO5', icon: '🛡️', bloom: 'L4 to L5', minutes: 55,
    title: 'Disruption and Resilience', tagline: 'Prepare a two-wheeler supply chain for the next chip shortage, then test your plan against the shocks India saw from 2020 to 2024.',
    concept: {
      idea: { title: 'Resilience is bought before the crisis.', html: `<p class="muted">Recent years tested supply chains hard: the <b style="color:var(--ink)">2020 lockdowns</b>, the <b style="color:var(--ink)">2021 chip shortage</b> that cut vehicle output in India and worldwide, the <b style="color:var(--ink)">Suez Canal blockage</b> by the Ever Given in March 2021, and <b style="color:var(--ink)">Red Sea shipping attacks</b> from late 2023 that forced long diversions around Africa.</p>
        <p class="muted" style="margin-top:12px">Hau Lee's <b style="color:var(--ink)">Triple-A supply chain</b> (2004) argues for <b style="color:var(--ink)">agility</b> (respond fast to short-term change), <b style="color:var(--ink)">adaptability</b> (redesign as markets shift) and <b style="color:var(--ink)">alignment</b> (shared incentives with partners). Practical tools include safety stock of critical parts, dual sourcing across regions, flexible capacity, and mapping tier-2 suppliers. Each costs money every year, so the question is how much protection is worth buying for a given risk.</p>` },
      formula: { kicker: 'Total expected cost', f: 'Expected cost = Resilience spend + Probability of disruption × Loss if it happens', note: 'Spend more on resilience only while it cuts the expected loss by more than it costs. Simchi-Levi\'s time-to-recover (TTR) and time-to-survive (TTS) help find the weak links.' },
      terms: [['Time to recover (TTR)', 'how long a supplier or site needs to restart after a disruption'], ['Time to survive (TTS)', 'how long you can keep serving customers without that supplier'], ['Dual sourcing', 'buying a part from two suppliers, ideally in different regions'], ['Chaining', 'linking plants and products so each plant can make two products; captures most of the value of full flexibility'], ['Tier-2 supplier', 'your supplier\'s supplier']],
      cases: [['Chip shortage, 2021', 'Indian car and two-wheeler makers cut output and faced long waiting lists when semiconductors ran short worldwide.'],
        ['Ever Given, 2021', 'A container ship blocked the Suez Canal for about six days in March 2021, delaying cargo between Asia and Europe.'],
        ['Red Sea diversions', 'From late 2023, attacks on ships led many lines to route around the Cape of Good Hope, adding time and freight cost for Indian exporters.'],
        ['Toyota after 2011', 'After the 2011 earthquake in Japan, Toyota built a database of its deeper supplier tiers and asked for more stock of critical parts.'],
        ['China plus one', 'Many firms added suppliers in India and Southeast Asia to reduce reliance on one country, supported in India by PLI schemes.'],
        ['Oxygen supply, 2021', 'India\'s second COVID wave showed how fast demand can outrun supply, and how rail and air logistics can be repurposed in a crisis.']],
      sources: 'Lee (2004), The Triple-A Supply Chain, HBR; Simchi-Levi et al. on TTR and TTS; Jordan and Graves (1995) on chaining; news coverage of the events cited',
      extra: [{ kicker: 'Triple-A', title: 'Hau Lee\'s three qualities', cols: 3, items: [['Agility', 'Respond fast to short-term shocks'], ['Adaptability', 'Redesign the chain as markets change'], ['Alignment', 'Shared goals and incentives with partners']] }]
    },
    quiz: [
      { q: 'Your plant can survive 3 weeks without a part (TTS). The supplier needs 8 weeks to recover (TTR). What does this show?', o: ['A 5-week gap that needs mitigation', 'No risk at all', 'The supplier should be paid more', 'Stock should be cut'], a: 0 },
      { q: 'What did Jordan and Graves show about chaining?', o: ['Limited flexibility in a chain gives most of the benefit of full flexibility', 'Flexibility never pays', 'Only full flexibility works', 'Plants should each make one product'], a: 0 },
      { q: 'Which is an example of alignment in Lee\'s Triple-A model?', o: ['Sharing risks and rewards with suppliers', 'Holding more inventory', 'Building a new plant', 'Shifting to air freight'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Agility, adaptability or alignment?', bloom: 'L2', pick: 10,
        brief: 'Each action strengthens one quality in Lee\'s Triple-A model. Place it.',
        buckets: [{ id: 'ag', label: 'Agility' }, { id: 'ad', label: 'Adaptability' }, { id: 'al', label: 'Alignment' }],
        items: [{ t: 'Keeping a small buffer of key parts and spare capacity', b: 'ag', why: 'Lets the chain respond fast to a sudden shock.' },
          { t: 'Building a second plant in India to serve new markets', b: 'ad', why: 'Redesigns the network for long-term change.' },
          { t: 'Sharing demand forecasts with suppliers every week', b: 'al', why: 'Aligns partners around the same information.' },
          { t: 'Rerouting ships around Africa during the Red Sea crisis', b: 'ag', why: 'A fast response to a short-term disruption.' },
          { t: 'Gain-sharing contracts with logistics partners', b: 'al', why: 'Aligns incentives.' },
          { t: 'Adding Vietnam and India suppliers to reduce China reliance', b: 'ad', why: 'A structural redesign.' },
          { t: 'Pre-agreed crisis playbooks with carriers', b: 'ag', why: 'Speeds up response.' },
          { t: 'Joint investment with a supplier in a new chip line', b: 'al', why: 'Shared investment and risk.' },
          { t: 'Redesigning products to use more common parts', b: 'ad', why: 'Long-term flexibility in design.' },
          { t: 'Using real-time tracking to spot delays early', b: 'ag', why: 'Quicker detection means quicker response.' },
          { t: 'Clear roles and trust with a few strategic suppliers', b: 'al', why: 'Partners act together under stress.' },
          { t: 'Switching to new channels as customers move online', b: 'ad', why: 'Adapts to a shifting market.' }],
        debriefTitle: 'Resilient chains need all three', debrief: 'Agility handles the shock, adaptability handles the trend, and alignment keeps partners pulling together when things get hard.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Prepare for the next chip shortage', bloom: 'L4', panel: 'Your resilience plan', goal: 'min', sharp: 3, metricName: 'expected yearly cost (INR crore)', metricDp: 2,
        brief: 'An Indian two-wheeler maker relies on one chip supplier. An 8-week disruption has a 30 percent chance this year and costs INR 6 crore of margin a week if lines stop. Build the plan with the lowest total expected cost.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Layered, not maximal', debrief: 'The best plans combine a few weeks of stock, a second supplier, chained flexibility and tier-2 visibility. Each layer covers part of the gap. Buying maximum protection on one lever costs more than it saves.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'The shock arrives', bloom: 'L5',
        brief: 'Red Sea attacks force your shipping line to route around Africa. Imports from Europe now take 2 to 3 weeks longer. Four decisions follow.',
        start: { service: 60, cost: 50, trust: 60 },
        kpis: [{ key: 'service', label: 'Service level', suffix: '%' }, { key: 'cost', label: 'Cost index' }, { key: 'trust', label: 'Partner trust', suffix: '%' }],
        rounds: [
          { title: 'First 48 hours', text: 'Many containers are already at sea.', options: [
            { t: 'Map which orders and customers are affected, then prioritise', fx: { service: 10, trust: 5 }, note: 'Know the impact before acting. Visibility drives good triage.' },
            { t: 'Expedite everything by air', fx: { service: 6, cost: 25 }, note: 'Air for everything is very costly. Save it for critical parts.' }] },
          { title: 'Customers', text: 'Some deliveries will be late.', options: [
            { t: 'Tell key customers early with new dates and options', fx: { trust: 12, service: 3 }, note: 'Early, honest communication protects relationships.' },
            { t: 'Wait and hope the ships arrive on time', fx: { trust: -15 }, note: 'Late surprises damage trust more than early warnings.' }] },
          { title: 'Suppliers', text: 'A European supplier asks to share the extra freight cost.', options: [
            { t: 'Agree a temporary cost share and review monthly', fx: { trust: 10, cost: 4 }, note: 'Alignment under stress keeps partners committed.' },
            { t: 'Refuse and enforce the contract', fx: { trust: -12, cost: -2 }, note: 'You save a little now and may lose priority later.' }] },
          { title: 'After the crisis', text: 'Routes reopen months later.', options: [
            { t: 'Review the lessons and adjust stock, sourcing and playbooks', fx: { service: 8, cost: -4 }, note: 'Adaptability turns a crisis into a better design.' },
            { t: 'Return to the old plan', fx: { service: -6 }, note: 'The next disruption will find the same weak points.' }] }],
        score: (s) => 0.45 * Math.min(100, s.service) + 0.2 * (100 - s.cost) + 0.35 * s.trust,
        summary: (s) => 'Service ' + s.service + '%, cost index ' + s.cost + ', partner trust ' + s.trust + '%.',
        debriefTitle: 'See, communicate, share, learn', debrief: 'In a disruption, fast impact mapping, early customer contact, fair sharing with partners and a real post-crisis review make the difference.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your risk, your plan', minutes: 10, bloom: 'L5', panel: 'Your resilience plan', goal: 'min', sharp: 3, metricName: 'expected yearly cost (INR crore)', metricDp: 2,
      brief: 'Your team code changes the length and chance of the disruption, the weekly loss and the cost of each lever. Build the cheapest expected plan within 10 minutes.',
      controls, model,
      setup: (r) => ({ weeks: Math.round(4 + r() * 8), p: +(0.1 + r() * 0.4).toFixed(2), weekly: +(3 + r() * 6).toFixed(1), hold: +(0.2 + r() * 0.35).toFixed(2), premium: +(1.5 + r() * 3).toFixed(1), flex: +(2 + r() * 4).toFixed(1), note: 'Your disruption risk is different. With a low chance or short outage, less protection may be right.' }),
      debrief: 'The right amount of resilience depends on the risk. A rare, short disruption justifies less; a likely, long one justifies more layers.' },
    reflect: { title: 'How much resilience is enough?', prompts: ['Describe your Mission 2 plan. Which lever cut the expected cost the most?', 'Why can too much resilience be as harmful as too little?', 'Pick a recent disruption that affected India (chip shortage, Red Sea, lockdowns, a cyclone). Use the Triple-A model to suggest what one company in India or your own country should do differently.'],
      rubric: [['Resilience concepts', 'Correct use of Triple-A, TTR and TTS or expected cost', 'Correct concepts', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific disruption and realistic actions', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'You have completed the SCM lab. Revisit any simulation to raise your score.' }
  });
})();
