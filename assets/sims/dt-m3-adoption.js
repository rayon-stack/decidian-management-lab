// @page dt-m3-adoption som/adoption-curve Adoption Curve
(function () {
  const controls = [
    { id: 'tr', label: 'Training', options: [['none', 'Email with a user manual'], ['class', 'One classroom session'], ['role', 'Role-based training plus floor support']], value: 'class' },
    { id: 'ch', label: 'Trained champions per depot', min: 0, max: 3, step: 1, value: 0 },
    { id: 'ui', label: 'Screens', options: [['std', 'Vendor default screens'], ['simple', 'Redesign the five most used screens with users']], value: 'std' },
    { id: 'go', label: 'Go-live timing', options: [['peak', 'Two weeks before the Diwali peak'], ['calm', 'After the peak, in a quiet month']], value: 'peak' },
    { id: 'old', label: 'Old system', options: [['keep', 'Keep it running in parallel with no end date'], ['sunset', 'Switch it off after 6 weeks']], value: 'keep' }];
  function curve(v, c) {
    let p = 0.01 + { none: 0, class: 0.012, role: 0.03 }[v.tr] + (v.ui === 'simple' ? 0.01 : 0);
    let q = 0.15 + 0.2 * (1 - Math.exp(-0.9 * v.ch)) + (v.ui === 'simple' ? 0.05 : 0);
    let M = 0.7 + { none: 0, class: 0.08, role: 0.18 }[v.tr] + (v.ui === 'simple' ? 0.05 : 0) + 0.02 * v.ch;
    if (v.go === 'peak') { p *= 0.6; q *= 0.8; }
    const out = []; let A = 0;
    for (let w = 1; w <= 26; w++) {
      const Mw = v.old === 'keep' ? Math.min(M, 0.78) : (w > 6 ? Math.min(1, M + 0.12) : M);   // switching off the old system pushes the late majority
      A = Math.min(Mw, A + (p + q * A) * (Mw - A)); out.push(A);
    }
    return out;
  }
  function model(v, c) {
    const a = curve(v, c);
    const benefit = a.reduce((s, x) => s + x, 0) * c.users * c.wk / 100000;            // INR lakh over 26 weeks
    const cost = { none: 0, class: 0.004, role: 0.012 }[v.tr] * c.users + v.ch * c.champ * 20 + (v.ui === 'simple' ? 4 : 0) + (v.old === 'keep' ? c.dual : c.dual * 0.25);
    const shock = (v.go === 'peak' ? c.peakRisk : 0) * (v.tr === 'role' ? 0.4 : 1) + (v.old === 'sunset' && v.tr === 'none' ? c.peakRisk * 0.6 : 0);
    const net = benefit - cost - shock;
    return { metric: net, kpis: [['Net benefit in 26 weeks (INR lakh)', net.toFixed(1)], ['Users active at week 26', Math.round(a[25] * 100) + '%'], ['Week when half are active', (() => { const i = a.findIndex(x => x >= 0.5); return i < 0 ? 'Not reached' : 'Week ' + (i + 1); })()], ['Go-live disruption cost', shock.toFixed(1)]],
      chart: { type: 'line', labels: a.map((_, i) => 'W' + (i + 1)), y: 'Share of users active', ymax: 1, series: [{ name: 'Your rollout', data: a.map(x => +x.toFixed(3)) }] },
      note: c.note };
  }
  const BASE = { users: 600, wk: 1000, champ: 0.3, dual: 6, peakRisk: 14, note: 'Case: a Kolkata FMCG distributor rolls out a mobile order-and-delivery app to 600 salespeople and drivers across 20 depots. Each active user saves about INR 1,000 a week in errors and time.' };

  SIMKIT.run({
    id: 'dt-m3-adoption', course: 'SOM', courseKey: 'som', module: 'M3', co: 'CO3', icon: '📈', bloom: 'L3 to L4', minutes: 45,
    title: 'Adoption Curve', tagline: 'Training, champions, screen design and go-live timing decide who actually uses a new system. Shape the S-curve for a Kolkata distributor.',
    concept: {
      idea: { title: 'Software creates value only when people use it.', html: `<p class="muted">Adoption of a new system usually follows an <b style="color:var(--ink)">S-curve</b>. Rogers\' <b style="color:var(--ink)">diffusion of innovations</b> describes innovators, early adopters, the early and late majority and laggards. The <b style="color:var(--ink)">Bass model</b> captures two forces: <b style="color:var(--ink)">innovation</b> (people who start because of training and communication) and <b style="color:var(--ink)">imitation</b> (people who start because colleagues use it).</p>
        <p class="muted" style="margin-top:12px">The <b style="color:var(--ink)">Technology Acceptance Model</b> (Davis, 1989) adds that people adopt what they find <b style="color:var(--ink)">useful</b> and <b style="color:var(--ink)">easy to use</b>. Managers can shape the curve: good training, local champions, simple screens, sensible timing and a clear end date for the old system all speed adoption.</p>` },
      formula: { kicker: 'Bass diffusion', f: 'New adopters = (p + q × Share already using) × (Ceiling - Share already using)', note: 'p is the innovation effect (training, communication). q is the imitation effect (champions, peers). The ceiling is the share who will ever adopt.' },
      terms: [['S-curve', 'slow start, rapid middle, slow finish'], ['Innovation effect (p)', 'adoption driven by outside push such as training'], ['Imitation effect (q)', 'adoption driven by peers who already use it'], ['Champion', 'a trained local user who helps colleagues'], ['Perceived ease of use', 'how easy users believe the system is, a key TAM factor']],
      cases: [['UPI adoption', 'India\'s UPI grew along a steep S-curve as merchants and users saw others using it.'],
        ['GST e-way bills', 'Transporters and shippers adopted e-way bills quickly because the old process was switched off.'],
        ['Sales force apps', 'Indian FMCG companies equip large field sales teams with mobile ordering apps.'],
        ['Champion networks', 'Large ERP rollouts often train "super users" in each site to support colleagues.'],
        ['Peak-season freezes', 'Retailers and e-commerce firms usually freeze system changes before festival sales.'],
        ['TAM research', 'Davis\'s Technology Acceptance Model is one of the most cited models in information systems research.']],
      sources: 'Rogers (2003), Diffusion of Innovations; Bass (1969), Management Science; Davis (1989), MIS Quarterly',
      extra: [{ kicker: 'Rogers\' adopter groups', title: 'Who adopts when', cols: 3, items: [['Innovators and early adopters', 'About 16 percent; keen to try'], ['Early and late majority', 'About 68 percent; follow proof and peers'], ['Laggards', 'About 16 percent; adopt when the old way ends']] }]
    },
    quiz: [
      { q: 'In the Bass model, what drives the imitation effect?', o: ['Colleagues who already use the system', 'The vendor\'s price', 'The number of servers', 'Tax rules'], a: 0 },
      { q: 'According to TAM, which two beliefs drive adoption?', o: ['Perceived usefulness and ease of use', 'Price and brand', 'Speed and colour', 'Age and gender'], a: 0 },
      { q: 'Why does switching off the old system speed adoption?', o: ['The late majority and laggards have no alternative', 'It makes the new system faster', 'It reduces training needs', 'It lowers licence costs'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Push, pull or blocker?', bloom: 'L2', pick: 10, panel: 'Classify each factor',
        brief: 'Classify each factor in the Kolkata rollout: does it push adoption (innovation), pull it through peers (imitation), or block it?',
        buckets: [{ id: 'p', label: 'Push (innovation)' }, { id: 'q', label: 'Pull (imitation)' }, { id: 'x', label: 'Blocker' }],
        items: [{ t: 'Role-based training before go-live', b: 'p', why: 'Outside push to start.' },
          { t: 'A depot champion helping colleagues', b: 'q', why: 'Peer influence.' },
          { t: 'Twelve taps to book one order', b: 'x', why: 'Poor ease of use.' },
          { t: 'Leaderboard of depots by app usage', b: 'q', why: 'Social comparison spreads use.' },
          { t: 'Go-live during the Diwali rush', b: 'x', why: 'No time to learn when busiest.' },
          { t: 'Area manager demonstrates the app in meetings', b: 'p', why: 'Leadership push.' },
          { t: 'Old paper order books still accepted forever', b: 'x', why: 'No reason to switch.' },
          { t: 'WhatsApp group where drivers share tips', b: 'q', why: 'Peer learning.' },
          { t: 'Poor mobile network in some routes, no offline mode', b: 'x', why: 'Technical barrier.' },
          { t: 'Short video tutorials in Bengali and Hindi', b: 'p', why: 'Accessible training.' },
          { t: 'Incentive for orders placed through the app', b: 'p', why: 'Direct push.' },
          { t: 'Early users visibly saving time', b: 'q', why: 'Others see the benefit.' }],
        debriefTitle: 'Shape the curve from both ends', debrief: 'Push gets the curve started. Pull through peers makes it steep. Removing blockers raises the ceiling.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Shape the S-curve', bloom: 'L4', panel: 'Your rollout plan', goal: 'max', floorRatio: 0.4, metricName: 'net benefit (INR lakh)', metricDp: 1,
        brief: 'Plan the rollout of a mobile ordering app to 600 salespeople and drivers. Choose training, champions, screen design, timing and what happens to the old system. Watch the curve and the net benefit.',
        controls, setup: () => BASE, model,
        debriefTitle: 'People decisions drive the curve', debrief: 'The best plans use role-based training, a champion in each depot, simplified screens, a go-live after the peak and a firm end date for the old system. Together they start the curve early, make it steep and lift the ceiling.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Stalled at 55 percent', bloom: 'L4',
        brief: 'Eight weeks after go-live, adoption has stalled at 55 percent. Four decisions follow.',
        start: { adopt: 55, morale: 50, cost: 50 },
        kpis: [{ key: 'adopt', label: 'Adoption', suffix: '%' }, { key: 'morale', label: 'User morale', suffix: '%' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'Find out why', text: 'Managers blame "lazy staff".', options: [
            { t: 'Interview non-users and check app usage data', fx: { adopt: 5, morale: 8 }, note: 'Diagnose before you prescribe.' },
            { t: 'Issue warning letters', fx: { adopt: 4, morale: -15 }, note: 'Compliance without commitment rarely lasts.' }] },
          { title: 'The finding', text: 'Drivers in rural routes lose signal and orders fail.', options: [
            { t: 'Add an offline mode that syncs later', fx: { adopt: 12, cost: 6 }, note: 'Fix the real blocker.' },
            { t: 'Tell drivers to find a signal', fx: { adopt: -2, morale: -8 }, note: 'The problem stays.' }] },
          { title: 'Late majority', text: 'Experienced salespeople still prefer paper.', options: [
            { t: 'Pair them with champions and show their own time savings', fx: { adopt: 10, morale: 6 }, note: 'Peers and personal benefit persuade the late majority.' },
            { t: 'Let them keep paper indefinitely', fx: { adopt: -3, cost: 5 }, note: 'Running two systems doubles effort.' }] },
          { title: 'Closing the loop', text: 'How do you keep improving?', options: [
            { t: 'Monthly release with the top user requests', fx: { adopt: 6, morale: 8, cost: 3 }, note: 'Users who see their feedback acted on stay engaged.' },
            { t: 'Freeze the app; it is done', fx: { morale: -6 }, note: 'Systems that do not improve lose users.' }] }],
        score: (s) => 0.5 * Math.min(100, s.adopt) + 0.3 * s.morale + 0.2 * (100 - s.cost),
        summary: (s) => 'Adoption ' + s.adopt + '%, user morale ' + s.morale + '%, cost index ' + s.cost + '.',
        debriefTitle: 'Stalls have causes', debrief: 'Find the real blockers, fix them, use peers for the late majority, and keep improving the system.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your rollout, your users', minutes: 10, bloom: 'L5', panel: 'Your rollout plan', goal: 'max', floorRatio: 0.4, metricName: 'net benefit (INR lakh)', metricDp: 1,
      brief: 'Your team code changes the number of users, the benefit per user, the cost of champions and running two systems, and the risk of a peak-season go-live. Find the best plan within 10 minutes.',
      controls, model,
      setup: (r) => ({ users: Math.round(200 + r() * 800), wk: Math.round(400 + r() * 1400), champ: +(0.15 + r() * 0.65).toFixed(2), dual: +(2 + r() * 8).toFixed(1), peakRisk: +(4 + r() * 18).toFixed(1), note: 'Your organisation differs. With few users or small benefits, cheaper levers may be enough.' }),
      debrief: 'The best mix depends on scale and benefit per user, but adoption always responds to training, peers, ease of use, timing and a clear switch-off.' },
    reflect: { title: 'Why do good systems go unused?', prompts: ['Describe your best rollout plan in Mission 2. Which lever changed the curve most?', 'Explain the innovation and imitation effects with an example.', 'Think of a system rolled out at your college, internship or workplace. Where did it stall on the S-curve, and what would you change?'],
      rubric: [['Adoption concepts', 'Correct use of S-curve, Bass and TAM', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific system and realistic fixes', 'Realistic but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 4 starts with a 2 am ransomware alert.' }
  });
})();
