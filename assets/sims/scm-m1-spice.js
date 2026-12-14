// @page scm-m1-spice scm/spice-route Spice Route Trader
(function () {
  const GOODS = (r) => {
    const j = (v) => r ? Math.round(v * (0.8 + r() * 0.45)) : v;
    return [
      { t: 'Black pepper from Malabar', d: 'Light for its value and in high demand in Rome and Persia', cost: 25, value: j(38), hv: 1 },
      { t: 'Cardamom from the Western Ghats', d: 'Very high value per load', cost: 10, value: j(19), hv: 1 },
      { t: 'Cotton cloth from Gujarat', d: 'Steady demand in every market', cost: 20, value: j(22) },
      { t: 'Indigo cakes', d: 'Valuable dye, keeps well if dry', cost: 15, value: j(20) },
      { t: 'Salt', d: 'Heavy and cheap, but always sells', cost: 30, value: j(10) },
      { t: 'Sandalwood from Mysore', d: 'Prized in temples and courts', cost: 15, value: j(18), hv: 1 },
      { t: 'Rice and fodder for the caravan', d: 'Feeds people and bullocks for 40 days. The trip fails without it', cost: 12, value: 0, need: 1 },
      { t: 'Armed escort and guide', d: 'Cuts losses to raids on high-value goods by about two thirds', cost: 10, value: 0, guard: 1 },
      { t: 'Pearls from the Gulf of Mannar', d: 'Tiny loads, huge value, a target for thieves', cost: 5, value: j(14), hv: 1 }];
  };
  function model(sel, items) {
    const has = (k) => items.some((x, i) => sel[i] && x[k]);
    if (!has('need')) return { metric: 0, valid: false, kpis: [['Expected profit (gold coins)', 0]], note: '<b style="color:var(--coral)">Without food and fodder the caravan cannot finish the journey.</b>' };
    const gross = items.reduce((a, x, i) => a + (sel[i] ? x.value : 0), 0);
    const hv = items.reduce((a, x, i) => a + (sel[i] && x.hv ? x.value : 0), 0);
    const lossRate = has('guard') ? 0.08 : 0.25;
    const kinds = items.filter((x, i) => sel[i] && x.value > 0).length;
    const spread = Math.min(1, kinds / 4);                      // more kinds of goods = less price risk at one market
    const priceRisk = gross * 0.18 * (1 - spread);
    const metric = gross - hv * lossRate - priceRisk;
    return { metric, kpis: [['Expected profit (gold coins)', metric.toFixed(1)], ['Gross value of goods', gross], ['Expected loss to raids', (hv * lossRate).toFixed(1)], ['Kinds of goods', kinds]],
      note: kinds < 3 ? 'Few kinds of goods: one bad market price hurts the whole trip.' : 'A spread of goods protects you if one market price falls, the way caravans shared risk.' };
  }
  SIMKIT.run({
    id: 'scm-m1-spice', course: 'SCM 26MBADSE236', courseKey: 'scm', module: 'M1', co: 'CO1', icon: '🐪', bloom: 'L2 to L4', minutes: 50,
    title: 'Spice Route Trader', tagline: 'Indian Knowledge System lens: run a caravan and a monsoon voyage the way Indian merchants did, and find modern supply chain ideas inside them.',
    concept: {
      idea: { title: 'India ran long supply chains two thousand years ago.', html: `<p class="muted">Long before containers and ERP, Indian merchants moved pepper, cotton, indigo and gems across continents. Pepper from the Malabar coast reached Rome. Cotton cloth from Gujarat reached the Gulf and East Africa. Caravans crossed the Deccan and the Silk Route, and ships used the <b style="color:var(--ink)">monsoon winds</b> to cross the Arabian Sea.</p>
        <p class="muted" style="margin-top:12px">These traders solved the same problems we study today: how to <b style="color:var(--ink)">finance goods in transit</b> (the hundi), how to <b style="color:var(--ink)">store and rest</b> along the way (caravanserais and state storehouses), how to <b style="color:var(--ink)">schedule transport</b> around nature (the monsoon), and how to <b style="color:var(--ink)">share risk</b> (guilds and partnerships). Seeing these roots helps us see why modern practices exist.</p>` },
      formula: { kicker: 'A trader\'s rule', f: 'Expected profit = Value of goods - Expected losses - Price risk', note: 'Light, high-value goods made long trips worth it. Guards cut losses. A spread of goods cut price risk at any one market.' },
      terms: [['Hundi', 'an Indian bill of exchange that let merchants move money and credit without carrying coins'], ['Shreni', 'a guild of merchants or craftsmen with its own rules and standards'], ['Caravanserai', 'a roadside inn where caravans rested, stored goods and traded'], ['Banjaras', 'itinerant trading and transport communities who moved grain and salt by bullock caravan'], ['Monsoon trade', 'sailing across the Arabian Sea on seasonal winds, out with one monsoon and back with the other']],
      cases: [['Muziris', 'An ancient port on the Kerala coast. Roman and Greek sources describe ships coming for pepper and paying in gold. It is often called a gateway of the spice trade.'],
        ['The Arthashastra', 'Kautilya\'s text on statecraft describes storehouses, tolls, weights and measures, and officials for trade. It reads in parts like a manual of public logistics.'],
        ['Hundi networks', 'Indian bankers issued hundis that could be cashed in distant towns. Goods and credit moved separately, much like a modern letter of credit.'],
        ['Banjara caravans', 'Large Banjara bullock caravans supplied grain to armies and markets in the Mughal period and later. They were, in effect, a moving logistics service.'],
        ['Shrenis and guilds', 'Guilds set quality standards, settled disputes and pooled resources for members, a little like industry associations today.'],
        ['Lothal', 'This Harappan site in Gujarat had a large basin that many archaeologists read as a dockyard, a sign of planned water transport over four thousand years ago.']],
      sources: 'Mahadevan, Bhat and Nagendra Pavana (2022), Introduction to Indian Knowledge System; Kautilya, Arthashastra (translations); Periplus of the Erythraean Sea (translations); standard histories of Indian Ocean trade',
      extra: [{ kicker: 'Then and now', title: 'The same problems, new tools', cols: 2, items: [['Hundi', 'Trade credit, bills of exchange, letters of credit'], ['Caravanserai', 'Warehouses, cross-docks and truck stops'], ['Monsoon calendar', 'Transport planning around seasons and port congestion'], ['Guild standards', 'Quality standards, industry bodies, certification'], ['Armed escorts', 'Cargo security, insurance and track-and-trace'], ['Partnerships in a voyage', 'Risk sharing through contracts and insurance']] }]
    },
    quiz: [
      { q: 'What did a hundi allow Indian merchants to do?', o: ['Move credit and money without carrying coins', 'Sail against the monsoon winds safely', 'Store grain in state warehouses', 'Hire armed guards for caravans'], a: 0 },
      { q: 'Why did ships from Muziris time their voyages?', o: ['To use the seasonal monsoon winds', 'To avoid paying the hundi fees', 'To match the Roman tax calendar', 'To wait for guild permission each week'], a: 0 },
      { q: 'Which modern idea is closest to a caravanserai?', o: ['A warehouse or cross-dock on a route', 'A bill of exchange between banks', 'An industry association with standards', 'A price promotion at a market'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Ancient practice, modern idea', bloom: 'L2', pick: 10,
        brief: 'Match each historical practice to the modern supply chain function it served.',
        buckets: [{ id: 'fin', label: 'Finance and credit' }, { id: 'sto', label: 'Storage and handling' }, { id: 'tra', label: 'Transport planning' }, { id: 'gov', label: 'Standards and risk sharing' }],
        items: [{ t: 'A merchant in Surat sends a hundi to his agent in Agra', b: 'fin', why: 'The hundi moved credit separately from goods, like a bill of exchange.' },
          { t: 'Caravans halt at a caravanserai for the night', b: 'sto', why: 'Rest, storage and transfer on a route, like a modern warehouse or truck stop.' },
          { t: 'Ships leave the Malabar coast with the south-west monsoon', b: 'tra', why: 'Transport scheduled around a natural season, like planning around peak periods.' },
          { t: 'A weavers\' guild fixes the width and count of cloth', b: 'gov', why: 'A quality standard, like a modern specification or certification.' },
          { t: 'State storehouses keep grain for famine years (Arthashastra)', b: 'sto', why: 'Strategic buffer stock, like India\'s food grain reserves today.' },
          { t: 'Several merchants share one ship\'s cargo and its risks', b: 'gov', why: 'Risk pooling, the root of partnerships and insurance.' },
          { t: 'A Banjara caravan moves grain to an army camp', b: 'tra', why: 'A logistics service provider moving goods for a client, an early 3PL.' },
          { t: 'Bankers charge a discount to cash a hundi early', b: 'fin', why: 'The cost of credit, like invoice discounting today.' },
          { t: 'Officials check weights and measures at the market', b: 'gov', why: 'Standard measures build trust and cut disputes, like legal metrology today.' },
          { t: 'Goods are kept dry in raised godowns before the rains', b: 'sto', why: 'Protecting stock from damage, like climate-controlled storage.' },
          { t: 'A caravan route avoids the hottest months', b: 'tra', why: 'Choosing the timing and route to cut risk, like route planning today.' },
          { t: 'Merchants pay in advance for next season\'s pepper', b: 'fin', why: 'Advance payment secures supply, like supplier financing.' }],
        debriefTitle: 'Old roots of modern practice', debrief: 'Credit, storage, transport timing and shared standards are not modern inventions. Indian traders built them because long, risky trade could not work without them.' },
      { type: 'allocate', level: 'Applied · Apply and Analyze', title: 'Load the caravan', bloom: 'L3', panel: 'Your bullocks can carry 100 loads', budget: 100, unit: 'loads', costLabel: 'Loads', metricName: 'Expected profit',
        brief: 'You lead a caravan from the Malabar coast to markets in the north, a 40-day trip. Choose what to carry within 100 bullock loads. Remember food, raids and the risk that one market price falls.',
        items: GOODS(null), model,
        debriefTitle: 'Value per load, security and spread', debrief: 'Strong loads favour light, high-value goods such as pepper and cardamom, always include food, and pay for an escort when carrying valuables. A spread of goods protects the trip from one bad market. These are the same ideas as product value density, cargo security and diversification today.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'A monsoon voyage from Muziris', bloom: 'L4',
        brief: 'You are a pepper merchant at Muziris. A ship can carry your cargo to the Red Sea ports if you plan well. Four decisions shape the voyage.',
        start: { profit: 60, risk: 50, trust: 60 },
        kpis: [{ key: 'profit', label: 'Expected profit' }, { key: 'risk', label: 'Risk level', suffix: '%' }, { key: 'trust', label: 'Trust with partners', suffix: '%' }],
        rounds: [
          { title: 'When to sail', text: 'The north-east monsoon season is starting. Sailing now uses the steady wind toward Arabia. Waiting two months risks calm seas and storms.', options: [
            { t: 'Sail with the season\'s wind now', fx: { profit: 15, risk: -15 }, note: 'Ancient sailors timed voyages to the monsoon. Good timing is transport planning around a season.' },
            { t: 'Wait for higher pepper prices first', fx: { profit: 2, risk: 18 }, note: 'You may gain on price but lose the safe wind window. Timing risk outweighs price gain.' }] },
          { title: 'Financing the cargo', text: 'You need gold to buy pepper from hill growers before the ship leaves.', options: [
            { t: 'Raise credit through a hundi from a trusted banker', fx: { profit: 8, risk: -5, trust: 10 }, note: 'The hundi lets you buy now and pay from the proceeds, without carrying coins. Credit networks made long trade possible.' },
            { t: 'Carry all your gold on board', fx: { profit: 0, risk: 15, trust: 0 }, note: 'If the ship is lost or robbed, everything is lost. Separating money from goods was the hundi\'s great value.' }] },
          { title: 'Sharing the risk', text: 'Three other merchants want to share the ship. Each would load their own goods and share losses.', options: [
            { t: 'Share the ship and its risks', fx: { profit: -3, risk: -18, trust: 12 }, note: 'You give up some upside but a loss would not ruin you. Pooling risk is the root of insurance.' },
            { t: 'Hire the whole ship alone', fx: { profit: 10, risk: 14, trust: -5 }, note: 'Bigger gain if all goes well, ruin if it does not.' }] },
          { title: 'What to load', text: 'Space on the ship is limited.', options: [
            { t: 'Pepper and a little cotton cloth', fx: { profit: 12, risk: -4 }, note: 'High value per space, with a second product to spread price risk.' },
            { t: 'Only salt, it always sells', fx: { profit: -12, risk: -2 }, note: 'Salt is heavy and cheap. It wastes the precious space on a long voyage.' },
            { t: 'Only pepper, all of it', fx: { profit: 8, risk: 8 }, note: 'Good value, but a pepper glut at the port would hurt the whole voyage.' }] }],
        score: (s) => 0.55 * Math.min(100, s.profit) + 0.25 * (100 - s.risk) + 0.2 * s.trust,
        summary: (s) => 'Expected profit ' + s.profit + ', risk ' + s.risk + '%, trust ' + s.trust + '%. The best merchants timed the season, used credit networks and shared risk.',
        debriefTitle: 'Timing, credit and shared risk', debrief: 'The monsoon traders managed lead time, working capital and risk with the tools they had. Modern supply chains use calendars, trade finance and insurance for the same jobs.' }
    ],
    challenge: { type: 'allocate', level: 'Timed · Evaluate', title: 'Your caravan, this season\'s prices', minutes: 10, bloom: 'L5', panel: 'Your bullocks can carry 100 loads', budget: 100, unit: 'loads', costLabel: 'Loads', metricName: 'Expected profit',
      brief: 'Your team code sets this season\'s prices, so the best load is different from Mission 2. Read the values and load the caravan within 10 minutes.',
      items: (r) => GOODS(r).map(x => ({ ...x, d: x.d + (x.value ? ' · value ' + x.value + ' coins' : '') })), model,
      debrief: 'When prices change, the best load changes too. The habits stay the same: carry value, protect it, feed the caravan and spread the risk.' },
    reflect: { title: 'What can modern managers learn from the spice trade?', prompts: ['Which ancient practice in Mission 1 is closest to something you have seen in a modern Indian business?', 'What made your caravan load in Mission 2 strong or weak?', 'Pick one modern Indian supply chain problem (for example MSME working capital, monsoon disruption or cargo theft). How would a lesson from the spice trade help solve it today?'],
      rubric: [['Historical understanding', 'Accurately explains the practice and its purpose', 'Mostly accurate', 'Partly accurate', 'Inaccurate'], ['Link to modern SCM', 'Clear, specific link to a modern practice', 'General link', 'Weak link', 'Missing'], ['Use of mission evidence', 'Uses own choices and results', 'Mentions results', 'General', 'None'], ['Application to India today', 'Specific, practical idea', 'Practical but general', 'Vague', 'Missing']],
      next: 'Next: Module 2 moves from routes to networks. Where should warehouses go in modern India?' }
  });
})();
