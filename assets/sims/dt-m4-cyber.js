// @page dt-m4-cyber som/cyber-incident-response Cyber Incident Response
(function () {
  const CTRL = (r) => {
    const j = (v) => r ? Math.max(1, Math.round(v * (0.7 + r() * 0.6))) : v;
    return [
      { id: 'mfa', t: 'Multi-factor authentication for email and remote access', d: 'Blocks most stolen-password break-ins', cost: j(4), prev: 0.45 },
      { id: 'bak', t: 'Offline, immutable backups tested every quarter', d: 'Lets you restore without paying a ransom', cost: j(6), rec: 0.55 },
      { id: 'patch', t: 'Patch programme for servers and plant PCs', d: 'Closes known holes attackers use', cost: j(5), prev: 0.3 },
      { id: 'seg', t: 'Segment the plant (OT) network from office IT', d: 'Stops an office infection reaching machines', cost: j(7), spread: 0.65 },
      { id: 'edr', t: 'Endpoint detection and response on all PCs', d: 'Spots and isolates attacks early', cost: j(7), prev: 0.2, spread: 0.3 },
      { id: 'train', t: 'Phishing awareness training with drills', d: 'People click fewer bad links', cost: j(3), prev: 0.25 },
      { id: 'irp', t: 'Incident response plan with a tabletop drill', d: 'Faster, calmer decisions in a crisis', cost: j(2), rec: 0.3 },
      { id: 'ins', t: 'Cyber insurance', d: 'Pays part of the financial loss; does not stop downtime', cost: j(5), ins: 0.15 },
      { id: 'soc', t: 'AI-powered 24x7 security operations centre', d: 'Strong, but costly for a mid-sized firm', cost: j(18), prev: 0.25, spread: 0.3 }];
  };
  function model(sel, items) {
    let p = 0.35, imp = 1, spread = 1, rec = 1, ins = 0;               // yearly chance of a serious attack; impact multipliers
    items.forEach((x, i) => { if (!sel[i]) return; if (x.prev) p *= (1 - x.prev); if (x.spread) spread *= (1 - x.spread); if (x.rec) rec *= (1 - x.rec); if (x.ins) ins = x.ins; });
    const down = 12 * (0.4 + 0.6 * spread) * rec;                        // days of disruption if it happens
    const loss = down * 18 + 40 * rec;                                   // INR lakh: lost output plus recovery and data costs
    const exp0 = 0.35 * (12 * 18 + 40);
    const expL = p * loss * (1 - ins);
    const avoided = exp0 - expL;
    return { metric: avoided, kpis: [['Expected yearly loss avoided (INR lakh)', avoided.toFixed(1)], ['Chance of a serious attack', Math.round(p * 100) + '%'], ['Days of disruption if hit', down.toFixed(1)], ['Expected yearly loss left', expL.toFixed(1)]],
      note: rec > 0.6 ? 'Without tested backups or a response plan, recovery is slow and you may face pressure to pay a ransom.' : 'Prevention lowers the chance of an attack; segmentation, backups and a plan limit the damage when one gets through.' };
  }

  SIMKIT.run({
    id: 'dt-m4-cyber', course: 'SOM', courseKey: 'som', module: 'M4', co: 'CO4', icon: '🛡️', bloom: 'L3 to L5', minutes: 50,
    title: 'Cyber Incident Response', tagline: 'Handle a 2 am ransomware alert at a connected Indian factory, then build the defences that make the next one less painful.',
    concept: {
      idea: { title: 'Connected operations are exposed operations.', html: `<p class="muted">As plants, warehouses and fleets connect to networks, cyber attacks can stop physical operations. <b style="color:var(--ink)">NotPetya</b> in 2017 disrupted Maersk\'s global shipping systems for days. A 2021 ransomware attack led <b style="color:var(--ink)">Colonial Pipeline</b> to shut a major US fuel pipeline. In India, a 2022 ransomware attack disrupted servers at <b style="color:var(--ink)">AIIMS Delhi</b>, forcing manual operations.</p>
        <p class="muted" style="margin-top:12px">The <b style="color:var(--ink)">NIST Cybersecurity Framework 2.0</b> groups defence into six functions: Govern, Identify, Protect, Detect, Respond and Recover. In India, <b style="color:var(--ink)">CERT-In</b> directions issued in 2022 require many organisations to report specified cyber incidents within six hours. Good preparation means fewer incidents and faster recovery when one happens.</p>` },
      formula: { kicker: 'Cyber risk', f: 'Expected loss = Probability of a serious attack × Impact (downtime + recovery + data loss)', note: 'Prevention lowers probability. Segmentation, backups and a rehearsed plan lower impact. Insurance shares the money loss but not the downtime.' },
      terms: [['Ransomware', 'malware that encrypts data and demands payment'], ['Phishing', 'fake messages that trick people into giving access'], ['Network segmentation', 'separating networks so an attack cannot spread easily'], ['Immutable backup', 'a backup that cannot be changed or deleted by attackers'], ['IT/OT', 'office information technology versus plant operational technology']],
      cases: [['Maersk, 2017', 'NotPetya malware disrupted Maersk\'s systems worldwide; the company rebuilt thousands of servers and PCs.'],
        ['Colonial Pipeline, 2021', 'Ransomware led the operator to shut down its pipeline for several days as a precaution.'],
        ['AIIMS Delhi, 2022', 'A ransomware attack took hospital servers offline and staff switched to manual processes.'],
        ['CERT-In 2022 directions', 'Many entities in India must report specified cyber incidents to CERT-In within six hours of noticing them.'],
        ['Norsk Hydro, 2019', 'The aluminium maker was hit by ransomware, ran plants manually and chose not to pay.'],
        ['DPDP Act, 2023', 'India\'s Digital Personal Data Protection Act adds duties to protect personal data.']],
      sources: 'NIST Cybersecurity Framework 2.0 (2024); CERT-In directions of April 2022; public reporting on the incidents cited',
      extra: [{ kicker: 'NIST CSF 2.0', title: 'Six functions', cols: 3, items: [['Govern', 'Strategy, roles, policy'], ['Identify', 'Know your assets and risks'], ['Protect', 'Controls such as MFA and patching'], ['Detect', 'Spot attacks early'], ['Respond', 'Contain and communicate'], ['Recover', 'Restore and learn']] }]
    },
    quiz: [
      { q: 'Which control most directly helps you recover without paying a ransom?', o: ['Offline, tested backups', 'A new firewall logo', 'Faster Wi-Fi', 'More printers'], a: 0 },
      { q: 'Within how many hours do CERT-In\'s 2022 directions require reporting of specified incidents?', o: ['6 hours', '72 hours', '24 hours', '30 days'], a: 0 },
      { q: 'What does network segmentation mainly reduce?', o: ['How far an attack can spread', 'Internet speed', 'Licence costs', 'Phishing emails received'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which NIST function?', bloom: 'L2', pick: 10, panel: 'Match each action to a function',
        brief: 'Match each action at a Pune auto-parts plant to a NIST CSF function.',
        buckets: [{ id: 'g', label: 'Govern or Identify' }, { id: 'p', label: 'Protect' }, { id: 'd', label: 'Detect' }, { id: 'r', label: 'Respond or Recover' }],
        items: [{ t: 'List every PC, PLC and server on the network', b: 'g', why: 'Identify: asset inventory.' },
          { t: 'Turn on multi-factor authentication', b: 'p', why: 'Protect access.' },
          { t: 'Alert on unusual file encryption activity', b: 'd', why: 'Detect.' },
          { t: 'Restore the ERP from last night\'s offline backup', b: 'r', why: 'Recover.' },
          { t: 'Board approves a cyber policy and names an owner', b: 'g', why: 'Govern.' },
          { t: 'Patch the Windows PCs that run the SCADA screens', b: 'p', why: 'Protect.' },
          { t: 'Isolate the infected PC from the network', b: 'r', why: 'Respond: contain.' },
          { t: 'Review logs daily for failed logins', b: 'd', why: 'Detect.' },
          { t: 'Report the incident to CERT-In', b: 'r', why: 'Respond: communicate.' },
          { t: 'Rank suppliers by cyber risk', b: 'g', why: 'Identify supply chain risk.' },
          { t: 'Phishing training for staff', b: 'p', why: 'Protect: awareness.' },
          { t: 'Hold a lessons-learned review after an attack', b: 'r', why: 'Recover: improve.' }],
        debriefTitle: 'Defence is a cycle', debrief: 'Most firms over-invest in Protect and under-invest in Detect, Respond and Recover. A balanced programme covers all six functions.' },
      { type: 'choice', level: 'Applied · Apply', title: 'Ransomware at 2 am', bloom: 'L3',
        brief: 'At 2 am the night supervisor at a Pune auto-parts plant calls: office PCs show a ransom note, and planners cannot open the ERP. The plant supplies a car maker\'s just-in-time line.',
        start: { ops: 60, data: 60, trust: 60 },
        kpis: [{ key: 'ops', label: 'Operations running', suffix: '%' }, { key: 'data', label: 'Data protected', suffix: '%' }, { key: 'trust', label: 'Customer and regulator trust', suffix: '%' }],
        rounds: [
          { title: 'First minutes', text: 'The infection may spread.', options: [
            { t: 'Isolate affected networks and cut the link between office IT and the plant', fx: { data: 15, ops: -5 }, note: 'Containment first. A short stop beats a plant-wide infection.' },
            { t: 'Keep everything running and wait for IT in the morning', fx: { data: -25, ops: -15 }, note: 'Ransomware spreads fast overnight.' }] },
          { title: 'Who to call', text: 'It is 3 am.', options: [
            { t: 'Activate the response team, inform leadership and report to CERT-In within six hours', fx: { trust: 12 }, note: 'Timely reporting is a legal duty for many firms in India and builds trust.' },
            { t: 'Keep it quiet until it is fixed', fx: { trust: -20 }, note: 'Hiding an incident risks penalties and loses trust.' }] },
          { title: 'The customer', text: 'The car maker\'s line needs parts at 8 am.', options: [
            { t: 'Call the customer early and switch to manual dispatch for critical parts', fx: { trust: 10, ops: 10 }, note: 'Manual fallback keeps critical supply moving.' },
            { t: 'Say nothing and hope', fx: { trust: -15, ops: -5 }, note: 'A surprise line stop damages the relationship.' }] },
          { title: 'The ransom', text: 'Attackers demand payment in crypto within 48 hours.', options: [
            { t: 'Restore from offline backups with expert help; do not pay', fx: { data: 10, ops: 8 }, note: 'Paying funds crime and does not guarantee recovery. Tested backups make this possible.' },
            { t: 'Pay quickly to get the key', fx: { data: -5, trust: -10 }, note: 'Keys often fail, and payers are often targeted again.' }] }],
        score: (s) => 0.35 * Math.min(100, s.ops) + 0.35 * Math.min(100, s.data) + 0.3 * Math.min(100, s.trust),
        summary: (s) => 'Operations ' + s.ops + '%, data protected ' + s.data + '%, trust ' + s.trust + '%.',
        debriefTitle: 'Contain, report, communicate, recover', debrief: 'In the first hours, containment and clear communication matter most. Recovery depends on the backups and plans made long before the attack.' },
      { type: 'allocate', level: 'Analytical · Analyze', title: 'Build the defences: INR 30 lakh', bloom: 'L4', panel: 'Budget: INR 30 lakh a year', budget: 30, unit: 'lakh', costLabel: 'Cost INR', metricName: 'Expected yearly loss avoided (INR lakh)',
        brief: 'After the attack, the board approves INR 30 lakh a year for security. Choose controls that avoid the most expected loss.',
        items: CTRL(null), model,
        debriefTitle: 'Cheap basics first, then limit the blast', debrief: 'Strong plans combine low-cost basics (MFA, training, a response plan), tested backups and IT/OT segmentation. A costly AI security centre does not fit this budget as well as the basics do.' }
    ],
    challenge: { type: 'allocate', level: 'Timed · Evaluate', title: 'Your quotes, your defences', minutes: 10, bloom: 'L5', panel: 'Budget: INR 30 lakh a year', budget: 30, unit: 'lakh', costLabel: 'Cost INR', metricName: 'Expected yearly loss avoided (INR lakh)',
      brief: 'Your team code changes the cost of each control. Build the best defence within 10 minutes.',
      items: (r) => CTRL(r), model,
      debrief: 'Prices vary, but a balanced mix of prevention and recovery almost always beats one expensive tool.' },
    reflect: { title: 'How ready is your organisation?', prompts: ['What did you do first in the 2 am incident, and why?', 'Why do backups and segmentation matter even if prevention is strong?', 'Assess an organisation you know, in India or your own country (your college, a hospital, your internship or workplace) against the six NIST functions. Name its weakest function and two actions.'],
      rubric: [['Cyber concepts', 'Correct use of NIST functions and risk', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Incident reasoning', 'Clear priorities: contain, report, communicate, recover', 'Mostly clear', 'Partly clear', 'Unclear'], ['Application', 'Specific organisation and actions', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Data Quality Clean-up fixes master data before go-live.' }
  });
})();
