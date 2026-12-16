// @page me-macro economics/macro-shocks-desk Macro Shocks Desk
(function () {
  const controls = [
    { id: 'p', label: 'List price increase for the year (%)', min: 0, max: 14, step: 1, value: 12, grid: 15 },
    { id: 'pb', label: 'Months of imported compressors to buy ahead (pre-buy)', min: 0, max: 6, step: 1, value: 6, grid: 7 },
    { id: 'x', label: 'Extra export volume from spare capacity (% of domestic volume)', min: 0, max: 30, step: 5, value: 0, grid: 7 }];
  function model(v, c) {
    const real = (v.p / 100) - c.infl;                                         // price change after inflation
    const emiHit = 1 - c.emiSens * c.repoUp;                                   // higher repo rate raises EMIs and cuts demand
    const dom = c.q0 * Math.pow(1 + real, -c.e) * emiHit;
    const exp = c.q0 * (v.x / 100);                                          // extra export volume from spare capacity
    const unitCostDom = c.cost * (1 + c.infl * c.costInfl);
    // imported share of cost rises with the rupee fall; pre-buying locks today's rate but carries a financing cost
    const depShare = Math.max(0, 12 - v.pb) / 12;
    const impCost = c.cost * c.impShare * c.dep * depShare;
    const carry = c.cost * c.impShare * (c.rate + c.repoUp) * (v.pb / 12) * (v.pb / 2) / 6 * 1.6;
    const uc = unitCostDom + impCost + carry;
    const pDom = c.price * (1 + v.p / 100), pExp = c.expPrice * (1 + c.dep) * (1 - c.xDisc * v.x / 100);   // winning more export buyers needs deeper discounts
    const profit = (dom * (pDom - uc) + exp * (pExp - uc)) / 1e7;
    return { metric: profit,
      kpis: [['Annual contribution (INR crore)', profit.toFixed(1)], ['Domestic units', Math.round(dom).toLocaleString('en-IN') + ' (real price change ' + (real * 100).toFixed(1) + '%)'], ['Export units', Math.round(exp).toLocaleString('en-IN')], ['Unit cost after shocks', 'INR ' + Math.round(uc).toLocaleString('en-IN') + ' (rupee effect ' + Math.round(impCost) + ', carrying cost ' + Math.round(carry) + ')']],
      chart: { type: 'bar', labels: ['Domestic margin per unit', 'Export margin per unit'], y: 'INR', series: [{ name: 'Your plan', data: [Math.round(pDom - uc), Math.round(pExp - uc)] }] },
      note: 'Forecast for the year: inflation ' + Math.round(c.infl * 100) + '%, repo rate up ' + (c.repoUp * 100).toFixed(2) + ' points, rupee down ' + Math.round(c.dep * 100) + '% against the dollar. ' + Math.round(c.impShare * 100) + '% of unit cost is imported. Domestic price elasticity ' + c.e + '. Export prices are set in dollars, so a weaker rupee raises rupee revenue. Each extra 1% of export volume needs about ' + Math.round(c.xDisc) + '% lower export prices. ' + c.note };
  }
  const BASE = { q0: 400000, price: 38000, cost: 28500, expPrice: 34000, xDisc: 0.9, infl: 0.06, costInfl: 1, repoUp: 0.005, emiSens: 6, e: 4, impShare: 0.4, dep: 0.07, rate: 0.10, xCap: 15, note: 'Case: an Indian air conditioner maker plans for the year. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-macro', course: 'ME', courseKey: 'me', module: 'M4', co: '', icon: '🌐', bloom: 'L4 to L5', minutes: 45,
    title: 'Macro Shocks Desk', tagline: 'Inflation, a repo rate hike and a falling rupee hit an air conditioner maker at once. Set price, buying and export plans.',
    concept: {
      idea: { title: 'Macro shocks reach the business through prices, costs, demand and currency.', html: `<p class="muted"><b style="color:var(--ink)">Inflation</b> raises input costs and erodes the real value of a price; a firm that raises its price by less than inflation is, in real terms, cutting it. The <b style="color:var(--ink)">Reserve Bank of India</b> fights inflation by raising the <b style="color:var(--ink)">repo rate</b>, which lifts loan rates: consumers face higher EMIs and firms pay more to carry inventory.</p>
        <p class="muted" style="margin-top:12px">A <b style="color:var(--ink)">depreciating rupee</b> makes imported components dearer but makes exports cheaper abroad, raising rupee earnings from dollar sales. Managers respond with pricing (in real terms), <b style="color:var(--ink)">hedging</b> or pre-buying imports, and shifting sales to markets that benefit. Each response has a cost, so the right mix depends on the size of the shocks.</p>` },
      formula: { kicker: 'Key links', f: 'Real price change ≈ Nominal price change - Inflation\nRupee cost of imports = Dollar price × Exchange rate;  Export revenue in rupees = Dollar price × Exchange rate', note: 'Carrying extra stock costs interest, which rises with the repo rate.' },
      terms: [['Inflation', 'a general rise in prices'], ['Repo rate', 'the rate at which the RBI lends to banks'], ['Depreciation', 'a fall in the rupee\'s value against other currencies'], ['Real price', 'price adjusted for inflation'], ['Hedging', 'locking in a cost or rate to reduce risk']],
      cases: [['RBI rate cycles', 'The RBI raised the repo rate several times in 2022 to fight inflation.'],
        ['AC makers', 'Indian consumer durables firms import compressors and electronics, so the rupee matters.'],
        ['IT services', 'A weaker rupee raises rupee revenues of Indian software exporters.'],
        ['Automobiles', 'Car makers raise prices in steps when commodity costs rise.'],
        ['PLI scheme', 'Production-linked incentives aim to localise components and cut import exposure.'],
        ['Shrinkflation', 'Some FMCG firms cut pack sizes instead of raising prices in inflationary times.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy; Mankiw, Macroeconomics; Reserve Bank of India monetary policy statements',
      extra: [{ kicker: 'Transmission channels', title: 'How shocks reach the firm', cols: 4, items: [['Cost channel', 'Inputs and wages'], ['Demand channel', 'Incomes and EMIs'], ['Currency channel', 'Imports and exports'], ['Finance channel', 'Interest on debt and stock']] }]
    },
    quiz: [
      { q: 'Inflation is 6% and you raise prices by 4%. In real terms your price...', o: ['Falls by about 2%', 'Rises by 4%', 'Rises by 10%', 'Is unchanged'], a: 0 },
      { q: 'The rupee falls from 80 to 85 per dollar. A USD 100 import now costs...', o: ['INR 8,500', 'INR 8,000', 'INR 7,500', 'INR 85'], a: 0 },
      { q: 'A repo rate hike usually...', o: ['Raises borrowing costs and slows credit-financed demand', 'Lowers loan rates', 'Weakens the rupee directly', 'Has no effect on firms'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which channel?', bloom: 'L2', pick: 10, panel: 'How does the shock reach the firm?',
        brief: 'Classify each effect by its main channel.',
        buckets: [{ id: 'cost', label: 'Cost channel' }, { id: 'dem', label: 'Demand channel' }, { id: 'fx', label: 'Currency channel' }, { id: 'fin', label: 'Finance channel' }],
        items: [{ t: 'Copper prices rise, raising the cost of AC coils', b: 'cost', why: 'Input costs.' },
          { t: 'Buyers delay AC purchases as EMIs rise', b: 'dem', why: 'Credit-financed demand.' },
          { t: 'Imported compressors cost more as the rupee falls', b: 'fx', why: 'Currency.' },
          { t: 'Interest on the working capital loan rises', b: 'fin', why: 'Financing.' },
          { t: 'Wage settlements rise with inflation', b: 'cost', why: 'Labour costs.' },
          { t: 'Rural incomes rise after a good monsoon', b: 'dem', why: 'Income.' },
          { t: 'Export orders become more profitable in rupees', b: 'fx', why: 'Currency.' },
          { t: 'Carrying extra inventory costs more', b: 'fin', why: 'Interest on stock.' },
          { t: 'Freight rates rise with diesel prices', b: 'cost', why: 'Input costs.' },
          { t: 'Consumers trade down to cheaper models', b: 'dem', why: 'Real incomes fall.' },
          { t: 'Dollar loans become harder to repay', b: 'fx', why: 'Currency mismatch.' },
          { t: 'Bond yields rise, making a planned plant loan dearer', b: 'fin', why: 'Financing.' }],
        debriefTitle: 'Know how the shock arrives', debrief: 'The same macro event can hit costs, demand, currency and finance at once. Map each before acting.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Plan for the shocks', bloom: 'L5', panel: 'Your annual plan', goal: 'max', floorRatio: 0.93, metricName: 'annual contribution (INR crore)', metricDp: 1,
        brief: 'Inflation is 6%, the RBI is raising rates and the rupee is expected to fall 7%. The CFO proposes a 12% price rise and six months of pre-buying, with no exports. Set your price rise, pre-buy months and extra export volume.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Respond to each channel in proportion', debrief: 'A 12% rise is a 6% real increase, and AC buyers have many choices, so demand falls sharply. A rise of about 7%, close to inflation plus the extra import cost, protects margins without losing many buyers. Pre-buying about two months of compressors beats part of the rupee fall; six months costs too much interest at higher rates. Adding about 10% extra volume for export markets turns the weak rupee into a gain.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Communicating with markets', bloom: 'L5',
        brief: 'Four decisions follow.',
        start: { margin: 50, demand: 50, risk: 50 },
        kpis: [{ key: 'margin', label: 'Margin', suffix: '%' }, { key: 'demand', label: 'Demand', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }],
        rounds: [
          { title: 'Price timing', text: 'Costs rise in steps through the year.', options: [
            { t: 'Raise prices in two smaller steps, ahead of peak season', fx: { margin: 8, demand: 4 }, note: 'Smaller steps are easier for buyers to absorb.' },
            { t: 'One big rise in peak season', fx: { demand: -10 }, note: 'Peak buyers switch to rivals.' }] },
          { title: 'Consumer finance', text: 'Higher rates hurt EMI buyers.', options: [
            { t: 'Partner with lenders for no-cost EMI schemes on key models', fx: { demand: 12, margin: -4 }, note: 'Offsets the demand channel.' },
            { t: 'Do nothing', fx: { demand: -6 }, note: 'Credit buyers delay.' }] },
          { title: 'Currency risk', text: 'The rupee could fall more than forecast.', options: [
            { t: 'Hedge part of import payments with forwards', fx: { risk: -14, margin: -2 }, note: 'Hedging trades a small cost for less risk.' },
            { t: 'Stay unhedged', fx: { risk: 12 }, note: 'Exposed to a sharp fall.' }] },
          { title: 'Localisation', text: 'A local compressor supplier is offered PLI support.', options: [
            { t: 'Develop the local source over two years', fx: { risk: -10, margin: 6 }, note: 'Cuts long-term currency exposure.' },
            { t: 'Keep importing', fx: { risk: 6 }, note: 'Exposure stays.' }] }],
        score: (s) => 0.35 * Math.min(100, s.margin) + 0.35 * Math.min(100, s.demand) + 0.3 * (100 - s.risk),
        summary: (s) => 'Margin ' + s.margin + '%, demand ' + s.demand + '%, risk ' + s.risk + '%.',
        debriefTitle: 'Plan across channels', debrief: 'Stage price rises, support credit buyers, hedge currency and localise where it makes sense.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your macro forecast', minutes: 10, bloom: 'L5', panel: 'Your annual plan', goal: 'max', floorRatio: 0.93, metricName: 'annual contribution (INR crore)', metricDp: 1,
      brief: 'Your team code gives a different forecast for inflation, rates and the rupee. Plan within 10 minutes.',
      controls, model,
      setup: (r) => ({ q0: 400000, price: 38000, cost: 28500, expPrice: Math.round(31000 + r() * 5000), xDisc: +(0.6 + r() * 0.6).toFixed(2), infl: +(0.03 + r() * 0.06).toFixed(3), costInfl: 1, repoUp: +(r() * 0.01).toFixed(4), emiSens: 6, e: +(3 + r() * 2).toFixed(2), impShare: +(0.25 + r() * 0.25).toFixed(2), dep: +(r() * 0.1).toFixed(3), rate: 0.10, xCap: Math.round(10 + r() * 10), note: 'Start with a price rise near inflation, then tune pre-buying and exports to the rupee forecast.' }),
      debrief: 'Match price to inflation, pre-buy only when the rupee fall beats the interest cost, and lean into exports when the rupee weakens.' },
    reflect: { title: 'When the economy moves', prompts: ['What plan did you choose in Mission 2, and which shock mattered most?', 'Explain why a 12% price rise in a 6% inflation year can backfire.', 'Pick a recent RBI decision or rupee move. How did it affect a company or industry you follow?'],
      rubric: [['Concepts', 'Correct use of real prices, rates and exchange rates', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real macro event', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Location Break-even, shared from Operations Management, then Capital Budgeting.' }
  });
})();
