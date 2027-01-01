/* Step-through diagrams for Operations Research. */
(function () {
  const N = (id, label, icon, c, r, o) => Object.assign({ id, label, icon, c, r }, o || {});
  const P = (id, label, c, r, gen, o) => ({ id, label, c, r, kind: 'plot', plot: Object.assign({ gen }, o || {}) });
  const L = (from, to, label, o) => Object.assign({ from, to, label }, o || {});
  const S = (say, focus, move, o) => Object.assign({ say, focus, move }, o || {});
  const A = (id, spec) => FLOW.add(id, spec);

  A('or-lp', { title: 'How linear programming finds the best mix', cols: 4, rows: 2,
    nodes: [N('var', 'Decisions', '🔢', 0, 0, { value: 'How many of each' }), N('obj', 'Objective', '💰', 1, 0, { value: 'Maximise profit' }), N('con', 'Constraints', '🚧', 1, 1, { value: 'Machine, labour' }),
      N('feas', 'Feasible region', '🔷', 2, 1, { value: 'All allowed mixes' }), N('corner', 'Corner points', '📐', 2, 0), N('best', 'Optimal mix', '🏆', 3, 0, { kind: 'decision' })],
    links: [L('var', 'obj'), L('var', 'con', '', { bend: 0 }), L('con', 'feas'), L('obj', 'corner'), L('feas', 'corner'), L('corner', 'best')],
    steps: [S('Choose decision variables: how many units of each product to make.', ['var']),
      S('Write the objective: total profit from the mix.', ['obj'], [['var', 'obj', '💰']]),
      S('Each limited resource adds a constraint. Together they form the feasible region.', ['con', 'feas'], [['con', 'feas', '🔷']]),
      S('The best answer always sits at a corner of that region.', ['corner'], [['feas', 'corner', '📐'], ['obj', 'corner', '📐']]),
      S('Compare the corners. The one with the highest profit is the optimal mix.', ['best'], [['corner', 'best', '🏆']])] });

  A('or-sens', { title: 'What is one more hour worth?', cols: 4, rows: 2,
    nodes: [N('opt', 'Optimal plan', '🏆', 0, 0), N('bind', 'Binding resource', '🔒', 1, 0, { value: 'Fully used' }), N('slack', 'Slack resource', '🔓', 1, 1, { value: 'Some left over' }),
      N('sp', 'Shadow price', '💡', 2, 0, { value: 'Profit per extra unit' }), N('zero', 'Shadow price 0', '0️⃣', 2, 1), N('buy', 'Buy more?', '🛒', 3, 0, { kind: 'decision', value: 'If price < shadow' })],
    links: [L('opt', 'bind'), L('opt', 'slack'), L('bind', 'sp'), L('slack', 'zero'), L('sp', 'buy')],
    steps: [S('At the optimum, some resources are fully used. Others have slack.', ['opt', 'bind', 'slack'], [['opt', 'bind', '🔒'], ['opt', 'slack', '🔓']]),
      S('The shadow price tells how much profit one more unit of a binding resource adds.', ['sp'], [['bind', 'sp', '💡']]),
      S('A resource with slack has a shadow price of zero. More of it adds nothing.', ['zero'], [['slack', 'zero', '0️⃣']]),
      S('Buy extra only if it costs less than the shadow price, and only within the valid range.', ['buy'], [['sp', 'buy', '🛒']])] });

  A('or-goal', { title: 'Balancing goals that cannot all be met', cols: 4, rows: 2,
    nodes: [N('g1', 'Profit target', '💰', 0, 0), N('g2', 'Jobs target', '👷', 0, 1), N('g3', 'Export order', '🚢', 1, 1), N('dev', 'Deviations', '📏', 1, 0, { value: 'Shortfall from target' }),
      N('pri', 'Priorities', '🥇', 2, 0, { value: 'Weights or order' }), N('plan', 'Best compromise', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('g1', 'dev'), L('g3', 'dev'), L('dev', 'pri'), L('pri', 'plan')],
    steps: [S('Managers often have several targets: profit, jobs and an export order.', ['g1', 'g2', 'g3']),
      S('Resources cannot meet them all. Goal programming measures how far each target is missed.', ['dev'], [['g1', 'dev', '📏'], ['g3', 'dev', '📏']]),
      S('Rank or weight the goals by importance.', ['pri'], [['dev', 'pri', '🥇']]),
      S('The model minimises weighted shortfalls. It finds the best compromise, not a perfect plan.', ['plan'], [['pri', 'plan', '🎯']])] });

  A('or-transport', { title: 'Shipping cement at least cost', cols: 3, rows: 3,
    nodes: [N('p1', 'Plant 1', '🏭', 0, 0, { value: 'Supply 300' }), N('p2', 'Plant 2', '🏭', 0, 2, { value: 'Supply 200' }),
      N('m1', 'Market A', '🏙️', 2, 0, { value: 'Demand 150' }), N('m2', 'Market B', '🏙️', 2, 1, { value: 'Demand 200' }), N('m3', 'Market C', '🏙️', 2, 2, { value: 'Demand 150' }), N('cost', 'Cost per tonne', '💰', 1, 1, { kind: 'note' })],
    links: [L('p1', 'm1', '₹20'), L('p2', 'm3', '₹25'), L('p1', 'cost'), L('p2', 'cost'), L('cost', 'm2')],
    steps: [S('Two plants have fixed supply. Three markets have fixed demand.', ['p1', 'p2', 'm1', 'm2', 'm3']),
      S('Each route has a cost per tonne.', ['cost'], [['p1', 'cost', '₹'], ['p2', 'cost', '₹']]),
      S('Start by filling the cheapest routes first.', ['p1', 'm1'], [['p1', 'm1', '🚚']]),
      S('Then test moving tonnes between routes until no shift lowers the total cost.', ['m2', 'm3'], [['cost', 'm2', '🚚'], ['p2', 'm3', '🚚']])] });

  A('or-assign', { title: 'Matching engineers to sites', cols: 3, rows: 3,
    nodes: [N('e1', 'Engineer 1', '👩‍🔧', 0, 0), N('e2', 'Engineer 2', '👨‍🔧', 0, 1), N('e3', 'Engineer 3', '🧑‍🔧', 0, 2), N('s1', 'Site A', '🏗️', 2, 0), N('s2', 'Site B', '🏗️', 2, 1), N('s3', 'Site C', '🏗️', 2, 2),
      N('hun', 'Hungarian method', '🧮', 1, 1, { kind: 'decision' })],
    links: [L('e1', 's1', '3 h'), L('e3', 's3', '4 h'), L('e2', 'hun'), L('hun', 's2')],
    steps: [S('Each engineer takes a different time at each site. One engineer per site.', ['e1', 'e2', 'e3', 's1', 's2', 's3']),
      S('Trying every combination grows fast. The Hungarian method finds the best match quickly.', ['hun'], [['e2', 'hun', '🧮']]),
      S('It reduces rows and columns until zeros show a full matching.', ['hun']),
      S('The result gives the lowest total time across all sites.', ['s1', 's2', 's3'], [['e1', 's1', '✓'], ['hun', 's2', '✓'], ['e3', 's3', '✓']])] });

  A('or-ip', { title: 'Picking whole projects within a budget', cols: 4, rows: 2,
    nodes: [N('p1', 'Project A', '🅰️', 0, 0, { value: 'NPV high' }), N('p2', 'Project B', '🅱️', 0, 1, { value: 'Needs A first' }), N('bud', 'Budget', '💰', 1, 0, { kind: 'store' }),
      N('int', 'Yes or no only', '0️⃣', 2, 0, { value: 'No half projects' }), N('dep', 'Dependency', '🔗', 1, 1), N('best', 'Best set', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('p1', 'bud'), L('bud', 'int'), L('p2', 'dep'), L('dep', 'int'), L('int', 'best')],
    steps: [S('Each project needs money and returns an NPV.', ['p1', 'p2']), S('You cannot fund half a project. Each choice is yes or no.', ['int'], [['bud', 'int', '0️⃣']]),
      S('Some projects depend on others. B needs A first.', ['dep'], [['p2', 'dep', '🔗']]),
      S('Integer programming finds the set with the highest total NPV within the budget.', ['best'], [['p1', 'bud', '💰'], ['int', 'best', '🎯']])] });

  A('or-sequence', { title: 'Johnson\'s rule for two machines', cols: 4, rows: 2,
    nodes: [N('jobs', 'Print jobs', '🖨️', 0, 0), N('m1', 'Printing', '1️⃣', 1, 0), N('m2', 'Binding', '2️⃣', 2, 0), N('done', 'All done', '🏁', 3, 0),
      N('rule', 'Shortest time first', '📏', 1, 1, { value: 'Front if on M1' }), N('back', 'Shortest on M2', '🔚', 2, 1, { value: 'Goes last' })],
    links: [L('jobs', 'm1'), L('m1', 'm2'), L('m2', 'done'), L('rule', 'm1'), L('back', 'm2')],
    steps: [S('Every job goes through printing, then binding.', ['jobs', 'm1', 'm2'], [['jobs', 'm1', '📄'], ['m1', 'm2', '📄']]),
      S('Find the shortest time left in the table. If it is on machine 1, schedule that job first.', ['rule'], [['rule', 'm1', '⬅️']]),
      S('If it is on machine 2, schedule that job last.', ['back'], [['back', 'm2', '➡️']]),
      S('Repeat until all jobs are placed. This order finishes everything soonest.', ['done'], [['m2', 'done', '🏁']])] });

  A('or-markov', { title: 'Predicting long-run market share', cols: 3, rows: 2,
    nodes: [N('a', 'Brand A buyers', '🟦', 0, 0, { value: '50% today' }), N('b', 'Brand B buyers', '🟧', 2, 0, { value: '50% today' }), N('mat', 'Switching rates', '🔁', 1, 0, { value: 'Each month' }),
      P('ss', 'Shares settle', 1, 1, 'rise'), N('eq', 'Steady state', '⚖️', 2, 1, { kind: 'decision' })],
    links: [L('a', 'mat', '20% leave'), L('mat', 'b'), L('b', 'a', '10% leave', { bend: 95 }), L('mat', 'ss'), L('ss', 'eq')],
    steps: [S('Each month some buyers switch brands. The rates stay steady.', ['a', 'b', 'mat'], [['a', 'mat', '🛒'], ['mat', 'b', '🛒'], ['b', 'a', '🛒']]),
      S('Apply the switching rates month after month.', ['ss'], [['mat', 'ss', '🔁']], { show: ['ss'] }),
      S('Shares change quickly at first, then settle.', ['ss'], null, { mark: { ss: .7 } }),
      S('The steady state is where the flows in and out balance. That is the long-run share.', ['eq'], [['ss', 'eq', '⚖️']], { set: { a: 'About 33%', b: 'About 67%' } })] });

  A('or-game', { title: 'Finding a saddle point', cols: 4, rows: 2,
    nodes: [N('p1', 'Player A', '🧑', 0, 0, { value: 'Maximises' }), N('p2', 'Player B', '🧑‍💼', 0, 1, { value: 'Minimises' }), N('mm', 'Maximin', '⬆️', 1, 0, { value: 'Best worst case' }),
      N('mx', 'Minimax', '⬇️', 1, 1, { value: 'Least bad best' }), N('sad', 'Saddle point', '🎯', 2, 0, { kind: 'decision', value: 'If they match' }), N('mix', 'Mixed strategy', '🎲', 3, 0, { value: 'If they differ' })],
    links: [L('p1', 'mm'), L('p2', 'mx'), L('mm', 'sad'), L('mx', 'sad'), L('sad', 'mix', 'no match')],
    steps: [S('Two players choose strategies. One player\'s gain is the other\'s loss.', ['p1', 'p2']),
      S('A looks at the worst case of each row and picks the best one. That is maximin.', ['mm'], [['p1', 'mm', '⬆️']]),
      S('B looks at the best case for A in each column and picks the smallest. That is minimax.', ['mx'], [['p2', 'mx', '⬇️']]),
      S('If the two values match, that cell is a saddle point and neither player should change.', ['sad'], [['mm', 'sad', '🎯'], ['mx', 'sad', '🎯']]),
      S('If not, players mix strategies at random in the right proportions.', ['mix'], [['sad', 'mix', '🎲']])] });

  A('or-montecarlo', { title: 'Simulating uncertainty before you commit', cols: 4, rows: 2,
    nodes: [N('dem', 'Demand range', '🎲', 0, 0), N('lt', 'Lead time range', '⏳', 0, 1), N('run', 'One random run', '▶️', 1, 0), N('rep', 'Repeat 1,000 times', '🔁', 2, 0),
      P('dist', 'Spread of outcomes', 3, 0, 'bell'), N('risk', 'Chance of stock-out', '⚠️', 3, 1)],
    links: [L('dem', 'run'), L('lt', 'run'), L('run', 'rep'), L('rep', 'dist'), L('dist', 'risk')],
    steps: [S('Demand and lead time are uncertain. Describe each with a range of likely values.', ['dem', 'lt']),
      S('Draw random values and work out the result for one run.', ['run'], [['dem', 'run', '🎲'], ['lt', 'run', '🎲']]),
      S('Repeat it many times.', ['rep'], [['run', 'rep', '🔁']]),
      S('The results form a spread. Read the risk, like the chance of a stock-out, before you commit.', ['dist', 'risk'], [['rep', 'dist', '📊'], ['dist', 'risk', '⚠️']], { show: ['dist'] })] });

  A('or-dp', { title: 'Splitting reps across territories', cols: 4, rows: 2,
    nodes: [N('reps', '8 medical reps', '👥', 0, 0), N('t1', 'Territory 1', '🗺️', 1, 0), N('t2', 'Territory 2', '🗺️', 2, 0), N('t3', 'Territory 3', '🗺️', 3, 0, { value: 'Needs 3 to work' }),
      N('stage', 'Stage by stage', '🪜', 1, 1, { value: 'Best for each count' }), N('best', 'Best split', '🎯', 2, 1, { kind: 'decision' })],
    links: [L('reps', 't1'), L('t1', 't2'), L('t2', 't3'), L('stage', 'best')],
    steps: [S('You have a fixed team to split across territories. Sales respond unevenly.', ['reps']),
      S('Dynamic programming handles one territory at a time.', ['t1', 'stage'], [['reps', 't1', '👥']]),
      S('For each number of reps left, it records the best result from the remaining stages.', ['t2', 't3'], [['t1', 't2', '👥'], ['t2', 't3', '👥']]),
      S('Work back to find the best split, even when one market needs a critical mass.', ['best'], [['stage', 'best', '🎯']])] });

  A('or-replace', { title: 'When to replace a van', cols: 4, rows: 2,
    nodes: [N('buy', 'Purchase price', '🚐', 0, 0), N('run', 'Running cost', '⛽', 0, 1, { value: 'Rises with age' }), N('res', 'Resale value', '💸', 1, 0, { value: 'Falls with age' }),
      P('avg', 'Average yearly cost', 2, 0, 'ucurve'), N('best', 'Replace at lowest', '🎯', 3, 0, { kind: 'decision' }), N('ev', 'Electric option', '🔋', 2, 1, { value: 'Costly, cheap to run' })],
    links: [L('buy', 'res'), L('res', 'avg'), L('run', 'ev'), L('ev', 'avg'), L('avg', 'best')],
    steps: [S('A van loses resale value each year while its running cost climbs.', ['buy', 'run', 'res'], [['buy', 'res', '📉']]),
      S('Work out the average yearly cost for keeping it 1, 2, 3 or more years.', ['avg'], [['res', 'avg', '📊']], { show: ['avg'] }),
      S('Replace it at the age where that average cost is lowest.', ['best'], [['avg', 'best', '🎯']], { mark: { avg: .45 } }),
      S('An electric van costs more to buy but less to run. Compare both at their best ages.', ['ev'], [['ev', 'avg', '🔋']])] });

  A('or-portfolio', { title: 'Least risk for a target return', cols: 4, rows: 2,
    nodes: [N('eq', 'Equity', '📈', 0, 0, { value: 'High return, risky' }), N('gold', 'Gold', '🪙', 0, 1, { value: 'Moves differently' }), N('bond', 'Bonds', '🏦', 1, 1, { value: 'Low, steady' }),
      N('mix', 'Portfolio mix', '⚖️', 1, 0), P('front', 'Efficient frontier', 2, 0, 'rise'), N('pick', 'Target return', '🎯', 3, 0, { kind: 'decision', value: 'Least risk' })],
    links: [L('eq', 'mix'), L('gold', 'bond'), L('bond', 'mix'), L('mix', 'front'), L('front', 'pick')],
    steps: [S('Each asset has an expected return and a risk.', ['eq', 'gold', 'bond']),
      S('Assets that move differently cancel some risk when combined.', ['mix'], [['eq', 'mix', '📈'], ['bond', 'mix', '🏦']]),
      S('The best mixes for each risk level form the efficient frontier.', ['front'], [['mix', 'front', '📊']], { show: ['front'] }),
      S('Pick the mix on the frontier that meets your return target with the least risk.', ['pick'], [['front', 'pick', '🎯']], { mark: { front: .4 } })] });
})();
