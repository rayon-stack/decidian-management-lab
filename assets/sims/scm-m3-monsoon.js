// @page scm-m3-monsoon scm/monsoon-trade Monsoon Maritime Trade
(function () {
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WIND = [1, 0.85, 0.45, 0.25, 0.12, 0.05, 0.05, 0.1, 0.2, 0.5, 0.9, 1];          // fair wind for sailing west from the Malabar coast
  const STORM = [0.03, 0.03, 0.04, 0.06, 0.15, 0.35, 0.35, 0.3, 0.15, 0.06, 0.04, 0.03];
  const controls = [
    { id: 'm', label: 'Month to sail west to the Red Sea ports', min: 1, max: 12, step: 1, value: 6, grid: 12, fmt: (v) => MON[v - 1] },
    { id: 'load', label: 'How full to load the ship (%)', min: 50, max: 110, step: 5, value: 105, grid: 13, fmt: (v) => v + '%' },
    { id: 'share', label: 'Risk sharing', options: [['alone', 'Carry all cargo alone'], ['partners', 'Share the ship with partner merchants']], value: 'alone' }];
  function model(v, c) {
    const i = (v.m - 1 + c.shift + 12) % 12, wind = WIND[i], storm = Math.min(0.6, STORM[i] * c.stormK);
    const load = v.load / 100, over = Math.max(0, load - 0.9) * 4;                     // overloading raises the chance of loss
    const pLoss = Math.min(0.9, storm * (1 + over) + (1 - wind) * 0.25 + over * 0.12);
    const value = c.cargo * load * c.price * (0.6 + 0.4 * wind);                       // fair winds mean a fast trip and better prices
    // sharing spreads your goods across several partners' ships: same expected value, much smaller swings, small coordination cost
    const E = value * (1 - pLoss) - c.cost, sd = value * Math.sqrt(pLoss * (1 - pLoss));
    const expected = v.share === 'partners' ? 0.95 * E - 0.8 * sd / Math.sqrt(3) : E - 0.8 * sd - pLoss * c.ruin;
    return { metric: expected, kpis: [['Risk-adjusted profit (gold coins)', expected.toFixed(0)], ['Chance of losing the cargo', Math.round(pLoss * 100) + '%'], ['Wind for sailing west', wind >= 0.8 ? 'Fair' : wind >= 0.4 ? 'Mixed' : 'Against you'], ['Sailing month', MON[v.m - 1]]],
      chart: { type: 'bar', labels: MON, series: [{ name: 'Fair wind westward (0 to 1)', data: MON.map((_, k) => WIND[(k + c.shift + 12) % 12]) }, { name: 'Storm risk (0 to 1)', data: MON.map((_, k) => +Math.min(0.6, STORM[(k + c.shift + 12) % 12] * c.stormK).toFixed(2)) }] },
      note: c.note };
  }
  const BASE = { cargo: 1000, price: 1, cost: 250, shift: 0, stormK: 1, ruin: 150, note: 'Pepper from Muziris to Red Sea ports. Sailing alone means a wreck could also ruin your credit with the hundi bankers.' };

  SIMKIT.run({
    id: 'scm-m3-monsoon', course: 'SCM 26MBADSE236', courseKey: 'scm', module: 'M3', co: 'CO3', icon: '⛵', bloom: 'L2 to L4', minutes: 45,
    title: 'Monsoon Maritime Trade', tagline: 'Indian Knowledge System lens: plan voyages around the monsoon from Muziris and Tamralipti, and find the roots of transport scheduling and risk sharing.',
    concept: {
      idea: { title: 'The monsoon was ancient India\'s transport timetable.', html: `<p class="muted">Indian Ocean trade ran on a calendar set by the winds. In the north-east monsoon, roughly from November to February, winds blow from the north-east, so ships could sail west from India toward Arabia and the Red Sea. In the south-west monsoon, roughly from June to September, winds blow from the south-west and the west coast faces violent storms, so sailors timed the return trips around its safer edges.</p>
        <p class="muted" style="margin-top:12px">Merchants at ports such as <b style="color:var(--ink)">Muziris</b> on the Malabar coast, <b style="color:var(--ink)">Barygaza (Bharuch)</b> in Gujarat and <b style="color:var(--ink)">Tamralipti</b> in Bengal planned cargo, credit and crews around this rhythm. This is <b style="color:var(--ink)">transport scheduling</b>: choosing when to move, not just how. Shipping lines today still plan around monsoon seasons, cyclones and port congestion.</p>` },
      formula: { kicker: 'The voyage decision', f: 'Risk-adjusted profit = Expected profit - (a charge for how much the result can swing)', note: 'Sailing in the right season raises value and cuts risk. Overloading adds cargo but raises the chance of loss. Spreading goods across partners\' ships keeps the expected profit but shrinks the swings.' },
      terms: [['North-east monsoon', 'winter winds from the north-east, roughly November to February, favouring westward voyages from India'], ['South-west monsoon', 'summer winds from the south-west, roughly June to September, with heavy storms on the west coast'], ['Periplus of the Erythraean Sea', 'a first-century Greek guide to Indian Ocean ports, goods and seasons'], ['Tamralipti', 'an ancient port in Bengal linking the Ganga basin with Sri Lanka and Southeast Asia'], ['Risk pooling', 'sharing a venture among several investors so no one is ruined by a loss']],
      cases: [['Muziris and Rome', 'Roman writers describe ships sailing to India and returning with pepper. Archaeological finds and a Greek papyrus about a cargo from Muziris support the scale of this trade.'],
        ['Barygaza', 'The Periplus describes Barygaza (Bharuch) as a major port that exported cotton cloth, indigo and other goods.'],
        ['Tamralipti', 'Linked eastern India with Sri Lanka and Southeast Asia. Travellers such as the Chinese monk Faxian sailed from it.'],
        ['Chola maritime power', 'The Cholas of South India built strong maritime links with Southeast Asia in the 10th and 11th centuries.'],
        ['Lothal', 'The Harappan site in Gujarat has a large brick basin that many archaeologists read as a dockyard.'],
        ['Modern parallel', 'Indian ports and shipping lines still adjust schedules for the monsoon, and cyclones in the Bay of Bengal regularly close ports for days.']],
      sources: 'Periplus of the Erythraean Sea (translations); Mahadevan, Bhat and Nagendra Pavana (2022); standard histories of Indian Ocean trade; India Meteorological Department on monsoon seasons',
      extra: [{ kicker: 'Then and now', title: 'The same planning questions', cols: 2, items: [['When to sail', 'Seasonal planning around monsoon, festivals and peak freight rates'], ['How much to load', 'Vessel and truck load limits and safety rules'], ['Who shares the risk', 'Cargo insurance and joint ventures'], ['Which port', 'Port selection by depth, congestion and connections']] }]
    },
    quiz: [
      { q: 'Which season favoured ships sailing west from India toward Arabia?', o: ['The north-east monsoon in winter', 'The south-west monsoon in summer', 'The hottest weeks of April and May', 'Any month, winds did not matter'], a: 0 },
      { q: 'Why did merchants share ships with partners?', o: ['To spread the loss if the ship was wrecked', 'To avoid paying any port taxes', 'To make the ship sail faster', 'To carry only one kind of cargo'], a: 0 },
      { q: 'Tamralipti mainly linked which regions?', o: ['The Ganga basin with Sri Lanka and Southeast Asia', 'Gujarat with Rome and Egypt only', 'Kashmir with Central Asia by land', 'Kerala with East Africa only'], a: 0 }
    ],
    missions: [
      { type: 'sequence', level: 'Guided · Understand', title: 'Plan the voyage year', bloom: 'L2', panel: 'Order the steps of a Muziris pepper voyage',
        brief: 'Put the steps of a merchant\'s voyage year in a sensible order, from preparing the ship to settling accounts.',
        steps: [{ t: 'Repair the ship and hire a crew in the calm season', why: 'Ships were refitted before the sailing season.' },
          { t: 'Buy and pack pepper after the harvest from the hill growers', why: 'Pepper is harvested in the cooler months, just before the westward season.' },
          { t: 'Raise credit through a hundi and agree shares with partners', why: 'Finance and risk sharing come before loading.' },
          { t: 'Sail west with the north-east monsoon', why: 'Winter winds carry ships toward Arabia and the Red Sea.' },
          { t: 'Sell pepper at the Red Sea ports and buy return goods', why: 'Trade at the destination funds the return cargo.' },
          { t: 'Wait out the worst storms, then sail home on the south-west monsoon\'s edge', why: 'Return voyages avoided the stormiest weeks.' },
          { t: 'Repay the hundi and share profits with partners', why: 'Settlement closes the cycle and keeps credit open for next year.' }],
        debriefTitle: 'A calendar-driven supply chain', debrief: 'Every step followed the winds and the harvest. Modern planners follow monsoon, festival and freight-rate calendars in the same way.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Choose your sailing month and load', bloom: 'L3', panel: 'Your voyage plan', goal: 'max', floorRatio: 0, metricName: 'risk-adjusted profit (gold coins)',
        brief: 'You are a pepper merchant at Muziris. Choose the month to sail west, how full to load the ship and whether to share the ship. The chart shows fair winds and storm risk through the year.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Season, load and partners', debrief: 'The best plans sail in December or January with fair north-east winds, load close to full but not beyond, and share the ship. Sailing in the south-west monsoon is a gamble against storms, and overloading turns small risks into big ones.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'From Tamralipti to Southeast Asia', bloom: 'L4',
        brief: 'You are a Bengal merchant at Tamralipti, trading cotton cloth for spices and gold in Southeast Asia. Make four decisions.',
        start: { profit: 60, risk: 50, network: 40 },
        kpis: [{ key: 'profit', label: 'Expected profit' }, { key: 'risk', label: 'Risk', suffix: '%' }, { key: 'network', label: 'Trade network', suffix: '%' }],
        rounds: [
          { title: 'Route', text: 'You can hug the coast via Sri Lanka or cross the open Bay of Bengal directly.', options: [
            { t: 'Follow the coast with a stop in Sri Lanka', fx: { profit: 2, risk: -12, network: 8 }, note: 'Slower, but safer, with chances to trade and resupply on the way.' },
            { t: 'Cross the open bay directly', fx: { profit: 8, risk: 14 }, note: 'Faster if the weather holds, dangerous if it does not.' }] },
          { title: 'Cargo', text: 'Bengal is known for fine cotton cloth. You could also carry rice.', options: [
            { t: 'Fine cotton cloth, light and valuable', fx: { profit: 12, risk: 2 }, note: 'High value per space, the classic export.' },
            { t: 'Mostly rice', fx: { profit: -6, risk: -2 }, note: 'Bulky and low value for a long voyage.' }] },
          { title: 'Local partners', text: 'A guild of merchants offers to handle sales at the destination port for a share.', options: [
            { t: 'Work with the guild', fx: { profit: 4, risk: -8, network: 15 }, note: 'Local partners know prices, buyers and rules, like a modern distributor.' },
            { t: 'Sell everything yourself', fx: { profit: 6, risk: 8, network: -5 }, note: 'More margin per sale, but slower and riskier in an unknown market.' }] },
          { title: 'Season', text: 'Your crew wants to leave before the cyclone season ends.', options: [
            { t: 'Wait until the cyclone season is over', fx: { risk: -14, profit: -2 }, note: 'The Bay of Bengal has a cyclone season; waiting is cheaper than a wreck.' },
            { t: 'Leave now to reach markets first', fx: { profit: 6, risk: 16 }, note: 'First to market, if you arrive at all.' }] }],
        score: (s) => 0.45 * Math.min(100, s.profit) + 0.35 * (100 - s.risk) + 0.2 * s.network,
        summary: (s) => 'Profit ' + s.profit + ', risk ' + s.risk + '%, network ' + s.network + '%.',
        debriefTitle: 'Route, partner and season choices', debrief: 'Bengal merchants built lasting trade by choosing safer routes, high-value cargo, local partners and the right season. These are still the core choices in international logistics.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'An unusual monsoon year', minutes: 8, bloom: 'L5', panel: 'Your voyage plan', goal: 'max', floorRatio: 0, metricName: 'risk-adjusted profit (gold coins)',
      brief: 'Your team code gives you an unusual year: the monsoon may arrive early or late, storms may be stronger and pepper prices may differ. Read the chart and plan the voyage within 8 minutes.',
      controls, model,
      setup: (r) => ({ cargo: 1000, price: +(0.7 + r() * 0.7).toFixed(2), cost: Math.round(180 + r() * 160), shift: Math.floor(r() * 3) - 1, stormK: +(0.7 + r() * 0.9).toFixed(2), ruin: 150, note: 'This year the season is shifted and storm strength differs. Read the chart before you choose.' }),
      debrief: 'Good planners read the season they actually face, not last year\'s. That is as true for monsoon shipping today as it was at Muziris.' },
    reflect: { title: 'What can the monsoon traders teach us?', prompts: ['Which month and load did you choose in Mission 2, and why?', 'How is sharing a ship like modern cargo insurance or a joint venture?', 'Name a modern Indian logistics decision that depends on the monsoon or cyclones. How should a manager plan for it?'],
      rubric: [['Historical accuracy', 'Correct use of monsoon seasons and ports', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Risk reasoning', 'Explains timing, load and sharing together', 'Two of the three', 'One', 'Missing'], ['Modern application', 'Specific and practical', 'Practical but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 4 turns to sourcing. What should you buy, from whom, and at what true cost?' }
  });
})();
