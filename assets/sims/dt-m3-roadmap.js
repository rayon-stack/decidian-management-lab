// @page dt-m3-roadmap som/roadmap-builder Roadmap Builder
(function () {
  SIMKIT.run({
    id: 'dt-m3-roadmap', course: 'SOM', courseKey: 'som', module: 'M3', co: 'CO3', icon: '🧭', bloom: 'L5 to L6', minutes: 45,
    title: 'Roadmap Builder', tagline: 'Sequence a three-year digital roadmap for an Indian manufacturer, respecting dependencies, capacity and the need for early wins.',
    concept: {
      idea: { title: 'Order matters as much as choice.', html: `<p class="muted">A <b style="color:var(--ink)">digital roadmap</b> turns a portfolio into a timeline. Good roadmaps respect three rules. <b style="color:var(--ink)">Dependencies</b>: foundations such as clean master data, connectivity and a data platform come before the projects that need them. <b style="color:var(--ink)">Capacity</b>: the organisation can only absorb so much change at once. <b style="color:var(--ink)">Momentum</b>: early, visible wins build support and funding for later waves.</p>
        <p class="muted" style="margin-top:12px">Kotter\'s change model calls these early results <b style="color:var(--ink)">short-term wins</b>. Many firms plan in <b style="color:var(--ink)">waves</b> or horizons: foundations and quick wins first, scaling next, then new business models. The roadmap is reviewed often, because technology and priorities move.</p>` },
      formula: { kicker: 'Roadmap logic', f: 'Wave 1: foundations + quick wins\nWave 2: scale what works on the foundations\nWave 3: advanced analytics and new business models', note: 'A step should not start before the steps it depends on are done.' },
      terms: [['Roadmap', 'a time-sequenced plan of initiatives'], ['Dependency', 'one initiative needs another to be finished first'], ['Wave', 'a group of initiatives delivered together'], ['Change capacity', 'how much change people can absorb at once'], ['Short-term win', 'an early, visible success that builds support']],
      cases: [['Kotter\'s eight steps', 'Kotter\'s model stresses creating short-term wins and building on them.'],
        ['ERP waves', 'Many Indian firms roll out ERP in waves, plant by plant, to manage risk and learning.'],
        ['GST readiness', 'The 2017 GST launch forced firms to sequence tax system changes ahead of other projects.'],
        ['Data first', 'Firms that skipped master data clean-up often had to pause analytics projects later.'],
        ['Cloud migration', 'Firms usually move simpler workloads to the cloud before core systems.'],
        ['Industry 4.0 roadmaps', 'Government and industry bodies publish Industry 4.0 roadmaps that start with connectivity and data.']],
      sources: 'Kotter (1996), Leading Change; industry Industry 4.0 roadmap guides',
      extra: [{ kicker: 'Three horizons', title: 'A common way to group a roadmap', cols: 3, items: [['Horizon 1', 'Improve the core: foundations and quick wins'], ['Horizon 2', 'Scale and integrate across sites'], ['Horizon 3', 'New models and advanced capabilities']] }]
    },
    quiz: [
      { q: 'Which should usually come first?', o: ['Clean master data', 'AI demand sensing', 'A customer service platform', 'An autonomous warehouse'], a: 0 },
      { q: 'Why plan early quick wins?', o: ['They build support and funding for later waves', 'They are always the most valuable', 'They avoid needing foundations', 'They are required by auditors'], a: 0 },
      { q: 'What limits how many projects can run at once?', o: ['Change capacity of the organisation', 'The number of vendors in India', 'The colour of dashboards', 'Tax rules'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which wave?', bloom: 'L3', pick: 10, panel: 'Assign each initiative to a wave',
        brief: 'A Gujarat chemicals maker plans three years of digital work. Assign each initiative to wave 1, 2 or 3.',
        buckets: [{ id: '1', label: 'Wave 1 (year 1)' }, { id: '2', label: 'Wave 2 (year 2)' }, { id: '3', label: 'Wave 3 (year 3)' }],
        items: [{ t: 'Clean item, vendor and customer master data', b: '1', why: 'Everything later depends on it.' },
          { t: 'Connect plant machines to the network', b: '1', why: 'Connectivity is a foundation.' },
          { t: 'RPA for invoice matching', b: '1', why: 'Quick win, no dependencies.' },
          { t: 'Roll out the new ERP to all plants', b: '2', why: 'Scaling after a pilot plant in year 1.' },
          { t: 'Predictive maintenance on reactors', b: '2', why: 'Needs connected machines and data.' },
          { t: 'AI-based demand sensing', b: '3', why: 'Needs clean data and integrated planning.' },
          { t: 'Pay-per-use chemical supply for key clients', b: '3', why: 'A new business model built on mature data.' },
          { t: 'Cybersecurity baseline and access controls', b: '1', why: 'Must come before connecting plants widely.' },
          { t: 'Supplier portal for POs and ASNs', b: '2', why: 'Needs clean vendor master data.' },
          { t: 'Digital twin of the full value chain', b: '3', why: 'Needs integrated data from many systems.' },
          { t: 'Training champions in each plant', b: '1', why: 'People foundation for later waves.' },
          { t: 'Integrated S&OP with live data', b: '2', why: 'Needs ERP and clean data.' }],
        debriefTitle: 'Foundations, scale, then advance', debrief: 'Data, connectivity, security and people come first. Scaling and integration follow. Advanced analytics and new models come last, when they can stand on solid ground.' },
      { type: 'sequence', level: 'Applied · Apply and Create', title: 'Build the three-year roadmap', bloom: 'L6', panel: 'Order the initiatives across the three years',
        brief: 'Put the chemicals maker\'s eight main initiatives in the order they should start, respecting dependencies and the need for early wins.',
        steps: [{ t: 'Appoint a digital leader and set a 3-year vision with the board', why: 'Ownership and direction come first.' },
          { t: 'Cybersecurity baseline and master data clean-up', why: 'Foundations every later step needs.' },
          { t: 'Quick wins: RPA in finance and digital shift logs', why: 'Early, visible results build support.' },
          { t: 'Pilot the new ERP in one plant', why: 'Learn on a small scale before rolling out.' },
          { t: 'Connect reactors and utilities to an IoT platform', why: 'Needs security and data standards.' },
          { t: 'Roll out the ERP to all plants and launch the supplier portal', why: 'Scale what the pilot proved.' },
          { t: 'Predictive maintenance and integrated S&OP', why: 'Need connected assets and ERP data.' },
          { t: 'AI demand sensing and a pay-per-use offer for key clients', why: 'Advanced uses on a mature base.' }],
        debriefTitle: 'Dependencies decide the order', debrief: 'Leadership, foundations and quick wins first; pilot then scale; advanced analytics and new business models last.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'The roadmap meets reality', bloom: 'L5',
        brief: 'Year one does not go to plan. Four decisions follow.',
        start: { progress: 50, support: 60, risk: 40 },
        kpis: [{ key: 'progress', label: 'Roadmap progress', suffix: '%' }, { key: 'support', label: 'Board support', suffix: '%' }, { key: 'risk', label: 'Delivery risk', suffix: '%' }],
        rounds: [
          { title: 'Slipping foundation', text: 'Master data clean-up is 3 months late.', options: [
            { t: 'Delay dependent projects and add data stewards', fx: { progress: 3, risk: -10 }, note: 'Starting dependents on bad data would multiply problems.' },
            { t: 'Start the ERP rollout anyway', fx: { progress: 6, risk: 18 }, note: 'Bad data in a new ERP is a classic failure cause.' }] },
          { title: 'Board pressure', text: 'The board wants AI results this year.', options: [
            { t: 'Show the quick wins and explain the dependency path', fx: { support: 10 }, note: 'Evidence of progress buys patience.' },
            { t: 'Rush an AI pilot on weak data', fx: { support: -4, risk: 12 }, note: 'A failed showcase can damage support for years.' }] },
          { title: 'Capacity', text: 'Plant teams are overloaded with four projects at once.', options: [
            { t: 'Re-phase to two projects per plant at a time', fx: { risk: -10, progress: 2 }, note: 'Respecting change capacity improves adoption.' },
            { t: 'Push harder', fx: { risk: 12, support: -4 }, note: 'Overloaded teams cut corners.' }] },
          { title: 'New regulation', text: 'A new e-reporting rule needs system changes in 6 months.', options: [
            { t: 'Insert it as a priority and move a wave 3 item back', fx: { support: 6, progress: -2 }, note: 'Roadmaps must flex for compliance.' },
            { t: 'Ignore it until the roadmap is done', fx: { risk: 20, support: -10 }, note: 'Non-compliance is not optional.' }] }],
        score: (s) => 0.35 * Math.min(100, s.progress) + 0.35 * s.support + 0.3 * (100 - s.risk),
        summary: (s) => 'Progress ' + s.progress + '%, board support ' + s.support + '%, delivery risk ' + s.risk + '%.',
        debriefTitle: 'A roadmap is a living plan', debrief: 'Hold the line on dependencies, show early wins, respect capacity and adapt to new rules.' }
    ],
    challenge: { type: 'sequence', level: 'Timed · Create', title: 'A hospital chain\'s roadmap', minutes: 8, bloom: 'L6', panel: 'Order the initiatives',
      brief: 'A hospital chain in Bengaluru wants to go digital. Order its eight initiatives within 8 minutes.',
      steps: [{ t: 'Set the vision with clinical and business leaders', why: 'Ownership first.' },
        { t: 'Standardise patient IDs, drug codes and data privacy controls', why: 'Data and privacy foundations, in line with India\'s DPDP Act.' },
        { t: 'Quick win: online OPD appointment booking', why: 'Visible early value for patients.' },
        { t: 'Pilot an electronic medical record in one hospital', why: 'Learn before scaling.' },
        { t: 'Link pharmacy and lab systems to the EMR', why: 'Integration after the EMR works.' },
        { t: 'Roll out the EMR to all hospitals with ABHA health ID linkage', why: 'Scale, and connect to the national digital health ecosystem.' },
        { t: 'Bed and theatre scheduling with live data', why: 'Needs integrated systems.' },
        { t: 'AI triage and remote patient monitoring', why: 'Advanced uses on a mature base.' }],
      debrief: 'The same logic works in any sector: lead, build foundations, win early, pilot, scale, then advance.' },
    reflect: { title: 'Design a roadmap', prompts: ['Which dependency in Mission 2 was easiest to get wrong, and why?', 'Why do quick wins matter for a long transformation?', 'Sketch a three-wave roadmap for an organisation you know, in India or your own country (your college, internship firm, workplace or a family business). Name two items per wave and one dependency.'],
      rubric: [['Roadmap concepts', 'Correct use of dependencies, waves and capacity', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Logic of sequence', 'Clear, justified order', 'Mostly justified', 'Some gaps', 'No logic'], ['Application', 'Specific organisation and items', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Adoption Curve shows why people, not software, decide success.' }
  });
})();
