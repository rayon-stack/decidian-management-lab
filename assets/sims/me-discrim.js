// @page me-discrim economics/price-discrimination Price Discrimination
(function () {
  const controls = [
    { id: 'wd', label: 'Weekday ticket price (INR)', min: 100, max: 500, step: 10, value: 300, grid: 41 },
    { id: 'we', label: 'Weekend ticket price (INR)', min: 100, max: 600, step: 10, value: 300, grid: 51 },
    { id: 'sd', label: 'Student discount on weekdays with college ID (%)', min: 0, max: 60, step: 5, value: 0, grid: 13 }];
  const dem = (base, ref, e, p) => base * Math.pow(p / ref, -e);
  function model(v, c) {
    const ps = v.wd * (1 - v.sd / 100);
    const leak = v.sd > 30 ? c.leak * (v.sd - 30) / 30 : 0;                     // adults who pass as students when the gap is large
    let stu = dem(c.stu[0], c.stu[1], c.stu[2], ps), adl = dem(c.adl[0], c.adl[1], c.adl[2], v.wd), fam = dem(c.fam[0], c.fam[1], c.fam[2], v.we);
    const moved = adl * leak; adl -= moved; stu += moved;
    const wdTot = stu + adl, sc = Math.min(1, c.cap / wdTot); stu *= sc; adl *= sc;         // seats are limited
    fam = Math.min(fam, c.cap);
    const perDay = (q, p) => q * (p - c.mc + c.fb);
    const weekly = (5 * (perDay(stu, ps) + perDay(adl, v.wd)) + 2 * perDay(fam, v.we)) / 1e5;
    return { metric: weekly,
      kpis: [['Weekly contribution incl. food and drink (INR lakh)', weekly.toFixed(2)], ['Weekday seats filled', Math.round((stu + adl) / c.cap * 100) + '% (students ' + Math.round(stu) + ', adults ' + Math.round(adl) + ' a day)'], ['Weekend seats filled', Math.round(fam / c.cap * 100) + '%'], ['Student price', 'INR ' + Math.round(ps) + (leak > 0 ? ' (some adults now pose as students)' : '')]],
      chart: { type: 'bar', labels: ['Students (weekday)', 'Adults (weekday)', 'Families (weekend)'], y: 'Tickets a day', series: [{ name: 'Your prices', data: [Math.round(stu), Math.round(adl), Math.round(fam)] }] },
      note: 'Each visitor also spends on food and drink, adding INR ' + c.fb + ' of margin. Cost per visitor INR ' + c.mc + '. ' + c.cap + ' seats a day. Price elasticity: students ' + c.stu[2] + ', weekday adults ' + c.adl[2] + ', weekend families ' + c.fam[2] + '. Discounts above 30% tempt adults to borrow student IDs. ' + c.note };
  }
  const BASE = { stu: [500, 200, 2.4], adl: [800, 250, 1.4], fam: [2600, 300, 1.3], cap: 2400, mc: 40, fb: 110, leak: 0.5, note: 'Case: a multiplex in Pune sets ticket prices for weekdays, weekends and students. Numbers are simplified for teaching.' };

  SIMKIT.run({
    id: 'me-discrim', course: 'ME', courseKey: 'me', module: 'M3', co: '', icon: '🎟️', bloom: 'L3 to L5', minutes: 40,
    title: 'Price Discrimination', tagline: 'Set weekday, weekend and student prices at a multiplex so each group pays what it values, without letting the discount leak.',
    concept: {
      idea: { title: 'Charge different groups different prices when their demand differs.', html: `<p class="muted"><b style="color:var(--ink)">Price discrimination</b> means charging different prices for the same product when the difference is not due to cost. It works when the seller has some market power, can identify groups with different elasticities, and can stop resale or "leakage" between groups.</p>
        <p class="muted" style="margin-top:12px"><b style="color:var(--ink)">Third-degree</b> discrimination sets a price per group (students, senior citizens, weekends). The rule: charge more to the group with less elastic demand. <b style="color:var(--ink)">Second-degree</b> lets buyers choose (bulk packs, recliner seats). <b style="color:var(--ink)">First-degree</b> charges each buyer their maximum price (approached by personalised online pricing). Big discounts invite people to fake membership of the cheap group, so fences matter.</p>` },
      formula: { kicker: 'Third-degree rule', f: 'Set MR₁ = MR₂ = MC\nPrice in each group: P = MC × |E| ÷ (|E| - 1)', note: 'The less elastic group (smaller |E|) gets the higher price.' },
      terms: [['First degree', 'each buyer pays their maximum willingness to pay'], ['Second degree', 'price varies with quantity or version'], ['Third degree', 'different prices for identifiable groups'], ['Fence', 'a rule that stops buyers switching groups, such as an ID check'], ['Consumer surplus', 'value to the buyer above the price paid']],
      cases: [['Multiplexes', 'Indian cinemas charge more on weekends and for recliner seats.'],
        ['Indian Railways', 'Concessions for senior citizens and students, plus Tatkal premium fares.'],
        ['Software', 'Student and education licences are cheaper.'],
        ['Airlines', 'Fares rise close to departure, when business travellers book.'],
        ['Pharma', 'Tiered pricing of drugs across countries.'],
        ['Streaming apps', 'Mobile-only plans at lower prices in India.']],
      sources: 'Salvatore, Managerial Economics in a Global Economy; Dwivedi, Managerial Economics; Varian on price discrimination',
      extra: [{ kicker: 'Conditions', title: 'When it works', cols: 3, items: [['Market power', 'Some control over price'], ['Different elasticities', 'Groups value the product differently'], ['No leakage', 'Fences stop switching and resale']] }]
    },
    quiz: [
      { q: 'MC = INR 60. Group A elasticity 3, group B elasticity 1.5. Best prices?', o: ['A INR 90, B INR 180', 'A INR 180, B INR 90', 'Both INR 120', 'Both INR 60'], a: 0 },
      { q: 'Senior citizen rail concessions are an example of...', o: ['Third-degree price discrimination', 'First-degree', 'Second-degree', 'Perfect competition'], a: 0 },
      { q: 'Why check student IDs?', o: ['To stop other buyers using the cheaper price (a fence)', 'To count students', 'For safety', 'It is not needed'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Which degree?', bloom: 'L2', pick: 10, panel: 'Classify the pricing practice',
        brief: 'Classify each pricing practice.',
        buckets: [{ id: 'd1', label: 'First degree (personal)' }, { id: 'd2', label: 'Second degree (self-selection)' }, { id: 'd3', label: 'Third degree (groups)' }, { id: 'no', label: 'Not discrimination (cost-based)' }],
        items: [{ t: 'Student discount on movie tickets', b: 'd3', why: 'Group pricing.' },
          { t: 'Bulk pack is cheaper per kg', b: 'd2', why: 'Buyers choose quantity.' },
          { t: 'A car dealer negotiates a different price with each buyer', b: 'd1', why: 'Personal pricing.' },
          { t: 'Higher price for delivery to a remote island due to freight', b: 'no', why: 'Cost-based.' },
          { t: 'Senior citizen fares on trains', b: 'd3', why: 'Group.' },
          { t: 'Recliner seats cost more than regular seats', b: 'd2', why: 'Version choice.' },
          { t: 'An app shows each user a personalised discount', b: 'd1', why: 'Near-personal.' },
          { t: 'Express shipping costs more because it uses air freight', b: 'no', why: 'Reflects cost.' },
          { t: 'Weekend tickets cost more than weekday tickets', b: 'd3', why: 'Time-based group.' },
          { t: 'Basic and premium software editions', b: 'd2', why: 'Versioning.' },
          { t: 'Lower drug prices in poorer countries', b: 'd3', why: 'Country groups.' },
          { t: 'A plumber charging each client what they can afford', b: 'd1', why: 'Personal.' }],
        debriefTitle: 'Same product, different prices', debrief: 'If the price gap is not explained by cost, it is price discrimination of some degree.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Price the multiplex', bloom: 'L5', panel: 'Your price plan', goal: 'max', floorRatio: 0.8, metricName: 'weekly contribution (INR lakh)', metricDp: 2,
        brief: 'The multiplex charges INR 300 for every show, every day, with no student discount. Weekday halls are half empty; weekend shows sell out. Set weekday and weekend prices and the student discount.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Price each group by its elasticity', debrief: 'Food and drink margin makes every filled seat valuable. Weekend families are the least price sensitive: a price of about INR 320 still fills the hall. Weekday adults and especially students are sensitive, so a weekday price near INR 180 with a student discount of about 20% fills most weekday seats and raises weekly contribution by about 40%. Discounts much above 30% start leaking to adults with borrowed IDs.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Fair and effective', bloom: 'L5',
        brief: 'Four pricing questions follow.',
        start: { revenue: 50, fairness: 50, leak: 40 },
        kpis: [{ key: 'revenue', label: 'Revenue index' }, { key: 'fairness', label: 'Perceived fairness', suffix: '%' }, { key: 'leak', label: 'Leakage', suffix: '%' }],
        rounds: [
          { title: 'ID checks', text: 'Students share discount codes online.', options: [
            { t: 'Require college ID at entry', fx: { leak: -14 }, note: 'Fences protect the price structure.' },
            { t: 'Ignore it', fx: { leak: 14, revenue: -6 }, note: 'Leakage erodes the higher price.' }] },
          { title: 'Framing', text: 'Customers complain weekend prices are "unfair".', options: [
            { t: 'Frame weekdays as a discount, not weekends as a surcharge', fx: { fairness: 12 }, note: 'Framing changes perceived fairness.' },
            { t: 'Announce a weekend surcharge', fx: { fairness: -10 }, note: 'Surcharges feel like penalties.' }] },
          { title: 'Dynamic pricing', text: 'An app could change prices by the minute based on demand.', options: [
            { t: 'Use it within clear bands and show the price before booking', fx: { revenue: 10, fairness: 2 }, note: 'Transparent dynamic pricing is accepted more.' },
            { t: 'Raise prices sharply when a hit film is sold out', fx: { revenue: 6, fairness: -14 }, note: 'Seen as gouging.' }] },
          { title: 'Seniors', text: 'A group asks for senior citizen discounts on weekday mornings.', options: [
            { t: 'Offer them: morning seats are empty anyway', fx: { revenue: 6, fairness: 10 }, note: 'A low-elasticity time slot with spare capacity.' },
            { t: 'Refuse', fx: { fairness: -6 }, note: 'You leave seats and goodwill unused.' }] }],
        score: (s) => 0.4 * Math.min(100, s.revenue) + 0.3 * Math.min(100, s.fairness) + 0.3 * (100 - s.leak),
        summary: (s) => 'Revenue ' + s.revenue + ', fairness ' + s.fairness + '%, leakage ' + s.leak + '%.',
        debriefTitle: 'Discrimination needs fences and fairness', debrief: 'Fence the discounts, frame prices well, keep dynamic pricing transparent and use spare capacity for goodwill.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your cinema', minutes: 8, bloom: 'L5', panel: 'Your price plan', goal: 'max', floorRatio: 0.8, metricName: 'weekly contribution (INR lakh)', metricDp: 2,
      brief: 'Your team code changes the elasticities, demand levels and food margins. Set prices within 8 minutes.',
      controls, model,
      setup: (r) => ({ stu: [Math.round(300 + r() * 400), 200, +(1.8 + r() * 1.2).toFixed(1)], adl: [Math.round(600 + r() * 500), 250, +(1 + r() * 0.8).toFixed(1)], fam: [Math.round(2000 + r() * 1000), 300, +(1.1 + r() * 0.7).toFixed(1)], cap: 2400, mc: 40, fb: Math.round(60 + r() * 100), leak: 0.5, note: 'The group with the lowest elasticity should pay the most.' }),
      debrief: 'Charge most where demand is least elastic, keep fences tight and remember the margin from food and drink.' },
    reflect: { title: 'Different prices, same seat', prompts: ['What prices did you set in Mission 2, and why did weekend and student prices differ?', 'Explain why price discrimination needs fences.', 'Find two examples of price discrimination you have experienced. Which degree was each?'],
      rubric: [['Concepts', 'Correct use of degrees, elasticities and fences', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Clear personal examples', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Transfer Pricing Between Divisions.' }
  });
})();
