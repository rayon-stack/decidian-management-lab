/* Step-through diagrams for Systems and Operations Management. */
(function () {
  const N = (id, label, icon, c, r, o) => Object.assign({ id, label, icon, c, r }, o || {});
  const P = (id, label, c, r, gen, o) => ({ id, label, c, r, kind: 'plot', plot: Object.assign({ gen }, o || {}) });
  const L = (from, to, label, o) => Object.assign({ from, to, label }, o || {});
  const S = (say, focus, move, o) => Object.assign({ say, focus, move }, o || {});
  const A = (id, spec) => FLOW.add(id, spec);

  A('som-priorities', { title: 'Order winners and qualifiers', cols: 4, rows: 2,
    nodes: [N('cus', 'Customer need', '🙋', 0, 0, { kind: 'actor' }), N('qual', 'Qualifiers', '✅', 1, 0, { value: 'Must have' }), N('win', 'Order winners', '🏆', 1, 1, { value: 'Why they pick you' }),
      N('cost', 'Cost', '💰', 2, 0), N('qlty', 'Quality', '💎', 2, 1), N('ops', 'Operations focus', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('cus', 'qual'), L('cus', 'win'), L('qual', 'cost'), L('win', 'qlty'), L('cost', 'ops'), L('qlty', 'ops')],
    steps: [S('Customers judge you on cost, quality, speed, reliability and flexibility.', ['cus']),
      S('Qualifiers get you on the shortlist. Missing one loses the order.', ['qual'], [['cus', 'qual', '✅']]),
      S('Order winners make customers choose you over rivals.', ['win'], [['cus', 'win', '🏆']]),
      S('Operations cannot be best at everything. Focus on the winners and meet the qualifiers.', ['ops'], [['cost', 'ops', '🎯'], ['qlty', 'ops', '🎯']])] });

  A('som-productivity', { title: 'Measuring real productivity gains', cols: 4, rows: 2,
    nodes: [N('lab', 'Labour hours', '👷', 0, 0), N('mat', 'Materials', '🧱', 0, 1), N('eng', 'Energy and capital', '⚡', 1, 1), N('proc', 'Process', '🏭', 1, 0),
      N('out', 'Output', '📦', 2, 0), N('sf', 'Single factor', '1️⃣', 3, 0, { value: 'Output ÷ labour' }), N('mf', 'Multifactor', '🔢', 3, 1, { value: 'Output ÷ all inputs' })],
    links: [L('lab', 'proc'), L('mat', 'eng'), L('eng', 'proc'), L('proc', 'out'), L('out', 'sf'), L('out', 'mf')],
    steps: [S('A process turns labour, materials, energy and capital into output.', ['proc'], [['lab', 'proc', '👷'], ['eng', 'proc', '⚡']]),
      S('Single-factor productivity divides output by one input, such as labour hours.', ['sf'], [['out', 'sf', '📦']]),
      S('A labour gain can hide if you simply bought more machines or materials.', ['mat', 'eng']),
      S('Multifactor productivity divides output by the value of all inputs. It shows the real gain.', ['mf'], [['out', 'mf', '📊']])] });

  A('som-ppm', { title: 'Matching process type to product', cols: 4, rows: 2,
    nodes: [N('job', 'Job shop', '🛠️', 0, 0, { value: 'Custom, low volume' }), N('bat', 'Batch', '📦', 1, 0), N('line', 'Assembly line', '🚗', 2, 0), N('cont', 'Continuous flow', '🛢️', 3, 0, { value: 'Standard, huge volume' }),
      P('diag', 'Volume up, variety down', 1, 1, 'decay'), N('off', 'Off the diagonal', '⚠️', 3, 1, { kind: 'note', value: 'Costly mismatch' })],
    links: [L('job', 'bat'), L('bat', 'line'), L('line', 'cont'), L('bat', 'diag'), L('cont', 'off', '', { dash: true })],
    steps: [S('A job shop makes custom items one at a time, with flexible machines and skilled staff.', ['job']),
      S('As volume grows and variety shrinks, batches then assembly lines make sense.', ['bat', 'line'], [['job', 'bat', '📦'], ['bat', 'line', '🚗']]),
      S('Continuous flow suits huge volumes of one product, like cement or fuel.', ['cont'], [['line', 'cont', '🛢️']]),
      S('Good fits sit on the diagonal. A line making custom orders, or a job shop at mass volume, wastes money.', ['diag', 'off'], null, { show: ['diag', 'off'] })] });

  A('som-blueprint', { title: 'Mapping an OPD visit', cols: 4, rows: 2,
    nodes: [N('reg', 'Registration', '📝', 0, 0), N('wait', 'Waiting room', '🪑', 1, 0, { value: 'Fail point' }), N('doc', 'Doctor', '🩺', 2, 0), N('pay', 'Pharmacy and bill', '💊', 3, 0),
      N('back', 'Backstage', '🗂️', 1, 1, { value: 'Files, lab, IT' }), N('fix', 'Fix', '🔧', 2, 1, { kind: 'note', value: 'Token app, e-files' })],
    links: [L('reg', 'wait'), L('wait', 'doc'), L('doc', 'pay'), L('back', 'wait', 'backstage', { dash: true }), L('fix', 'doc')],
    steps: [S('A blueprint maps every step the patient sees, from registration to pharmacy.', ['reg', 'wait', 'doc', 'pay'], [['reg', 'wait', '🙋'], ['wait', 'doc', '🙋'], ['doc', 'pay', '🙋']]),
      S('Below the line of visibility sit backstage steps: files, lab reports, systems.', ['back'], [['back', 'wait', '🗂️']]),
      S('Fail points are where delays and errors happen, like the long wait for files.', ['wait']),
      S('Fix the fail points first: token systems, e-files, a fast pharmacy lane.', ['fix', 'doc'], [['fix', 'doc', '🔧']])] });

  A('som-layout', { title: 'Cutting load-distance in a layout', cols: 4, rows: 2,
    nodes: [N('er', 'Emergency', '🚑', 0, 0), N('xr', 'X-ray', '🩻', 1, 0, { value: 'Heavy traffic' }), N('lab', 'Lab', '🧪', 2, 0), N('ward', 'Wards', '🛏️', 3, 0),
      N('ld', 'Load × distance', '📏', 1, 1, { value: 'Trips × metres' }), N('best', 'Better layout', '🎯', 2, 1, { kind: 'decision' })],
    links: [L('er', 'xr', 'many trips'), L('xr', 'lab'), L('lab', 'ward'), L('xr', 'ld'), L('ld', 'best')],
    steps: [S('Departments exchange patients and staff every day. Some pairs have heavy traffic.', ['er', 'xr'], [['er', 'xr', '🚶']]),
      S('Load-distance multiplies trips by distance for every pair, then adds them up.', ['ld'], [['xr', 'ld', '📏']]),
      S('Place heavy-traffic pairs next to each other. Emergency beside X-ray saves many metres.', ['er', 'xr', 'lab']),
      S('Swap departments until the total load-distance stops falling.', ['best'], [['ld', 'best', '✓']])] });

  A('som-balance', { title: 'Balancing an assembly line', cols: 4, rows: 2,
    nodes: [N('tasks', 'Tasks and times', '📋', 0, 0), N('takt', 'Takt time', '⏱️', 0, 1, { value: 'Time ÷ demand' }), N('s1', 'Station 1', '🧑‍🏭', 1, 0), N('s2', 'Station 2', '🧑‍🏭', 2, 0),
      N('s3', 'Station 3', '🧑‍🏭', 3, 0), P('load', 'Station loads', 2, 1, 'bars', { data: [9, 8, 9] }), N('eff', 'Efficiency', '📈', 3, 1)],
    links: [L('tasks', 's1'), L('takt', 'load'), L('s1', 's2'), L('s2', 's3'), L('load', 'eff')],
    steps: [S('Takt time is the available time divided by demand. Each station must finish within it.', ['takt']),
      S('Assign tasks in order, respecting which task must come first.', ['tasks', 's1'], [['tasks', 's1', '🔧']]),
      S('Fill each station close to takt time before opening the next one.', ['s1', 's2', 's3'], [['s1', 's2', '🔧'], ['s2', 's3', '🔧']]),
      S('Fewer stations with even loads means less idle time and higher efficiency.', ['load', 'eff'], [['load', 'eff', '📈']], { show: ['load'] })] });

  A('som-capacity', { title: 'Valuing expansion with a decision tree', cols: 4, rows: 2,
    nodes: [N('dec', 'Expand?', '❓', 0, 0, { kind: 'decision' }), N('big', 'Build big now', '🏗️', 1, 0), N('small', 'Build small', '🏠', 1, 1, { value: 'Option to add later' }),
      N('hi', 'High demand', '📈', 2, 0, { value: 'Probability 0.6' }), N('lo', 'Low demand', '📉', 2, 1, { value: 'Probability 0.4' }), N('ev', 'Expected value', '🎯', 3, 0)],
    links: [L('dec', 'big'), L('dec', 'small'), L('big', 'hi'), L('small', 'lo'), L('hi', 'ev'), L('lo', 'ev')],
    steps: [S('A square node is your decision: build big now, or build small.', ['dec', 'big', 'small']),
      S('Round chance nodes show what demand might do, with probabilities.', ['hi', 'lo'], [['big', 'hi', '🎲'], ['small', 'lo', '🎲']]),
      S('Work backwards: multiply each payoff by its probability and add them up.', ['ev'], [['hi', 'ev', '×'], ['lo', 'ev', '×']]),
      S('Building small keeps an option to expand later. That flexibility has real value.', ['small', 'ev'])] });

  A('som-location', { title: 'Which site is cheapest at your volume?', cols: 4, rows: 2,
    nodes: [N('a', 'Site A', '🏭', 0, 0, { value: 'High fixed cost' }), N('b', 'Site B', '🏭', 0, 1, { value: 'High unit cost' }), P('be', 'Cost lines cross', 1, 0, 'line', { data: [2, 4, 6, 8, 10] }),
      N('vol', 'Expected volume', '📦', 2, 0), N('fac', 'Factor scores', '📋', 2, 1, { value: 'Labour, roads, taxes' }), N('pick', 'Chosen site', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('a', 'be'), L('be', 'vol'), L('vol', 'pick'), L('fac', 'pick')],
    steps: [S('Each site has a fixed cost and a cost per unit.', ['a', 'b']), S('Plot total cost against volume. The lines cross at the break-even volume.', ['be'], [['a', 'be', '📈']], { show: ['be'] }),
      S('Below that volume one site is cheaper. Above it, the other wins.', ['vol'], [['be', 'vol', '📦']], { mark: { be: .5 } }),
      S('Then score qualitative factors. Choose the site that wins on both.', ['fac', 'pick'], [['vol', 'pick', '✓'], ['fac', 'pick', '✓']])] });

  A('som-learning', { title: 'Time studies and the learning curve', cols: 4, rows: 2,
    nodes: [N('obs', 'Observed time', '⏱️', 0, 0), N('rat', 'Performance rating', '⭐', 1, 0), N('nt', 'Normal time', '🧮', 2, 0), N('st', 'Standard time', '📏', 3, 0, { value: '+ allowances' }),
      P('lc', 'Time per unit falls', 2, 1, 'decay'), N('n', 'Each doubling', '✖️', 1, 1, { value: '80% of before' })],
    links: [L('obs', 'rat'), L('rat', 'nt'), L('nt', 'st'), L('n', 'lc')],
    steps: [S('Time a worker doing the task over several cycles.', ['obs']), S('Adjust for pace with a rating. This gives the normal time.', ['rat', 'nt'], [['obs', 'rat', '⭐'], ['rat', 'nt', '🧮']]),
      S('Add allowances for rest and delays. This gives the standard time.', ['st'], [['nt', 'st', '📏']]),
      S('With experience, each doubling of output cuts time per unit to a fixed share, such as 80%.', ['n', 'lc'], [['n', 'lc', '📉']], { show: ['lc'] })] });

  A('som-spc', { title: 'When should you stop the line?', cols: 4, rows: 2,
    nodes: [N('proc', 'Process', '🏭', 0, 0), N('samp', 'Sample of 5', '🔬', 1, 0), P('ch', 'X-bar chart', 2, 0, 'control'), N('ok', 'Common cause', '🟢', 3, 0, { value: 'Leave it alone' }),
      N('bad', 'Special cause', '🔴', 3, 1, { value: 'Stop and fix' }), N('lim', 'Control limits', '📏', 2, 1, { value: 'Mean ± 3σ' })],
    links: [L('proc', 'samp'), L('samp', 'ch'), L('ch', 'ok'), L('ch', 'bad'), L('lim', 'ch')],
    steps: [S('Every hour, take a small sample and measure it.', ['proc', 'samp'], [['proc', 'samp', '🔬']]),
      S('Plot the sample mean on a control chart with limits at three standard deviations.', ['ch', 'lim'], [['samp', 'ch', '•'], ['lim', 'ch', '📏']]),
      S('Points inside the limits show normal, common-cause variation. Do not tamper.', ['ok'], [['ch', 'ok', '🟢']]),
      S('A point outside, or a run of points on one side, signals a special cause. Stop and fix it.', ['bad'], [['ch', 'bad', '🔴']])] });

  A('som-capability', { title: 'Is the process fit for the specification?', cols: 4, rows: 2,
    nodes: [N('spec', 'Spec limits', '📏', 0, 0, { value: 'Customer tolerance' }), P('dist', 'Process spread', 1, 0, 'bell'), N('cp', 'Cp', '↔️', 2, 0, { value: 'Spec width ÷ 6σ' }),
      N('cpk', 'Cpk', '🎯', 3, 0, { value: 'Also checks centring' }), N('dm', 'DMAIC', '🔁', 2, 1, { value: 'Define to Control' }), N('six', 'Six Sigma', '⭐', 3, 1)],
    links: [L('spec', 'dist'), L('dist', 'cp'), L('cp', 'cpk'), L('dm', 'six')],
    steps: [S('The customer sets limits. The process has its own natural spread.', ['spec', 'dist'], [['spec', 'dist', '📏']]),
      S('Cp compares the spec width with the process spread. Above 1.33 is good.', ['cp'], [['dist', 'cp', '↔️']]),
      S('Cpk also checks whether the process is centred. An off-centre process can fail despite a good Cp.', ['cpk'], [['cp', 'cpk', '🎯']], { mark: { dist: .62 } }),
      S('DMAIC improves a weak process step by step, towards Six Sigma quality.', ['dm', 'six'], [['dm', 'six', '⭐']])] });

  A('som-lean', { title: 'Pull flow with kanban', cols: 4, rows: 2,
    nodes: [N('sup', 'Supplier', '🚚', 0, 0), N('p1', 'Machining', '⚙️', 1, 0), N('p2', 'Assembly', '🔧', 2, 0), N('cus', 'Customer', '🙋', 3, 0, { kind: 'actor' }),
      N('kb', 'Kanban card', '🟨', 2, 1, { value: 'Signal to refill' }), N('waste', 'Seven wastes', '🗑️', 1, 1, { value: 'Cut waiting, stock' })],
    links: [L('sup', 'p1'), L('p1', 'p2'), L('p2', 'cus'), L('kb', 'p1', 'pull', { dash: true }), L('waste', 'p1')],
    steps: [S('Push systems build to forecast and pile up stock between steps.', ['p1', 'p2'], [['p1', 'p2', '📦']]),
      S('In pull flow, the customer\'s order starts the chain.', ['cus'], [['p2', 'cus', '📦']]),
      S('Assembly sends a kanban card back. Machining makes only what the card asks for.', ['kb', 'p1'], [['kb', 'p1', '🟨']]),
      S('Fewer cards mean less stock. Problems surface, waste is removed and lead time shrinks.', ['waste'], [['waste', 'p1', '✂️']])] });

  A('som-mrp', { title: 'Exploding a bill of materials', cols: 4, rows: 2,
    nodes: [N('mps', 'Master schedule', '📅', 0, 0, { value: '100 bikes, week 8' }), N('bike', 'Bicycle', '🚲', 1, 0), N('frame', 'Frame', '🔩', 2, 0, { value: 'Lead time 2 weeks' }),
      N('wheel', 'Wheels × 2', '⭕', 2, 1, { value: '200 needed' }), N('orders', 'Planned orders', '🗓️', 3, 0, { value: 'Offset by lead time' }), N('inv', 'On hand', '📦', 1, 1, { kind: 'store' })],
    links: [L('mps', 'bike'), L('bike', 'frame'), L('bike', 'wheel'), L('frame', 'orders'), L('inv', 'bike', 'net off')],
    steps: [S('The master schedule says how many finished bikes are due and when.', ['mps', 'bike'], [['mps', 'bike', '📅']]),
      S('The bill of materials explodes each bike into parts: one frame, two wheels.', ['frame', 'wheel'], [['bike', 'frame', '🔩'], ['bike', 'wheel', '⭕']]),
      S('Subtract stock on hand to get net requirements.', ['inv'], [['inv', 'bike', '➖']]),
      S('Release each order early by its lead time, so parts arrive just in time.', ['orders'], [['frame', 'orders', '🗓️']])] });

  A('som-schedule', { title: 'Sequencing jobs on the shop floor', cols: 4, rows: 2,
    nodes: [N('jobs', 'Waiting jobs', '📋', 0, 0), N('spt', 'SPT', '⚡', 1, 0, { value: 'Shortest first' }), N('edd', 'EDD', '📅', 1, 1, { value: 'Earliest due first' }),
      N('flow', 'Avg flow time', '⏱️', 2, 0), N('late', 'Lateness', '⏰', 2, 1), N('john', 'Johnson\'s rule', '2️⃣', 3, 0, { value: 'Two machines' })],
    links: [L('jobs', 'spt'), L('jobs', 'edd'), L('spt', 'flow'), L('edd', 'late'), L('flow', 'john')],
    steps: [S('Several jobs wait for one machine. The order changes the results.', ['jobs']),
      S('Shortest processing time first gives the lowest average flow time.', ['spt', 'flow'], [['jobs', 'spt', '⚡'], ['spt', 'flow', '⏱️']]),
      S('Earliest due date first keeps maximum lateness low.', ['edd', 'late'], [['jobs', 'edd', '📅'], ['edd', 'late', '⏰']]),
      S('For two machines in series, Johnson\'s rule finds the order that finishes soonest.', ['john'], [['flow', 'john', '2️⃣']])] });

  A('som-project', { title: 'Critical path and crashing', cols: 4, rows: 2,
    nodes: [N('a', 'A: Design', '📐', 0, 0, { value: '4 weeks' }), N('b', 'B: Build', '🏗️', 1, 0, { value: '6 weeks' }), N('c', 'C: Test', '🧪', 2, 0, { value: '3 weeks' }), N('end', 'Finish', '🏁', 3, 0),
      N('d', 'D: Train staff', '👥', 1, 1, { value: '2 weeks, slack' }), N('crash', 'Crash cheapest', '💰', 2, 1, { kind: 'note', value: 'Cost per week saved' })],
    links: [L('a', 'b'), L('b', 'c'), L('c', 'end'), L('a', 'd'), L('d', 'c'), L('crash', 'c', '', { dash: true })],
    steps: [S('Activities depend on each other. Draw them as a network.', ['a', 'b', 'c', 'd']),
      S('The longest path from start to finish is the critical path. Here A, B and C.', ['a', 'b', 'c', 'end'], [['a', 'b', '➡️'], ['b', 'c', '➡️'], ['c', 'end', '➡️']]),
      S('Activities off that path have slack. D can slip without delaying the project.', ['d'], [['a', 'd', '⏳']]),
      S('To finish sooner, crash critical activities with the lowest cost per week saved. Watch for new critical paths.', ['crash', 'c'], [['crash', 'c', '⚡']])] });

  A('som-queue', { title: 'How many counters should be open?', cols: 4, rows: 2,
    nodes: [N('arr', 'Arrivals', '🙋', 0, 0, { kind: 'actor', value: 'λ per hour' }), N('q', 'Queue', '🧍', 1, 0, { value: 'Waiting line' }), N('s', 'Servers', '🧑‍💼', 2, 0, { value: 'μ per hour each' }),
      N('out', 'Served', '✅', 3, 0), P('wq', 'Wait rises near 100%', 1, 1, 'ucurve', { min: .05 }), N('u', 'Utilisation', '📊', 2, 1, { value: 'λ ÷ (s × μ)' })],
    links: [L('arr', 'q'), L('q', 's'), L('s', 'out'), L('s', 'u'), L('u', 'wq')],
    steps: [S('Customers arrive at random, at an average rate λ.', ['arr', 'q'], [['arr', 'q', '🙋']]),
      S('Each counter serves at rate μ. Service times also vary.', ['s'], [['q', 's', '🙋'], ['s', 'out', '✅']]),
      S('Utilisation is arrivals divided by total service capacity.', ['u'], [['s', 'u', '📊']]),
      S('As utilisation nears 100%, waits explode. Add a counter when the wait cost beats the staff cost.', ['wq'], [['u', 'wq', '⏱️']], { show: ['wq'] })] });
})();
