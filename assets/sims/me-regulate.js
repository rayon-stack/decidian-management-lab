// @page me-regulate economics/regulating-natural-monopoly Regulating a Natural Monopoly
(function () {
  const controls = [
    { id: 'p', label: 'Gas price per unit (INR per SCM)', min: 20, max: 80, step: 2, value: 76, grid: 31 },
    { id: 'f', label: 'Fixed monthly connection charge (INR)', min: 0, max: 500, step: 50, value: 0, grid: 11 }];
  function calc(P, F, c) {
    const n = 200; let cs = 0, rev = 0, join = 0, Q = 0;
    for (let i = 0; i < n; i++) { const A = c.lo + (c.hi - c.lo) * (i + 0.5) / n, q = Math.max(0, A - c.b * P), s = q * q / (2 * c.b); if (q > 0 && s >= F) { join++; cs += s - F; rev += (P - c.mc) * q + F; Q += q; } }
    const sc = c.N / n / 1e7; cs *= sc; const pro = rev * sc - c.K, sub = Math.max(0, -pro);
    return { w: cs + pro - c.lam * sub, cs, pro, sub, join: join / n, Q: Q * sc * 1e7 / 1e6 };
  }
  function model(v, c) {
    const r = calc(v.p, v.f, c);
    return { metric: r.w,
      kpis: [['Net social welfare (INR crore a month)', r.w.toFixed(1)], ['Consumer surplus / firm profit (INR crore)', r.cs.toFixed(1) + ' / ' + r.pro.toFixed(1)], ['Subsidy needed (INR crore)', r.sub.toFixed(1)], ['Households connected / gas sold', Math.round(100 * r.join) + '% / ' + r.Q.toFixed(1) + ' million SCM']],
      chart: { type: 'bar', labels: ['Consumer surplus', 'Firm profit', 'Cost of subsidy'], y: 'INR crore a month', series: [{ name: 'Value', data: [+r.cs.toFixed(1), +r.pro.toFixed(1), -(+(c.lam * r.sub).toFixed(1))] }] },
      note: c.N.toLocaleString('en-IN') + ' households. Each uses q = A - ' + c.b + ' × price SCM a month, with A between ' + c.lo + ' and ' + c.hi + '. Gas costs the firm INR ' + c.mc + ' per SCM; the pipe network costs INR ' + c.K + ' crore a month whatever is sold. A household connects only if its surplus covers the fixed charge. Any loss must be covered by a subsidy, and each rupee of subsidy costs society ' + c.lam + ' more in tax distortions. ' + c.note };
  }
  const BASE = { lo: 22, hi: 40, b: 0.25, mc: 30, N: 1000000, K: 25, lam: 0.3, note: 'Case: piped natural gas for homes in an Indian city. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-regulate', course: 'ME', courseKey: 'me', module: 'M5', co: '', icon: '🔥', bloom: 'L4 to L5', minutes: 40,
    title: 'Regulating a Natural Monopoly', tagline: 'Act as the regulator of a city gas network: set the unit price and a fixed charge so society gains the most.',
    concept: {
      idea: { title: 'One network is cheapest, but one seller can overcharge.', html: `<p class="muted">A <b style="color:var(--ink)">natural monopoly</b> arises when one firm can serve the whole market at lower cost than two, because of a large fixed network: pipes, wires, rail tracks. Left alone, it prices where MR = MC: high prices, low use and a <b style="color:var(--ink)">deadweight loss</b>. Salvatore discusses why government regulates such firms.</p>
        <p class="muted" style="margin-top:12px">Setting price equal to <b style="color:var(--ink)">marginal cost</b> gives the efficient quantity, but the firm then cannot cover its fixed cost and needs a subsidy, which costs society through taxes. <b style="color:var(--ink)">Average cost pricing</b> lets the firm break even but keeps price above marginal cost. A <b style="color:var(--ink)">two-part tariff</b> (a fixed charge plus a unit price near marginal cost) can cover the fixed cost and keep use efficient, as long as the fixed charge does not push households off the network.</p>` },
      formula: { kicker: 'Pricing options for a natural monopoly', f: 'Unregulated:  MR = MC  (high price, deadweight loss)\nMarginal cost pricing:  P = MC  (efficient, loss = fixed cost)\nAverage cost pricing:  P = AC  (breaks even, some deadweight loss)\nTwo-part tariff:  P ≈ MC  plus fixed charge ≈ fixed cost ÷ users', note: 'Welfare = consumer surplus + profit - cost of any subsidy.' },
      terms: [['Natural monopoly', 'one firm serves the market at the lowest cost'], ['Deadweight loss', 'value lost when output is below the efficient level'], ['Marginal cost pricing', 'price equal to the cost of one more unit'], ['Two-part tariff', 'a fixed fee plus a price per unit'], ['Regulatory capture', 'the regulated firm comes to sway the regulator']],
      cases: [['City gas distribution', 'PNGRB authorises city gas networks and oversees tariffs and access.'],
        ['Electricity', 'State electricity regulatory commissions set fixed and energy charges.'],
        ['Water supply', 'Municipal boards use slab tariffs with a fixed charge.'],
        ['Airports', 'AERA regulates airport charges in India.'],
        ['Telecom towers', 'Shared infrastructure reduces duplicate fixed costs.'],
        ['Railways', 'Track access charges for freight operators.']],
      sources: 'Salvatore, Managerial Economics: Principles and Worldwide Applications, Chapter 13 Regulation and Fair Competition; Chapter 9 Market Structure (monopoly)'
    },
    quiz: [
      { q: 'If a natural monopoly is forced to price at marginal cost, it...', o: ['Makes a loss equal to its fixed cost and needs a subsidy', 'Makes a large profit', 'Exits only if demand is high', 'Raises output above demand'], a: 0 },
      { q: 'A two-part tariff helps because...', o: ['The fixed charge covers fixed cost while the unit price stays near marginal cost', 'It raises the unit price', 'It removes all costs', 'It bans new users'], a: 0 },
      { q: 'Average cost pricing...', o: ['Lets the firm break even but leaves some deadweight loss', 'Is always the most efficient', 'Requires a subsidy', 'Sets price below marginal cost'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Market failure and remedy', bloom: 'L3', pick: 10, panel: 'What fits?',
        brief: 'Classify each item.',
        buckets: [{ id: 'f', label: 'A market failure' }, { id: 'r', label: 'A government remedy' }],
        items: [{ t: 'One pipe network serves the whole city', b: 'f', why: 'Natural monopoly.' },
          { t: 'Price cap on gas set by the regulator', b: 'r', why: 'Remedy.' },
          { t: 'Factory smoke harms nearby homes', b: 'f', why: 'Negative externality.' },
          { t: 'Pollution tax per tonne emitted', b: 'r', why: 'Pigouvian tax.' },
          { t: 'Two firms agree to fix cement prices', b: 'f', why: 'Collusion.' },
          { t: 'Competition Commission penalty on a cartel', b: 'r', why: 'Antitrust.' },
          { t: 'Used-car buyers cannot tell good cars from bad', b: 'f', why: 'Asymmetric information.' },
          { t: 'Mandatory disclosure and warranties', b: 'r', why: 'Fixes information gaps.' },
          { t: 'Street lighting no one pays for privately', b: 'f', why: 'Public good.' },
          { t: 'Public funding of street lighting', b: 'r', why: 'Remedy.' },
          { t: 'Open access to the pipeline for rival gas sellers', b: 'r', why: 'Common carrier rule.' },
          { t: 'A merger that would leave one airline on a route', b: 'f', why: 'Market power.' }],
        debriefTitle: 'Failures justify remedies; remedies have costs', debrief: 'Monopoly, externalities, collusion, poor information and public goods are the main failures. Each remedy should be judged by the welfare it adds.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the tariff', bloom: 'L5', panel: 'Regulated tariff', goal: 'max', floorRatio: 0.6, metricName: 'net social welfare (INR crore a month)', metricDp: 1,
        brief: 'The gas company proposes INR 76 per SCM and no fixed charge, the price that maximises its profit. A consumer group wants INR 30, the cost of gas, with no fixed charge. As regulator, set the unit price and fixed charge that give the highest net social welfare.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Marginal cost price plus a fixed charge', debrief: 'The best tariff is INR 30 per SCM, equal to marginal cost, with a fixed charge of about INR 250 to 400 a month: welfare about INR 91 crore a month, every household stays connected, and no subsidy is needed. The company\'s INR 76 gives only about INR 64 crore, because half the gas that households value above its cost is never sold. The consumer group\'s INR 30 with no fixed charge needs a INR 25 crore subsidy and gives about INR 83 crore.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Regulation in practice', bloom: 'L5',
        brief: 'Four issues the regulator faces next.',
        start: { welfare: 50, invest: 50, trust: 50 },
        kpis: [{ key: 'welfare', label: 'Welfare index' }, { key: 'invest', label: 'Investment incentive', suffix: '%' }, { key: 'trust', label: 'Public trust', suffix: '%' }],
        rounds: [
          { title: 'Cost padding', text: 'Under cost-plus rules the firm\'s costs keep rising.', options: [
            { t: 'Move to a price cap (CPI - X) so the firm keeps savings it makes', fx: { welfare: 8, invest: 8 }, note: 'Incentive regulation.' },
            { t: 'Keep cost-plus and audit harder', fx: { invest: -6 }, note: 'Little reason to cut costs.' }] },
          { title: 'Poor households', text: 'A INR 300 fixed charge is hard for poor families.', options: [
            { t: 'Use a lifeline tariff: a low fixed charge for low users, funded within the tariff', fx: { trust: 12, welfare: 2 }, note: 'Equity without a big subsidy.' },
            { t: 'Ignore it', fx: { trust: -10 }, note: 'Families leave the network.' }] },
          { title: 'Network expansion', text: 'New suburbs need pipes.', options: [
            { t: 'Allow a fair return on approved new investment', fx: { invest: 12 }, note: 'Else no one builds.' },
            { t: 'Freeze tariffs for five years', fx: { invest: -12 }, note: 'Expansion stalls.' }] },
          { title: 'Capture risk', text: 'The firm hires a former regulator.', options: [
            { t: 'Publish tariff orders and hold open hearings', fx: { trust: 10 }, note: 'Transparency limits capture.' },
            { t: 'Decide privately to save time', fx: { trust: -12 }, note: 'Invites capture.' }] }],
        score: (s) => 0.4 * Math.min(100, s.welfare) + 0.3 * Math.min(100, s.invest) + 0.3 * Math.min(100, s.trust),
        summary: (s) => 'Welfare ' + s.welfare + ', investment ' + s.invest + '%, trust ' + s.trust + '%.',
        debriefTitle: 'Good regulation balances efficiency, fairness and investment', debrief: 'Price near marginal cost, recover fixed cost fairly, reward efficiency and investment, and keep decisions open.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your city, your costs', minutes: 8, bloom: 'L5', panel: 'Regulated tariff', goal: 'max', floorRatio: 0.6, metricName: 'net social welfare (INR crore a month)', metricDp: 1,
      brief: 'Your team code changes demand, gas cost and the network cost. Set the tariff in 8 minutes. Watch whether a high fixed charge pushes households off the network.',
      controls, model,
      setup: (r) => ({ lo: Math.round(12 + r() * 12), hi: Math.round(36 + r() * 8), b: 0.25, mc: 2 * Math.round(12 + r() * 6), N: 1000000, K: Math.round(15 + r() * 20), lam: +(0.2 + r() * 0.3).toFixed(2), note: 'Price near marginal cost; cover the network with a fixed charge only as far as households stay on.' }),
      debrief: 'Set the unit price near marginal cost. Use the fixed charge to cover the network, but not so high that low users leave. If they would, a slightly higher unit price can be better.' },
    reflect: { title: 'Prices for a monopoly', prompts: ['What tariff did you set in Mission 2, and how did it compare with the company\'s proposal?', 'Explain why marginal cost pricing alone needs a subsidy for a natural monopoly.', 'Pick a regulated service you use (power, water, gas, airport). How is its tariff built?'],
      rubric: [['Concepts', 'Correct use of MC pricing, AC pricing and two-part tariffs', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real example', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'You have finished the Managerial Economics course.' }
  });
})();
