// @page scm-m2-cog scm/centre-of-gravity Centre of Gravity Lab
(function () {
  const KA = [['Bengaluru', 72, 22, 50], ['Mysuru', 56, 12, 14], ['Mangaluru', 18, 22, 10], ['Hubballi', 30, 62, 12], ['Belagavi', 20, 80, 9], ['Davanagere', 42, 48, 8], ['Ballari', 58, 60, 6], ['Kalaburagi', 62, 92, 7]];
  const mk = (r) => KA.map(([n, x, y, v]) => ({ n, x, y, v: r ? Math.max(2, Math.round(v * (0.4 + r() * 1.2))) : v }));
  const cog = (M) => { const V = M.reduce((a, m) => a + m.v, 0); return [M.reduce((a, m) => a + m.v * m.x, 0) / V, M.reduce((a, m) => a + m.v * m.y, 0) / V]; };
  const tonkm = (M, x, y) => M.reduce((a, m) => a + m.v * Math.hypot(m.x - x, m.y - y) * 6, 0) / 1000;   // 1 grid unit is about 6 km
  const plot = (M, x, y) => ({ type: 'scatter', xmin: 0, xmax: 100, ymin: 0, ymax: 100, labels: [], series: [{ name: 'Markets (bigger = more demand)', data: M.map(m => ({ x: m.x, y: m.y })), color: '#f5b72e', r: 7 }, { name: 'Your warehouse', data: [{ x, y }], color: '#19c3b2', r: 11, shape: 'rectRot' }] });
  const xy = [{ id: 'x', label: 'West to east position (0 to 100)', min: 0, max: 100, step: 1, value: 50, grid: 26 }, { id: 'y', label: 'South to north position (0 to 100)', min: 0, max: 100, step: 1, value: 50, grid: 26 }];
  function cogModel(v, c) {
    const t = tonkm(c.M, v.x, v.y), [gx, gy] = cog(c.M);
    return { metric: t, kpis: [['Weighted distance (thousand tonne-km)', t.toFixed(1)], ['Your site', '(' + v.x + ', ' + v.y + ')'], ['Formula centre of gravity', '(' + gx.toFixed(0) + ', ' + gy.toFixed(0) + ')'], ['Biggest market', c.M.slice().sort((a, b) => b.v - a.v)[0].n]], chart: plot(c.M, v.x, v.y),
      note: 'Markets: ' + c.M.map(m => m.n + ' ' + m.v).join(', ') + ' (thousand tonnes a year). The formula point is a strong start, but the true lowest distance can sit a little closer to the biggest market.' };
  }
  const SITES = [['tum', 'Tumakuru (on NH-48, cheap land)', 62, 34, 3.0], ['chi', 'Chitradurga (central, very cheap land)', 46, 44, 2.0], ['hos', 'Hoskote (next to Bengaluru, costly land)', 74, 24, 6.5], ['hub', 'Hubballi (north hub)', 30, 62, 2.4], ['dav', 'Davanagere (central, NH-48)', 42, 48, 2.2]];
  function siteModel(v, c) {
    const s = SITES.find(x => x[0] === v.site); let t = tonkm(c.M, s[2], s[3]) * 1.6;      // road factor and freight rate in INR crore per thousand tonne-km
    let fixed = s[4], cd = '';
    if (v.cross !== 'none') { const k = SITES.find(x => x[0] === v.cross); fixed += 0.9; const near = c.M.filter(m => Math.hypot(m.x - k[2], m.y - k[3]) < Math.hypot(m.x - s[2], m.y - s[3])); t -= near.reduce((a, m) => a + m.v * (Math.hypot(m.x - s[2], m.y - s[3]) - Math.hypot(m.x - k[2], m.y - k[3])) * 6 / 1000 * 1.6 * 0.55, 0); cd = ' plus a cross-dock at ' + k[1].split(' (')[0]; }
    const tot = t + fixed;
    return { metric: tot, kpis: [['Total yearly cost (INR crore)', tot.toFixed(2)], ['Freight', t.toFixed(2)], ['Land, rent and cross-dock', fixed.toFixed(2)], ['Network', s[1].split(' (')[0] + cd]], chart: plot(c.M, s[2], s[3]), note: 'Real sites must sit on a highway with land you can buy or lease. A cross-dock handles goods without storing them, so it is cheap to run.' };
  }
  SIMKIT.run({
    id: 'scm-m2-cog', course: 'SCM 26MBADSE236', courseKey: 'scm', module: 'M2', co: 'CO2', icon: '📍', bloom: 'L3 to L5', minutes: 50,
    title: 'Centre of Gravity Lab', tagline: 'Find the best spot for a Karnataka distribution centre with the centre of gravity method, then test it against real sites on NH-48.',
    concept: {
      idea: { title: 'A simple formula gives a strong first answer to "where?".', html: `<p class="muted">The <b style="color:var(--ink)">centre of gravity method</b> finds a location that keeps the weighted distance to all markets low. Put each market on a grid, weight it by the volume you ship there, and take the weighted average of the coordinates. Big markets pull the point toward them.</p>
        <p class="muted" style="margin-top:12px">The answer is a <b style="color:var(--ink)">starting point, not the final site</b>. The formula ignores roads, land prices, labour and flood risk. It also minimises squared distance, so the true lowest tonne-km point can sit a little closer to the biggest market. Managers use it to narrow the search to a region, then compare real candidate sites on cost and qualitative factors.</p>` },
      formula: { kicker: 'The formula', f: 'X* = Σ(Vᵢ × Xᵢ) / Σ Vᵢ &nbsp;&nbsp; Y* = Σ(Vᵢ × Yᵢ) / Σ Vᵢ', note: 'Vᵢ is the volume shipped to market i, and Xᵢ, Yᵢ are its map coordinates. Total weighted distance = Σ Vᵢ × distance from the site to market i.' },
      terms: [['Centre of gravity', 'the volume-weighted average location of markets'], ['Tonne-km', 'tonnes moved multiplied by kilometres travelled; a measure of transport work'], ['Weber problem', 'the exact problem of minimising total weighted distance; its answer can differ from the centre of gravity'], ['Cross-dock', 'a facility that transfers goods between trucks without storing them'], ['Weighted factor rating', 'scoring sites on several weighted criteria such as cost, access and risk']],
      cases: [['Karnataka\'s NH-48 corridor', 'Towns such as Tumakuru, Chitradurga and Davanagere sit on the Bengaluru to Pune highway. Many firms place regional warehouses along such corridors.'],
        ['Tumakuru industrial area', 'Close to Bengaluru with cheaper land, and home to a large industrial corridor, which makes it a common choice for warehouses serving the state.'],
        ['Dairy cooperatives', 'Milk unions place chilling and processing centres where milk volume is concentrated, then move products to city demand, a centre of gravity logic on the supply side.'],
        ['Cement plants', 'Cement firms locate plants near limestone and grinding units near markets, because both raw material and product are heavy.'],
        ['E-commerce sortation', 'Sortation centres often sit between several large cities so that trucks reach each of them overnight.'],
        ['Public distribution', 'State food corporations place godowns to reach ration shops across districts, balancing distance against storage cost.']],
      sources: 'Chopra and Meindl and Ballou, facility location chapters; National Highways Authority of India; state industrial corridor documents',
      extra: [{ kicker: 'Worked example', title: 'Three markets, one formula', html: '<div class="formula">Market A (10, 20), 30 t · Market B (60, 40), 50 t · Market C (40, 80), 20 t<br>X* = (10×30 + 60×50 + 40×20) / 100 = 41<br>Y* = (20×30 + 40×50 + 80×20) / 100 = 42</div><p class="tiny" style="margin-top:10px">The site goes near (41, 42), pulled toward B, the biggest market.</p>' }]
    },
    quiz: [
      { q: 'In the centre of gravity method, what pulls the site toward a market?', o: ['A larger volume shipped to that market', 'A higher land price in that market', 'A longer name of the market city', 'A lower number of roads near the market'], a: 0 },
      { q: 'Markets: A (0, 0) 10 t and B (100, 0) 30 t. What is X*?', o: ['75', '50', '25', '30'], a: 0 },
      { q: 'Why is the centre of gravity only a starting point?', o: ['It ignores roads, land, labour and risk', 'It always picks the smallest market', 'It cannot handle more than three markets', 'It uses prices instead of volumes'], a: 0 }
    ],
    missions: [
      { type: 'sliders', level: 'Guided · Apply', title: 'Find the centre of gravity', bloom: 'L3', panel: 'Move your warehouse', goal: 'min', metricName: 'thousand tonne-km', metricDp: 1, chart: true,
        brief: 'A Karnataka FMCG distributor serves eight cities. Move the warehouse with the two sliders and run the model. Try to reach the lowest weighted distance. The result shows the formula answer, so compare it with your own best point.',
        controls: xy, setup: () => ({ M: mk(null) }), model: cogModel,
        debriefTitle: 'The formula gets you close', debrief: 'Bengaluru\'s large volume pulls the best point south-east. The formula point lands near Tumakuru on NH-48, which is why so many firms look there first.' },
      { type: 'sliders', level: 'Applied · Analyze', title: 'From a point on the map to a real site', bloom: 'L4', panel: 'Choose a real site', goal: 'min', metricName: 'total yearly cost (INR crore)', metricDp: 2,
        brief: 'Now pick a real site with real land costs, and decide whether a small cross-dock in another town would cut freight enough to pay for itself.',
        controls: [{ id: 'site', label: 'Main warehouse', options: SITES.map(s => [s[0], s[1]]), value: 'hos' }, { id: 'cross', label: 'Cross-dock (no storage)', options: [['none', 'No cross-dock'], ['hub', 'Hubballi'], ['dav', 'Davanagere'], ['chi', 'Chitradurga']], value: 'none' }],
        setup: () => ({ M: mk(null) }), model: siteModel,
        debriefTitle: 'Land price and reach both matter', debrief: 'Hoskote is closest to the biggest market but its land is costly. A cheaper site on NH-48 plus a small cross-dock to serve north Karnataka often wins. The formula found the region; cost data chose the town.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Weigh what the formula cannot see', bloom: 'L5',
        brief: 'Your shortlist is Tumakuru and Chitradurga. Four facts arrive that the centre of gravity method never considered. Decide how each one changes your view.',
        start: { cost: 100, risk: 40, service: 80 },
        kpis: [{ key: 'cost', label: 'Cost index' }, { key: 'risk', label: 'Risk index' }, { key: 'service', label: 'Service level', suffix: '%' }],
        rounds: [
          { title: 'Labour', text: 'Tumakuru has a large pool of trained warehouse workers. Chitradurga would need hiring and training.', options: [
            { t: 'Give labour a high weight and favour Tumakuru', fx: { cost: -4, risk: -6, service: 4 }, note: 'Skilled labour cuts errors and start-up time. It is a classic qualitative factor.' },
            { t: 'Ignore labour; workers can be trained', fx: { cost: 5, risk: 6, service: -3 }, note: 'Training takes months, and early errors cost service.' }] },
          { title: 'Flood history', text: 'One Chitradurga plot was waterlogged in a heavy monsoon year.', options: [
            { t: 'Drop that plot and check drainage on the others', fx: { risk: -12, cost: 1 }, note: 'Site risk is cheap to check and expensive to ignore.' },
            { t: 'Take the cheaper plot anyway', fx: { risk: 14, cost: -3 }, note: 'A single flooded week can cost more than years of rent savings.' }] },
          { title: 'State incentive', text: 'The state offers a logistics-park incentive in a new park near Tumakuru.', options: [
            { t: 'Take it, after checking the conditions', fx: { cost: -6, risk: 2 }, note: 'Incentives help, but conditions such as employment targets must be met.' },
            { t: 'Choose only on incentives', fx: { cost: -6, risk: 8, service: -4 }, note: 'Incentives should break ties, not override access and risk.' }] },
          { title: 'Future demand', text: 'Sales in north Karnataka are growing twice as fast as in the south.', options: [
            { t: 'Plan a cross-dock in Hubballi for year three', fx: { service: 6, cost: 2 }, note: 'Planning the next layer early keeps the network fit as demand moves.' },
            { t: 'Move the main warehouse north now', fx: { service: -5, cost: 6 }, note: 'Today Bengaluru still dominates volume. Moving now would hurt the biggest market.' }] }],
        score: (s) => 0.35 * (150 - s.cost) + 0.35 * (100 - s.risk) + 0.3 * s.service,
        summary: (s) => 'Cost index ' + s.cost + ', risk index ' + s.risk + ', service ' + s.service + '%. The formula narrows the search; judgement on labour, risk and growth finishes it.',
        debriefTitle: 'Quantitative first, qualitative second', debrief: 'Good location decisions use the centre of gravity to find the region, cost models to compare real sites, and a weighted factor rating for what numbers cannot capture.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your volumes, your best point', minutes: 10, bloom: 'L5', panel: 'Move your warehouse', goal: 'min', metricName: 'thousand tonne-km', metricDp: 1,
      brief: 'Your team code changes the volume of each city. The biggest market may no longer be Bengaluru. Find the lowest weighted distance within 10 minutes. Use the formula from Concept Clarity on paper if it helps.',
      controls: xy, setup: (r) => ({ M: mk(r) }), model: cogModel,
      debrief: 'When volumes shift, the best point moves with them. Firms rerun this analysis every few years because demand rarely stays where it was.' },
    reflect: { title: 'From formula to decision', prompts: ['How close was your Mission 1 point to the formula answer, and why can they differ?', 'In Mission 2, what made the winning site better than the point on the map?', 'Choose a state you know. Which city would the centre of gravity point toward for a consumer goods warehouse, and which qualitative factor might change the final choice?'],
      rubric: [['Method', 'Explains the formula and its limits correctly', 'Explains the formula', 'Partly correct', 'Missing'], ['Evidence', 'Uses own numbers from the missions', 'Uses one number', 'General', 'None'], ['Qualitative judgement', 'Names and weighs a relevant factor', 'Names a factor', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Omni-channel Order Router decides which node should fill each online order.' }
  });
})();
