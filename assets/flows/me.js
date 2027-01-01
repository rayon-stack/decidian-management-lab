/* Step-through diagrams for Managerial Economics. */
(function () {
  const N = (id, label, icon, c, r, o) => Object.assign({ id, label, icon, c, r }, o || {});
  const P = (id, label, c, r, gen, o) => ({ id, label, c, r, kind: 'plot', plot: Object.assign({ gen }, o || {}) });
  const L = (from, to, label, o) => Object.assign({ from, to, label }, o || {});
  const S = (say, focus, move, o) => Object.assign({ say, focus, move }, o || {});
  const A = (id, spec) => FLOW.add(id, spec);

  A('me-utility', { title: 'Where demand curves come from', cols: 4, rows: 2,
    nodes: [N('bud', 'Budget', '👛', 0, 0, { kind: 'store' }), N('x', 'Data packs', '📶', 1, 0), N('y', 'Food orders', '🍱', 1, 1), N('mu', 'Utility per rupee', '😊', 2, 0, { value: 'MU ÷ price' }),
      N('eq', 'Best bundle', '🎯', 3, 0, { kind: 'decision', value: 'Equal per rupee' }), P('dem', 'Demand curve', 3, 1, 'decay')],
    links: [L('bud', 'x'), L('bud', 'y', '', { bend: 0 }), L('x', 'mu'), L('mu', 'eq'), L('eq', 'dem')],
    steps: [S('A student splits a fixed budget between two goods.', ['bud', 'x', 'y'], [['bud', 'x', '₹'], ['bud', 'y', '₹']]),
      S('Each extra unit adds less satisfaction than the one before. That is diminishing marginal utility.', ['mu'], [['x', 'mu', '😊']]),
      S('The best bundle equalises satisfaction per rupee across both goods.', ['eq'], [['mu', 'eq', '⚖️']]),
      S('When a price falls, the best bundle shifts. Trace those points and you get the demand curve.', ['dem'], [['eq', 'dem', '📉']], { show: ['dem'] })] });

  A('me-elastic', { title: 'Using elasticities to price a range', cols: 4, rows: 2,
    nodes: [N('own', 'Own-price', '🏷️', 0, 0, { value: 'Reaction to own price' }), N('cross', 'Cross-price', '🔀', 0, 1, { value: 'Rival or partner item' }), N('inc', 'Income', '💼', 1, 1, { value: 'Normal or inferior' }),
      N('el', 'Elastic?', '↔️', 1, 0, { kind: 'decision', value: '|e| > 1' }), N('cut', 'Cut price', '⬇️', 2, 0, { value: 'Revenue rises' }), N('raise', 'Raise price', '⬆️', 2, 1, { value: 'If inelastic' }), N('rev', 'Range revenue', '💰', 3, 0)],
    links: [L('own', 'el'), L('el', 'cut'), L('el', 'raise'), L('cross', 'inc'), L('cut', 'rev'), L('raise', 'rev', '', { bend: -20 })],
    steps: [S('Own-price elasticity shows how sales react to your own price.', ['own', 'el'], [['own', 'el', '↔️']]),
      S('If demand is elastic, a price cut raises revenue. If inelastic, a price rise does.', ['cut', 'raise'], [['el', 'cut', '⬇️'], ['el', 'raise', '⬆️']]),
      S('Cross-price elasticity shows how one product steals from, or helps, another in the range.', ['cross']),
      S('Income elasticity shows who buys more as incomes grow. Price the range as a whole.', ['inc', 'rev'], [['cross', 'inc', '💼'], ['cut', 'rev', '💰'], ['raise', 'rev', '💰']])] });

  A('me-prod', { title: 'Diminishing returns and least-cost input mix', cols: 4, rows: 2,
    nodes: [N('lab', 'Labour', '👷', 0, 0), N('cap', 'Machines', '🤖', 0, 1), N('out', 'Output', '📦', 1, 0), P('mp', 'Marginal product falls', 2, 0, 'decay'),
      N('ratio', 'MP per rupee', '⚖️', 2, 1, { value: 'Equal for both' }), N('best', 'Least-cost mix', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('lab', 'out'), L('cap', 'ratio'), L('out', 'mp'), L('mp', 'best'), L('ratio', 'best')],
    steps: [S('Add workers to a fixed set of machines and output rises.', ['lab', 'out'], [['lab', 'out', '👷']]),
      S('Each extra worker adds less than the last. That is diminishing marginal returns.', ['mp'], [['out', 'mp', '📉']], { show: ['mp'] }),
      S('Compare the extra output per rupee spent on labour and on machines.', ['ratio'], [['cap', 'ratio', '⚖️']]),
      S('The least-cost mix makes those two ratios equal.', ['best'], [['mp', 'best', '🎯'], ['ratio', 'best', '🎯']])] });

  A('me-cost', { title: 'Choosing a plant size', cols: 4, rows: 2,
    nodes: [N('small', 'Small plant', '🏠', 0, 0), N('mid', 'Medium plant', '🏭', 1, 0), N('big', 'Large plant', '🏗️', 2, 0), P('lrac', 'Long-run average cost', 3, 0, 'ucurve'),
      N('eos', 'Economies of scale', '📉', 1, 1), N('dis', 'Diseconomies', '📈', 2, 1, { kind: 'note' })],
    links: [L('small', 'mid'), L('mid', 'big'), L('big', 'lrac'), L('eos', 'mid'), L('dis', 'big')],
    steps: [S('Each plant size has its own short-run cost curve.', ['small', 'mid', 'big']),
      S('Bigger plants spread fixed costs and use specialised machines. Average cost falls.', ['eos', 'mid'], [['small', 'mid', '📉'], ['eos', 'mid', '📉']]),
      S('Very large plants become hard to manage. Average cost starts to rise.', ['dis', 'big'], [['mid', 'big', '📈'], ['dis', 'big', '📈']]),
      S('The long-run curve wraps all plant sizes. Choose the size that fits expected volume.', ['lrac'], [['big', 'lrac', '🎯']], { show: ['lrac'], mark: { lrac: .45 } })] });

  A('me-market', { title: 'Pricing with market power', cols: 4, rows: 2,
    nodes: [P('dem', 'Demand', 0, 0, 'decay'), N('mr', 'Marginal revenue', '➕', 1, 0, { value: 'Falls faster' }), N('mc', 'Marginal cost', '🏭', 1, 1), N('q', 'Output where MR = MC', '🎯', 2, 0, { kind: 'decision' }),
      N('p', 'Price from demand', '🏷️', 3, 0), N('entry', 'New entrants', '🚪', 3, 1, { kind: 'note', value: 'Erode profit' })],
    links: [L('dem', 'mr'), L('mr', 'q'), L('mc', 'q'), L('q', 'p'), L('p', 'entry')],
    steps: [S('A firm with market power faces a downward-sloping demand curve.', ['dem']),
      S('To sell one more unit it must cut the price on all units, so marginal revenue falls faster.', ['mr'], [['dem', 'mr', '➕']]),
      S('Produce where marginal revenue equals marginal cost.', ['q', 'mc'], [['mr', 'q', '🎯'], ['mc', 'q', '🎯']]),
      S('Read the price from the demand curve. High profits then attract entrants, who erode them.', ['p', 'entry'], [['q', 'p', '🏷️'], ['p', 'entry', '🚪']])] });

  A('me-oligo', { title: 'The pricing prisoner\'s dilemma', cols: 4, rows: 2,
    nodes: [N('you', 'Your firm', '🏢', 0, 0), N('riv', 'Rival', '🏢', 0, 1), N('hi', 'Both keep high', '🤝', 1, 0, { value: 'Both earn well' }), N('cut', 'One cuts', '⬇️', 2, 0, { value: 'Cutter gains' }),
      N('war', 'Both cut', '⚔️', 2, 1, { value: 'Both lose' }), N('rep', 'Repeated game', '🔁', 3, 0, { kind: 'decision', value: 'Cooperation can last' })],
    links: [L('you', 'hi'), L('riv', 'war'), L('hi', 'cut'), L('cut', 'war'), L('cut', 'rep')],
    steps: [S('Two firms set prices. Each gains if it cuts while the other stays high.', ['you', 'riv', 'cut'], [['hi', 'cut', '⬇️']]),
      S('Fearing that, both cut, and both end up worse off. This is the prisoner\'s dilemma.', ['war'], [['cut', 'war', '⚔️'], ['riv', 'war', '⚔️']]),
      S('Both keeping prices high would be better for both, but it is not stable in one round.', ['hi'], [['you', 'hi', '🤝']]),
      S('When firms meet again and again, matching the rival\'s moves can sustain high prices.', ['rep'], [['cut', 'rep', '🔁']])] });

  A('me-discrim', { title: 'Different prices for different customers', cols: 4, rows: 2,
    nodes: [N('stu', 'Students', '🎓', 0, 0, { value: 'Price sensitive' }), N('fam', 'Families', '👨‍👩‍👧', 0, 1), N('peak', 'Peak hours', '🌙', 1, 1, { value: 'Less sensitive' }),
      N('seg', 'Fence the segments', '🚧', 1, 0, { value: 'ID, timing, bundles' }), N('price', 'Price by elasticity', '🏷️', 2, 0), N('rev', 'More seats filled', '🎟️', 3, 0, { kind: 'decision' })],
    links: [L('stu', 'seg'), L('fam', 'peak'), L('peak', 'price'), L('seg', 'price'), L('price', 'rev')],
    steps: [S('Customers value a movie ticket differently.', ['stu', 'fam', 'peak']),
      S('Fence segments so people cannot switch easily: student ID, show times, family bundles.', ['seg'], [['stu', 'seg', '🚧']]),
      S('Charge less to price-sensitive groups and more to less sensitive ones.', ['price'], [['seg', 'price', '🏷️'], ['peak', 'price', '🏷️']]),
      S('More seats are filled and revenue rises over a single price.', ['rev'], [['price', 'rev', '🎟️']])] });

  A('me-transfer', { title: 'Setting a fair internal price', cols: 4, rows: 2,
    nodes: [N('up', 'Supplying division', '🏭', 0, 0, { value: 'Wants a high price' }), N('tp', 'Transfer price', '🏷️', 1, 0, { kind: 'decision' }), N('down', 'Buying division', '🏬', 2, 0, { value: 'Wants a low price' }),
      N('mkt', 'Outside market price', '🌐', 1, 1), N('mc', 'Marginal cost', '⚙️', 0, 1), N('grp', 'Group profit', '💰', 3, 0)],
    links: [L('up', 'tp'), L('tp', 'down'), L('mkt', 'tp'), L('mc', 'mkt', 'floor'), L('down', 'grp')],
    steps: [S('One division sells parts to another inside the group.', ['up', 'down'], [['up', 'tp', '📦'], ['tp', 'down', '📦']]),
      S('A high internal price helps the seller but may make the buyer cut purchases the group needs.', ['tp']),
      S('With an outside market, use the market price. Without one, start from marginal cost.', ['mkt', 'mc'], [['mc', 'mkt', '⚙️'], ['mkt', 'tp', '🌐']]),
      S('The right price makes each division\'s best choice also the group\'s best choice.', ['grp'], [['down', 'grp', '💰']])] });

  A('me-macro', { title: 'How macro shocks reach your business', cols: 4, rows: 2,
    nodes: [N('inf', 'Inflation rises', '🔥', 0, 0), N('repo', 'RBI raises repo', '🏦', 1, 0), N('loan', 'Loans cost more', '💳', 2, 0), N('dem', 'Demand slows', '📉', 3, 0),
      N('fx', 'Rupee falls', '💱', 1, 1, { value: 'Imports dearer' }), N('you', 'Your response', '🎯', 3, 1, { kind: 'decision', value: 'Price, stock, hedge' })],
    links: [L('inf', 'repo'), L('repo', 'loan'), L('loan', 'dem'), L('fx', 'you'), L('dem', 'you')],
    steps: [S('Inflation rises above the target.', ['inf']), S('The RBI raises the repo rate to cool spending.', ['repo'], [['inf', 'repo', '🏦']]),
      S('Loans and EMIs cost more, so customers and firms spend less.', ['loan', 'dem'], [['repo', 'loan', '💳'], ['loan', 'dem', '📉']]),
      S('A falling rupee makes imported parts dearer at the same time.', ['fx'], [['fx', 'you', '💱']]),
      S('Respond early: review prices, trim stock and hedge currency exposure.', ['you'], [['dem', 'you', '🎯']])] });

  A('me-capital', { title: 'When NPV and IRR disagree', cols: 4, rows: 2,
    nodes: [N('cf', 'Project cash flows', '💸', 0, 0), N('wacc', 'WACC', '⚖️', 0, 1, { value: 'Cost of capital' }), N('npv', 'NPV', '💰', 1, 0, { value: 'Value added in ₹' }),
      N('irr', 'IRR', '📈', 1, 1, { value: 'Return in %' }), N('clash', 'Rankings clash', '⚠️', 2, 0, { kind: 'note', value: 'Different sizes' }), N('pick', 'Follow NPV', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('cf', 'npv'), L('wacc', 'npv', '', { bend: 0 }), L('cf', 'irr', '', { bend: 0 }), L('npv', 'clash'), L('irr', 'clash'), L('clash', 'pick')],
    steps: [S('Estimate each project\'s cash flows and the cost of capital from the financing mix.', ['cf', 'wacc']),
      S('NPV discounts cash flows at WACC and shows value added in rupees.', ['npv'], [['cf', 'npv', '💰'], ['wacc', 'npv', '⚖️']]),
      S('IRR is the rate that makes NPV zero. It shows a percentage, not size.', ['irr'], [['cf', 'irr', '📈']]),
      S('For projects of different size or timing, rankings can clash. NPV picks the one that adds most value.', ['clash', 'pick'], [['npv', 'clash', '⚠️'], ['irr', 'clash', '⚠️'], ['clash', 'pick', '🎯']])] });

  A('me-risk', { title: 'Deciding when the board dislikes risk', cols: 4, rows: 2,
    nodes: [N('big', 'Large plant', '🏗️', 0, 0, { value: 'High EV, wide range' }), N('small', 'Small plant', '🏠', 0, 1, { value: 'Lower EV, narrow' }), P('dist', 'Range of profits', 1, 0, 'bell'),
      N('ce', 'Certainty equivalent', '🤔', 2, 0, { value: 'EV minus risk cost' }), N('hedge', 'Fuel hedge', '🛡️', 1, 1, { value: 'Narrows the range' }), N('pick', 'Choice', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('big', 'dist'), L('small', 'hedge'), L('dist', 'ce'), L('hedge', 'ce'), L('ce', 'pick')],
    steps: [S('The large plant has a higher expected profit, but a wider spread of outcomes.', ['big', 'dist'], [['big', 'dist', '📊']]),
      S('A risk-averse board values a risky payoff below its expected value.', ['ce'], [['dist', 'ce', '🤔']]),
      S('A fuel hedge narrows the spread by locking in part of the cost.', ['hedge'], [['small', 'hedge', '🛡️'], ['hedge', 'ce', '🛡️']]),
      S('Choose the option with the highest certainty equivalent, not the highest expected value.', ['pick'], [['ce', 'pick', '🎯']])] });

  A('me-regulate', { title: 'Regulating a natural monopoly', cols: 4, rows: 2,
    nodes: [N('mono', 'City gas network', '🔥', 0, 0, { value: 'One pipe network' }), N('free', 'Unregulated', '💰', 1, 0, { value: 'High price, low use' }), N('mcp', 'Price = MC', '⚖️', 1, 1, { value: 'Best welfare, loss' }),
      N('acp', 'Price = AC', '🧾', 2, 1, { value: 'Breaks even' }), N('welf', 'Social welfare', '🌍', 2, 0), N('tariff', 'Chosen tariff', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('mono', 'free'), L('free', 'welf'), L('mcp', 'acp'), L('acp', 'welf'), L('welf', 'tariff')],
    steps: [S('One pipe network serves the city more cheaply than several. It is a natural monopoly.', ['mono']),
      S('Left alone, it sets a high price and many homes stay off gas.', ['free'], [['mono', 'free', '💰']]),
      S('Price at marginal cost maximises welfare, but the firm cannot cover its fixed costs.', ['mcp']),
      S('Price at average cost lets the firm break even with a small welfare loss.', ['acp', 'welf'], [['mcp', 'acp', '🧾'], ['acp', 'welf', '🌍']]),
      S('Regulators pick a tariff that balances welfare, fairness and investment.', ['tariff'], [['welf', 'tariff', '🎯']])] });
})();
