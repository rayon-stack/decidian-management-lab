// @page scm-m5-case scm/tech-business-case Tech Business Case
(function () {
  const controls = [
    { id: 'roll', label: 'Rollout', options: [['big', 'Big bang: all six warehouses at once'], ['phase', 'Pilot one warehouse, then phase the rest']], value: 'big' },
    { id: 'cust', label: 'Customisation of the software', options: [['low', 'Low: adapt processes to the standard package'], ['med', 'Medium: change only what is critical'], ['high', 'High: build every change users ask for']], value: 'high' },
    { id: 'train', label: 'Training and change management', options: [['one', 'One classroom course before go-live'], ['role', 'Role-based training plus floor support for 8 weeks']], value: 'one' },
    { id: 'data', label: 'Master data clean-up before go-live', options: [['none', 'None, load data as it is'], ['part', 'Fix the top 20 percent of items'], ['full', 'Full clean-up with a data owner']], value: 'none' }];
  function model(v, c) {
    const capex = c.base + { low: 0, med: 0.4, high: 1.1 }[v.cust] + (v.train === 'role' ? 0.35 : 0.1) + { none: 0, part: 0.15, full: 0.35 }[v.data];
    const run = c.run + { low: 0, med: 0.05, high: 0.18 }[v.cust];
    let target = 0.55 + (v.train === 'role' ? 0.2 : 0) + { none: 0, part: 0.1, full: 0.2 }[v.data] - { low: 0, med: 0.02, high: 0.12 }[v.cust];
    target = Math.min(1, target + (v.roll === 'phase' ? 0.05 : 0));
    const speed = v.roll === 'phase' ? [0.35, 0.8, 1, 1, 1] : [0.6, 0.85, 1, 1, 1];
    const shock = v.roll !== 'big' ? 0 : (v.data === 'none' || v.train === 'one') ? c.shock : +(0.45 * c.shock).toFixed(2);   // a failed big-bang go-live costs sales
    const flows = [-capex - shock]; let npv = -capex - shock, pay = null, cum = -capex - shock; const adopt = [];
    for (let y = 1; y <= 5; y++) { const a = target * speed[y - 1]; adopt.push(Math.round(a * 100)); const cf = c.benefit * a - run; flows.push(cf); npv += cf / Math.pow(1 + c.r, y); if (pay == null && cum + cf >= 0) pay = y - 1 + (-cum) / cf; cum += cf; }
    return { metric: npv, kpis: [['Five-year NPV (INR crore)', npv.toFixed(2)], ['Payback', pay == null ? 'Not within 5 years' : pay.toFixed(1) + ' years'], ['Adoption reached', Math.round(target * 100) + '%'], ['Up-front cost', capex.toFixed(2) + (shock ? ' + ' + shock + ' go-live loss' : '')]],
      chart: { type: 'bar', labels: ['Year 0', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5'], series: [{ name: 'Net cash flow (INR crore)', data: flows.map(x => +x.toFixed(2)) }] },
      note: (shock >= c.shock ? '<b style="color:var(--coral)">A big-bang go-live with weak data or training failed in its first weeks</b>, as at Hershey in 1999. ' : shock ? 'Even a well prepared big-bang go-live lost some sales in its first weeks. ' : '') + c.note };
  }
  const BASE = { base: 1.9, run: 0.35, benefit: 2.1, r: 0.12, shock: 1.2, note: 'Case: a pharma distributor in Hyderabad with six warehouses is buying a warehouse management system linked to its ERP.' };

  SIMKIT.run({
    id: 'scm-m5-case', course: 'SCM', courseKey: 'scm', module: 'M5', co: 'CO5', icon: '💻', bloom: 'L3 to L5', minutes: 55,
    title: 'Tech Business Case', tagline: 'Build the NPV case for a warehouse system, then learn from Hershey, Nike and FoxMeyer why adoption decides whether it pays.',
    concept: {
      idea: { title: 'Software pays only when people use it well.', html: `<p class="muted">Supply chain systems such as <b style="color:var(--ink)">ERP, WMS and TMS</b> promise fewer errors, lower stock and better service. A business case compares the up-front investment with yearly net benefits over several years using <b style="color:var(--ink)">net present value (NPV)</b> and <b style="color:var(--ink)">payback</b>.</p>
        <p class="muted" style="margin-top:12px">The benefits in the case assume people use the system fully and correctly. In practice, <b style="color:var(--ink)">adoption</b> depends on clean master data, limited customisation, good training, a business owner and a sensible rollout. Famous failures show the risk: Hershey's 1999 go-live disrupted Halloween deliveries, Nike reported large losses tied to a planning system in 2001, and FoxMeyer's troubled ERP project in the 1990s is often linked to its bankruptcy.</p>` },
      formula: { kicker: 'Net present value', f: 'NPV = -Investment + Σ (Benefit × Adoption - Run cost) / (1 + r)^t', note: 'Test the case with realistic adoption. If benefits reach only 60 percent of plan, many attractive cases turn negative.' },
      terms: [['ERP', 'enterprise resource planning: one system for finance, inventory, orders and purchasing'], ['WMS', 'warehouse management system: receiving, putaway, picking and stock accuracy'], ['Master data', 'core records such as item codes, pack sizes and customer addresses'], ['Big bang', 'switching every site to the new system at once'], ['Customisation', 'changing the standard software to fit local processes']],
      cases: [['Hershey, 1999', 'Hershey went live with new ERP and supply chain systems before its busiest season. Order and shipping problems left many Halloween orders unfilled.'],
        ['Nike, 2001', 'Nike reported a large profit shortfall that it linked to problems with a demand planning system, which led to the wrong shoes in the wrong places.'],
        ['FoxMeyer, 1990s', 'A US drug distributor whose ambitious ERP and warehouse automation project ran into serious trouble. Its failure is widely taught as a warning.'],
        ['Phased rollouts', 'Many firms now pilot one site, fix issues and then roll out wave by wave, trading speed for lower risk.'],
        ['Cloud ERP in India', 'Many Indian mid-sized firms moved to cloud ERP and WMS in recent years, lowering up-front cost but not the need for clean data and training.'],
        ['GST e-invoicing', 'India\'s e-invoicing and e-way bill rules pushed many firms to clean up master data and integrate systems.']],
      sources: 'Company reports and widely cited case studies of Hershey, Nike and FoxMeyer; Chopra and Meindl on IT in supply chains',
      extra: [{ kicker: 'Why projects fail', title: 'Four families of causes', cols: 2, items: [['People', 'No business owner, weak training, resistance'], ['Process', 'Old processes copied into new software'], ['Technology', 'Heavy customisation, poor integration, slow screens'], ['Data', 'Wrong item codes, pack sizes and batch rules']] }]
    },
    quiz: [
      { q: 'Investment INR 1 crore, net benefit INR 0.5 crore a year. What is simple payback?', o: ['2 years', '0.5 years', '5 years', '1.5 years'], a: 0 },
      { q: 'Which choice usually raises adoption of a new WMS?', o: ['Role-based training with floor support', 'Building every change users request', 'Going live at every site at once', 'Loading item data without checks'], a: 0 },
      { q: 'What happened at Hershey in 1999?', o: ['A system go-live disrupted Halloween deliveries', 'It moved all production to India', 'It closed every warehouse in one year', 'It replaced trucks with rail for sweets'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Diagnose the failure', bloom: 'L2', pick: 10,
        brief: 'Each statement comes from a troubled system rollout. Is the root cause about people, process, technology or data?',
        buckets: [{ id: 'p', label: 'People' }, { id: 'pr', label: 'Process' }, { id: 't', label: 'Technology' }, { id: 'd', label: 'Data' }],
        items: [{ t: 'Pickers print lists and enter data at the end of the shift', b: 'p', why: 'Users avoid the system: training and change management failed.' },
          { t: '900 of 12,000 items have the wrong pack size', b: 'd', why: 'Bad master data produces wrong picks and invoices.' },
          { t: 'The vendor built 31 custom screens; the system is slow at peak', b: 't', why: 'Heavy customisation hurt performance.' },
          { t: 'Putaway routes were never redesigned for the new system', b: 'pr', why: 'Old processes were copied into new software.' },
          { t: 'Nobody in the business owns the project; IT runs it alone', b: 'p', why: 'Missing business ownership.' },
          { t: 'Duplicate customer records under different names', b: 'd', why: 'Master data quality.' },
          { t: 'The WMS and ERP disagree on stock every evening', b: 't', why: 'Integration problem between systems.' },
          { t: 'Approvals still need three signatures on paper', b: 'pr', why: 'The process was not simplified.' },
          { t: 'Supervisors were trained a month before go-live and forgot', b: 'p', why: 'Training timing and support.' },
          { t: 'Wi-Fi does not reach the cold room where handhelds are used', b: 't', why: 'Infrastructure gap.' },
          { t: 'Expiry dates are typed in different formats', b: 'd', why: 'Data standards are missing.' },
          { t: 'Returns are handled differently at each warehouse', b: 'pr', why: 'Processes were not standardised.' }],
        debriefTitle: 'Technology is rarely the only problem', debrief: 'Most failures mix people, process and data causes. Fixing only the software leaves the real problems in place.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Build a business case that will come true', bloom: 'L4', panel: 'Implementation choices', goal: 'max', floor: -1, metricName: 'five-year NPV (INR crore)', metricDp: 2,
        brief: 'A Hyderabad pharma distributor with six warehouses is buying a WMS. Full benefits would be about INR 2.1 crore a year. Choose the rollout, customisation, training and data clean-up that give the highest five-year NPV at 12 percent.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Spend on adoption, not on customisation', debrief: 'The best cases pilot first, keep customisation low or medium, invest in role-based training and clean the master data. Those choices cost a little more up front and decide whether the benefits ever arrive.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Go-live decisions', bloom: 'L5',
        brief: 'Your pilot warehouse went live three months ago. Adoption is 60 percent. The vendor wants an order for the next five sites. Decide.',
        start: { npv: 50, adopt: 60, risk: 50 },
        kpis: [{ key: 'npv', label: 'NPV index' }, { key: 'adopt', label: 'Adoption', suffix: '%' }, { key: 'risk', label: 'Project risk', suffix: '%' }],
        rounds: [
          { title: 'Next phase', text: 'The board expects the rollout to finish this year.', options: [
            { t: 'Make the next phase conditional on 85 percent adoption at the pilot', fx: { npv: 8, adopt: 10, risk: -15 }, note: 'Stage gates protect the investment. Fix the pilot before scaling it.' },
            { t: 'Sign for all five sites now to keep the schedule', fx: { npv: -10, risk: 18 }, note: 'Scaling a half-working setup multiplies its problems.' }] },
          { title: 'Change requests', text: 'Users have raised 38 change requests.', options: [
            { t: 'Accept only those that are legal or safety critical; change processes for the rest', fx: { npv: 6, risk: -8, adopt: 3 }, note: 'Less customisation means faster screens, easier upgrades and lower cost.' },
            { t: 'Build all 38', fx: { npv: -8, risk: 10, adopt: -2 }, note: 'Heavy customisation was one of the classic failure causes.' }] },
          { title: 'Peak season', text: 'The next go-live date falls in the monsoon season peak for medicines.', options: [
            { t: 'Move go-live to a quieter month', fx: { npv: 4, risk: -10 }, note: 'Hershey went live before its busiest season. Avoid that mistake.' },
            { t: 'Keep the date', fx: { risk: 12, npv: -4 }, note: 'A go-live glitch in peak season hits the most customers.' }] },
          { title: 'Benefit tracking', text: 'Nobody measures whether the benefits are arriving.', options: [
            { t: 'Track five KPIs monthly: accuracy, picking errors, expiries, productivity, adoption', fx: { npv: 5, adopt: 6 }, note: 'What gets measured gets managed. Benefits need an owner.' },
            { t: 'Wait for the annual audit', fx: { npv: -3, adopt: -3 }, note: 'Problems grow for a year before anyone sees them.' }] }],
        score: (s) => 0.45 * Math.min(100, s.npv) + 0.35 * s.adopt + 0.2 * (100 - s.risk),
        summary: (s) => 'NPV index ' + s.npv + ', adoption ' + s.adopt + '%, project risk ' + s.risk + '%.',
        debriefTitle: 'Projects succeed in the details', debrief: 'Stage gates, limited customisation, sensible timing and benefit tracking are what separate successful rollouts from the case studies of failure.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your system, your numbers', minutes: 10, bloom: 'L5', panel: 'Implementation choices', goal: 'max', floor: -1, metricName: 'five-year NPV (INR crore)', metricDp: 2,
      brief: 'Your team code changes the investment, benefits, run cost, discount rate and the cost of a failed go-live. Find the highest NPV within 10 minutes.',
      controls, model,
      setup: (r) => ({ base: +(1 + r() * 2).toFixed(2), run: +(0.2 + r() * 0.3).toFixed(2), benefit: +(1.2 + r() * 2).toFixed(2), r: +(0.1 + r() * 0.06).toFixed(2), shock: +(0.5 + r() * 1.5).toFixed(2), note: 'Your project has its own costs and benefits. Watch adoption and payback as well as NPV.' }),
      debrief: 'Across very different projects, the choices that raise adoption usually raise NPV. Technology value is realised by people.' },
    reflect: { title: 'When does technology pay?', prompts: ['Which choice changed your NPV the most in Mission 2, and why?', 'Why is adoption the most important number in a technology business case?', 'Pick a system a company you know, in India or your own country uses (ERP, WMS, TMS or a planning tool). Name two risks to its benefits and how you would manage them.'],
      rubric: [['Financial reasoning', 'Correct use of NPV and payback with own numbers', 'Correct concepts', 'Partly correct', 'Incorrect'], ['Adoption insight', 'Links adoption to people, process and data', 'Links to one or two', 'Mentions adoption', 'Missing'], ['Risk management', 'Two specific risks with actions', 'One specific risk', 'Generic risks', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Control Tower shows how live data helps managers act on exceptions.' }
  });
})();
