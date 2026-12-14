// @page scm-m3-mode scm/mode-choice Mode Choice Lane Game
(function () {
  // Lane model: share of volume by mode; landed logistics cost per tonne including pipeline stock, safety stock and carbon.
  const MODES = { road: { r: 3.1, term: 0, last: 0, days: 4, sd: 1, co2: 65, cap: 1 }, rail: { r: 1.8, term: 250, last: 280, days: 7, sd: 2, co2: 22, cap: 1 }, water: { r: 1.2, term: 500, last: 320, days: 12, sd: 3, co2: 30, cap: 0.75 } };
  const controls = [
    { id: 'road', label: 'Share by road (%)', min: 0, max: 100, step: 10, value: 100, grid: 11 },
    { id: 'rail', label: 'Share by rail (%)', min: 0, max: 100, step: 10, value: 0, grid: 11 },
    { id: 'carbon', label: 'Internal carbon price', options: [['0', 'None'], ['1500', 'INR 1,500 per tonne CO2e'], ['5000', 'INR 5,000 per tonne CO2e']], value: '0' }];
  function model(v, c) {
    const road = v.road / 100, rail = v.rail / 100, water = 1 - road - rail;
    if (water < -1e-9) return { valid: false, metric: 1e9, kpis: [['Error', 'Road + rail above 100%']], note: '<b style="color:var(--coral)">Road and rail shares add up to more than 100 percent.</b>' };
    const sh = { road, rail, water: Math.max(0, water) };
    if (sh.water > MODES.water.cap * c.waterOk + 1e-9) return { valid: false, metric: 1e9, kpis: [['Error', 'River cannot take that much']], note: '<b style="color:var(--coral)">The river can carry at most ' + Math.round(MODES.water.cap * c.waterOk * 100) + ' percent of the volume, because barges stop in dry months.</b>' };
    let freight = 0, days = 0, varr = 0, co2 = 0;
    for (const k in sh) { const m = MODES[k], s = sh[k]; if (!s) continue; freight += s * (m.r * c.km * c.rateF + m.term + m.last); days += s * m.days; varr += s * m.sd * m.sd; co2 += s * m.co2 * c.km / 1e6; }
    const pipeline = c.value * c.wacc * days / 365;
    const safety = c.value * c.wacc * 1.65 * Math.sqrt(varr) / 365 * 7;     // safety stock to cover delay variability
    const carbon = co2 * (+v.carbon);
    const urgentGap = Math.max(0, c.urgent - road);                      // urgent orders need trucks; too little road share means lost sales
    const service = urgentGap * c.urgPen;
    const total = freight + pipeline + safety + service;               // the score uses cost before carbon; carbon is shown for comparison
    return { metric: total, kpis: [['Landed cost before carbon (INR per tonne)', Math.round(total)], ['Freight and handling', Math.round(freight)], ['Stock in transit and safety stock', Math.round(pipeline + safety)], ['Emissions (kg CO2e per tonne)', Math.round(co2 * 1000)], ['Carbon cost at your price', Math.round(carbon)], ['Lost-sales cost (too few trucks for urgent orders)', Math.round(service)]],
      chart: { type: 'bar', stacked: true, labels: ['Your mix'], horizontal: true, series: [{ name: 'Freight', data: [Math.round(freight)], stack: 'a' }, { name: 'Inventory', data: [Math.round(pipeline + safety)], stack: 'a' }, { name: 'Carbon', data: [Math.round(carbon)], stack: 'a' }, { name: 'Lost sales', data: [Math.round(service)], stack: 'a' }] },
      note: c.note };
  }
  const BASE = { km: 1300, rateF: 1, value: 30000, wacc: 0.12, waterOk: 1, urgent: 0.2, urgPen: 6000, note: 'Lane: Haldia to Varanasi, 400,000 tonnes of fertiliser a year, worth about INR 30,000 per tonne. Rates are simplified for the game.' };

  SIMKIT.run({
    id: 'scm-m3-mode', course: 'SCM 26MBADSE236', courseKey: 'scm', module: 'M3', co: 'CO3', icon: '🚆', bloom: 'L3 to L4', minutes: 55,
    title: 'Mode Choice Lane Game', tagline: 'Road, rail or the Ganga? Choose the mix for a real eastern India lane, with Dedicated Freight Corridors and National Waterway 1 on the table.',
    concept: {
      idea: { title: 'The cheapest freight rate is rarely the cheapest mode.', html: `<p class="muted">India moves most of its freight by road, even though rail and water are cheaper per tonne-km for heavy, long-distance cargo. The reason is that a manager does not pay only the freight rate. They also pay for <b style="color:var(--ink)">terminal handling and the first and last mile</b>, for <b style="color:var(--ink)">stock sitting in transit</b>, and for the <b style="color:var(--ink)">safety stock</b> needed when a slow mode is also unreliable.</p>
        <p class="muted" style="margin-top:12px">The right answer is often a <b style="color:var(--ink)">mix</b>: rail or water for the steady base volume, road for urgent and flexible loads. Government programmes such as the Dedicated Freight Corridors, PM Gati Shakti and the National Logistics Policy aim to shift more cargo to rail and water by improving speed and reliability.</p>` },
      formula: { kicker: 'Total landed logistics cost', f: 'Cost per tonne = Freight + Handling + Value × Interest × Transit days / 365 + Safety stock cost + Carbon cost', note: 'Slow modes save freight but tie up money in stock. Unreliable modes add safety stock. A carbon price makes clean modes more attractive.' },
      terms: [['Tonne-km', 'one tonne moved one kilometre; the basic unit of freight work'], ['Pipeline inventory', 'stock that is on the move and already paid for'], ['Transit time variability', 'how much the arrival day varies; it drives safety stock'], ['Intermodal', 'one shipment using two or more modes, usually in a container'], ['Rake', 'a full train of wagons booked for one shipment']],
      cases: [['Dedicated Freight Corridors', 'India built separate freight-only rail lines, the Eastern DFC from Punjab toward Bihar and the Western DFC toward the Mumbai ports, so goods trains can run faster and on time.'],
        ['National Waterway 1', 'The Ganga between Haldia and Prayagraj is National Waterway 1. A multimodal terminal at Varanasi opened in 2018, and container cargo moved by river from Kolkata to Varanasi.'],
        ['PM Gati Shakti (2021)', 'A national master plan that links rail, road, ports, waterways and airports in one digital platform to plan multimodal infrastructure.'],
        ['National Logistics Policy (2022)', 'Aims to cut logistics costs and improve India\'s logistics performance, partly by moving more freight to efficient modes.'],
        ['Maruti Suzuki on rail', 'Maruti Suzuki has steadily increased the share of cars it dispatches by rail, citing lower emissions and road congestion.'],
        ['Cement and coal', 'Heavy, low-value goods such as coal and cement rely heavily on rail across India, because freight cost dominates.']],
      sources: 'Ministry of Railways and DFCCIL; Inland Waterways Authority of India; PM Gati Shakti and National Logistics Policy documents; company press releases',
      extra: [{ kicker: 'Mode by mode', title: 'Typical strengths in India', cols: 2, items: [['Road', 'Door to door, flexible, fast for short and medium hauls, higher cost and emissions per tonne-km'], ['Rail', 'Low cost and low emissions for bulk and containers over long distances, needs terminals and full rakes'], ['Inland waterway', 'Lowest cost per tonne-km on suitable rivers, slow, seasonal depth limits'], ['Air', 'Fastest, very costly, for high value or urgent goods'], ['Pipeline', 'Very low cost for liquids and gas on fixed routes']] }]
    },
    quiz: [
      { q: 'Why can a cheaper freight rate still give a higher total cost?', o: ['Slow and unreliable transit adds stock and safety stock costs', 'Cheap modes always charge a higher tax on cargo', 'Fast modes need no terminal handling at all', 'Rail and water cannot carry goods in containers'], a: 0 },
      { q: 'What is pipeline inventory?', o: ['Goods in transit that are already paid for', 'Oil stored next to a pipeline terminal', 'Spare stock kept in a retail store', 'Goods waiting for customs clearance only'], a: 0 },
      { q: 'Which programme built freight-only rail lines in India?', o: ['The Dedicated Freight Corridors', 'The Smart Cities Mission', 'The Digital India programme', 'The Make in India campaign'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Pick the natural mode', bloom: 'L2', pick: 10,
        brief: 'For each real cargo, choose the mode that usually fits best in India.',
        buckets: [{ id: 'road', label: 'Road' }, { id: 'rail', label: 'Rail' }, { id: 'water', label: 'Water or coastal' }, { id: 'air', label: 'Air' }],
        items: [{ t: 'Coal from Odisha mines to a power plant 900 km away', b: 'rail', why: 'Heavy, low-value bulk over long distance is classic rail cargo.' },
          { t: 'Fresh flowers from Bengaluru to Dubai for a wedding tomorrow', b: 'air', why: 'Perishable, high value per kg and urgent.' },
          { t: 'Groceries to kirana stores across Pune', b: 'road', why: 'Short distances and many drops need trucks and vans.' },
          { t: 'Containers of tiles from Gujarat to Kerala along the coast', b: 'water', why: 'Coastal shipping suits heavy cargo between port cities.' },
          { t: 'New cars from Gurugram to Bengaluru in bulk', b: 'rail', why: 'Car-carrier rakes move many cars cheaply over long distances.' },
          { t: 'Life-saving vaccines to a district hospital 120 km away', b: 'road', why: 'Short distance and door-to-door cold chain suit a refrigerated van.' },
          { t: 'Smartphones from Chennai to Delhi for a launch next day', b: 'air', why: 'High value and a tight deadline justify air freight.' },
          { t: 'Fertiliser from Haldia to Patna, steady all year', b: 'water', why: 'The Ganga (National Waterway 1) can carry steady bulk cheaply when depth allows.' },
          { t: 'Cement from a plant to construction sites 60 km away', b: 'road', why: 'Short haul to many sites suits trucks.' },
          { t: 'Iron ore exports from a mine to a port 400 km away', b: 'rail', why: 'Heavy bulk to a port is a rail job.' },
          { t: 'Pharma samples for an urgent clinical trial abroad', b: 'air', why: 'Speed and control matter more than cost.' },
          { t: 'Furniture to a customer\'s home in Hyderabad', b: 'road', why: 'Only road reaches the door.' }],
        debriefTitle: 'Distance, weight, value and urgency', debrief: 'Mode choice follows four things: how far, how heavy, how valuable and how urgent. Heavy and far points to rail or water. Light, valuable and urgent points to air. Short and many drops point to road.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Set the mode mix on the Haldia to Varanasi lane', bloom: 'L4', panel: 'Mode mix (the rest goes by river)', goal: 'min', metricName: 'landed cost (INR per tonne)',
        brief: 'A fertiliser company moves 400,000 tonnes a year from Haldia port to Varanasi. It ships almost everything by road today. Set the shares for road and rail; the rest goes by National Waterway 1. Some orders are urgent and need trucks. Then test an internal carbon price and see how the cost of each mix changes.',
        controls, setup: () => BASE, model,
        formula: 'Rest of volume = by river (at most 75 percent, because of low water in dry months)',
        debriefTitle: 'Mix the modes, do not pick one', debrief: 'The lowest landed cost moves most of the steady volume to river and rail and keeps road for a smaller, flexible share. Keep enough trucks for urgent sowing-season orders, or lost sales eat the savings. A carbon price adds cost to every option but hurts road most, so it strengthens the case for rail and water.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'A year on the lane', bloom: 'L4',
        brief: 'You moved half the volume to river and rail. Now real disruptions arrive. Keep cost down and farmers supplied in the sowing season.',
        start: { cost: 100, supply: 90, co2: 60 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'supply', label: 'Sowing-season supply', suffix: '%' }, { key: 'co2', label: 'Emission index' }],
        rounds: [
          { title: 'Low water', when: 'Dry season', text: 'The river depth drops and barges can carry only half loads for six weeks.', options: [
            { t: 'Shift the river share to rail for six weeks', fx: { cost: 4, supply: 0, co2: 3 }, note: 'Rail is the natural back-up for water. A planned switch keeps supply steady.' },
            { t: 'Shift it to trucks', fx: { cost: 9, supply: 0, co2: 12 }, note: 'Supply holds but cost and emissions jump.' },
            { t: 'Wait for the water to rise', fx: { cost: 0, supply: -12, co2: 0 }, note: 'Waiting starves dealers before sowing.' }] },
          { title: 'Rake shortage', when: 'Kharif rush', text: 'Before kharif sowing, rakes are scarce and indents wait several days.', options: [
            { t: 'Book rakes early under a long-term contract', fx: { cost: -3, supply: 8 }, note: 'Planning rakes ahead with the railways secures capacity in peak season.' },
            { t: 'Book on the spot market each week', fx: { cost: 5, supply: -6 }, note: 'Spot booking in a peak season means delays and higher cost.' }] },
          { title: 'Truckers\' strike', when: 'Monsoon', text: 'A three-day truckers\' strike stops road movement in the region.', options: [
            { t: 'Rely on the rail and river shares already moving', fx: { supply: 2 }, note: 'A mixed-mode lane is more resilient. This is a hidden benefit of modal diversity.' },
            { t: 'Pay a premium to the few trucks running', fx: { cost: 6, supply: 3, co2: 2 }, note: 'Works for a few loads, at a high price.' }] },
          { title: 'Carbon reporting', when: 'Year end', text: 'A large customer asks for emissions per tonne delivered.', options: [
            { t: 'Report using a standard method such as the GLEC Framework', fx: { cost: 1, co2: -5 }, note: 'A standard method makes numbers credible and comparable.' },
            { t: 'Report road emissions only', fx: { co2: 4 }, note: 'Partial reporting hides the real picture and loses trust.' }] }],
        score: (s) => 0.4 * (150 - s.cost) + 0.45 * s.supply + 0.15 * (100 - s.co2),
        summary: (s) => 'Cost index ' + s.cost + ', supply ' + s.supply + '%, emission index ' + s.co2 + '.',
        debriefTitle: 'Multimodal lanes are cheaper and sturdier', debrief: 'A mix of modes cuts cost and emissions, and it gives back-up when one mode fails. The price is more planning: rakes, river seasons and terminal handovers must be managed.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your lane, your cargo', minutes: 12, bloom: 'L5', panel: 'Mode mix (the rest goes by river)', goal: 'min', metricName: 'landed cost (INR per tonne)',
      brief: 'Your team code changes the distance, the value of the cargo, the cost of money and how much the river can carry. Find the lowest landed cost within 12 minutes.',
      controls, model,
      setup: (r) => { const value = Math.round(8000 + Math.pow(r(), 2) * 600000); return { urgent: +(0.1 + r() * 0.2).toFixed(2), urgPen: Math.round(3000 + r() * 5000), km: Math.round(600 + r() * 1200), rateF: +(0.8 + r() * 0.5).toFixed(2), value, wacc: +(0.09 + r() * 0.08).toFixed(2), waterOk: +(0.3 + r() * 0.7).toFixed(2), note: 'Your cargo is worth about INR ' + value.toLocaleString('en-IN') + ' per tonne. High-value cargo makes slow modes costlier because of stock in transit.' }; },
      debrief: 'High-value cargo pushes the mix toward faster modes, because stock in transit costs more. Cheap, heavy cargo pushes it toward rail and water.' },
    reflect: { title: 'Which mode would you choose, and why?', prompts: ['What mix won in Mission 2, and how did the carbon price change it?', 'Why does the value of the cargo change the best mode?', 'Pick an Indian product moved over a long distance (for example cars, cement, fertiliser or FMCG). Recommend a mode mix and name one policy or project (DFC, Gati Shakti, a national waterway) that helps it.'],
      rubric: [['Cost reasoning', 'Uses total landed cost, not just freight', 'Mentions inventory cost', 'Freight only', 'Missing'], ['Use of evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Indian infrastructure', 'Correct, relevant project or policy', 'Relevant but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Route Builder compares direct shipping, milk runs and hub-and-spoke networks.' }
  });
})();
