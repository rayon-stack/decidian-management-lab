/* Step-through diagrams for Business Statistics. */
(function () {
  const N = (id, label, icon, c, r, o) => Object.assign({ id, label, icon, c, r }, o || {});
  const P = (id, label, c, r, gen, o) => ({ id, label, c, r, kind: 'plot', plot: Object.assign({ gen }, o || {}) });
  const L = (from, to, label, o) => Object.assign({ from, to, label }, o || {});
  const S = (say, focus, move, o) => Object.assign({ say, focus, move }, o || {});
  const A = (id, spec) => FLOW.add(id, spec);

  A('bs-describe', { title: 'Which number should set the promise?', cols: 4, rows: 2,
    nodes: [N('data', 'Delivery times', '🚚', 0, 0, { value: 'A few very late' }), P('skew', 'Right-skewed data', 1, 0, 'decay'), N('mean', 'Mean', '➗', 2, 0, { value: 'Pulled by outliers' }),
      N('med', 'Median', '⏸️', 2, 1, { value: 'Typical order' }), N('p90', '90th percentile', '🎯', 3, 0, { kind: 'decision', value: '9 in 10 on time' })],
    links: [L('data', 'skew'), L('skew', 'mean'), L('skew', 'med'), L('mean', 'p90')],
    steps: [S('Most deliveries arrive fast, but a few take very long. The data is skewed.', ['data', 'skew'], [['data', 'skew', '📦']], { show: ['skew'] }),
      S('The mean is pulled up by the few late orders.', ['mean'], [['skew', 'mean', '➗']]),
      S('The median shows the typical order, but half the orders are slower.', ['med'], [['skew', 'med', '⏸️']]),
      S('To promise a time customers can trust, use a high percentile such as the 90th.', ['p90'], [['mean', 'p90', '🎯']], { mark: { skew: .6 } })] });

  A('bs-bayes', { title: 'Reading a positive test correctly', cols: 4, rows: 2,
    nodes: [N('pop', '1,000 people', '👥', 0, 0), N('sick', '10 have it', '🤒', 1, 0, { value: 'Base rate 1%' }), N('well', '990 do not', '🙂', 1, 1),
      N('tp', '9 test positive', '✅', 2, 0, { value: 'True positives' }), N('fp', '50 test positive', '⚠️', 2, 1, { value: 'False positives' }), N('post', 'Chance if positive', '🎯', 3, 0, { kind: 'decision', value: '9 of 59, about 15%' })],
    links: [L('pop', 'sick'), L('pop', 'well'), L('sick', 'tp'), L('well', 'fp'), L('tp', 'post'), L('fp', 'post')],
    steps: [S('Picture 1,000 people. Only 1% actually have the condition.', ['pop', 'sick', 'well'], [['pop', 'sick', '🤒'], ['pop', 'well', '🙂']]),
      S('The test catches 90% of true cases: 9 people.', ['tp'], [['sick', 'tp', '✅']]),
      S('It also wrongly flags 5% of healthy people: about 50.', ['fp'], [['well', 'fp', '⚠️']]),
      S('Of 59 positives, only 9 are real. A positive result means about a 15% chance. Base rates matter.', ['post'], [['tp', 'post', '✅'], ['fp', 'post', '⚠️']])] });

  A('bs-discrete', { title: 'Stocking spares for random failures', cols: 4, rows: 2,
    nodes: [N('fail', 'Random failures', '⚙️', 0, 0, { value: 'Average 3 a month' }), P('pois', 'Poisson chances', 1, 0, 'bars', { data: [5, 15, 22, 22, 17, 10, 5, 2] }), N('cr', 'Critical ratio', '⚖️', 2, 0, { value: 'Shortage vs holding' }),
      N('cum', 'Cumulative chance', '📈', 2, 1), N('stock', 'Spares to stock', '📦', 3, 0, { kind: 'decision' })],
    links: [L('fail', 'pois'), L('pois', 'cum'), L('cr', 'stock'), L('cum', 'stock')],
    steps: [S('Parts fail at random, about 3 a month on average.', ['fail']),
      S('The Poisson distribution gives the chance of 0, 1, 2 or more failures.', ['pois'], [['fail', 'pois', '📊']], { show: ['pois'] }),
      S('The critical ratio compares the cost of running short with the cost of holding a spare.', ['cr']),
      S('Stock the smallest number whose cumulative chance reaches that ratio.', ['stock', 'cum'], [['pois', 'cum', '📈'], ['cum', 'stock', '📦'], ['cr', 'stock', '⚖️']])] });

  A('bs-normal', { title: 'Setting a filling machine', cols: 4, rows: 2,
    nodes: [N('dec', 'Declared 500 g', '🏷️', 0, 0), P('bell', 'Fill weights', 1, 0, 'bell'), N('under', 'Underfilled packs', '⚠️', 2, 0, { value: 'Legal risk' }),
      N('give', 'Giveaway', '🎁', 2, 1, { value: 'Free product' }), N('z', 'Target = 500 + zσ', '📐', 3, 0, { kind: 'decision' })],
    links: [L('dec', 'bell'), L('bell', 'under'), L('bell', 'give'), L('under', 'z')],
    steps: [S('Fill weights vary around the machine setting in a normal curve.', ['bell'], [['dec', 'bell', '⚖️']], { show: ['bell'] }),
      S('Set it at exactly 500 g and half the packs are underweight.', ['under'], [['bell', 'under', '⚠️']], { mark: { bell: .5 } }),
      S('Set it too high and you give product away on every pack.', ['give'], [['bell', 'give', '🎁']], { mark: { bell: .8 } }),
      S('Set the mean a few standard deviations above 500 g. Cutting variation lets you lower it.', ['z'], [['under', 'z', '📐']], { mark: { bell: .65 } })] });

  A('bs-ci', { title: 'A confidence interval for a warranty reserve', cols: 4, rows: 2,
    nodes: [N('samp', 'Small sample', '🔬', 0, 0, { value: 'n = 15 claims' }), N('mean', 'Sample mean', '➗', 1, 0), N('t', 't value', '📏', 1, 1, { value: 'Wider for small n' }),
      P('ci', 'Range for the true mean', 2, 0, 'bell'), N('res', 'Reserve at upper bound', '🛡️', 3, 0, { kind: 'decision' })],
    links: [L('samp', 'mean'), L('mean', 'ci'), L('t', 'ci'), L('ci', 'res')],
    steps: [S('You have only a small sample of warranty costs.', ['samp']), S('The sample mean is a guess. The true mean could be higher or lower.', ['mean'], [['samp', 'mean', '➗']]),
      S('With a small sample, use the t value. It gives a wider, safer range.', ['t', 'ci'], [['t', 'ci', '📏'], ['mean', 'ci', '📏']], { show: ['ci'] }),
      S('Set the reserve near the upper bound so the company is rarely caught short.', ['res'], [['ci', 'res', '🛡️']], { mark: { ci: .75 } })] });

  A('bs-sample', { title: 'How big should the survey be?', cols: 4, rows: 2,
    nodes: [N('moe', 'Margin of error', '↔️', 0, 0, { value: 'Accuracy wanted' }), N('conf', 'Confidence', '🎯', 0, 1, { value: '95% common' }), N('n', 'Sample size', '👥', 1, 0, { value: 'n ∝ 1/E²' }),
      P('cost', 'Cost rises fast', 2, 0, 'rise'), N('pick', 'Best size', '⚖️', 3, 0, { kind: 'decision' })],
    links: [L('moe', 'n'), L('conf', 'n'), L('n', 'cost'), L('cost', 'pick')],
    steps: [S('Decide how accurate the survey must be, and how confident you want to be.', ['moe', 'conf']),
      S('Halving the margin of error needs four times the sample.', ['n'], [['moe', 'n', '👥'], ['conf', 'n', '👥']]),
      S('Each extra respondent costs money, so cost climbs steeply.', ['cost'], [['n', 'cost', '💰']], { show: ['cost'] }),
      S('Pick the size where better accuracy is still worth its cost.', ['pick'], [['cost', 'pick', '⚖️']])] });

  A('bs-test', { title: 'Choosing alpha when both errors cost money', cols: 4, rows: 2,
    nodes: [N('h0', 'Null hypothesis', '0️⃣', 0, 0, { value: 'No change' }), N('data', 'Sample evidence', '🔬', 1, 0), N('p', 'p-value', '📉', 2, 0),
      N('t1', 'Type I error', '🚫', 2, 1, { value: 'False alarm' }), N('t2', 'Type II error', '🙈', 1, 1, { value: 'Missed effect' }), N('dec', 'Reject or not', '⚖️', 3, 0, { kind: 'decision', value: 'Compare with α' })],
    links: [L('h0', 'data'), L('data', 'p'), L('p', 'dec'), L('p', 't1'), L('t2', 't1', 'trade-off', { dash: true })],
    steps: [S('Start by assuming nothing has changed. That is the null hypothesis.', ['h0']),
      S('Collect data and compute the p-value: how surprising the data is if nothing changed.', ['data', 'p'], [['h0', 'data', '🔬'], ['data', 'p', '📉']]),
      S('Reject the null if p is below alpha.', ['dec'], [['p', 'dec', '⚖️']]),
      S('A small alpha means fewer false alarms but more missed effects. Set it by which error costs more.', ['t1', 't2'], [['t2', 't1', '↔️']])] });

  A('bs-abtest', { title: 'Running an honest A/B test', cols: 4, rows: 2,
    nodes: [N('users', 'Visitors', '👥', 0, 0), N('a', 'Version A', '🅰️', 1, 0), N('b', 'Version B', '🅱️', 1, 1), N('size', 'Fix sample size first', '📏', 2, 0),
      N('peek', 'Peeking early', '👀', 2, 1, { kind: 'note', value: 'False winners' }), N('res', 'Decide once', '✅', 3, 0, { kind: 'decision' })],
    links: [L('users', 'a'), L('users', 'b'), L('a', 'size'), L('b', 'peek'), L('size', 'res')],
    steps: [S('Split visitors at random between two versions of a page.', ['users', 'a', 'b'], [['users', 'a', '👤'], ['users', 'b', '👤']]),
      S('Before starting, decide how many visitors you need to detect a real difference.', ['size'], [['a', 'size', '📏']]),
      S('Checking results daily and stopping at the first good day finds false winners.', ['peek'], [['b', 'peek', '👀']]),
      S('Run to the planned size, then decide once.', ['res'], [['size', 'res', '✅']])] });

  A('bs-chisq', { title: 'Spotting suspicious numbers with Benford\'s law', cols: 4, rows: 2,
    nodes: [N('data', 'Branch expenses', '🧾', 0, 0), N('first', 'First digits', '1️⃣', 1, 0), P('ben', 'Expected digit pattern', 2, 0, 'bars', { data: [30, 18, 12, 10, 8, 7, 6, 5, 4] }),
      N('chi', 'Chi-square test', '🧮', 2, 1, { value: 'Observed vs expected' }), N('audit', 'Audit this branch', '🔍', 3, 0, { kind: 'decision' })],
    links: [L('data', 'first'), L('first', 'ben'), L('first', 'chi'), L('chi', 'audit')],
    steps: [S('Take the first digit of every expense amount.', ['data', 'first'], [['data', 'first', '1️⃣']]),
      S('In natural data, 1 leads about 30% of the time and 9 under 5%. That is Benford\'s law.', ['ben'], [['first', 'ben', '📊']], { show: ['ben'] }),
      S('A chi-square test compares each branch\'s digits with the expected pattern.', ['chi'], [['first', 'chi', '🧮']]),
      S('A big gap is a reason to look closer, not proof of fraud. Audit the worst branches first.', ['audit'], [['chi', 'audit', '🔍']])] });

  A('bs-anova', { title: 'Is any shelf layout really better?', cols: 4, rows: 2,
    nodes: [N('l1', 'Layout A', '🅰️', 0, 0), N('l2', 'Layout B', '🅱️', 0, 1), N('btw', 'Between groups', '↕️', 1, 0, { value: 'Layout differences' }), N('wit', 'Within groups', '〰️', 1, 1, { value: 'Store noise' }),
      N('f', 'F ratio', '➗', 2, 0, { value: 'Between ÷ within' }), N('roll', 'Roll out winner', '🏆', 3, 0, { kind: 'decision' })],
    links: [L('l1', 'btw'), L('l2', 'wit'), L('btw', 'f'), L('wit', 'f'), L('f', 'roll')],
    steps: [S('Four layouts were tried in several stores each. Sales differ.', ['l1', 'l2']),
      S('Some difference comes from the layouts. Some is just store-to-store noise.', ['btw', 'wit'], [['l1', 'btw', '↕️'], ['l2', 'wit', '〰️']]),
      S('ANOVA compares the two with the F ratio.', ['f'], [['btw', 'f', '➗'], ['wit', 'f', '➗']]),
      S('Only a large F means a real winner. Then roll it out.', ['roll'], [['f', 'roll', '🏆']])] });

  A('bs-corr', { title: 'Correlation is not causation', cols: 3, rows: 2,
    nodes: [N('ads', 'Ad spend', '📣', 0, 0), N('sales', 'Sales', '💰', 2, 0), N('conf', 'Festival season', '🎉', 1, 1, { kind: 'note', value: 'Hidden driver' }), N('test', 'Controlled test', '🧪', 1, 0, { kind: 'decision' })],
    links: [L('ads', 'test', 'looks linked'), L('test', 'sales'), L('conf', 'ads'), L('conf', 'sales')],
    steps: [S('Ad spend and sales rise together. It looks like ads drive sales.', ['ads', 'sales'], [['ads', 'test', '📈'], ['test', 'sales', '📈']]),
      S('But both rise in festival season. That hidden driver is a confounder.', ['conf'], [['conf', 'ads', '🎉'], ['conf', 'sales', '🎉']]),
      S('Before spending more, test it: vary ads in some regions and hold others steady.', ['test']),
      S('Only a controlled test shows whether ads truly cause extra sales.', ['test', 'sales'], [['test', 'sales', '✅']])] });

  A('bs-regress', { title: 'From a demand line to the best price', cols: 4, rows: 2,
    nodes: [N('data', 'Price and sales data', '📒', 0, 0), P('fit', 'Fitted demand line', 1, 0, 'decay'), N('el', 'Elasticity', '↔️', 2, 0, { value: '% change in sales' }),
      P('prof', 'Profit by price', 2, 1, 'ucurve', { min: .5 }), N('best', 'Best price', '🎯', 3, 0, { kind: 'decision' })],
    links: [L('data', 'fit'), L('fit', 'el'), L('fit', 'prof'), L('el', 'best'), L('prof', 'best')],
    steps: [S('Collect past prices and the sales at each price.', ['data']), S('Fit a regression line. Sales fall as price rises.', ['fit'], [['data', 'fit', '📈']], { show: ['fit'] }),
      S('The slope gives elasticity: how strongly sales react to price.', ['el'], [['fit', 'el', '↔️']]),
      S('Combine demand with unit cost to find the price that maximises profit, not sales.', ['prof', 'best'], [['fit', 'prof', '💰'], ['prof', 'best', '🎯']], { show: ['prof'] })] });

  A('bs-multireg', { title: 'Building a model that predicts new data', cols: 4, rows: 2,
    nodes: [N('vars', 'Candidate variables', '🧩', 0, 0, { value: 'Age, km, brand' }), N('train', 'Training data', '📘', 1, 0), N('model', 'Regression model', '🧮', 2, 0),
      N('test', 'New cars test', '🧪', 2, 1), N('over', 'Too many variables', '⚠️', 1, 1, { kind: 'note', value: 'Overfits' }), N('keep', 'Keep what predicts', '✅', 3, 0, { kind: 'decision' })],
    links: [L('vars', 'train'), L('train', 'model'), L('model', 'test'), L('over', 'test'), L('test', 'keep', '', { bend: -20 })],
    steps: [S('Many variables could explain used-car prices.', ['vars']), S('Fit the model on training data.', ['train', 'model'], [['vars', 'train', '📘'], ['train', 'model', '🧮']]),
      S('Adding every variable fits old data well but predicts new data badly.', ['over'], [['over', 'test', '⚠️']]),
      S('Judge variables by how well the model predicts cars it has not seen.', ['test', 'keep'], [['model', 'test', '🧪'], ['test', 'keep', '✅']])] });

  A('bs-logistic', { title: 'Scoring loans and setting a cut-off', cols: 4, rows: 2,
    nodes: [N('app', 'Applicant data', '📄', 0, 0), N('score', 'Logistic model', '🧮', 1, 0), P('prob', 'Chance of default', 2, 0, 'scurve'),
      N('cut', 'Cut-off', '✂️', 3, 0, { kind: 'decision' }), N('loss', 'Bad loans cost', '💸', 2, 1), N('lost', 'Good customers lost', '🚪', 3, 1)],
    links: [L('app', 'score'), L('score', 'prob'), L('prob', 'cut'), L('cut', 'lost'), L('loss', 'cut', '', { bend: 0 })],
    steps: [S('Feed each applicant\'s income, history and loan size into the model.', ['app', 'score'], [['app', 'score', '📄']]),
      S('Logistic regression turns the score into a probability of default, between 0 and 1.', ['prob'], [['score', 'prob', '📈']], { show: ['prob'] }),
      S('Approve applicants below a cut-off probability.', ['cut'], [['prob', 'cut', '✂️']], { mark: { prob: .4 } }),
      S('A strict cut-off avoids bad loans but turns away good customers. Set it to maximise profit.', ['loss', 'lost'], [['loss', 'cut', '💸'], ['cut', 'lost', '🚪']])] });
})();
