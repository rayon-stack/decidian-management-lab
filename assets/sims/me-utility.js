// @page me-utility economics/consumer-choice Consumer Choice: Budget and Utility
(function () {
  const controls = [
    { id: 'x', label: 'Mobile data bought (GB a month)', min: 0, max: 100, step: 5, value: 65, grid: 21 },
    { id: 'y', label: 'Food delivery orders a month', min: 0, max: 12, step: 1, value: 4, grid: 13 }];
  function model(v, c) {
    const spend = v.x * c.px + v.y * c.py, ok = spend <= c.M;
    const U = v.x > 0 && v.y > 0 ? 10 * Math.pow(v.x, c.a) * Math.pow(v.y, 1 - c.a) : 0;
    const mux = v.x > 0 ? c.a * U / v.x : 0, muy = v.y > 0 ? (1 - c.a) * U / v.y : 0;
    return { metric: U, valid: ok,
      kpis: [['Satisfaction (utility index)', U.toFixed(1)], ['Spent of budget (INR)', spend.toLocaleString('en-IN') + ' of ' + c.M.toLocaleString('en-IN')], ['Extra utility per rupee: data / food', (mux / c.px).toFixed(4) + ' / ' + (muy / c.py).toFixed(4)], ['MRS vs price ratio', (muy > 0 ? (mux / muy).toFixed(3) : '-') + ' vs ' + (c.px / c.py).toFixed(3)]],
      chart: { type: 'bar', labels: ['Mobile data', 'Food delivery'], y: 'extra utility per rupee', series: [{ name: 'Marginal utility ÷ price', data: [+(mux / c.px).toFixed(4), +(muy / c.py).toFixed(4)] }] },
      note: (ok ? '' : '<b style="color:var(--coral)">This basket costs more than the budget.</b> ') + 'Budget INR ' + c.M.toLocaleString('en-IN') + ' a month. Data costs INR ' + c.px + ' a GB; a delivery order averages INR ' + c.py + '. Tastes: utility = 10 × data^' + c.a + ' × orders^' + (1 - c.a).toFixed(2) + '. ' + c.note };
  }
  const BASE = { M: 2000, px: 15, py: 250, a: 0.3, note: 'Case: a young professional in Bengaluru. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-utility', course: 'ME', courseKey: 'me', module: 'M1', co: '', icon: '🛍️', bloom: 'L3 to L4', minutes: 35,
    title: 'Consumer Choice: Budget and Utility', tagline: 'Spend a monthly budget on mobile data and food delivery to get the most satisfaction, and see why demand curves slope down.',
    concept: {
      idea: { title: 'Consumers balance the last rupee, not the first.', html: `<p class="muted">Demand comes from choices. A consumer has <b style="color:var(--ink)">tastes</b>, shown by indifference curves, and a <b style="color:var(--ink)">budget line</b> set by income and prices. The best basket is where the highest indifference curve just touches the budget line. There, the <b style="color:var(--ink)">marginal rate of substitution (MRS)</b> equals the price ratio.</p>
        <p class="muted" style="margin-top:12px">Put simply: the last rupee spent on each good should add the same satisfaction. If a rupee on data adds more than a rupee on food, shift spending to data. When a price falls, the consumer buys more through the <b style="color:var(--ink)">substitution effect</b> (the good is relatively cheaper) and the <b style="color:var(--ink)">income effect</b> (the budget stretches further). Firms read these effects when they set prices and design packs.</p>` },
      formula: { kicker: 'Consumer equilibrium', f: 'Budget:  Pₓ·X + Pᵧ·Y = M\nBest basket:  MUₓ ÷ Pₓ = MUᵧ ÷ Pᵧ   (MRS = Pₓ ÷ Pᵧ)\nWith U = Xᵃ Y¹⁻ᵃ:  spend share on X = a', note: 'Cobb-Douglas tastes give constant spending shares.' },
      terms: [['Utility', 'satisfaction from consuming'], ['Indifference curve', 'baskets giving equal satisfaction'], ['Budget line', 'baskets that cost exactly the income'], ['MRS', 'how much Y you give up for one more X and stay equally happy'], ['Income and substitution effects', 'the two parts of a response to a price change']],
      cases: [['Mobile data in India', 'Cheap data from 2016 shifted household spending towards online services.'],
        ['Food delivery', 'Delivery apps compete for a share of a fixed household budget.'],
        ['Pack sizes', 'Sachets let low-budget buyers reach a basket they value.'],
        ['GST rate changes', 'Changes in relative prices shift baskets.'],
        ['Engel curves', 'As incomes rise, the food share of spending falls.'],
        ['Giffen goods', 'Rare cases where a price rise raises demand for a staple.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy, Consumer Preferences and Choice; Consumer Behavior and Individual Demand'
    },
    quiz: [
      { q: 'At the best basket, which holds?', o: ['MUₓ ÷ Pₓ = MUᵧ ÷ Pᵧ', 'MUₓ = MUᵧ', 'Pₓ = Pᵧ', 'X = Y'], a: 0 },
      { q: 'Data gets cheaper. Buying more because it is now relatively cheaper is the...', o: ['Substitution effect', 'Income effect', 'Engel effect', 'Bandwagon effect'], a: 0 },
      { q: 'With U = X^0.3 Y^0.7, the share of the budget spent on X is...', o: ['30%', '70%', '50%', 'It depends on prices'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'What moves?', bloom: 'L2', pick: 10, panel: 'What happens on the chart?',
        brief: 'Classify each change.',
        buckets: [{ id: 'b', label: 'Budget line shifts or rotates' }, { id: 't', label: 'Indifference curves change' }, { id: 'm', label: 'Move along the same curves' }],
        items: [{ t: 'Salary rises by 20%', b: 'b', why: 'Budget shifts out.' },
          { t: 'Data price falls', b: 'b', why: 'Budget rotates.' },
          { t: 'Consumer starts to love streaming', b: 't', why: 'Tastes change.' },
          { t: 'Consumer swaps one order for more data at the same cost', b: 'm', why: 'A new point on the same budget.' },
          { t: 'GST on delivery orders rises', b: 'b', why: 'Price of Y rises.' },
          { t: 'A health scare makes delivery food less attractive', b: 't', why: 'Tastes change.' },
          { t: 'Moving to a basket on a higher indifference curve within budget', b: 'm', why: 'Better choice, same constraints.' },
          { t: 'Cashback cuts the effective price of orders', b: 'b', why: 'Price change.' },
          { t: 'Friends\' habits change what the consumer values', b: 't', why: 'Tastes.' },
          { t: 'Income falls in a slowdown', b: 'b', why: 'Budget shifts in.' },
          { t: 'Trying different baskets at the same prices and income', b: 'm', why: 'Movement along.' },
          { t: 'Advertising changes brand preference', b: 't', why: 'Tastes.' }],
        debriefTitle: 'Prices and income move the line; tastes move the curves', debrief: 'Keep the two apart. It tells you whether a change in sales comes from price, income or preference.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Spend the budget', bloom: 'L4', panel: 'Monthly basket', goal: 'max', floorRatio: 0.85, metricName: 'utility index', metricDp: 1,
        brief: 'The consumer splits spending roughly half and half "to be fair to both". Find the basket within INR 2,000 that gives the most satisfaction. Watch the utility per rupee bars.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Equalise utility per rupee', debrief: 'The best affordable basket is 50 GB of data and 5 orders, which uses the whole INR 2,000. The textbook answer is 30% of spending on data (40 GB) and 5.6 orders; since orders come in whole numbers, the spare rupees go to data. At 65 GB and 4 orders, a rupee on food adds much more satisfaction than a rupee on data, so the consumer gains by moving spending to food.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'From the consumer to the firm', bloom: 'L5',
        brief: 'You now advise a telecom operator and a delivery app.',
        start: { insight: 50, revenue: 50, loyalty: 50 },
        kpis: [{ key: 'insight', label: 'Insight', suffix: '%' }, { key: 'revenue', label: 'Revenue index' }, { key: 'loyalty', label: 'Customer loyalty', suffix: '%' }],
        rounds: [
          { title: 'Data price cut', text: 'The operator cuts data prices by 20%.', options: [
            { t: 'Expect more GB per user through substitution and income effects', fx: { insight: 10, revenue: 6 }, note: 'Both effects raise quantity of a normal good.' },
            { t: 'Expect the same GB, so revenue falls 20%', fx: { insight: -8 }, note: 'Ignores the response.' }] },
          { title: 'Bundles', text: 'The app considers a monthly pass with free delivery.', options: [
            { t: 'Use it to lower the marginal price of orders for heavy users', fx: { revenue: 8, loyalty: 8 }, note: 'A two-part price changes the budget line.' },
            { t: 'Raise delivery fees for everyone', fx: { loyalty: -10 }, note: 'Pushes the basket away.' }] },
          { title: 'Income shock', text: 'A slowdown cuts incomes.', options: [
            { t: 'Check income elasticity: luxuries fall more than necessities', fx: { insight: 10 }, note: 'Engel curves.' },
            { t: 'Assume all products fall equally', fx: { insight: -6 }, note: 'They do not.' }] },
          { title: 'Measuring tastes', text: 'Marketing wants to know what users value.', options: [
            { t: 'Use revealed choices and conjoint studies, not just stated likes', fx: { insight: 8, revenue: 4 }, note: 'Choices under a budget reveal preference.' },
            { t: 'Ask "do you like it?"', fx: { insight: -4 }, note: 'Cheap talk.' }] }],
        score: (s) => 0.35 * Math.min(100, s.insight) + 0.35 * Math.min(100, s.revenue) + 0.3 * Math.min(100, s.loyalty),
        summary: (s) => 'Insight ' + s.insight + '%, revenue ' + s.revenue + ', loyalty ' + s.loyalty + '%.',
        debriefTitle: 'Demand is choice under a budget', debrief: 'Firms that understand the budget line, tastes and the two effects of a price change set better prices and packs.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your prices, your tastes', minutes: 8, bloom: 'L4', panel: 'Monthly basket', goal: 'max', floorRatio: 0.85, metricName: 'utility index', metricDp: 1,
      brief: 'Your team code changes the budget, prices and tastes. You start from a cautious basket that leaves money unspent. Find the best basket in 8 minutes.',
      controls: controls.map(c => ({ ...c, value: c.id === 'x' ? 20 : 2 })), model,
      setup: (r) => ({ M: 1500 + 100 * Math.round(r() * 10), px: Math.round(10 + r() * 15), py: 50 * Math.round(4 + r() * 3), a: +(0.2 + r() * 0.4).toFixed(2), note: 'Spend share on data should be close to its exponent.' }),
      debrief: 'Spend about a share a of the budget on data and the rest on orders, then adjust to the nearest affordable basket.' },
    reflect: { title: 'The last rupee', prompts: ['What basket did you choose in Mission 2, and how close were the utility-per-rupee bars?', 'Explain the income and substitution effects of a cut in data prices.', 'Think of a product you buy. What price change would make you switch spending, and why?'],
      rubric: [['Concepts', 'Correct use of budget line, MRS and the equal-marginal rule', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Elasticity Pricing Desk.' }
  });
})();
