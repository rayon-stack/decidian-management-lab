// @page or-game or/two-player-game-theory Two-Player Game Theory
(function () {
  const OURS = ['Deep discounts', 'Celebrity ad campaign', 'Faster delivery promise'];
  const THEIRS = ['Deep discounts', 'Celebrity ads', 'Loyalty points'];
  const controls = [
    { id: 'p1', label: 'Share of weeks we run: ' + OURS[0] + ' (%)', min: 0, max: 100, step: 5, value: 100, grid: 21 },
    { id: 'p2', label: 'Share of weeks we run: ' + OURS[1] + ' (%)', min: 0, max: 100, step: 5, value: 0, grid: 21 }];
  function model(v, c) {
    const p = [v.p1 / 100, v.p2 / 100, 1 - v.p1 / 100 - v.p2 / 100];
    const valid = p[2] >= -1e-9;
    const vsCol = THEIRS.map((_, j) => p.reduce((a, x, i) => a + x * c.A[i][j], 0));
    const worst = Math.min(...vsCol), wj = vsCol.indexOf(worst);
    // saddle point check
    const rowMin = c.A.map(r => Math.min(...r)), colMax = THEIRS.map((_, j) => Math.max(...c.A.map(r => r[j])));
    const maximin = Math.max(...rowMin), minimax = Math.min(...colMax);
    return { metric: valid ? worst : -99, valid,
      kpis: [['Guaranteed share gain (points)', valid ? worst.toFixed(2) : 'not valid'], ['Our mix', OURS.map((o, i) => o.split(' ')[0] + ' ' + Math.round(Math.max(0, p[i]) * 100) + '%').join(', ')], ['Rival\'s best reply', THEIRS[wj]], ['Saddle point?', maximin === minimax ? 'Yes: value ' + maximin : 'No (maximin ' + maximin + ', minimax ' + minimax + '): mix strategies']],
      chart: { type: 'bar', labels: THEIRS, y: 'Our expected gain (share points)', series: [{ name: 'Against each rival strategy', data: vsCol.map(x => +x.toFixed(2)) }] },
      note: (valid ? '' : '<b style="color:var(--coral)">The two shares add to more than 100%.</b> ') + 'Payoff to us in market share points (rows: our strategy, columns: rival\'s): ' + c.A.map((r, i) => OURS[i].split(' ')[0] + ' ' + r.join(' / ')).join('; ') + '. The rest of the weeks go to the third strategy. The rival sees our pattern and picks its best reply. ' + c.note };
  }
  const BASE = { A: [[2, -1, 3], [-2, 3, 1], [0, 0, -1]], note: 'Case: two food delivery apps fight for share in a new Tier-2 city during the festival season. Payoffs are simplified for teaching.' };

  SIMKIT.run({
    id: 'or-game', course: 'OR', courseKey: 'or', module: 'M4', co: '', icon: '🎲', bloom: 'L3 to L5', minutes: 40,
    title: 'Two-Player Game Theory', tagline: 'Pick a campaign mix against a rival who reacts, using saddle points, dominance and mixed strategies.',
    concept: {
      idea: { title: 'When your rival reacts, play so their best reply hurts least.', html: `<p class="muted">A <b style="color:var(--ink)">two-person zero-sum game</b> has two players whose gains and losses add to zero, such as share points won from each other. The <b style="color:var(--ink)">payoff matrix</b> shows our gain for each pair of strategies. A cautious player uses the <b style="color:var(--ink)">maximin</b> rule: choose the strategy whose worst outcome is best.</p>
        <p class="muted" style="margin-top:12px">If maximin equals minimax, the game has a <b style="color:var(--ink)">saddle point</b> and both sides should play one pure strategy. If not, any fixed choice can be exploited, so the best plan is a <b style="color:var(--ink)">mixed strategy</b>: randomise in proportions that leave the rival indifferent. Remove <b style="color:var(--ink)">dominated strategies</b> first to simplify. Von Neumann's minimax theorem (1928) guarantees a value for every such game.</p>` },
      formula: { kicker: 'Mixed strategy for a 2 × 2 game', f: 'p × a₁₁ + (1 - p) × a₂₁ = p × a₁₂ + (1 - p) × a₂₂\nValue of game = guaranteed expected payoff at that p', note: 'Check for a saddle point first; if one exists, no mixing is needed.' },
      terms: [['Payoff matrix', 'our gain for each pair of strategies'], ['Maximin', 'best of the worst outcomes'], ['Saddle point', 'maximin equals minimax: pure strategies are optimal'], ['Mixed strategy', 'choosing strategies with set probabilities'], ['Dominance', 'one strategy is never better than another']],
      cases: [['Food delivery', 'Apps in India have fought share battles with discounts and loyalty programmes.'],
        ['Cola wars', 'Rival soft drink brands react to each other\'s campaigns.'],
        ['Penalty kicks', 'Studies of football penalties find kickers and keepers mix close to theory.'],
        ['Auditing', 'Random audits are a mixed strategy against people who might cheat.'],
        ['Von Neumann and Morgenstern', 'Their 1944 book founded game theory.'],
        ['Security patrols', 'Airports randomise patrol routes using game theory.']],
      sources: 'Taha, Operations Research: An Introduction, game theory; Hillier and Lieberman; Vohra, Operations Research',
      extra: [{ kicker: 'Solving a game', title: 'Steps', cols: 4, items: [['1. Saddle point?', 'Compare maximin and minimax'], ['2. Remove dominated rows and columns', 'Simplify'], ['3. Solve for mix', '2 × 2 formula or LP'], ['4. Find the value', 'Guaranteed payoff']] }]
    },
    quiz: [
      { q: 'Row minima are 2, -1, 0. Column maxima are 2, 4, 3. Is there a saddle point?', o: ['Yes, value 2', 'No', 'Yes, value 0', 'Yes, value 4'], a: 0 },
      { q: 'Why play a mixed strategy when there is no saddle point?', o: ['A predictable choice can be exploited by the rival', 'Mixing always earns more on average', 'It is required by law', 'Pure strategies are illegal'], a: 0 },
      { q: 'Row A pays 3, 2, 4 and row B pays 1, 1, 2. Row B is...', o: ['Dominated by row A', 'Dominant', 'A saddle point', 'Mixed'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Game or not?', bloom: 'L2', pick: 10, panel: 'Which kind of game is this?',
        brief: 'Classify each situation as zero-sum (one side\'s gain is the other\'s loss) or non-zero-sum (both can gain or both can lose).',
        buckets: [{ id: 'z', label: 'Zero-sum' }, { id: 'n', label: 'Non-zero-sum' }],
        items: [{ t: 'Two apps fighting for a fixed pool of festival orders', b: 'z', why: 'Share won is share lost.' },
          { t: 'Two airlines both cutting fares and losing profit', b: 'n', why: 'Both can lose.' },
          { t: 'A chess match', b: 'z', why: 'One wins, one loses.' },
          { t: 'Two firms forming a joint venture', b: 'n', why: 'Both can gain.' },
          { t: 'Penalty kick: striker against goalkeeper', b: 'z', why: 'Goal or save.' },
          { t: 'A supplier and buyer sharing savings from better forecasts', b: 'n', why: 'Value is created.' },
          { t: 'Bidding for a single contract against one rival', b: 'z', why: 'Only one wins.' },
          { t: 'Price war that shrinks the whole market\'s profit', b: 'n', why: 'Total payoff changes.' },
          { t: 'Election share between two candidates', b: 'z', why: 'Votes are split.' },
          { t: 'Industry body setting common safety standards', b: 'n', why: 'Cooperation helps all.' },
          { t: 'A poker hand between two players', b: 'z', why: 'Chips move from one to the other.' },
          { t: 'Two telecoms sharing towers to cut costs', b: 'n', why: 'Both gain.' }],
        debriefTitle: 'Know which game you are in', debrief: 'Zero-sum tools (maximin, mixed strategies) fit pure share battles. Price wars and alliances need non-zero-sum thinking, covered in Managerial Economics.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Plan the festival campaign', bloom: 'L5', panel: 'Our campaign mix across weeks', goal: 'max', floor: -1, metricName: 'guaranteed share gain (points)', metricDp: 2,
        brief: 'Marketing wants to run deep discounts every week because discounts win the most against a rival that discounts. But the rival will see our plan. Choose the mix that guarantees the best share gain whatever the rival does.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Mix so the rival cannot exploit you', debrief: 'There is no saddle point. Faster delivery is weaker than a mix of the other two, so drop it. Running discounts in about 60% of weeks and celebrity ads in about 35 to 40% guarantees close to half a share point whatever the rival does. Pure discounts can be beaten by the rival\'s ads, which cost us a point.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Games in the real market', bloom: 'L5',
        brief: 'Four practical questions follow.',
        start: { realism: 50, edge: 50, risk: 50 },
        kpis: [{ key: 'realism', label: 'Model realism', suffix: '%' }, { key: 'edge', label: 'Competitive edge', suffix: '%' }, { key: 'risk', label: 'Risk', suffix: '%' }],
        rounds: [
          { title: 'Predictability', text: 'Our campaigns follow a fixed monthly calendar.', options: [
            { t: 'Randomise timing within the planned mix', fx: { edge: 12 }, note: 'Predictable patterns invite exploitation.' },
            { t: 'Keep the fixed calendar', fx: { edge: -10 }, note: 'The rival learns it.' }] },
          { title: 'Zero-sum?', text: 'Both apps lose money on heavy discounts.', options: [
            { t: 'Recognise a non-zero-sum price war and look for ways to avoid it', fx: { realism: 14, risk: -8 }, note: 'Share is zero-sum; profit is not.' },
            { t: 'Treat it as zero-sum anyway', fx: { realism: -10, risk: 8 }, note: 'You may win share and lose money.' }] },
          { title: 'Payoff estimates', text: 'Payoffs come from one test city.', options: [
            { t: 'Test robustness: does the mix change if payoffs shift?', fx: { realism: 10 }, note: 'Mixed strategies can be sensitive to payoffs.' },
            { t: 'Trust the test city', fx: { risk: 6 }, note: 'Cities differ.' }] },
          { title: 'Signalling', text: 'A rival executive hints at a truce.', options: [
            { t: 'Check legal limits: no price collusion; compete on service', fx: { risk: -10, realism: 4 }, note: 'Price coordination breaks competition law.' },
            { t: 'Agree on prices informally', fx: { risk: 20 }, note: 'This is illegal cartel behaviour.' }] }],
        score: (s) => 0.35 * Math.min(100, s.realism) + 0.35 * Math.min(100, s.edge) + 0.3 * (100 - s.risk),
        summary: (s) => 'Realism ' + s.realism + '%, edge ' + s.edge + '%, risk ' + s.risk + '%.',
        debriefTitle: 'Theory with judgement', debrief: 'Stay unpredictable, know when a game is not zero-sum, test payoffs and compete within the law.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your payoff matrix', minutes: 8, bloom: 'L5', panel: 'Our campaign mix across weeks', goal: 'max', floor: -4, metricName: 'guaranteed share gain (points)', metricDp: 2,
      brief: 'Your team code creates a new payoff matrix. Check for a saddle point, then set the best mix within 8 minutes.',
      controls, model,
      setup: (r) => ({ A: [0, 1, 2].map(() => [0, 1, 2].map(() => Math.round(-3 + r() * 7))), note: 'If there is a saddle point, play it purely.' }),
      debrief: 'With a saddle point, play the pure strategy. Without one, mix so the rival\'s best reply gains the least.' },
    reflect: { title: 'Play against a thinking rival', prompts: ['What mix did you choose in Mission 2, and why did you drop faster delivery?', 'Explain why a mixed strategy can guarantee more than any single strategy.', 'Describe a competitive situation you know. Is it zero-sum? What would the payoff matrix look like?'],
      rubric: [['Concepts', 'Correct use of maximin, saddle points and mixing', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real situation', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Monte Carlo Simulation.' }
  });
})();
