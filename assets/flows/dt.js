/* Step-through diagrams for Digital Transformation in Systems and Operations Management. */
(function () {
  const N = (id, label, icon, c, r, o) => Object.assign({ id, label, icon, c, r }, o || {});
  const P = (id, label, c, r, gen, o) => ({ id, label, c, r, kind: 'plot', plot: Object.assign({ gen }, o || {}) });
  const L = (from, to, label, o) => Object.assign({ from, to, label }, o || {});
  const S = (say, focus, move, o) => Object.assign({ say, focus, move }, o || {});
  const A = (id, spec) => FLOW.add(id, spec);

  A('dt-m1-sorter', { title: 'Three levels of digital change', cols: 3, rows: 2,
    nodes: [N('d1', 'Digitize', '📄', 0, 0, { value: 'Paper to data' }), N('d2', 'Digitalize', '🔄', 1, 0, { value: 'Better processes' }), N('d3', 'Transform', '🚀', 2, 0, { value: 'New business model' }),
      N('e1', 'Scan job cards', '🖨️', 0, 1), N('e2', 'Auto work orders', '⚙️', 1, 1), N('e3', 'Sell uptime', '💡', 2, 1)],
    links: [L('d1', 'd2'), L('d2', 'd3'), L('d1', 'e1'), L('d2', 'e2'), L('d3', 'e3')],
    steps: [S('Digitize means turning paper and analogue records into data.', ['d1', 'e1'], [['d1', 'e1', '📄']]),
      S('Digitalize means using that data to change how work gets done.', ['d2', 'e2'], [['d1', 'd2', '🔄'], ['d2', 'e2', '⚙️']]),
      S('Transform means changing what the business sells and how it earns.', ['d3', 'e3'], [['d2', 'd3', '🚀'], ['d3', 'e3', '💡']]),
      S('Each level builds on the one before. Many projects called transformation are really digitization.', ['d1', 'd2', 'd3'])] });

  A('dt-m1-maturity', { title: 'Diagnosing digital maturity', cols: 4, rows: 2,
    nodes: [N('s', 'Strategy', '🧭', 0, 0), N('p', 'People', '👥', 0, 1), N('pr', 'Processes', '🔄', 1, 0), N('t', 'Technology', '💻', 1, 1), N('d', 'Data', '🗄️', 2, 1),
      P('rad', 'Scores by dimension', 2, 0, 'bars', { data: [3, 2, 4, 2, 1, 3] }), N('move', 'First moves', '🎯', 3, 0, { kind: 'decision', value: 'Fix the weakest' })],
    links: [L('pr', 'rad'), L('d', 'rad'), L('rad', 'move')],
    steps: [S('Score the plant on each dimension, from 1 (basic) to 5 (leading).', ['s', 'p', 'pr', 't', 'd']),
      S('The scores form a profile. Uneven profiles are common.', ['rad'], [['pr', 'rad', '📊'], ['d', 'rad', '📊']], { show: ['rad'] }),
      S('Strong technology with weak data or weak skills rarely pays off.', ['t', 'd', 'p']),
      S('Start with moves that lift the weakest dimension that blocks the rest.', ['move'], [['rad', 'move', '🎯']])] });

  A('dt-m1-servitize', { title: 'From selling pumps to selling uptime', cols: 4, rows: 2,
    nodes: [N('sell', 'Sell a pump', '🛠️', 0, 0, { value: 'One-time revenue' }), N('iot', 'Add sensors', '📡', 1, 0), N('svc', 'Pump as a service', '🔁', 2, 0, { value: 'Monthly fee' }),
      N('cus', 'Customer', '🏭', 3, 0, { kind: 'actor', value: 'Pays for uptime' }), N('risk', 'Who holds risk?', '⚖️', 2, 1, { kind: 'note', value: 'You now fix failures' }), P('cash', 'Steady income', 3, 1, 'rise')],
    links: [L('sell', 'iot'), L('iot', 'svc'), L('svc', 'cus'), L('svc', 'risk'), L('cus', 'cash')],
    steps: [S('Traditionally you sell a pump once and the customer bears breakdown risk.', ['sell']),
      S('Sensors let you watch every pump in the field.', ['iot'], [['sell', 'iot', '📡']]),
      S('Now you can charge a monthly fee for guaranteed uptime instead.', ['svc', 'cus'], [['iot', 'svc', '🔁'], ['svc', 'cus', '💧']]),
      S('Revenue becomes steady, but you carry the failure risk. Price must cover it.', ['risk', 'cash'], [['svc', 'risk', '⚖️'], ['cus', 'cash', '💰']], { show: ['cash'] })] });

  A('dt-m2-oee', { title: 'Where OEE losses hide', cols: 4, rows: 2,
    nodes: [N('av', 'Availability', '⏸️', 0, 0, { value: 'Breakdowns, setups' }), N('pf', 'Performance', '🐢', 1, 0, { value: 'Slow cycles' }), N('ql', 'Quality', '❌', 2, 0, { value: 'Scrap, rework' }),
      N('oee', 'OEE', '📊', 3, 0, { kind: 'decision', value: 'A × P × Q' }), N('iot', 'IoT sensors', '📡', 1, 1, { value: 'Find hidden losses' })],
    links: [L('av', 'pf'), L('pf', 'ql'), L('ql', 'oee'), L('iot', 'pf')],
    steps: [S('OEE multiplies three rates: availability, performance and quality.', ['av', 'pf', 'ql', 'oee'], [['av', 'pf', '×'], ['pf', 'ql', '×'], ['ql', 'oee', '=']]),
      S('90% × 90% × 90% gives only 73%. Small losses multiply.', ['oee'], null, { set: { oee: '90³ = 73%' } }),
      S('Manual logs miss short stops and slow cycles. Sensors catch them.', ['iot'], [['iot', 'pf', '📡']]),
      S('Attack the biggest loss first. It is often performance, hidden from view.', ['pf'])] });

  A('dt-m2-pdm', { title: 'Repair now or run on?', cols: 4, rows: 2,
    nodes: [N('sen', 'Vibration sensor', '📡', 0, 0), P('sig', 'Signal trend', 1, 0, 'rise'), N('th', 'Alert threshold', '🚨', 2, 0, { kind: 'decision' }),
      N('fix', 'Planned repair', '🔧', 3, 0, { value: 'Cheap, scheduled' }), N('fail', 'Breakdown', '💥', 3, 1, { kind: 'note', value: 'Costly, unplanned' }), N('fa', 'False alarms', '🔕', 2, 1)],
    links: [L('sen', 'sig'), L('sig', 'th'), L('th', 'fix'), L('th', 'fail', 'too late'), L('th', 'fa', 'too early')],
    steps: [S('Sensors stream vibration and temperature from the machine.', ['sen', 'sig'], [['sen', 'sig', '〰️']]),
      S('As a bearing wears, the signal drifts upward.', ['sig'], null, { mark: { sig: .6 } }),
      S('Set a threshold that triggers a planned repair before failure.', ['th', 'fix'], [['sig', 'th', '🚨'], ['th', 'fix', '🔧']]),
      S('Too low means false alarms and wasted repairs. Too high means breakdowns. Balance the two costs.', ['fa', 'fail'], [['th', 'fa', '🔕'], ['th', 'fail', '💥']])] });

  A('dt-m2-twin', { title: 'Test changes on the digital twin first', cols: 4, rows: 2,
    nodes: [N('floor', 'Real line', '🏭', 0, 0), N('data', 'Live data', '📡', 1, 0), N('twin', 'Digital twin', '🖥️', 2, 0, { value: 'Virtual copy' }), N('what', 'What-if change', '🧪', 2, 1, { value: 'Add a robot?' }),
      N('res', 'Predicted result', '📈', 3, 0), N('go', 'Apply if better', '✅', 1, 1, { kind: 'decision' })],
    links: [L('floor', 'data'), L('data', 'twin'), L('what', 'twin'), L('twin', 'res'), L('go', 'floor', 'roll out', { dash: true })],
    steps: [S('Sensors feed live data from the real line.', ['floor', 'data'], [['floor', 'data', '📡']]),
      S('The twin is a virtual copy that behaves like the line.', ['twin'], [['data', 'twin', '🔁']]),
      S('Try a change on the twin first: a new robot, a new sequence, a new shift.', ['what'], [['what', 'twin', '🧪']]),
      S('If the predicted result beats today, roll it out. If not, nothing real was disrupted.', ['res', 'go'], [['twin', 'res', '📈'], ['go', 'floor', '✅']])] });

  A('dt-m2-ai', { title: 'Is the AI forecast really better?', cols: 4, rows: 2,
    nodes: [N('hist', 'History', '📒', 0, 0), N('naive', 'Naive forecast', '📎', 1, 0, { value: 'Last week again' }), N('ai', 'Learning model', '🤖', 1, 1, { value: 'Uses many signals' }),
      N('test', 'Hold-out test', '🧪', 2, 0, { value: 'Unseen weeks' }), N('err', 'Compare errors', '📏', 3, 0, { kind: 'decision' })],
    links: [L('hist', 'naive'), L('hist', 'ai'), L('naive', 'test'), L('ai', 'test'), L('test', 'err')],
    steps: [S('Start with a simple benchmark: next week equals last week.', ['naive'], [['hist', 'naive', '📎']]),
      S('Train a learning model on the same history plus extra signals.', ['ai'], [['hist', 'ai', '🤖']]),
      S('Test both on weeks the model has never seen.', ['test'], [['naive', 'test', '🧪'], ['ai', 'test', '🧪']]),
      S('Adopt the model only if it clearly beats the naive forecast on new data.', ['err'], [['test', 'err', '📏']])] });

  A('dt-m3-portfolio', { title: 'Funding projects within a budget', cols: 4, rows: 2,
    nodes: [N('p1', 'Quick win', '⚡', 0, 0, { value: 'Low cost, fast value' }), N('p2', 'Big bet', '🚀', 0, 1, { value: 'High cost, high value' }), N('p3', 'Foundation', '🧱', 1, 1, { value: 'Enables others' }),
      N('bud', 'Fixed budget', '💰', 1, 0, { kind: 'store' }), N('rank', 'Value per rupee', '📊', 2, 0), N('port', 'Funded portfolio', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('p1', 'bud'), L('bud', 'rank'), L('p2', 'p3', 'needs'), L('p3', 'rank'), L('rank', 'port')],
    steps: [S('You have more good ideas than money.', ['p1', 'p2', 'p3', 'bud']), S('Rank projects by value per rupee, not by excitement.', ['rank'], [['bud', 'rank', '📊']]),
      S('Some projects need a foundation first, like clean data for AI.', ['p2', 'p3'], [['p2', 'p3', '🔗']]),
      S('Fund the best mix that fits the budget and respects dependencies.', ['port'], [['p3', 'rank', '🧱'], ['rank', 'port', '✓']])] });

  A('dt-m3-roadmap', { title: 'Sequencing a three-year roadmap', cols: 4, rows: 2,
    nodes: [N('y1', 'Year 1', '1️⃣', 0, 0, { value: 'Data and connectivity' }), N('y2', 'Year 2', '2️⃣', 1, 0, { value: 'Analytics, MES' }), N('y3', 'Year 3', '3️⃣', 2, 0, { value: 'AI and twins' }),
      N('val', 'Value delivered', '📈', 3, 0), N('dep', 'Dependencies', '🔗', 1, 1, { kind: 'note', value: 'AI needs clean data' }), N('cash', 'Budget per year', '💰', 2, 1)],
    links: [L('y1', 'y2'), L('y2', 'y3'), L('y3', 'val'), L('dep', 'y2'), L('cash', 'y3')],
    steps: [S('Year 1 lays foundations: connect machines and clean the data.', ['y1']), S('Year 2 builds on them with analytics and shop-floor systems.', ['y2'], [['y1', 'y2', '➡️']]),
      S('Year 3 adds AI and digital twins, which need the earlier layers.', ['y3', 'dep'], [['y2', 'y3', '➡️'], ['dep', 'y2', '🔗']]),
      S('Respect dependencies and yearly budgets, and value grows each year.', ['val', 'cash'], [['y3', 'val', '📈'], ['cash', 'y3', '💰']])] });

  A('dt-m3-adoption', { title: 'Who actually uses the new system?', cols: 4, rows: 2,
    nodes: [N('tr', 'Training', '🎓', 0, 0), N('ch', 'Champions', '⭐', 0, 1, { value: 'Peers who help' }), N('go', 'Go-live timing', '📅', 1, 1, { value: 'Avoid peak season' }),
      N('users', 'Users', '👥', 1, 0), P('s', 'Adoption S-curve', 2, 0, 'scurve'), N('val', 'Benefits', '💰', 3, 0)],
    links: [L('tr', 'users'), L('ch', 'go'), L('go', 'users'), L('users', 's'), L('s', 'val')],
    steps: [S('A new system pays only when people use it.', ['users']), S('Training and local champions help early users succeed.', ['tr', 'ch'], [['tr', 'users', '🎓']]),
      S('A badly timed go-live, during peak season, stalls adoption.', ['go'], [['ch', 'go', '📅'], ['go', 'users', '👥']]),
      S('Adoption follows an S-curve. Benefits arrive as the curve climbs.', ['s', 'val'], [['users', 's', '📈'], ['s', 'val', '💰']], { show: ['s'] })] });

  A('dt-m4-cyber', { title: 'Responding to a ransomware alert', cols: 4, rows: 2,
    nodes: [N('alert', '2 am alert', '🚨', 0, 0, { kind: 'note' }), N('iso', 'Isolate', '✂️', 1, 0, { value: 'Cut infected network' }), N('ass', 'Assess', '🔍', 2, 0, { value: 'What is hit?' }),
      N('rest', 'Restore', '💾', 3, 0, { value: 'Clean backups' }), N('tell', 'Communicate', '📢', 2, 1, { value: 'Staff, customers' }), N('learn', 'Learn', '📘', 3, 1)],
    links: [L('alert', 'iso'), L('iso', 'ass'), L('ass', 'rest'), L('ass', 'tell'), L('rest', 'learn')],
    steps: [S('An alert shows files being encrypted on plant computers.', ['alert']), S('First, isolate infected systems so the attack cannot spread to the line.', ['iso'], [['alert', 'iso', '✂️']]),
      S('Assess what is affected before deciding to shut down or keep running.', ['ass'], [['iso', 'ass', '🔍']]),
      S('Restore from clean, offline backups and tell people honestly what happened.', ['rest', 'tell'], [['ass', 'rest', '💾'], ['ass', 'tell', '📢']]),
      S('Afterwards, fix the gap that let the attack in.', ['learn'], [['rest', 'learn', '📘']])] });

  A('dt-m4-data', { title: 'Clean master data before go-live', cols: 4, rows: 2,
    nodes: [N('raw', 'Legacy data', '🗃️', 0, 0, { value: 'Duplicates, gaps' }), N('dup', 'Remove duplicates', '🧹', 1, 0), N('fill', 'Fill gaps', '✏️', 2, 0), N('std', 'Standardise', '📐', 3, 0, { value: 'Units, codes' }),
      N('erp', 'New system', '💻', 3, 1, { value: 'Works first time' }), N('gig', 'Garbage in', '🗑️', 1, 1, { kind: 'note', value: 'Garbage out' })],
    links: [L('raw', 'dup'), L('dup', 'fill'), L('fill', 'std'), L('std', 'erp'), L('raw', 'gig', 'skip cleaning', { dash: true })],
    steps: [S('Old records hold duplicate parts, missing fields and mixed units.', ['raw']),
      S('Load them as they are and the new system gives wrong answers. Garbage in, garbage out.', ['gig'], [['raw', 'gig', '🗑️']]),
      S('Remove duplicates, fill missing fields and standardise codes and units.', ['dup', 'fill', 'std'], [['raw', 'dup', '🧹'], ['dup', 'fill', '✏️'], ['fill', 'std', '📐']]),
      S('Clean data lets the new system work from day one.', ['erp'], [['std', 'erp', '✅']])] });

  A('dt-m4-legacy', { title: 'Connecting old machines without stopping', cols: 4, rows: 2,
    nodes: [N('old', 'Old machines', '🏭', 0, 0, { value: 'No network' }), N('gw', 'IoT gateway', '📦', 1, 0, { value: 'Reads signals' }), N('mw', 'Middleware', '🔌', 2, 0, { value: 'Translates data' }),
      N('erp', 'ERP', '💻', 3, 0), N('pilot', 'Pilot one line', '🧪', 1, 1, { value: 'Then scale' }), N('run', 'Plant keeps running', '✅', 2, 1)],
    links: [L('old', 'gw'), L('gw', 'mw'), L('mw', 'erp'), L('pilot', 'run')],
    steps: [S('Old machines work well but cannot talk to modern systems.', ['old']), S('Add a gateway that reads their signals without replacing them.', ['gw'], [['old', 'gw', '📡']]),
      S('Middleware translates machine data into what the ERP understands.', ['mw', 'erp'], [['gw', 'mw', '🔌'], ['mw', 'erp', '💻']]),
      S('Pilot on one line, then scale. The plant never stops.', ['pilot', 'run'], [['pilot', 'run', '✅']])] });

  A('dt-m4-reskill', { title: 'Closing the skills gap on a budget', cols: 4, rows: 2,
    nodes: [N('now', 'Skills today', '👥', 0, 0), N('need', 'Skills needed', '🎯', 0, 1), N('gap', 'Skills gap', '📉', 1, 0, { kind: 'note' }),
      N('opt', 'Training options', '🎓', 2, 0, { value: 'Cost per person' }), N('bud', 'Fixed budget', '💰', 2, 1, { kind: 'store' }), N('plan', 'Reskilling plan', '✅', 3, 0, { kind: 'decision' })],
    links: [L('now', 'gap'), L('need', 'gap'), L('gap', 'opt'), L('bud', 'opt'), L('opt', 'plan')],
    steps: [S('Compare the skills you have with the skills new systems need.', ['now', 'need', 'gap'], [['now', 'gap', '👥'], ['need', 'gap', '🎯']]),
      S('Each training option closes part of the gap at a cost per person.', ['opt'], [['gap', 'opt', '🎓']]),
      S('The budget is fixed, so pick the options with the most gap closed per rupee.', ['bud'], [['bud', 'opt', '💰']]),
      S('Prioritise roles where the gap blocks the most value.', ['plan'], [['opt', 'plan', '✓']])] });

  A('dt-m5-scenario', { title: 'Three futures for Industry 5.0', cols: 4, rows: 2,
    nodes: [N('now', 'Today\'s plant', '🏭', 0, 0), N('auto', 'Autonomous chain', '🤖', 1, 0, { value: 'Machines decide' }), N('human', 'Human in the loop', '🧑‍🔧', 1, 1, { value: 'People supervise AI' }),
      N('green', 'Green factory', '🌱', 2, 1, { value: 'Net zero' }), N('tests', 'Stress tests', '🧪', 2, 0), N('robust', 'Robust strategy', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('now', 'auto'), L('now', 'human'), L('human', 'green'), L('auto', 'tests'), L('green', 'tests'), L('tests', 'robust')],
    steps: [S('Scenarios are not forecasts. They are different futures that could happen.', ['now']),
      S('In one, AI agents run the chain. In another, people supervise every key decision.', ['auto', 'human'], [['now', 'auto', '🤖'], ['now', 'human', '🧑‍🔧']]),
      S('In a third, carbon limits reshape everything.', ['green'], [['human', 'green', '🌱']]),
      S('Test your strategy against each. Choose moves that work in all three.', ['tests', 'robust'], [['auto', 'tests', '🧪'], ['green', 'tests', '🧪'], ['tests', 'robust', '🎯']])] });

  A('dt-m5-agent', { title: 'Which calls can an AI agent take?', cols: 4, rows: 2,
    nodes: [N('call', 'Control-room call', '📞', 0, 0), N('risk', 'Impact if wrong', '⚠️', 1, 0), N('rev', 'Easy to reverse?', '↩️', 1, 1),
      N('ai', 'AI decides', '🤖', 2, 0, { value: 'Low stakes' }), N('hum', 'Human decides', '🧑‍💼', 2, 1, { value: 'High stakes' }), N('log', 'Audit trail', '📜', 3, 0)],
    links: [L('call', 'risk'), L('call', 'rev'), L('risk', 'ai'), L('rev', 'hum'), L('ai', 'log')],
    steps: [S('Each decision in the control room carries a different risk.', ['call']), S('Ask two questions: how bad is a wrong call, and can it be undone?', ['risk', 'rev'], [['call', 'risk', '⚠️'], ['call', 'rev', '↩️']]),
      S('Low-impact, reversible calls can go to the AI agent.', ['ai'], [['risk', 'ai', '🤖']]),
      S('High-impact or irreversible calls stay with people. Log every AI decision for review.', ['hum', 'log'], [['rev', 'hum', '🧑‍💼'], ['ai', 'log', '📜']])] });
})();
