// @page dt-m5-agent som/human-or-ai-agent Human or AI Agent?
(function () {
  const DEC = [
    { id: 'reo', t: 'Reorder routine packaging below reorder point', n: 120, gain: 0.04, err: 0.02, harm: 0.3, rev: 1 },
    { id: 'rte', t: 'Reroute a delayed truck to another depot', n: 60, gain: 0.08, err: 0.05, harm: 0.8, rev: 1 },
    { id: 'exp', t: 'Expedite air freight for a stock-out risk', n: 15, gain: 0.6, err: 0.12, harm: 4, rev: 0.4 },
    { id: 'sup', t: 'Switch a key supplier for a quarter', n: 2, gain: 3, err: 0.2, harm: 40, rev: 0.2 },
    { id: 'disc', t: 'Offer a retailer an extra 8 percent discount', n: 20, gain: 0.5, err: 0.15, harm: 3, rev: 0.3 }];
  const LV = [['human', 'Human decides'], ['hitl', 'Agent proposes, human approves'], ['auto', 'Agent acts alone within limits']];
  const controls = DEC.map(d => ({ id: d.id, label: d.t, options: LV, value: d.id === 'sup' || d.id === 'disc' ? 'auto' : 'human' }))
    .concat([{ id: 'guard', label: 'Guardrails', options: [['none', 'None'], ['g', 'Spend limits, audit log and kill switch']], value: 'none' }]);
  function model(v, c) {
    let net = 0, errs = 0; const rows = [];
    DEC.forEach(d => {
      const n = d.n * c.vol, lv = v[d.id];
      const speed = lv === 'auto' ? 1 : lv === 'hitl' ? 0.6 : 0;                        // share of the agent's speed and coverage gain you capture
      const errRate = d.err * c.errK * (v.guard === 'g' ? 0.6 : 1);
      const caught = lv === 'hitl' ? 0.75 : lv === 'human' ? 1 : 0;                          // humans catch most agent errors when they review
      const harm = d.harm * (2 - d.rev) * (lv === 'auto' && v.guard !== 'g' && d.harm > 2 ? 1.6 : 1);   // big, hard-to-reverse calls with no limits can spiral
      const review = lv === 'hitl' ? c.review * n : lv === 'human' ? c.review * 2.5 * n : 0;
      const val = n * d.gain * speed - n * errRate * (1 - caught) * harm - review;
      net += val; errs += n * errRate * (1 - caught); rows.push(+val.toFixed(1));
    });
    const gcost = v.guard === 'g' ? 1.5 : 0; net -= gcost;
    return { metric: net, kpis: [['Weekly net value (INR lakh)', net.toFixed(1)], ['Uncaught agent errors a week', errs.toFixed(1)], ['Decisions fully automated', DEC.filter(d => v[d.id] === 'auto').length + ' of 5'], ['Guardrails', v.guard === 'g' ? 'On' : 'Off']],
      chart: { type: 'bar', horizontal: true, labels: ['Reorder', 'Reroute', 'Expedite', 'Supplier', 'Discount'], series: [{ name: 'Weekly net value (INR lakh)', data: rows }] },
      note: c.note };
  }
  const BASE = { vol: 1, errK: 1, review: 0.012, note: 'Case: the supply chain control room of a Mumbai FMCG company is piloting an AI agent. Values are weekly and simplified for the game.' };

  SIMKIT.run({
    id: 'dt-m5-agent', course: 'SOM', courseKey: 'som', module: 'M5', co: 'CO5', icon: '🧠', bloom: 'L4 to L5', minutes: 45,
    title: 'Human or AI Agent?', tagline: 'Decide which supply chain calls an AI agent may take alone, which need a human to approve, and which stay human.',
    concept: {
      idea: { title: 'Autonomy should match stakes and reversibility.', html: `<p class="muted"><b style="color:var(--ink)">AI agents</b> can now read data, plan steps and take actions in business systems, such as placing orders or rerouting shipments. That raises a design question: how much should the agent do on its own? Researchers describe <b style="color:var(--ink)">levels of automation</b> from full human control to full machine autonomy (Parasuraman, Sheridan and Wickens, 2000).</p>
        <p class="muted" style="margin-top:12px">A practical rule: let agents act alone on <b style="color:var(--ink)">frequent, low-stakes, reversible</b> decisions; use <b style="color:var(--ink)">human-in-the-loop</b> approval for medium stakes; keep <b style="color:var(--ink)">rare, high-stakes or irreversible</b> decisions with people. <b style="color:var(--ink)">Guardrails</b> such as spending limits, audit logs and a kill switch reduce the harm when an agent errs. Frameworks such as the <b style="color:var(--ink)">NIST AI Risk Management Framework</b> and the EU AI Act stress human oversight and accountability.</p>` },
      formula: { kicker: 'Where autonomy pays', f: 'Value of autonomy = Decisions × Gain per decision - Decisions × Error rate × Uncaught share × Harm', note: 'High volume and low harm favour autonomy. Low volume and high, irreversible harm favour human judgement.' },
      terms: [['AI agent', 'software that plans and takes actions toward a goal using AI'], ['Human-in-the-loop', 'a person approves the agent\'s proposal before action'], ['Human-on-the-loop', 'the agent acts; a person monitors and can step in'], ['Guardrail', 'a limit or control on what an agent may do'], ['Automation bias', 'people over-trusting automated suggestions']],
      cases: [['Inventory replenishment', 'Retailers have long automated routine reorders, with planners handling exceptions.'],
        ['Algorithmic pricing', 'E-commerce firms adjust prices automatically within set floors and ceilings.'],
        ['Knight Capital, 2012', 'A faulty automated trading system lost hundreds of millions of dollars in under an hour, a lesson about kill switches.'],
        ['Control towers', 'Logistics firms use AI to recommend reroutes, with planners approving many actions.'],
        ['NIST AI RMF', 'A US framework for managing AI risks, including human oversight.'],
        ['EU AI Act', 'Requires human oversight for high-risk AI systems.']],
      sources: 'Parasuraman, Sheridan and Wickens (2000), IEEE Transactions on SMC; NIST AI Risk Management Framework (2023); EU AI Act; SEC findings on Knight Capital (2013)',
      extra: [{ kicker: 'A decision grid', title: 'Stakes versus frequency', cols: 2, items: [['Frequent and low stakes', 'Agent acts alone'], ['Frequent and medium stakes', 'Agent acts, human monitors'], ['Rare and medium stakes', 'Agent proposes, human approves'], ['Rare and high stakes', 'Human decides, agent advises']] }]
    },
    quiz: [
      { q: 'Which decision best suits full agent autonomy?', o: ['Reordering routine packaging within limits', 'Switching a strategic supplier', 'Closing a plant', 'Signing a 5-year contract'], a: 0 },
      { q: 'What is automation bias?', o: ['Over-trusting automated suggestions', 'A fear of robots', 'Biased training data only', 'Preferring manual work'], a: 0 },
      { q: 'What does a kill switch provide?', o: ['A way to stop an agent quickly when it misbehaves', 'Faster decisions', 'Lower licence fees', 'Better forecasts'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Who should decide?', bloom: 'L2', pick: 10, panel: 'Set the right level of autonomy',
        brief: 'For each control-room decision, choose the right level of autonomy.',
        buckets: [{ id: 'a', label: 'Agent acts alone' }, { id: 'h', label: 'Agent proposes, human approves' }, { id: 'p', label: 'Human decides' }],
        items: [{ t: 'Reorder printer paper for the office', b: 'a', why: 'Frequent, trivial, reversible.' },
          { t: 'Book the next available truck slot for a routine load', b: 'a', why: 'Routine and reversible.' },
          { t: 'Air-freight INR 15 lakh of stock to avoid a stock-out', b: 'h', why: 'Costly; needs a check.' },
          { t: 'Terminate a 10-year supplier relationship', b: 'p', why: 'Rare, strategic, hard to reverse.' },
          { t: 'Send delay alerts to customers', b: 'a', why: 'Low harm, high value of speed.' },
          { t: 'Give a key account an unplanned discount', b: 'h', why: 'Commercial impact; human approval.' },
          { t: 'Recall a product batch for safety', b: 'p', why: 'High stakes, legal and ethical judgement.' },
          { t: 'Reallocate stock between two nearby depots', b: 'a', why: 'Frequent and reversible within limits.' },
          { t: 'Change the safety stock policy for all items', b: 'h', why: 'Broad impact; review needed.' },
          { t: 'Respond to a media question about a strike', b: 'p', why: 'Reputation; human judgement.' },
          { t: 'Approve a new vendor\'s bank account', b: 'p', why: 'Fraud risk; human verification.' },
          { t: 'Reroute a truck around a closed highway', b: 'a', why: 'Time-critical, low harm.' }],
        debriefTitle: 'Stakes and reversibility decide', debrief: 'Agents shine on frequent, reversible tasks. People stay essential where stakes are high, rare or hard to undo.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the agent\'s autonomy', bloom: 'L4', panel: 'Autonomy for each decision type', goal: 'max', floor: -20, metricName: 'weekly net value (INR lakh)', metricDp: 1,
        brief: 'The pilot setup lets the agent switch suppliers and give discounts alone, while humans still do every routine reorder. Set the right autonomy for each decision and decide on guardrails.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Automate the routine, approve the costly, keep the strategic', debrief: 'The best setups let the agent reorder and reroute alone, ask for approval on expediting and discounts, keep supplier switches with people, and turn on guardrails.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'The agent got it wrong', bloom: 'L5',
        brief: 'On a Friday night the agent places 40 expedite orders after a data glitch shows zero stock everywhere. Four decisions follow.',
        start: { control: 50, value: 60, trust: 60 },
        kpis: [{ key: 'control', label: 'Control and safety', suffix: '%' }, { key: 'value', label: 'Business value' }, { key: 'trust', label: 'Trust in the agent', suffix: '%' }],
        rounds: [
          { title: 'Stop the damage', text: 'Orders are still being placed.', options: [
            { t: 'Use the kill switch and cancel the orders that can be reversed', fx: { control: 15, value: 5 }, note: 'Kill switches exist for exactly this moment.' },
            { t: 'Let it run until Monday', fx: { control: -20, value: -15 }, note: 'Errors compound by the hour.' }] },
          { title: 'Root cause', text: 'Why did it happen?', options: [
            { t: 'Add a data sanity check: halt if stock drops to zero everywhere at once', fx: { control: 10, trust: 6 }, note: 'Agents need input validation, like any system.' },
            { t: 'Blame the vendor and move on', fx: { trust: -10 }, note: 'Without a fix it will happen again.' }] },
          { title: 'Response', text: 'The CFO wants to shut the agent down for good.', options: [
            { t: 'Narrow its autonomy for expediting to approval-only, keep routine tasks', fx: { value: 8, trust: 8 }, note: 'Adjust autonomy to the risk rather than abandon the value.' },
            { t: 'Shut it down completely', fx: { value: -12, trust: -4 }, note: 'You lose the routine gains too.' }] },
          { title: 'Accountability', text: 'Who owns the agent\'s decisions?', options: [
            { t: 'Name a business owner and review the audit log weekly', fx: { control: 10, trust: 6 }, note: 'Accountability stays with people.' },
            { t: 'Nobody; the AI decided', fx: { control: -12, trust: -8 }, note: 'Unowned systems drift.' }] }],
        score: (s) => 0.4 * Math.min(100, s.control) + 0.3 * Math.min(100, s.value) + 0.3 * Math.min(100, s.trust),
        summary: (s) => 'Control ' + s.control + '%, value ' + s.value + ', trust ' + s.trust + '%.',
        debriefTitle: 'Design for failure', debrief: 'Agents will make mistakes. Kill switches, input checks, right-sized autonomy and clear ownership keep mistakes small.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your agent, your risks', minutes: 10, bloom: 'L5', panel: 'Autonomy for each decision type', goal: 'max', floor: -20, metricName: 'weekly net value (INR lakh)', metricDp: 1,
      brief: 'Your team code changes decision volume, the agent\'s error rate and the cost of human review. Set autonomy and guardrails within 10 minutes.',
      controls, model,
      setup: (r) => ({ vol: +(0.6 + r() * 0.9).toFixed(2), errK: +(0.5 + r() * 1.5).toFixed(2), review: +(0.006 + r() * 0.02).toFixed(3), note: 'Your agent and team differ. A more error-prone agent needs more human checks; costly reviewers push toward autonomy.' }),
      debrief: 'The right autonomy depends on the agent\'s accuracy, the stakes and the cost of oversight, and should be reviewed as the agent improves.' },
    reflect: { title: 'Where should AI decide?', prompts: ['How did you set autonomy in Mission 2, and why?', 'Explain why reversibility matters when deciding what an AI agent may do alone.', 'Choose an operation in India or your own country (a bank branch, a hospital pharmacy, an e-commerce warehouse). List three decisions and the autonomy level you would give an AI agent for each.'],
      rubric: [['Concepts', 'Correct use of autonomy levels, guardrails and oversight', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific decisions with justified levels', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'You have completed the DT in SOM lab. Revisit any simulation to raise your score.' }
  });
})();
