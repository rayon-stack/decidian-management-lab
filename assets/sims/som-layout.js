// @page som-layout som/facility-layout Facility Layout
(function () {
  const D = ['Reception', 'Consultation', 'Laboratory', 'Radiology', 'Pharmacy', 'Billing'];
  const SLOTS = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];           // 2 rows of 3 rooms; slot 1 (front left) has the main entrance
  const NAMES = ['Front left (entrance)', 'Front middle', 'Front right', 'Back left', 'Back middle', 'Back right'];
  const ALPHA = [5, 1, 2, 4, 3, 0];                                            // Billing, Consultation, Laboratory, Pharmacy, Radiology, Reception
  const controls = NAMES.map((n, i) => ({ id: 's' + i, label: n, options: D.map((d, k) => [k, d]), value: ALPHA[i] }));
  function model(v, c) {
    const at = NAMES.map((_, i) => +v['s' + i]);
    const valid = new Set(at).size === 6;
    const pos = {}; at.forEach((d, i) => pos[d] = SLOTS[i]);
    let ld = 0; const pairs = [];
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
      const t = c.T[i][j]; if (!t || !pos[i] || !pos[j]) continue;
      const dist = (Math.abs(pos[i][0] - pos[j][0]) + Math.abs(pos[i][1] - pos[j][1])) * c.unit;
      ld += t * dist; pairs.push([D[i] + '-' + D[j], t * dist]);
    }
    const entry = pos[0] ? (pos[0][0] + pos[0][1]) * c.unit * c.visits : 0;   // patients walk from the entrance to reception
    const total = valid ? (ld + entry) / 1000 : 1e6;
    pairs.sort((a, b) => b[1] - a[1]);
    return { metric: total, valid,
      kpis: [['Walking per day (km)', valid ? total.toFixed(1) : 'not valid'], ['Biggest flows by distance', valid ? pairs.slice(0, 3).map(p => p[0]).join(', ') : '-'], ['Layout', NAMES.map((n, i) => D[at[i]].slice(0, 5)).join(' | ')]],
      chart: { type: 'bar', horizontal: true, labels: pairs.slice(0, 6).map(p => p[0]), x: 'Metres walked per day (thousand)', series: [{ name: 'Load × distance', data: pairs.slice(0, 6).map(p => +(p[1] / 1000).toFixed(1)) }] },
      note: (valid ? '' : '<b style="color:var(--coral)">Each department must appear exactly once.</b> ') + 'Trips per day between departments: ' + c.flows + '. Rooms are ' + c.unit + ' m apart (rectilinear distance). ' + c.visits + ' patients enter each day at the front-left entrance. ' + c.note };
  }
  const T = [[0, 300, 40, 30, 20, 260], [0, 0, 180, 110, 240, 60], [0, 0, 0, 20, 10, 150], [0, 0, 0, 0, 10, 100], [0, 0, 0, 0, 0, 200], [0, 0, 0, 0, 0, 0]];
  const flowText = (T) => { const out = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (T[i][j]) out.push(D[i].slice(0, 5) + '-' + D[j].slice(0, 5) + ' ' + T[i][j]); return out.join(', '); };
  const BASE = { T, unit: 30, visits: 320, flows: flowText(T), note: 'Case: a 200-bed hospital in Indore is redesigning its outpatient (OPD) floor. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'som-layout', course: 'SOM', courseKey: 'som', module: 'M2', co: '', icon: '🧭', bloom: 'L3 to L4', minutes: 35,
    title: 'Facility Layout', tagline: 'Arrange six outpatient departments to cut the walking that patients and staff do every day.',
    concept: {
      idea: { title: 'Put busy pairs close together.', html: `<p class="muted"><b style="color:var(--ink)">Facility layout</b> decides where departments, machines or workstations go. A <b style="color:var(--ink)">process layout</b> groups similar functions (labs together, X-ray together) and suits varied flows such as hospitals and job shops. A <b style="color:var(--ink)">product layout</b> arranges steps in sequence for one flow, as on an assembly line. <b style="color:var(--ink)">Cellular</b> and <b style="color:var(--ink)">fixed-position</b> layouts sit in between or apply to large items.</p>
        <p class="muted" style="margin-top:12px">For a process layout, the <b style="color:var(--ink)">load-distance method</b> multiplies the number of trips between each pair by the distance between them and adds it up. Good layouts put the heaviest flows next to each other and near the entrance. Systematic layout planning (SLP) also uses closeness ratings for needs that are not about trips, such as noise or infection control.</p>` },
      formula: { kicker: 'Load-distance score', f: 'LD = Σ (trips between i and j) × (distance between i and j)\nRectilinear distance = |x₁ - x₂| + |y₁ - y₂|', note: 'Swap pairs of departments and keep any swap that lowers LD.' },
      terms: [['Process layout', 'similar activities grouped together'], ['Product layout', 'activities in the sequence of one flow'], ['Load-distance', 'trips × distance, summed over all pairs'], ['Closeness rating', 'how important it is for two departments to be near (A, E, I, O, U, X)'], ['Rectilinear distance', 'distance along corridors at right angles']],
      cases: [['Hospital OPDs', 'Indian hospitals redesign OPD flows to cut patient walking and waiting.'],
        ['Narayana Health', 'Known for high-volume, efficient hospital processes.'],
        ['Supermarkets', 'Place staples at the back so shoppers pass other aisles.'],
        ['Toyota cells', 'U-shaped cells reduce walking for operators.'],
        ['Airports', 'Layouts minimise walking from check-in to gates.'],
        ['Muther (1961)', 'Richard Muther developed Systematic Layout Planning.']],
      sources: 'Stevenson, Operations Management, facility layout; Krajewski et al., Operations Management, layout; Muther, Systematic Layout Planning',
      extra: [{ kicker: 'Layout types', title: 'When to use which', cols: 4, items: [['Process', 'Many varied flows'], ['Product', 'One high-volume flow'], ['Cellular', 'Families of similar parts'], ['Fixed position', 'Huge items such as ships']] }]
    },
    quiz: [
      { q: 'A and B have 100 trips and are 40 m apart. Their load-distance is...', o: ['4,000', '140', '2.5', '400'], a: 0 },
      { q: 'A car assembly line is an example of...', o: ['A product layout', 'A process layout', 'A fixed-position layout', 'A cellular layout'], a: 0 },
      { q: 'In a hospital, which pair most needs to be close?', o: ['The pair with the most trips between them', 'The two largest departments', 'Pharmacy and the car park', 'Any pair at random'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which layout type?', bloom: 'L2', pick: 10, panel: 'Classify the layout',
        brief: 'Classify each facility by its main layout type.',
        buckets: [{ id: 'pr', label: 'Process' }, { id: 'pd', label: 'Product' }, { id: 'ce', label: 'Cellular' }, { id: 'fx', label: 'Fixed position' }],
        items: [{ t: 'A general hospital OPD', b: 'pr', why: 'Many varied patient paths.' },
          { t: 'A two-wheeler assembly line', b: 'pd', why: 'One flow.' },
          { t: 'Shipbuilding in a dry dock', b: 'fx', why: 'The product stays put.' },
          { t: 'A machine shop with lathe, mill and drill sections', b: 'pr', why: 'Grouped by function.' },
          { t: 'A U-shaped cell making one family of valves', b: 'ce', why: 'Cell for a part family.' },
          { t: 'A bottling line', b: 'pd', why: 'Sequential flow.' },
          { t: 'Building a metro station', b: 'fx', why: 'Fixed site.' },
          { t: 'A university with separate departments', b: 'pr', why: 'Functional grouping.' },
          { t: 'A cafeteria line', b: 'pd', why: 'Fixed sequence.' },
          { t: 'Garment cells each making complete shirts', b: 'ce', why: 'Cells.' },
          { t: 'Aircraft final assembly', b: 'fx', why: 'Large product stays in place.' },
          { t: 'A pizza chain\'s make-line', b: 'pd', why: 'Sequential.' }],
        debriefTitle: 'Flow pattern decides layout', debrief: 'Varied flows suit process layouts; one dominant flow suits product layouts; part families suit cells.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Arrange the OPD', bloom: 'L4', panel: 'Assign a department to each room', goal: 'min', sharp: 3, metricName: 'walking per day (km)', metricDp: 1,
        brief: 'The OPD rooms were allotted in alphabetical order years ago, so patients zig-zag across the floor. Assign each department to a room to minimise total walking. Each department must appear once.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Heavy flows side by side', debrief: 'Reception at the entrance, with Consultation and Billing next to it, carries the biggest flows. Pharmacy sits next to both Consultation and Billing, and the Laboratory next to Consultation. Radiology, with fewer trips, can go to a corner. This cuts daily walking by about 40% compared with the alphabetical layout.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Beyond distance', bloom: 'L4',
        brief: 'Four practical issues come up.',
        start: { flow: 50, safety: 50, satisfaction: 50 },
        kpis: [{ key: 'flow', label: 'Flow', suffix: '%' }, { key: 'safety', label: 'Safety', suffix: '%' }, { key: 'satisfaction', label: 'Patient satisfaction', suffix: '%' }],
        rounds: [
          { title: 'Infection', text: 'Fever patients and pregnant women share a corridor.', options: [
            { t: 'Add a closeness rule: keep a separate fever clinic path', fx: { safety: 16, flow: -2 }, note: 'Closeness ratings include "X: must be apart".' },
            { t: 'Ignore it; distance matters most', fx: { safety: -14 }, note: 'Layouts serve safety too.' }] },
          { title: 'Radiation', text: 'Radiology needs shielding and heavy floors.', options: [
            { t: 'Fix Radiology where the structure allows, then lay out the rest', fx: { safety: 8, flow: 2 }, note: 'Some departments have fixed constraints.' },
            { t: 'Move it anywhere', fx: { safety: -10 }, note: 'Costly and unsafe.' }] },
          { title: 'Signage', text: 'Patients still get lost.', options: [
            { t: 'Use colour-coded floor lines and clear signs', fx: { satisfaction: 12, flow: 6 }, note: 'Wayfinding complements layout.' },
            { t: 'Add more guards to give directions', fx: { satisfaction: 2 }, note: 'Treats the symptom.' }] },
          { title: 'Growth', text: 'Lab volume will double in three years.', options: [
            { t: 'Place the lab next to expandable space', fx: { flow: 8 }, note: 'Plan for growth.' },
            { t: 'Squeeze it into the smallest room', fx: { flow: -8 }, note: 'You will redo the layout soon.' }] }],
        score: (s) => 0.35 * Math.min(100, s.flow) + 0.35 * Math.min(100, s.safety) + 0.3 * Math.min(100, s.satisfaction),
        summary: (s) => 'Flow ' + s.flow + '%, safety ' + s.safety + '%, satisfaction ' + s.satisfaction + '%.',
        debriefTitle: 'Layouts serve people', debrief: 'Combine load-distance with safety rules, fixed constraints, wayfinding and room to grow.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Apply', title: 'Your floor', minutes: 8, bloom: 'L4', panel: 'Assign a department to each room', goal: 'min', sharp: 3, metricName: 'walking per day (km)', metricDp: 1,
      brief: 'Your team code gives different patient flows. Arrange the departments within 8 minutes.',
      controls, model,
      setup: (r) => { const t = D.map(() => D.map(() => 0)); for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) t[i][j] = Math.round((r() < 0.75 ? 10 + r() * 280 : 0) / 10) * 10; return { T: t, unit: 30, visits: Math.round(200 + r() * 300), flows: flowText(t), note: 'Start with the largest flow and place that pair side by side.' }; },
      debrief: 'Place the largest flows first, keep reception at the entrance and improve by swapping pairs.' },
    reflect: { title: 'Where should things go?', prompts: ['What layout did you choose in Mission 2, and which flows drove it?', 'Why might a layout with the lowest walking distance still be wrong for a hospital?', 'Sketch the layout of a place you visit often (a canteen, a library, a clinic). Which change would cut walking most?'],
      rubric: [['Concepts', 'Correct use of layout types and load-distance', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear real layout improvement', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Capacity and Decision Trees.' }
  });
})();
