// @page dt-m3-portfolio dt/use-case-portfolio Use-case Portfolio
(function () {
  const PROJ = (r) => {
    const j = (v) => r ? +(v * (0.7 + r() * 0.6)).toFixed(1) : v;
    return [
      { id: 'dp', t: 'Data platform: one cloud data lake for plants, depots and sales', d: 'Foundation. Little value alone; many projects need it', cost: 2.5, value: j(1), p: 0.9 },
      { id: 'kiln', t: 'AI kiln control to cut fuel use', d: 'Needs the data platform. Proven at several cement plants worldwide', cost: 2, value: j(7), p: 0.75, needs: 'dp' },
      { id: 'pdm', t: 'Predictive maintenance on mills and kilns', d: 'Needs the data platform', cost: 1.5, value: j(4.5), p: 0.7, needs: 'dp' },
      { id: 'tms', t: 'Transport management system for 900 trucks', d: 'Stand-alone; route and load optimisation', cost: 1.5, value: j(4), p: 0.8 },
      { id: 'dealer', t: 'Dealer ordering app with live stock and credit', d: 'Stand-alone; cuts calls and order errors', cost: 1, value: j(2.5), p: 0.85 },
      { id: 'twin', t: 'Full digital twin of the whole plant', d: 'Needs the data platform; high risk, long payback', cost: 3, value: j(5), p: 0.35, needs: 'dp' },
      { id: 'meta', t: 'Metaverse showroom for home builders', d: 'Marketing buzz; unclear value', cost: 1.5, value: j(1.5), p: 0.2 },
      { id: 'rpa', t: 'RPA bots for invoice matching in finance', d: 'Small, quick and low risk', cost: 0.5, value: j(1.2), p: 0.9 },
      { id: 'drone', t: 'Drone stockpile measurement at quarries', d: 'Replaces manual surveys; quick win', cost: 0.5, value: j(1.4), p: 0.85 }];
  };
  function model(sel, items) {
    const has = (id) => items.some((x, i) => sel[i] && x.id === id);
    let ev = 0, risky = 0, orphan = 0;
    items.forEach((x, i) => { if (!sel[i]) return; const ok = !x.needs || has(x.needs); if (!ok) orphan++; ev += x.value * x.p * (ok ? 1 : 0.3); if (x.p < 0.5) risky += x.cost; });
    const spend = items.reduce((a, x, i) => a + (sel[i] ? x.cost : 0), 0);
    const metric = ev - spend * 0.15;                                       // cost of capital and running cost on what you spend
    return { metric, kpis: [['Risk-adjusted value (INR crore a year)', metric.toFixed(2)], ['Projects missing a prerequisite', orphan], ['Spend on long shots (below 50% success)', risky.toFixed(1) + ' crore'], ['Projects funded', sel.reduce((a, b) => a + b, 0)]],
      note: orphan ? '<b style="color:var(--coral)">Some projects lack the data platform they need,</b> so they deliver only a fraction of their value.' : 'Expected value = value × chance of success. Foundations unlock the projects that depend on them.' };
  }

  SIMKIT.run({
    id: 'dt-m3-portfolio', course: 'DT 25MBADSE456', courseKey: 'dt', module: 'M3', co: 'CO3', icon: '🗂️', bloom: 'L4 to L5', minutes: 45,
    title: 'Use-case Portfolio', tagline: 'Fund the right digital projects for a Rajasthan cement maker within INR 10 crore, balancing value, risk and dependencies.',
    concept: {
      idea: { title: 'Pick a portfolio, not a wish list.', html: `<p class="muted">Every digital team gets more ideas than budget. A <b style="color:var(--ink)">use-case portfolio</b> ranks ideas by value, cost, risk and fit with strategy. Three tools help. A <b style="color:var(--ink)">value versus effort</b> matrix finds quick wins and big bets. <b style="color:var(--ink)">Expected value</b> (value × chance of success) compares risky and safe projects fairly. A <b style="color:var(--ink)">dependency map</b> shows which foundations, such as a data platform, unlock other projects.</p>
        <p class="muted" style="margin-top:12px">Studies by consultancies such as McKinsey and BCG have repeatedly reported that many digital transformations fall short of their goals. Common causes are funding too many small pilots, chasing fashionable technology, and skipping foundations. A balanced portfolio mixes foundations, quick wins and a few well-chosen big bets.</p>` },
      formula: { kicker: 'Expected value', f: 'Expected value = Value if it succeeds × Probability of success\nRank by expected value ÷ cost, but fund prerequisites first', note: 'A project that needs missing foundations delivers only a fraction of its promise.' },
      terms: [['Use case', 'a specific business problem solved with digital tools'], ['Quick win', 'low effort, decent value, high success rate'], ['Big bet', 'high value, high effort and risk'], ['Foundation', 'a platform or capability that other projects need'], ['Pilot purgatory', 'many pilots that never scale']],
      cases: [['Cement and AI', 'Cement makers in India and abroad have reported using AI and advanced process control to cut kiln fuel use.'],
        ['Drone surveys', 'Mining and cement firms use drones to measure stockpiles faster and more safely than manual surveys.'],
        ['Dealer apps', 'Indian building-material firms have launched apps for dealers to order, track and pay.'],
        ['RPA in finance', 'Many Indian shared service centres use bots for repetitive tasks such as invoice matching.'],
        ['Pilot purgatory', 'Industry surveys often find that only a minority of Industry 4.0 pilots scale across the company.'],
        ['Hype cycles', 'Gartner\'s hype cycle reminds managers that new technologies often pass through inflated expectations.']],
      sources: 'Gartner Hype Cycle; consultancy surveys on digital transformation outcomes; industry case descriptions',
      extra: [{ kicker: 'Value versus effort', title: 'Four kinds of project', cols: 2, items: [['Quick win', 'High value, low effort: do now'], ['Big bet', 'High value, high effort: choose a few'], ['Fill-in', 'Low value, low effort: when capacity allows'], ['Money pit', 'Low value, high effort: avoid']] }]
    },
    quiz: [
      { q: 'A project worth INR 6 crore has a 40 percent chance of success. Expected value?', o: ['INR 2.4 crore', 'INR 6 crore', 'INR 3.6 crore', 'INR 0.4 crore'], a: 0 },
      { q: 'Why fund a data platform with little value of its own?', o: ['It unlocks other high-value projects', 'It is always cheap', 'It replaces the ERP', 'Regulators require it'], a: 0 },
      { q: 'What is "pilot purgatory"?', o: ['Many pilots that never scale', 'A failed go-live', 'A pilot that runs over budget', 'A project with no sponsor'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Value versus effort', bloom: 'L2', pick: 10, panel: 'Place each idea in the matrix',
        brief: 'The cement maker\'s managers submit ideas. Place each in the value versus effort matrix.',
        buckets: [{ id: 'q', label: 'Quick win' }, { id: 'b', label: 'Big bet' }, { id: 'f', label: 'Fill-in' }, { id: 'm', label: 'Money pit' }],
        items: [{ t: 'Drone stockpile surveys', b: 'q', why: 'Cheap, fast, clear savings.' },
          { t: 'AI kiln optimisation across all plants', b: 'b', why: 'Large value, needs data and change effort.' },
          { t: 'Digital visitor register at gates', b: 'f', why: 'Easy, small value.' },
          { t: 'Custom-built ERP from scratch', b: 'm', why: 'Huge effort, standard ERP gives the same.' },
          { t: 'RPA for invoice matching', b: 'q', why: 'Small, quick, proven.' },
          { t: 'Company-wide data platform', b: 'b', why: 'Big effort, unlocks large value.' },
          { t: 'Metaverse showroom', b: 'm', why: 'Costly, unclear value.' },
          { t: 'WhatsApp order updates for dealers', b: 'q', why: 'Low effort, dealers value it.' },
          { t: 'Blockchain for internal leave approvals', b: 'm', why: 'Complex tool for a simple task.' },
          { t: 'New intranet theme', b: 'f', why: 'Easy, little value.' },
          { t: 'Transport management for 900 trucks', b: 'b', why: 'Large savings, sizeable effort.' },
          { t: 'Digital canteen menu', b: 'f', why: 'Easy, small value.' }],
        debriefTitle: 'Start with quick wins, choose few big bets', debrief: 'Quick wins build credibility and fund the journey. Big bets need foundations and focus. Money pits look exciting but drain budgets.' },
      { type: 'allocate', level: 'Applied · Apply and Analyze', title: 'Fund INR 10 crore', bloom: 'L5', panel: 'Budget: INR 10 crore', budget: 10, unit: 'crore', costLabel: 'Cost INR', metricName: 'Risk-adjusted value (INR crore a year)',
        brief: 'Choose projects within INR 10 crore for the highest risk-adjusted value. Watch the dependencies: some projects need the data platform.',
        items: PROJ(null).map(x => ({ ...x, d: x.d + ' · value INR ' + x.value + ' crore a year · success ' + Math.round(x.p * 100) + '%' })), model,
        debriefTitle: 'Foundation plus focused bets', debrief: 'The best portfolios fund the data platform, then the high-value projects that need it (kiln control and predictive maintenance), plus quick wins. The full plant twin and the metaverse showroom are long shots for this budget.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Governing the portfolio', bloom: 'L5',
        brief: 'Six months in, the board reviews the portfolio. Four decisions follow.',
        start: { value: 50, focus: 50, morale: 60 },
        kpis: [{ key: 'value', label: 'Value delivered' }, { key: 'focus', label: 'Focus', suffix: '%' }, { key: 'morale', label: 'Team morale', suffix: '%' }],
        rounds: [
          { title: 'A struggling project', text: 'Predictive maintenance is behind plan; the vendor wants more money.', options: [
            { t: 'Review against stage-gate criteria; continue only with a fixed recovery plan', fx: { value: 6, focus: 8 }, note: 'Stage gates stop sunk-cost thinking.' },
            { t: 'Keep paying; we have spent too much to stop', fx: { value: -5, focus: -8 }, note: 'Sunk costs should not drive decisions.' }] },
          { title: 'New idea', text: 'The chairman saw a generative AI demo and wants it added.', options: [
            { t: 'Score it like every other idea and fund it if it ranks', fx: { focus: 10, morale: 4 }, note: 'One process for all ideas keeps the portfolio honest.' },
            { t: 'Add it immediately with extra budget', fx: { focus: -12, value: -2 }, note: 'Pet projects crowd out better ones.' }] },
          { title: 'Measuring value', text: 'Finance asks for proof of benefits.', options: [
            { t: 'Agree benefit metrics with business owners for each project', fx: { value: 10, morale: 4 }, note: 'Owners who sign up for benefits make them happen.' },
            { t: 'Report project milestones only', fx: { value: -6 }, note: 'Milestones show activity, not value.' }] },
          { title: 'Scaling', text: 'The drone pilot worked at one quarry.', options: [
            { t: 'Scale to all quarries with a standard playbook', fx: { value: 10, morale: 6 }, note: 'Scaling proven pilots is where value lives.' },
            { t: 'Start three new pilots instead', fx: { value: -4, focus: -10 }, note: 'More pilots, little scale: pilot purgatory.' }] }],
        score: (s) => 0.45 * Math.min(100, s.value) + 0.35 * s.focus + 0.2 * s.morale,
        summary: (s) => 'Value ' + s.value + ', focus ' + s.focus + '%, morale ' + s.morale + '%.',
        debriefTitle: 'Govern for value, not activity', debrief: 'Stage gates, one scoring process, owned benefits and scaling proven pilots turn a portfolio into results.' }
    ],
    challenge: { type: 'allocate', level: 'Timed · Evaluate', title: 'Your estimates, your portfolio', minutes: 10, bloom: 'L5', panel: 'Budget: INR 10 crore', budget: 10, unit: 'crore', costLabel: 'Cost INR', metricName: 'Risk-adjusted value (INR crore a year)',
      brief: 'Your team code changes the value estimates. Rebuild the best portfolio within 10 minutes.',
      items: (r) => PROJ(r).map(x => ({ ...x, d: x.d.split(';')[0] + ' · value INR ' + x.value + ' crore a year · success ' + Math.round(x.p * 100) + '%' })), model,
      debrief: 'When estimates change, the best portfolio can change too. Expected value and dependencies keep the choice disciplined.' },
    reflect: { title: 'How would you choose digital projects?', prompts: ['Which projects did you fund in Mission 2 and why?', 'Why should a firm fund a foundation such as a data platform even though it shows little value alone?', 'Build a five-project digital portfolio for an Indian firm you know. Classify each project in the value versus effort matrix and name one dependency.'],
      rubric: [['Portfolio concepts', 'Correct use of expected value, dependencies and the matrix', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific, balanced portfolio', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Roadmap Builder sequences projects across three years.' }
  });
})();
