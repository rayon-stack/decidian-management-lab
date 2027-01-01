/* Step-through diagrams for Supply Chain Management. Helpers keep each diagram short. */
(function () {
  const N = (id, label, icon, c, r, o) => Object.assign({ id, label, icon, c, r }, o || {});
  const P = (id, label, c, r, gen, o) => ({ id, label, c, r, kind: 'plot', plot: Object.assign({ gen }, o || {}) });
  const L = (from, to, label, o) => Object.assign({ from, to, label }, o || {});
  const S = (say, focus, move, o) => Object.assign({ say, focus, move }, o || {});
  const A = (id, spec) => FLOW.add(id, spec);

  A('scm-m1-beer', { title: 'How a small change becomes a bullwhip', cols: 4, rows: 2,
    nodes: [N('ret', 'Retailer', '🏪', 0, 0, { value: 'Sees real demand' }), N('who', 'Wholesaler', '🏬', 1, 0), N('dis', 'Distributor', '🚚', 2, 0), N('fac', 'Factory', '🏭', 3, 0),
      N('cus', 'Customers', '🙋', 0, 1, { kind: 'actor', value: '4 cases, then 8' }), P('bw', 'Swings grow upstream', 3, 1, 'bullwhip')],
    links: [L('cus', 'ret', 'buys'), L('ret', 'who', 'orders'), L('who', 'dis', 'orders'), L('dis', 'fac', 'orders'), L('fac', 'bw')],
    steps: [S('Customers buy a steady 4 cases a week. Each stage sees only the orders of the stage below it.', ['cus', 'ret'], [['cus', 'ret', '🍺']]),
      S('Demand rises once to 8 cases. The retailer orders extra to rebuild stock and cover the delay.', ['ret', 'who'], [['ret', 'who', '📄']], { set: { ret: 'Orders 12' } }),
      S('The wholesaler sees 12, not 8, and adds its own safety margin. Orders grow at every stage.', ['who', 'dis'], [['who', 'dis', '📄']], { set: { who: 'Orders 16' } }),
      S('The factory sees a huge jump and ramps up. This amplification is the bullwhip effect.', ['dis', 'fac', 'bw'], [['dis', 'fac', '📄']], { set: { dis: 'Orders 22', fac: 'Builds 30' }, show: ['bw'] }),
      S('Sharing real sales data and cutting lead time calms the swings for everyone.', ['ret', 'who', 'dis', 'fac'], [['ret', 'who', '📊'], ['who', 'dis', '📊'], ['dis', 'fac', '📊']])] });

  A('scm-m1-fit', { title: 'Match the chain to the product', cols: 3, rows: 2,
    nodes: [N('fun', 'Functional product', '🧴', 0, 0, { value: 'Stable demand' }), N('inn', 'Innovative product', '📱', 0, 1, { value: 'Uncertain demand' }),
      N('eff', 'Efficient chain', '⚙️', 1, 0, { value: 'Low cost' }), N('res', 'Responsive chain', '⚡', 1, 1, { value: 'Fast, flexible' }), N('fit', 'Strategic fit', '🎯', 2, 0, { kind: 'decision' }), N('mis', 'Mismatch', '⚠️', 2, 1, { kind: 'note' })],
    links: [L('fun', 'eff', 'pairs with'), L('inn', 'res', 'pairs with'), L('eff', 'fit'), L('res', 'fit'), L('inn', 'eff', 'wrong pair', { dash: true }), L('eff', 'mis')],
    steps: [S('Functional products like soap sell steadily with thin margins.', ['fun']), S('They need an efficient chain: full trucks, lean stock, lowest cost.', ['fun', 'eff'], [['fun', 'eff', '🧴']]),
      S('Innovative products like new phones have short lives and uncertain demand.', ['inn']), S('They need a responsive chain: buffer capacity, fast transport, quick reaction.', ['inn', 'res'], [['inn', 'res', '📱']]),
      S('When product and chain match, you get strategic fit. Pairing an innovative product with a cost-first chain leads to stock-outs and markdowns.', ['fit', 'mis'], [['eff', 'fit', '✓'], ['res', 'fit', '✓'], ['inn', 'eff', '✗']])] });

  A('scm-m1-drivers', { title: 'Six drivers shape cost and responsiveness', cols: 4, rows: 2,
    nodes: [N('fac', 'Facilities', '🏭', 0, 0), N('inv', 'Inventory', '📦', 1, 0), N('tra', 'Transport', '🚚', 2, 0), N('inf', 'Information', '💻', 0, 1), N('src', 'Sourcing', '🤝', 1, 1), N('pri', 'Pricing', '🏷️', 2, 1),
      N('out', 'Chain performance', '📈', 3, 0, { kind: 'decision', value: 'Cost vs speed' }), P('tr', 'Trade-off frontier', 3, 1, 'decay')],
    links: [L('tra', 'out'), L('pri', 'tr'), L('out', 'tr')],
    steps: [S('Three logistics drivers: where you build facilities, how much inventory you hold, and how you move goods.', ['fac', 'inv', 'tra'], [['tra', 'out', '⚙️']]),
      S('Three cross-functional drivers: information sharing, sourcing choices and pricing.', ['inf', 'src', 'pri']),
      S('More warehouses and more stock raise responsiveness, but also raise cost.', ['fac', 'inv', 'out']),
      S('Every driver moves the chain along a cost versus responsiveness frontier.', ['tr', 'out'], [['out', 'tr', '⚖️']], { show: ['tr'] }),
      S('Good design sets all six drivers to serve the same strategy.', ['fac', 'inv', 'tra', 'inf', 'src', 'pri'])] });

  A('scm-scor', { title: 'A balanced scorecard for the chain', cols: 3, rows: 2,
    nodes: [N('rel', 'Reliability', '✅', 0, 0, { value: 'Perfect orders' }), N('res', 'Responsiveness', '⏱️', 1, 0, { value: 'Cycle time' }), N('agi', 'Agility', '🔀', 2, 0, { value: 'Upside flexibility' }),
      N('cos', 'Cost', '💰', 0, 1, { value: 'Total SCM cost' }), N('ast', 'Asset efficiency', '🏗️', 1, 1, { value: 'Cash-to-cash' }), N('sc', 'Balanced view', '🎯', 2, 1, { kind: 'decision' })],
    links: [L('agi', 'sc'), L('ast', 'sc')],
    steps: [S('SCOR measures a chain on five attributes. Three face the customer.', ['rel', 'res', 'agi']), S('Two face the company: what the chain costs and how hard its assets work.', ['cos', 'ast']),
      S('Chasing one metric hurts others. Cutting cost can ruin reliability.', ['cos', 'rel']), S('A balanced scorecard weighs all five against your strategy.', ['sc'], [['agi', 'sc', '📊'], ['ast', 'sc', '📊']])] });

  A('scm-m1-spice', { title: 'How ancient traders shared risk', cols: 4, rows: 2,
    nodes: [N('far', 'Spice growers', '🌶️', 0, 0), N('car', 'Caravan', '🐪', 1, 0, { value: 'Months on the road' }), N('mkt', 'Distant market', '🏛️', 2, 0), N('buy', 'Buyers', '💰', 3, 0, { kind: 'actor' }),
      N('hun', 'Hundi note', '📜', 1, 1, { value: 'Credit without coins' }), N('gui', 'Merchant guild', '🤝', 2, 1, { value: 'Shared losses' })],
    links: [L('far', 'car', 'goods'), L('car', 'mkt', 'route'), L('mkt', 'buy', 'sells'), L('hun', 'car'), L('gui', 'mkt')],
    steps: [S('Growers hand spices to a caravan for a long, risky journey.', ['far', 'car'], [['far', 'car', '🌶️']]),
      S('Carrying gold was dangerous. A hundi note let traders pay and borrow on trust.', ['hun', 'car'], [['hun', 'car', '📜']]),
      S('Guilds pooled members so one lost caravan did not ruin a single trader.', ['gui', 'mkt'], [['gui', 'mkt', '🛡️']]),
      S('Goods reach distant buyers. Credit, trust and shared risk kept the chain alive.', ['mkt', 'buy'], [['car', 'mkt', '🐪'], ['mkt', 'buy', '💰']])] });

  A('scm-m2-network', { title: 'More warehouses: faster but costlier', cols: 4, rows: 2,
    nodes: [N('one', 'One national DC', '🏢', 0, 0, { value: 'Cheap, slow' }), N('four', 'Four regional DCs', '🏬', 0, 1, { value: 'Costly, fast' }),
      N('fix', 'Facility cost', '🏗️', 1, 0), N('out', 'Outbound freight', '🚚', 1, 1), P('tc', 'Total cost by DC count', 2, 0, 'ucurve', { min: .4 }), N('svc', 'Delivery days', '⏱️', 2, 1, { value: '4 days to 1 day' }), N('pick', 'Your choice', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('one', 'fix'), L('four', 'out'), L('fix', 'tc'), L('out', 'svc'), L('tc', 'pick'), L('svc', 'pick', '', { bend: -30 })],
    steps: [S('One central warehouse keeps facility and stock cost low, but far customers wait longer.', ['one', 'fix'], [['one', 'fix', '🏢']]),
      S('Adding regional warehouses cuts outbound distance and delivery days.', ['four', 'out', 'svc'], [['four', 'out', '🚚'], ['out', 'svc', '⏱️']]),
      S('But each new site adds rent, staff and safety stock. Total cost first falls, then rises.', ['tc'], [['fix', 'tc', '₹']], { show: ['tc'] }),
      S('Pick the count that meets the service target at the lowest total cost.', ['pick'], [['tc', 'pick', '✓'], ['svc', 'pick', '✓']], { mark: { tc: .4 } })] });

  A('scm-m2-cog', { title: 'Finding the centre of gravity', cols: 3, rows: 2,
    nodes: [N('m1', 'Delhi market', '📍', 0, 0, { value: 'High volume' }), N('m2', 'Mumbai market', '📍', 0, 1, { value: 'High volume' }), N('m3', 'Kolkata market', '📍', 2, 0, { value: 'Low volume' }),
      N('m4', 'Chennai market', '📍', 2, 1, { value: 'Medium volume' }), N('cog', 'Best first site', '🎯', 1, 0, { kind: 'decision', value: 'Weighted centre' })],
    links: [L('m1', 'cog'), L('m2', 'cog'), L('m3', 'cog'), L('m4', 'cog')],
    steps: [S('Each market has a location and a volume to be served.', ['m1', 'm2', 'm3', 'm4']),
      S('The centre of gravity weights each location by its volume and averages them.', ['cog'], [['m1', 'cog', '⚖️'], ['m2', 'cog', '⚖️'], ['m3', 'cog', '⚖️'], ['m4', 'cog', '⚖️']]),
      S('Big markets pull the site towards them. Small markets pull gently.', ['m1', 'm2', 'cog'], [['m1', 'cog', '⬅️'], ['m2', 'cog', '⬅️']]),
      S('It is a good starting point. Then check roads, land and taxes near that spot.', ['cog'])] });

  A('scm-pool', { title: 'Why pooling stock cuts safety stock', cols: 4, rows: 2,
    nodes: [N('s1', 'Store A stock', '📦', 0, 0, { kind: 'store', value: 'Own buffer' }), N('s2', 'Store B stock', '📦', 0, 1, { kind: 'store', value: 'Own buffer' }),
      N('hub', 'Central DC', '🏢', 1, 0, { kind: 'store', value: 'One shared buffer' }), P('var', 'Highs and lows cancel', 2, 0, 'bell'), N('ss', 'Safety stock', '🛡️', 2, 1, { value: 'Falls by about 1/√n' }), N('trade', 'Trade-off', '🚚', 3, 0, { kind: 'note', value: 'Longer delivery' })],
    links: [L('s1', 'hub', 'pool'), L('s2', 'hub', 'pool'), L('hub', 'var'), L('var', 'ss'), L('var', 'trade')],
    steps: [S('Two stores each hold their own safety stock against their own demand swings.', ['s1', 's2']),
      S('Pool the stock in one central warehouse that serves both.', ['hub'], [['s1', 'hub', '📦'], ['s2', 'hub', '📦']]),
      S('When one store sells more, the other often sells less. The swings partly cancel.', ['var'], [['hub', 'var', '〰️']], { show: ['var'] }),
      S('So total safety stock falls, roughly by the square root of the number of sites pooled.', ['ss'], [['var', 'ss', '🛡️']], { set: { ss: '4 sites: about half' } }),
      S('The price is distance: goods now travel further to reach customers.', ['trade'], [['var', 'trade', '🚚']])] });

  A('scm-wh', { title: 'Slotting fast movers near the dock', cols: 4, rows: 2,
    nodes: [N('dock', 'Packing dock', '🚪', 0, 0), N('a', 'A items', '🔥', 1, 0, { value: '80% of picks' }), N('b', 'B items', '📦', 2, 0, { value: '15% of picks' }), N('c', 'C items', '🧊', 3, 0, { value: '5% of picks' }),
      N('pk', 'Picker', '🧑‍🔧', 0, 1, { kind: 'actor' }), P('t', 'Walk time falls', 2, 1, 'decay')],
    links: [L('dock', 'a'), L('a', 'b'), L('b', 'c'), L('pk', 'dock', 'starts here'), L('pk', 't', '', { bend: 20 })],
    steps: [S('Pickers walk from the dock to each item and back. Walking is most of the pick time.', ['pk', 'dock'], [['pk', 'dock', '🚶']]),
      S('Rank items by picks. A few fast movers (A items) make most of the picks.', ['a', 'b', 'c']),
      S('Put A items closest to the dock and slow C items at the far end.', ['a', 'dock'], [['dock', 'a', '🔥']]),
      S('Most trips become short. Total walk time and labour cost fall sharply.', ['t'], [['pk', 't', '⏱️']], { show: ['t'] })] });

  A('scm-m2-omni', { title: 'Routing each order to the best node', cols: 4, rows: 2,
    nodes: [N('ord', 'Online order', '🛒', 0, 0, { kind: 'actor' }), N('rt', 'Order router', '🧭', 1, 0, { kind: 'decision' }), N('wh', 'Warehouse', '🏢', 2, 0, { value: 'Cheap, 2 days' }),
      N('st', 'Store', '🏪', 2, 1, { value: 'Near, uses shelf stock' }), N('dk', 'Dark store', '⚡', 3, 1, { value: '30 min, few items' }), N('cus', 'Customer', '🏠', 3, 0, { kind: 'actor' })],
    links: [L('ord', 'rt'), L('rt', 'wh'), L('rt', 'st'), L('wh', 'cus'), L('st', 'dk', 'restock'), L('dk', 'cus', 'fast'), L('st', 'cus', '', { bend: -20 })],
    steps: [S('An order arrives. The router checks stock, distance, cost and promised time.', ['ord', 'rt'], [['ord', 'rt', '🛒']]),
      S('Standard orders go from the warehouse: lowest cost per order.', ['wh', 'cus'], [['rt', 'wh', '📦'], ['wh', 'cus', '🚚']]),
      S('Urgent orders go from a dark store, if it has the item.', ['dk', 'cus'], [['dk', 'cus', '🛵']]),
      S('Stores can ship too, but that may empty shelves for walk-in customers.', ['st'], [['rt', 'st', '📦'], ['st', 'cus', '🚚']]),
      S('Good routing balances speed, cost and stock across every node.', ['rt'])] });

  A('scm-fc', { title: 'How a forecast learns from its errors', cols: 4, rows: 2,
    nodes: [N('hist', 'Past sales', '📒', 0, 0), N('mod', 'Forecast method', '🧮', 1, 0, { value: 'MA or smoothing' }), P('fc', 'Forecast vs actual', 2, 0, 'line', { data: [5, 6, 5, 7, 8, 7, 9, 10] }),
      N('err', 'Error', '📏', 2, 1, { value: 'MAD, MAPE' }), N('ts', 'Tracking signal', '🚦', 3, 1, { value: 'Bias alarm' }), N('tr', 'Trend and season', '📈', 1, 1)],
    links: [L('hist', 'mod'), L('mod', 'fc'), L('fc', 'err'), L('err', 'ts'), L('tr', 'mod'), L('err', 'mod', 'adjust', { bend: 30, dash: true })],
    steps: [S('A forecast starts from past sales.', ['hist', 'mod'], [['hist', 'mod', '📒']]), S('The method turns history into next period\'s number.', ['mod', 'fc'], [['mod', 'fc', '🔮']], { show: ['fc'] }),
      S('When actual sales arrive, measure the error with MAD or MAPE.', ['err'], [['fc', 'err', '📏']]),
      S('The tracking signal warns when errors keep falling on one side. That means bias.', ['ts'], [['err', 'ts', '🚦']]),
      S('Add trend and seasonality, or tune the method, and the error shrinks.', ['tr', 'mod'], [['tr', 'mod', '📈'], ['err', 'mod', '🔧']])] });

  A('scm-sop', { title: 'Chase, level or mixed plans', cols: 4, rows: 2,
    nodes: [P('dem', 'Seasonal demand', 0, 0, 'bars', { data: [4, 5, 8, 10, 7, 4] }), N('chase', 'Chase', '🏃', 1, 0, { value: 'Hire and fire' }), N('level', 'Level', '➖', 1, 1, { value: 'Steady output' }),
      N('hire', 'Hiring cost', '👷', 2, 0), N('stk', 'Stock cost', '📦', 2, 1), N('mix', 'Mixed plan', '🎯', 3, 0, { kind: 'decision', value: 'Lowest total' })],
    links: [L('dem', 'chase'), L('dem', 'level'), L('chase', 'hire'), L('level', 'stk'), L('hire', 'mix'), L('stk', 'mix', '', { bend: -30 })],
    steps: [S('Demand peaks in some months and dips in others.', ['dem']), S('A chase plan matches output to demand each month. Hiring and layoff costs climb.', ['chase', 'hire'], [['dem', 'chase', '📈'], ['chase', 'hire', '₹']]),
      S('A level plan keeps output steady and builds stock before the peak. Holding cost climbs.', ['level', 'stk'], [['dem', 'level', '➖'], ['level', 'stk', '₹']]),
      S('A mixed plan uses some overtime and some stock to get the lowest total cost.', ['mix'], [['hire', 'mix', '⚖️'], ['stk', 'mix', '⚖️']])] });

  A('scm-rm', { title: 'Protecting seats for high fares', cols: 4, rows: 2,
    nodes: [N('cap', '100 seats', '💺', 0, 0, { kind: 'store' }), N('low', 'Early low fares', '🧳', 1, 0, { value: 'Book early' }), N('high', 'Late high fares', '💼', 1, 1, { value: 'Book late' }),
      N('prot', 'Protection level', '🛡️', 2, 0, { kind: 'decision', value: 'Seats held back' }), N('rev', 'Revenue', '💰', 3, 0), N('emp', 'Empty seats risk', '⚠️', 2, 1, { kind: 'note' })],
    links: [L('cap', 'low'), L('cap', 'high'), L('low', 'prot'), L('prot', 'rev'), L('high', 'emp'), L('emp', 'rev')],
    steps: [S('A flight has fixed seats. Leisure travellers book early at low fares.', ['cap', 'low'], [['cap', 'low', '🧳']]),
      S('Business travellers book late and pay more. If seats are gone, that revenue is lost.', ['high'], [['cap', 'high', '💼']]),
      S('Hold back some seats for high fares. This is the protection level.', ['prot'], [['low', 'prot', '🛡️']]),
      S('Hold too many and seats fly empty. Littlewood\'s rule balances the two risks.', ['emp', 'prot'], [['high', 'emp', '⚠️']]),
      S('Set it right and revenue rises without building a bigger plane.', ['rev'], [['prot', 'rev', '💰'], ['emp', 'rev', '💰']])] });

  A('scm-eoq', { title: 'Why there is a best order size', cols: 4, rows: 2,
    nodes: [N('sup', 'Supplier', '🏭', 0, 0), N('wh', 'Warehouse', '📦', 1, 0, { kind: 'store', value: 'Stock on hand' }), N('cu', 'Customers', '🛒', 2, 0, { kind: 'actor', value: 'Steady demand' }),
      P('saw', 'Stock over time', 3, 0, 'saw'), N('oc', 'Ordering cost', '📝', 1, 1, { value: 'Falls as Q grows' }), P('tc', 'Total cost', 2, 1, 'ucurve'), N('hc', 'Holding cost', '🏷️', 3, 1, { value: 'Rises as Q grows' })],
    links: [L('sup', 'wh', 'order Q'), L('wh', 'cu', 'daily demand'), L('oc', 'tc'), L('hc', 'tc')],
    steps: [S('Customers take a steady amount from the warehouse every day, so stock keeps falling.', ['wh', 'cu'], [['wh', 'cu', '🛒']]),
      S('When stock runs low, you order a lot of size Q from the supplier.', ['sup', 'wh'], [['sup', 'wh', '📦']], { show: ['saw'] }),
      S('Stock jumps up, then falls again. This makes the sawtooth. Average stock is Q divided by 2.', ['saw']),
      S('Bigger lots mean fewer orders but more stock to hold. Smaller lots mean the reverse.', ['oc', 'hc'], [['oc', 'tc', '₹'], ['hc', 'tc', '₹']], { show: ['oc', 'hc', 'tc'] }),
      S('Total cost is lowest where ordering and holding costs balance. That lot size is the EOQ.', ['tc'], null, { mark: { tc: .45 } }),
      S('A quantity discount pays only if the price saving beats the extra holding cost of a bigger lot.', ['sup', 'tc'], null, { mark: { tc: .7 } })] });

  A('scm-ss', { title: 'Safety stock protects against uncertainty', cols: 4, rows: 2,
    nodes: [P('dem', 'Demand varies', 0, 0, 'bell'), N('lt', 'Lead time varies', '⏳', 0, 1), N('rop', 'Reorder point', '🔔', 1, 0, { kind: 'decision', value: 'LT demand + SS' }),
      N('ss', 'Safety stock', '🛡️', 2, 0, { kind: 'store', value: 'z × σ' }), N('sl', 'Service level', '✅', 3, 0, { value: '95% to 99%' }), N('cost', 'Holding cost', '💰', 2, 1)],
    links: [L('dem', 'rop'), L('lt', 'rop'), L('rop', 'ss'), L('ss', 'sl'), L('ss', 'cost')],
    steps: [S('Daily demand is uncertain. So is the supplier\'s lead time.', ['dem', 'lt']),
      S('Reorder when stock falls to expected demand during the lead time, plus a buffer.', ['rop'], [['dem', 'rop', '📦'], ['lt', 'rop', '⏳']]),
      S('That buffer is safety stock. It grows with demand swings and lead-time swings.', ['ss'], [['rop', 'ss', '🛡️']]),
      S('A higher z gives a higher service level, but each extra point costs more stock.', ['sl', 'cost'], [['ss', 'sl', '✅'], ['ss', 'cost', '₹']], { set: { sl: '99% needs far more' } })] });

  A('scm-nv', { title: 'One season, one order: the newsvendor', cols: 4, rows: 2,
    nodes: [N('ord', 'Order quantity', '📦', 0, 0, { kind: 'decision' }), P('dem', 'Uncertain demand', 1, 0, 'bell'), N('under', 'Too few', '😞', 2, 0, { value: 'Lost margin Cu' }),
      N('over', 'Too many', '🗑️', 2, 1, { value: 'Markdown loss Co' }), N('cr', 'Critical ratio', '⚖️', 3, 0, { value: 'Cu ÷ (Cu + Co)' }), N('best', 'Best order', '🎯', 3, 1, { kind: 'decision' })],
    links: [L('ord', 'dem'), L('dem', 'under'), L('dem', 'over'), L('under', 'cr'), L('over', 'best'), L('cr', 'best')],
    steps: [S('You must order festival stock once, before you know demand.', ['ord', 'dem'], [['ord', 'dem', '📦']]),
      S('Order too few and you lose the margin on every missed sale.', ['under'], [['dem', 'under', '😞']]),
      S('Order too many and leftovers are sold at a loss after the festival.', ['over'], [['dem', 'over', '🗑️']]),
      S('The critical ratio compares the two costs.', ['cr'], [['under', 'cr', '⚖️']]),
      S('Order up to the demand level that matches that ratio. High margins mean order more.', ['best'], [['cr', 'best', '🎯'], ['over', 'best', '🎯']], { mark: { dem: .65 } })] });

  A('scm-contract', { title: 'Contracts that make the whole chain earn more', cols: 4, rows: 2,
    nodes: [N('man', 'Manufacturer', '🏭', 0, 0), N('ret', 'Retailer', '🏪', 1, 0, { value: 'Orders too little' }), N('cus', 'Customers', '🙋', 2, 0, { kind: 'actor' }),
      N('buy', 'Buyback', '↩️', 0, 1, { value: 'Takes back unsold' }), N('rs', 'Revenue sharing', '🤝', 1, 1, { value: 'Low price, share sales' }), N('pie', 'Bigger total profit', '🥧', 3, 0, { kind: 'decision' })],
    links: [L('man', 'ret', 'wholesale'), L('ret', 'cus', 'sells'), L('buy', 'ret'), L('rs', 'ret'), L('cus', 'pie')],
    steps: [S('With a plain wholesale price, the retailer carries all leftover risk.', ['man', 'ret'], [['man', 'ret', '📦']]),
      S('So the retailer orders cautiously, and sales are lost. This is double marginalisation.', ['ret', 'cus'], [['ret', 'cus', '🛍️']]),
      S('A buyback promise lowers the retailer\'s risk, so it stocks more.', ['buy', 'ret'], [['buy', 'ret', '↩️']]),
      S('Revenue sharing lowers the price in return for a cut of each sale.', ['rs', 'ret'], [['rs', 'ret', '🤝']]),
      S('Both push stock towards the level that maximises total chain profit.', ['pie'], [['cus', 'pie', '💰']])] });

  A('scm-m3-mode', { title: 'Choosing a transport mode', cols: 4, rows: 2,
    nodes: [N('road', 'Road', '🚛', 0, 0, { value: 'Fast, costly' }), N('rail', 'Rail', '🚆', 0, 1, { value: 'Cheaper, slower' }), N('water', 'Waterway', '🚢', 1, 1, { value: 'Cheapest, slowest' }),
      N('frt', 'Freight cost', '💰', 1, 0), N('pip', 'Stock in transit', '📦', 2, 0, { value: 'Days × value' }), N('co2', 'Carbon', '🌱', 2, 1), N('lc', 'Landed cost', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('road', 'frt'), L('frt', 'pip'), L('pip', 'lc'), L('rail', 'water'), L('water', 'co2'), L('co2', 'lc')],
    steps: [S('Road is fast and flexible, but freight per tonne is high.', ['road', 'frt'], [['road', 'frt', '🚛']]),
      S('Slower modes tie up goods in transit. That stock has a carrying cost.', ['pip'], [['frt', 'pip', '📦']]),
      S('Rail and waterways cost less per tonne and emit far less carbon.', ['rail', 'water', 'co2'], [['rail', 'water', '🚆'], ['water', 'co2', '🌱']]),
      S('Compare total landed cost: freight plus transit stock plus carbon, not freight alone.', ['lc'], [['pip', 'lc', '₹'], ['co2', 'lc', '₹']])] });

  A('scm-m3-route', { title: 'Direct, milk run or hub and spoke', cols: 4, rows: 2,
    nodes: [N('dc', 'Depot', '🏢', 0, 0), N('s1', 'Store 1', '🏪', 1, 0), N('s2', 'Store 2', '🏪', 2, 0), N('s3', 'Store 3', '🏪', 3, 0),
      N('hub', 'Hub', '🔁', 1, 1, { value: 'Consolidate loads' }), N('far', 'Far stores', '🏘️', 2, 1)],
    links: [L('dc', 's1', 'milk run'), L('s1', 's2'), L('s2', 's3'), L('dc', 'hub', 'trunk'), L('hub', 'far', 'spokes')],
    steps: [S('Direct trips send one truck per store. Simple, but trucks often run half empty.', ['dc', 's1'], [['dc', 's1', '🚚']]),
      S('A milk run visits several stores on one loop. Fewer trucks, fuller loads.', ['s1', 's2', 's3'], [['dc', 's1', '🚚'], ['s1', 's2', '🚚'], ['s2', 's3', '🚚']]),
      S('As the map grows, a hub collects loads on big trunk routes.', ['hub'], [['dc', 'hub', '🚛']]),
      S('Small spokes then deliver from the hub. Choose the design by volume and distance.', ['far'], [['hub', 'far', '🚐']])] });

  A('scm-m3-3pl', { title: 'Building a fair 3PL contract', cols: 4, rows: 2,
    nodes: [N('you', 'Your company', '🏢', 0, 0), N('rate', 'Rates', '💰', 1, 0, { value: 'Per order, per pallet' }), N('sla', 'Service levels', '✅', 2, 0, { value: 'On-time, accuracy' }), N('tpl', '3PL partner', '🚚', 3, 0),
      N('pen', 'Penalties and bonus', '⚖️', 1, 1), N('data', 'Data sharing', '💻', 2, 1, { value: 'Live visibility' })],
    links: [L('you', 'rate'), L('rate', 'sla'), L('sla', 'tpl'), L('pen', 'sla'), L('data', 'tpl')],
    steps: [S('You outsource warehousing and delivery to a 3PL.', ['you', 'tpl']), S('Low rates alone invite poor service.', ['rate'], [['you', 'rate', '💰']]),
      S('Set measurable service levels, with penalties for misses and bonuses for beating them.', ['sla', 'pen'], [['rate', 'sla', '✅'], ['pen', 'sla', '⚖️']]),
      S('Shared live data lets both sides spot problems early. The best contracts align incentives.', ['data', 'tpl'], [['data', 'tpl', '📡'], ['sla', 'tpl', '🤝']])] });

  A('scm-reverse', { title: 'Where returned goods should go', cols: 4, rows: 2,
    nodes: [N('cus', 'Customer return', '📦', 0, 0, { kind: 'actor' }), N('col', 'Collection', '🚐', 1, 0), N('grade', 'Grading centre', '🔍', 2, 0, { kind: 'decision' }),
      N('resell', 'Resell as new', '🏷️', 3, 0), N('refurb', 'Refurbish', '🔧', 3, 1), N('recy', 'Recycle', '♻️', 2, 1)],
    links: [L('cus', 'col'), L('col', 'grade'), L('grade', 'resell'), L('grade', 'refurb'), L('grade', 'recy')],
    steps: [S('Online returns flow back from customers. Each return costs money to move.', ['cus', 'col'], [['cus', 'col', '📦']]),
      S('A central grading centre checks condition quickly.', ['grade'], [['col', 'grade', '🔍']]),
      S('Good items go back on sale fast, before their value falls.', ['resell'], [['grade', 'resell', '🏷️']]),
      S('Damaged items are refurbished or recycled. The right split recovers the most value.', ['refurb', 'recy'], [['grade', 'refurb', '🔧'], ['grade', 'recy', '♻️']])] });

  A('scm-m3-monsoon', { title: 'Sailing with the monsoon winds', cols: 4, rows: 2,
    nodes: [N('muz', 'Muziris port', '⚓', 0, 0, { value: 'Pepper, spices' }), N('sw', 'Southwest monsoon', '🌬️', 1, 0, { value: 'Summer winds' }), N('red', 'Red Sea ports', '🏺', 2, 0), N('rome', 'Roman buyers', '🏛️', 3, 0, { kind: 'actor' }),
      N('ne', 'Northeast monsoon', '🌬️', 1, 1, { value: 'Winter winds home' }), N('gold', 'Gold and wine', '🪙', 2, 1)],
    links: [L('muz', 'sw'), L('sw', 'red', 'outbound'), L('red', 'rome'), L('gold', 'ne', 'return'), L('ne', 'muz', '', { bend: 20 })],
    steps: [S('Traders at Muziris loaded pepper and spices.', ['muz']), S('They timed departures to the summer monsoon to cross the sea fast.', ['sw', 'red'], [['muz', 'sw', '⛵'], ['sw', 'red', '⛵']]),
      S('Goods moved on to Roman buyers, who paid in gold.', ['rome'], [['red', 'rome', '🌶️']]),
      S('Ships waited for the winter monsoon to sail home. Timing was the key supply chain decision.', ['ne', 'gold'], [['gold', 'ne', '🪙'], ['ne', 'muz', '⛵']])] });

  A('scm-m4-kraljic', { title: 'Sorting purchases with the Kraljic matrix', cols: 3, rows: 2,
    nodes: [N('lev', 'Leverage', '💪', 0, 0, { value: 'High impact, low risk' }), N('str', 'Strategic', '🤝', 1, 0, { value: 'High impact, high risk' }), N('rou', 'Routine', '📎', 0, 1, { value: 'Low impact, low risk' }),
      N('bot', 'Bottleneck', '⛔', 1, 1, { value: 'Low impact, high risk' }), N('act', 'Buying approach', '🎯', 2, 0, { kind: 'decision' })],
    links: [L('str', 'act', 'partner'), L('bot', 'act', 'secure supply'), L('rou', 'bot', '', { dash: true })],
    steps: [S('Score each item on profit impact and supply risk.', ['lev', 'str', 'rou', 'bot']), S('Leverage items: many suppliers, big spend. Use competition and tenders.', ['lev']),
      S('Strategic items: big spend, few suppliers. Build long-term partnerships.', ['str'], [['str', 'act', '🤝']]),
      S('Bottleneck items: small spend but scarce. Secure supply and hold buffers.', ['bot'], [['bot', 'act', '🛡️']]),
      S('Routine items: automate and simplify buying to save time.', ['rou'])] });

  A('scm-m4-tlc', { title: 'The cheapest quote is not always cheapest', cols: 4, rows: 2,
    nodes: [N('q', 'Unit price', '🏷️', 0, 0, { value: 'Quote' }), N('frt', 'Freight and duty', '🚢', 1, 0), N('inv', 'Pipeline stock', '📦', 2, 0), N('qual', 'Quality failures', '🔧', 1, 1),
      N('risk', 'Delay risk', '⏳', 2, 1), N('tlc', 'Total landed cost', '💰', 3, 0, { kind: 'decision' })],
    links: [L('q', 'frt'), L('frt', 'inv'), L('inv', 'tlc'), L('qual', 'risk'), L('risk', 'tlc', '', { bend: -30 })],
    steps: [S('Start with the quoted unit price. It is only the first layer.', ['q']), S('Add freight, duty and the stock tied up on long routes.', ['frt', 'inv'], [['q', 'frt', '🚢'], ['frt', 'inv', '📦']]),
      S('Add the cost of defects and the risk of late delivery.', ['qual', 'risk'], [['qual', 'risk', '⚠️']]),
      S('Compare suppliers on total landed cost. A low price from far away can cost the most.', ['tlc'], [['inv', 'tlc', '₹'], ['risk', 'tlc', '₹']])] });

  A('scm-m4-auction', { title: 'Auction on price, award on value', cols: 4, rows: 2,
    nodes: [N('b1', 'Supplier A', '🏭', 0, 0), N('b2', 'Supplier B', '🏭', 0, 1), N('auc', 'Reverse auction', '⬇️', 1, 0, { value: 'Prices fall' }), N('q', 'Quality', '✅', 2, 0),
      N('r', 'Risk', '⚠️', 2, 1), N('win', 'Weighted scorecard', '🏆', 3, 0, { kind: 'decision' })],
    links: [L('b1', 'auc'), L('b2', 'auc'), L('auc', 'q'), L('q', 'win'), L('r', 'win')],
    steps: [S('Qualified suppliers bid down in a live reverse auction.', ['b1', 'b2', 'auc'], [['b1', 'auc', '⬇️'], ['b2', 'auc', '⬇️']]),
      S('The lowest bid is not automatically the winner.', ['auc']),
      S('Score each bid on quality, delivery and risk, with agreed weights.', ['q', 'r'], [['auc', 'q', '✅']]),
      S('Award to the best weighted score. Price matters, but so does reliability.', ['win'], [['q', 'win', '🏆'], ['r', 'win', '🏆']])] });

  A('scm-nego', { title: 'Preparing a supplier negotiation', cols: 4, rows: 2,
    nodes: [N('you', 'Your BATNA', '🅱️', 0, 0, { value: 'Best alternative' }), N('wal', 'Walk-away point', '🚪', 1, 0), N('zopa', 'Zone of agreement', '🤝', 2, 0, { kind: 'decision' }), N('sup', 'Supplier limit', '🏭', 3, 0),
      N('conc', 'Trade concessions', '🔁', 2, 1, { value: 'Give low, get high' })],
    links: [L('you', 'wal'), L('wal', 'zopa'), L('sup', 'zopa'), L('zopa', 'conc')],
    steps: [S('Know your best alternative if talks fail. That is your BATNA.', ['you']), S('It sets your walk-away point. Never agree below it.', ['wal'], [['you', 'wal', '🚪']]),
      S('The supplier has a limit too. The gap between the two is the zone of agreement.', ['zopa', 'sup'], [['wal', 'zopa', '↔️'], ['sup', 'zopa', '↔️']]),
      S('Trade concessions: give what costs you little and ask for what you value most.', ['conc'], [['zopa', 'conc', '🔁']])] });

  A('scm-m5-case', { title: 'Should we buy the new system?', cols: 4, rows: 2,
    nodes: [N('cap', 'Upfront cost', '💸', 0, 0), N('ben', 'Yearly savings', '📈', 1, 0), N('ad', 'Adoption risk', '👥', 1, 1, { value: 'Will people use it?' }), N('dis', 'Discounting', '⏳', 2, 0, { value: 'WACC' }),
      N('npv', 'NPV', '🎯', 3, 0, { kind: 'decision' }), P('s', 'Savings ramp up', 2, 1, 'scurve')],
    links: [L('cap', 'ben'), L('ben', 'dis'), L('dis', 'npv'), L('ad', 's'), L('s', 'npv', '', { bend: -20 })],
    steps: [S('A new system costs money now and saves money later.', ['cap', 'ben'], [['cap', 'ben', '💸']]),
      S('Future savings are worth less today, so discount them at the cost of capital.', ['dis'], [['ben', 'dis', '⏳']]),
      S('Savings only arrive if people adopt the system. Adoption often follows an S-curve.', ['ad', 's'], [['ad', 's', '👥']], { show: ['s'] }),
      S('Buy if the expected NPV stays positive after allowing for slow adoption.', ['npv'], [['dis', 'npv', '₹'], ['s', 'npv', '₹']])] });

  A('scm-m5-tower', { title: 'A control tower triages exceptions', cols: 4, rows: 2,
    nodes: [N('sig', 'Live signals', '📡', 0, 0, { value: 'GPS, ERP, ports' }), N('tow', 'Control tower', '🗼', 1, 0, { kind: 'decision' }), N('hi', 'Critical', '🔴', 2, 0, { value: 'Act now' }),
      N('med', 'Watch', '🟠', 2, 1, { value: 'Plan a fix' }), N('lo', 'Noise', '🟢', 1, 1, { value: 'Ignore' }), N('act', 'Actions', '🛠️', 3, 0, { value: 'Expedite, reroute' })],
    links: [L('sig', 'tow'), L('tow', 'hi'), L('tow', 'med'), L('tow', 'lo'), L('hi', 'act')],
    steps: [S('Signals pour in from trucks, ports and systems.', ['sig', 'tow'], [['sig', 'tow', '📡']]),
      S('The tower ranks each exception by customer impact and time to act.', ['tow']),
      S('Critical delays get action first: expedite, reroute or reallocate stock.', ['hi', 'act'], [['tow', 'hi', '🔴'], ['hi', 'act', '🛠️']]),
      S('Lesser issues are watched or ignored, so the team is not overwhelmed.', ['med', 'lo'], [['tow', 'med', '🟠'], ['tow', 'lo', '🟢']])] });

  A('scm-m5-carbon', { title: 'Closing the Scope 3 gap at least cost', cols: 4, rows: 2,
    nodes: [N('gap', 'Emissions gap', '🏭', 0, 0, { value: 'Target minus today' }), N('l1', 'Modal shift', '🚆', 1, 0, { value: 'Cheap per tonne' }), N('l2', 'Fuller trucks', '🚚', 1, 1, { value: 'Saves money' }),
      N('l3', 'EV fleet', '🔋', 2, 1, { value: 'Costly per tonne' }), P('macc', 'Cost per tonne, ranked', 2, 0, 'bars', { data: [1, 2, 3, 5, 8] }), N('plan', 'Least-cost plan', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('gap', 'l1'), L('l1', 'macc'), L('l2', 'l3'), L('l3', 'macc'), L('macc', 'plan')],
    steps: [S('Most emissions sit in the chain outside your own sites. That is Scope 3.', ['gap']),
      S('List levers and their cost per tonne of CO2 saved. Some even save money.', ['l1', 'l2', 'l3']),
      S('Rank them from cheapest to costliest. This is a cost curve.', ['macc'], [['l1', 'macc', '📊'], ['l3', 'macc', '📊']], { show: ['macc'] }),
      S('Pick levers from the cheap end until the gap is closed.', ['plan'], [['macc', 'plan', '✓']])] });

  A('scm-m5-resilience', { title: 'Preparing for and recovering from a shock', cols: 4, rows: 2,
    nodes: [N('pre', 'Before the shock', '🛡️', 0, 0, { value: 'Buffers, dual sourcing' }), N('hit', 'Disruption', '🌪️', 1, 0, { kind: 'note', value: 'Port or plant shut' }), N('resp', 'Respond', '⚡', 2, 0, { value: 'Reroute, reallocate' }),
      N('rec', 'Recover', '🔁', 3, 0), P('curve', 'Dip and recovery', 2, 1, 'line', { data: [9, 9, 3, 5, 7, 9, 10] }), N('aaa', 'Agile and aligned', '🎯', 3, 1)],
    links: [L('pre', 'hit'), L('hit', 'resp'), L('resp', 'rec'), L('hit', 'curve'), L('rec', 'aaa')],
    steps: [S('Resilience starts before the shock: spare capacity, second suppliers and visibility.', ['pre']),
      S('A shock hits. Output falls. The question is how far and for how long.', ['hit', 'curve'], [['pre', 'hit', '🌪️'], ['hit', 'curve', '📉']], { show: ['curve'] }),
      S('Fast response limits the dip: reroute, reallocate, communicate.', ['resp'], [['hit', 'resp', '⚡']]),
      S('Recover and learn. Chains that are agile, adaptable and aligned bounce back fastest.', ['rec', 'aaa'], [['resp', 'rec', '🔁'], ['rec', 'aaa', '✓']])] });
})();
FLOW.add('scm-m4-toc', { title: 'The constraint sets the plant output', cols: 4, rows: 2,
  nodes: [{ id: 'm1', label: 'Cutting', icon: '✂️', c: 0, r: 0, value: '120 per hour' }, { id: 'm2', label: 'Welding', icon: '🔥', c: 1, r: 0, value: '60 per hour' }, { id: 'm3', label: 'Painting', icon: '🎨', c: 2, r: 0, value: '100 per hour' },
    { id: 'out', label: 'Output', icon: '📦', c: 3, r: 0, value: '60 per hour' }, { id: 'pile', label: 'Pile-up', icon: '📚', c: 1, r: 1, kind: 'note', value: 'Stock waits here' }, { id: 'oee', label: 'Raise OEE', icon: '⚙️', c: 2, r: 1, value: 'Less downtime' }],
  links: [{ from: 'm1', to: 'm2' }, { from: 'm2', to: 'm3' }, { from: 'm3', to: 'out' }, { from: 'm2', to: 'pile' }, { from: 'oee', to: 'm2', label: 'elevate' }],
  steps: [{ say: 'Parts flow through three machines in a row.', focus: ['m1', 'm2', 'm3'], move: [['m1', 'm2', '🔩'], ['m2', 'm3', '🔩'], ['m3', 'out', '🔩']] },
    { say: 'Welding is the slowest step, so the whole plant can only make 60 an hour.', focus: ['m2', 'out'] },
    { say: 'Work piles up in front of the constraint. Speeding up other machines only adds stock.', focus: ['pile'], move: [['m2', 'pile', '📚']] },
    { say: 'Exploit and elevate the constraint: cut its downtime and raise its OEE. Then find the next constraint.', focus: ['oee', 'm2'], move: [['oee', 'm2', '⚙️']], set: { m2: '80 per hour', out: '80 per hour' } }] });
