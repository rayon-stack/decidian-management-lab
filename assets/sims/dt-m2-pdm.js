// @page dt-m2-pdm som/predictive-maintenance Predictive Maintenance
(function () {
  const controls = [
    { id: 'th', label: 'Alert threshold on the health score (1 = very sensitive, 9 = alert only when nearly failed)', min: 1, max: 9, step: 0.5, value: 2 },
    { id: 'sens', label: 'Sensors on each pump', options: [['vib', 'Vibration only'], ['multi', 'Vibration, temperature and motor current']], value: 'vib' },
    { id: 'spare', label: 'Critical spares', options: [['none', 'Order when needed (5-day lead time)'], ['stock', 'Keep one set of bearings and seals in stock']], value: 'none' }];
  function parts(th, v, c) {
    const shift = v.sens === 'multi' ? 1.6 : 0;                             // richer signals detect faults earlier and with fewer false alarms
    const fa = c.fa * Math.exp(-0.45 * (th + shift * 0.6));
    const miss = c.fails / (1 + Math.exp(-(th - 5.5 - shift) * 0.9));
    const caught = c.fails - miss;
    const planned = v.spare === 'stock' ? c.plan * 0.8 : c.plan;
    const unplanned = v.spare === 'stock' ? c.unplan * 0.7 : c.unplan;
    const fixed = (v.sens === 'multi' ? c.multi : 0) + (v.spare === 'stock' ? c.spareCost : 0);
    return { fa, miss, caught, total: fa * c.faCost + caught * planned + miss * unplanned + fixed, fixed };
  }
  function model(v, c) {
    const p = parts(v.th, v, c);
    const ths = []; for (let t = 1; t <= 9; t += 0.5) ths.push(t);
    return { metric: p.total, kpis: [['Yearly maintenance cost (INR lakh)', p.total.toFixed(1)], ['False alarms a year', p.fa.toFixed(1)], ['Failures caught early', p.caught.toFixed(1) + ' of ' + c.fails], ['Failures missed', p.miss.toFixed(1)]],
      chart: { type: 'line', labels: ths.map(String), x: 'Alert threshold', y: 'INR lakh a year', series: [{ name: 'Total cost', data: ths.map(t => +parts(t, v, c).total.toFixed(1)) }, { name: 'Cost of false alarms', data: ths.map(t => +(parts(t, v, c).fa * c.faCost).toFixed(1)), dash: [5, 4] }, { name: 'Cost of missed failures', data: ths.map(t => +(parts(t, v, c).miss * (v.spare === 'stock' ? c.unplan * 0.7 : c.unplan)).toFixed(1)), dash: [2, 3] }] },
      note: c.note };
  }
  const BASE = { fa: 60, fails: 8, faCost: 0.8, plan: 1.5, unplan: 11, multi: 4, spareCost: 2.5, note: 'Case: 12 cooling-water pumps at a steel plant in Karnataka. About 8 bearing or seal failures happen a year. A surprise failure stops a rolling mill line.' };

  SIMKIT.run({
    id: 'dt-m2-pdm', course: 'SOM', courseKey: 'som', module: 'M2', co: 'CO2', icon: '🔧', bloom: 'L3 to L5', minutes: 45,
    title: 'Predictive Maintenance', tagline: 'Set the alert threshold, choose the sensors and decide on spares for critical pumps at a Karnataka steel plant.',
    concept: {
      idea: { title: 'Fix it just before it breaks.', html: `<p class="muted">Maintenance has evolved from <b style="color:var(--ink)">reactive</b> (run to failure) to <b style="color:var(--ink)">preventive</b> (fixed schedules) to <b style="color:var(--ink)">predictive</b> (act on the machine\'s condition). Sensors for vibration, temperature, current and oil quality feed a health score. When the score crosses a threshold, the team plans a repair before the machine fails.</p>
        <p class="muted" style="margin-top:12px">The hard part is the <b style="color:var(--ink)">threshold</b>. Too sensitive, and the team chases false alarms and stops healthy machines. Too relaxed, and failures slip through. The <b style="color:var(--ink)">P-F curve</b> describes this window: from the point a fault becomes detectable (P) to functional failure (F). Better sensors widen the window and make it easier to act in time.</p>` },
      formula: { kicker: 'Expected yearly cost', f: 'Cost = False alarms × Inspection cost + Caught failures × Planned repair + Missed failures × Unplanned repair + Fixed costs', note: 'An unplanned failure often costs five to ten times a planned repair because of lost production and rush repairs.' },
      terms: [['Condition monitoring', 'measuring signals that show machine health'], ['P-F interval', 'the time between a detectable fault and a failure'], ['False alarm', 'an alert when the machine is actually healthy'], ['Missed failure', 'a failure with no alert in time'], ['Remaining useful life (RUL)', 'estimated time before a component fails']],
      cases: [['Indian steel plants', 'Large Indian steel makers have described using sensors and analytics to monitor critical equipment.'],
        ['Indian Railways', 'Has used online monitoring of rolling stock to detect faults in wheels and bearings.'],
        ['Wind farms', 'Operators monitor gearbox vibration to plan repairs before costly failures.'],
        ['Airlines', 'Engine health monitoring sends data in flight so maintenance can be planned at the next stop.'],
        ['Power plants', 'Utilities monitor turbines and pumps to avoid forced outages.'],
        ['NASA bearing data', 'Public run-to-failure datasets are widely used to train and test predictive models.']],
      sources: 'Moubray (1997), Reliability-centred Maintenance; ISO 17359 on condition monitoring; industry case descriptions',
      extra: [{ kicker: 'Confusion matrix', title: 'Four outcomes of an alert system', cols: 2, items: [['True alert', 'Fault found and fixed in time'], ['False alarm', 'Healthy machine stopped for nothing'], ['Missed failure', 'Breakdown with no warning'], ['True quiet', 'No alert, no fault']] }]
    },
    quiz: [
      { q: 'Lowering the alert threshold (more sensitive) usually does what?', o: ['More false alarms, fewer missed failures', 'Fewer false alarms and fewer missed failures', 'More missed failures', 'No change'], a: 0 },
      { q: 'What is the P-F interval?', o: ['Time from a detectable fault to failure', 'Time between two preventive services', 'Time to order spares', 'Time to train a model'], a: 0 },
      { q: 'Why can better sensors cut both false alarms and missed failures?', o: ['They detect faults earlier and more clearly', 'They lower repair costs directly', 'They remove the need for a threshold', 'They stop all failures'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which strategy?', bloom: 'L2', pick: 10, panel: 'Classify each maintenance practice',
        brief: 'Classify each practice at the steel plant as reactive, preventive or predictive.',
        buckets: [{ id: 'r', label: 'Reactive' }, { id: 'p', label: 'Preventive' }, { id: 'd', label: 'Predictive' }],
        items: [{ t: 'Replace pump bearings every 6 months', b: 'p', why: 'Time-based schedule.' },
          { t: 'Repair the pump when it stops', b: 'r', why: 'Run to failure.' },
          { t: 'Change bearings when vibration rises above a set level', b: 'd', why: 'Condition-based action.' },
          { t: 'Oil change every 2,000 running hours', b: 'p', why: 'Usage-based schedule.' },
          { t: 'Thermal camera shows a hot motor; repair planned for Sunday', b: 'd', why: 'Condition triggers planned repair.' },
          { t: 'Light bulbs replaced when they burn out', b: 'r', why: 'Cheap, non-critical: run to failure is fine.' },
          { t: 'A model estimates 12 days of remaining life', b: 'd', why: 'Remaining useful life prediction.' },
          { t: 'Annual overhaul during shutdown', b: 'p', why: 'Calendar-based.' },
          { t: 'Call the vendor after a breakdown', b: 'r', why: 'Reactive.' },
          { t: 'Oil analysis shows metal particles; inspect gearbox', b: 'd', why: 'Condition signal.' },
          { t: 'Replace filters monthly', b: 'p', why: 'Fixed interval.' },
          { t: 'Motor current signature shows rotor fault', b: 'd', why: 'Condition monitoring.' }],
        debriefTitle: 'Match strategy to criticality', debrief: 'Predictive maintenance suits critical, costly assets. Cheap, non-critical items can run to failure. Preventive suits wear that is regular and predictable.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Tune the alert system', bloom: 'L4', panel: 'Your maintenance setup', goal: 'min', sharp: 3, metricName: 'yearly maintenance cost (INR lakh)', metricDp: 1,
        brief: 'Twelve critical pumps, about 8 failures a year. A false alarm costs INR 0.8 lakh, a planned repair 1.5 lakh and a surprise failure 11 lakh. Set the threshold, sensors and spares for the lowest total cost.',
        controls, setup: () => BASE, model,
        debriefTitle: 'The sweet spot is in the middle', debrief: 'The cost curve is U-shaped. Richer sensors move the sweet spot and lower the whole curve. Keeping critical spares makes every repair cheaper and faster.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Alert at 2 am', bloom: 'L5',
        brief: 'Pump 7\'s health score drops sharply at 2 am. The mill has an export order due tomorrow.',
        start: { uptime: 70, cost: 50, safety: 70 },
        kpis: [{ key: 'uptime', label: 'Mill uptime', suffix: '%' }, { key: 'cost', label: 'Cost index' }, { key: 'safety', label: 'Safety', suffix: '%' }],
        rounds: [
          { title: 'First response', text: 'The model says failure within 36 hours is likely.', options: [
            { t: 'Switch to the standby pump and inspect pump 7', fx: { uptime: 8, safety: 6 }, note: 'Redundancy lets you act without stopping the mill.' },
            { t: 'Ignore it until the order ships', fx: { uptime: -15, cost: 15, safety: -10 }, note: 'A failure mid-order is the worst outcome.' }] },
          { title: 'Diagnosis', text: 'The inspection finds early bearing wear.', options: [
            { t: 'Replace the bearing now with stocked spares', fx: { cost: 3, uptime: 4 }, note: 'Planned repair is cheap compared with a breakdown.' },
            { t: 'Run it a week longer to save the bearing', fx: { cost: 6, safety: -6 }, note: 'Pushing past the warning raises risk.' }] },
          { title: 'False alarms', text: 'Operators complain about frequent false alarms on other pumps.', options: [
            { t: 'Review the model with operators and tune thresholds', fx: { uptime: 4, safety: 4 }, note: 'Operator trust is essential; ignored alerts are worthless.' },
            { t: 'Switch alarms off on noisy pumps', fx: { uptime: -6, safety: -8 }, note: 'Silencing alarms hides real failures too.' }] },
          { title: 'Learning', text: 'What do you do with the failed bearing?', options: [
            { t: 'Label the data from this event and retrain the model', fx: { uptime: 5, cost: -3 }, note: 'Each event improves the model.' },
            { t: 'Throw it away', fx: { uptime: -2 }, note: 'You lose a training example.' }] }],
        score: (s) => 0.4 * Math.min(100, s.uptime) + 0.25 * (100 - s.cost) + 0.35 * Math.min(100, s.safety),
        summary: (s) => 'Uptime ' + s.uptime + '%, cost index ' + s.cost + ', safety ' + s.safety + '%.',
        debriefTitle: 'Predictions need actions and trust', debrief: 'A prediction is only useful if the team can act on it safely, trusts the alerts and feeds every event back into the model.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your plant, your costs', minutes: 10, bloom: 'L5', panel: 'Your maintenance setup', goal: 'min', sharp: 3, metricName: 'yearly maintenance cost (INR lakh)', metricDp: 1,
      brief: 'Your team code changes failure rates and costs. Use the curve to find the lowest total cost within 10 minutes.',
      controls, model,
      setup: (r) => ({ fa: Math.round(40 + r() * 50), fails: Math.round(4 + r() * 8), faCost: +(0.4 + r() * 1).toFixed(1), plan: +(1 + r() * 1.5).toFixed(1), unplan: +(6 + r() * 12).toFixed(1), multi: +(2 + r() * 5).toFixed(1), spareCost: +(1.5 + r() * 3).toFixed(1), note: 'Your plant\'s costs differ. When surprise failures are very costly, a more sensitive threshold pays.' }),
      debrief: 'The best threshold depends on the ratio of failure cost to false alarm cost. Know your costs before you tune the model.' },
    reflect: { title: 'When is predictive maintenance worth it?', prompts: ['What threshold and setup did you choose in Mission 2, and why?', 'Explain the trade-off between false alarms and missed failures.', 'Pick an asset in a firm in India or your own country (a metro train, a hospital MRI, a cold room). Would you use reactive, preventive or predictive maintenance? Justify with costs.'],
      rubric: [['Maintenance concepts', 'Correct use of strategies, threshold and P-F', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific asset with justified choice', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Digital Twin What-if tests a line change before touching the floor.' }
  });
})();
