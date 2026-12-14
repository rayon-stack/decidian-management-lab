// @page som-blueprint som/service-blueprint Service Blueprint
(function () {
  // Erlang C: average wait in queue for an M/M/c station (minutes); a large value if overloaded
  function wq(lam, mu, c) {
    const a = lam / mu, rho = a / c; if (rho >= 0.98) return 240;
    let sum = 0, term = 1; for (let k = 0; k < c; k++) { if (k > 0) term *= a / k; sum += term; }
    const last = term * a / c; const pc = last / (1 - rho); const P = pc / (sum + pc);
    return P / (c * mu - lam) * 60;
  }
  const ST = [['reg', 'Registration', 1, 6], ['tri', 'Triage and vitals', 1, 6], ['doc', 'Doctor consultation', 6, 16], ['ph', 'Pharmacy', 1, 6], ['bill', 'Billing', 1, 4]];
  const controls = ST.map(([id, l, mn, mx]) => ({ id, label: 'Staff at ' + l, min: mn, max: mx, step: 1, value: id === 'doc' ? 16 : id === 'bill' ? 1 : id === 'reg' ? 2 : 2 }))
    .concat([{ id: 'pre', label: 'Online pre-registration and ABHA-linked records', options: [['no', 'No'], ['yes', 'Yes (INR 400 an hour to run)']], value: 'no' },
      { id: 'one', label: 'Pay at the pharmacy counter (merge billing into pharmacy)', options: [['no', 'No: separate billing queue'], ['yes', 'Yes: one-stop payment']], value: 'no' }]);
  function model(v, c) {
    const svc = { reg: v.pre === 'yes' ? c.reg * 0.45 : c.reg, tri: c.tri, doc: c.doc, ph: c.ph + (v.one === 'yes' ? c.bill * 0.6 : 0), bill: c.bill };
    const waits = {}; let total = 0; const steps = v.one === 'yes' ? ST.filter(s => s[0] !== 'bill') : ST;
    steps.forEach(([k]) => { const w = wq(c.lam, 60 / svc[k], v[k]); waits[k] = w; total += w + svc[k]; });
    const staffCost = steps.reduce((a, [k]) => a + v[k] * (k === 'doc' ? c.docCost : c.staffCost), 0) + (v.pre === 'yes' ? 400 : 0);
    const waitCost = c.lam * total * c.minVal;
    const cost = staffCost + waitCost;
    const worst = steps.reduce((a, [k, l]) => waits[k] > a[0] ? [waits[k], l] : a, [0, '']);
    return { metric: cost, kpis: [['Cost per hour incl. patient time (INR)', Math.round(cost).toLocaleString('en-IN')], ['Average visit time', Math.round(total) + ' min'], ['Longest queue', worst[1] + ' (' + Math.round(worst[0]) + ' min)'], ['Staff cost per hour', 'INR ' + Math.round(staffCost).toLocaleString('en-IN')]],
      chart: { type: 'bar', stacked: true, labels: steps.map(s => s[1]), y: 'Minutes', series: [{ name: 'Waiting', data: steps.map(([k]) => +Math.min(120, waits[k]).toFixed(1)), stack: 'a' }, { name: 'Service', data: steps.map(([k]) => +svc[k].toFixed(1)), stack: 'a' }] },
      note: c.note };
  }
  const BASE = { lam: 60, reg: 3, tri: 4, doc: 12, ph: 4, bill: 2.5, docCost: 1800, staffCost: 350, minVal: 6, note: 'Case: the outpatient department (OPD) of a 300-bed hospital in Hyderabad sees about 60 patients an hour in the morning. Patient time is valued at INR 6 a minute to reflect lost wages and satisfaction.' };

  SIMKIT.run({
    id: 'som-blueprint', course: 'SOM', courseKey: 'som', module: 'M1', co: '', icon: '🗺️', bloom: 'L3 to L5', minutes: 45,
    title: 'Service Blueprint', tagline: 'Map a hospital OPD visit line by line, find the fail points and staff each step so patients stop waiting.',
    concept: {
      idea: { title: 'Draw the service from the customer\'s side first.', html: `<p class="muted">A <b style="color:var(--ink)">service blueprint</b>, introduced by Lynn Shostack in 1984, maps a service in layers: <b style="color:var(--ink)">customer actions</b>, <b style="color:var(--ink)">onstage</b> employee actions the customer sees, <b style="color:var(--ink)">backstage</b> actions they do not see, and <b style="color:var(--ink)">support processes</b> such as IT and supplies. The <b style="color:var(--ink)">line of visibility</b> separates what customers see from what they do not.</p>
        <p class="muted" style="margin-top:12px">Blueprints reveal <b style="color:var(--ink)">fail points</b> and <b style="color:var(--ink)">waits</b>. In a hospital OPD, patients often spend far more time waiting than being treated, and the longest queue (the bottleneck) sets the experience. Removing steps (such as a separate billing queue), shifting work before the visit (online registration) and balancing staff across steps usually beat adding more doctors.</p>` },
      formula: { kicker: 'Waiting at a step', f: 'Utilisation ρ = Arrival rate ÷ (Servers × Service rate)\nAs ρ approaches 1, waiting time rises very steeply', note: 'A step at 95 percent utilisation can create long queues even if every other step is fast.' },
      terms: [['Service blueprint', 'a layered map of a service process'], ['Line of visibility', 'separates what customers see from backstage work'], ['Fail point', 'a step where errors or delays are likely'], ['Poka-yoke', 'mistake-proofing a step'], ['Moment of truth', 'a contact that shapes the customer\'s view']],
      cases: [['Shostack (1984)', 'Lynn Shostack introduced the service blueprint in Harvard Business Review.'],
        ['Indian hospital OPDs', 'Large public and private hospitals handle thousands of outpatients a day, where registration and pharmacy queues are common pain points.'],
        ['ABHA and ABDM', 'India\'s Ayushman Bharat Digital Mission enables scan-and-share registration that cuts registration time.'],
        ['Aravind Eye Care', 'Designs patient flow so doctors spend their time on what only doctors can do.'],
        ['Banks', 'Token systems and digital pre-filling reduce branch queues.'],
        ['Airports', 'DigiYatra face-based entry removes manual ID checks from the passenger journey.']],
      sources: 'Shostack (1984), Designing Services That Deliver, HBR; Bitner, Ostrom and Morgan (2008); Jacobs and Chase, Operations and Supply Chain Management, service process chapter',
      extra: [{ kicker: 'Blueprint layers', title: 'From customer to support', cols: 2, items: [['Customer actions', 'Arrive, register, wait, consult, pay'], ['Onstage', 'Receptionist, nurse, doctor, pharmacist'], ['Backstage', 'Record retrieval, lab work, billing entry'], ['Support', 'Hospital IT system, drug stock, payment gateway']] }]
    },
    quiz: [
      { q: '60 patients an hour; 4 pharmacists each serve 15 an hour. Utilisation?', o: ['100 percent', '25 percent', '60 percent', '4 percent'], a: 0 },
      { q: 'What does the line of visibility separate?', o: ['What customers see from backstage work', 'Doctors from nurses', 'Cash from cards', 'Morning from evening'], a: 0 },
      { q: 'Which change usually cuts total visit time most cheaply?', o: ['Remove or merge steps and fix the bottleneck', 'Add doctors at a step that is not the bottleneck', 'Ask patients to come earlier', 'Print more forms'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which layer?', bloom: 'L2', pick: 10, panel: 'Place each step in its blueprint layer',
        brief: 'Place each step of an OPD visit in the right layer of the service blueprint.',
        buckets: [{ id: 'c', label: 'Customer action' }, { id: 'o', label: 'Onstage' }, { id: 'b', label: 'Backstage' }, { id: 's', label: 'Support process' }],
        items: [{ t: 'Patient takes a token at the entrance', b: 'c', why: 'Done by the patient.' },
          { t: 'Receptionist enters details while the patient waits', b: 'o', why: 'Seen by the patient.' },
          { t: 'Records clerk retrieves old files', b: 'b', why: 'Not seen.' },
          { t: 'Hospital information system stores records', b: 's', why: 'Support system.' },
          { t: 'Nurse measures blood pressure', b: 'o', why: 'Visible contact.' },
          { t: 'Lab technician runs the blood test', b: 'b', why: 'Behind the scenes.' },
          { t: 'Patient waits outside the doctor\'s room', b: 'c', why: 'Customer action.' },
          { t: 'Drug procurement keeps the pharmacy stocked', b: 's', why: 'Support process.' },
          { t: 'Doctor explains the diagnosis', b: 'o', why: 'Onstage.' },
          { t: 'Billing staff code the visit for insurance', b: 'b', why: 'Backstage.' },
          { t: 'Patient pays at the counter', b: 'c', why: 'Customer action.' },
          { t: 'Payment gateway processes UPI', b: 's', why: 'Support.' }],
        debriefTitle: 'See the whole service', debrief: 'Most delays start backstage or in support systems, even though patients feel them onstage.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Fix the OPD', bloom: 'L4', panel: 'Your OPD design', goal: 'min', sharp: 2, metricName: 'cost per hour including patient time (INR)', metricDp: 0,
        brief: 'The OPD has added doctors but kept one billing clerk and two pharmacists. Patients still wait for hours. Staff every step and try online pre-registration and one-stop payment. Watch the waiting bars.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Balance the steps, remove a step, shift work earlier', debrief: 'The pharmacy and billing queues were the bottlenecks, not the doctors. Enough staff at each step to keep utilisation below about 85 percent, plus online pre-registration, cut visit time sharply. Merging payment into the pharmacy also works if the pharmacy gets enough staff. Extra doctors beyond need only add cost.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Patient experience', bloom: 'L5',
        brief: 'Four ideas for improving the OPD experience come up.',
        start: { exp: 50, cost: 50, safety: 70 },
        kpis: [{ key: 'exp', label: 'Patient experience', suffix: '%' }, { key: 'cost', label: 'Cost index' }, { key: 'safety', label: 'Patient safety', suffix: '%' }],
        rounds: [
          { title: 'Waiting area', text: 'Patients cannot tell how long they will wait.', options: [
            { t: 'Show live token numbers and expected waits on screens and SMS', fx: { exp: 12, cost: 2 }, note: 'Uncertain waits feel longer than known waits.' },
            { t: 'Add more chairs only', fx: { exp: 2, cost: 2 }, note: 'Comfort helps a little; certainty helps more.' }] },
          { title: 'Fail point', text: 'Prescriptions are sometimes misread at the pharmacy.', options: [
            { t: 'Use e-prescriptions sent directly to the pharmacy', fx: { safety: 15, exp: 4 }, note: 'Mistake-proofing at a fail point.' },
            { t: 'Ask pharmacists to be more careful', fx: { safety: 2 }, note: 'Exhortation rarely prevents errors.' }] },
          { title: 'Doctor time', text: 'Doctors fill forms during consultations.', options: [
            { t: 'Move form-filling to nurses and digital templates', fx: { exp: 8, cost: -3 }, note: 'Let scarce doctors do what only they can do.' },
            { t: 'Keep as is', fx: { exp: -2 }, note: 'Doctor time stays the bottleneck.' }] },
          { title: 'Appointments', text: 'Everyone arrives at 9 am.', options: [
            { t: 'Give time-slot appointments and stagger arrivals', fx: { exp: 10, cost: -4 }, note: 'Smoother arrivals cut peak queues.' },
            { t: 'Keep first come, first served', fx: { exp: -4 }, note: 'Morning peak overloads every step.' }] }],
        score: (s) => 0.45 * Math.min(100, s.exp) + 0.2 * (100 - Math.max(0, s.cost - 20)) + 0.35 * Math.min(100, s.safety),
        summary: (s) => 'Experience ' + s.exp + '%, cost index ' + s.cost + ', safety ' + s.safety + '%.',
        debriefTitle: 'Design the experience', debrief: 'Visible waits, mistake-proofing, role redesign and smoothed arrivals improve both experience and safety.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your clinic, your queues', minutes: 10, bloom: 'L5', panel: 'Your OPD design', goal: 'min', sharp: 2, metricName: 'cost per hour including patient time (INR)', metricDp: 0,
      brief: 'Your team code changes arrivals, service times and staff costs. Find the cheapest design within 10 minutes.',
      controls, model,
      setup: (r) => ({ lam: Math.round(35 + r() * 35), reg: +(2 + r() * 2.5).toFixed(1), tri: +(3 + r() * 2.5).toFixed(1), doc: +(8 + r() * 6).toFixed(1), ph: +(2.5 + r() * 3).toFixed(1), bill: +(1.5 + r() * 2).toFixed(1), docCost: Math.round(1200 + r() * 1400), staffCost: Math.round(250 + r() * 250), minVal: +(3 + r() * 6).toFixed(1), note: 'Your clinic differs. Find the step with the highest utilisation first.' }),
      debrief: 'Whatever the numbers, the bottleneck step sets the wait. Balance staff so no step runs close to full.' },
    reflect: { title: 'Where does your time go in a service?', prompts: ['What changes cut visit time most in Mission 2?', 'Why can adding doctors fail to cut waiting time?', 'Blueprint a service you used recently (a bank, a passport office, a restaurant). Mark one fail point and one wait, and suggest a fix.'],
      rubric: [['Concepts', 'Correct blueprint layers, bottleneck and utilisation', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear blueprint with a realistic fix', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 2 starts with Line Balancing.' }
  });
})();
