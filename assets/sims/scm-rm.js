// @page scm-rm scm/revenue-management Revenue Management Desk
(function () {
  function mul(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const controls = [
    { id: 'y', label: 'Seats protected for late, full-fare travellers', min: 0, max: 100, step: 5, value: 0 },
    { id: 'ob', label: 'Seats overbooked beyond capacity (to cover no-shows)', min: 0, max: 20, step: 2, value: 0 },
    { id: 'disc', label: 'Early-bird fare', options: [['low', 'Deep discount: INR 3,200'], ['mid', 'Moderate discount: INR 4,000'], ['high', 'Small discount: INR 4,800']], value: 'low' }];
  function sim(v, c) {
    const fare = { low: 3200, mid: 4000, high: 4800 }[v.disc], muD = { low: 210, mid: 160, high: 80 }[v.disc] * c.dk;
    const r = mul(c.seed), g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
    let rev = 0, denied = 0, empty = 0, full = 0, spill = 0; const S = 600, cap = c.cap, book = cap + v.ob;
    for (let i = 0; i < S; i++) {
      const dd = Math.max(0, Math.round(muD + c.sdD * g())), df = Math.max(0, Math.round(c.muF + c.sdF * g()));
      const sd = Math.min(dd, Math.max(0, book - v.y)), sf = Math.min(df, book - sd);
      let shows = 0; for (let k = 0; k < sd + sf; k++) if (r() > c.ns) shows++;
      const den = Math.max(0, shows - cap);
      rev += sd * fare + sf * c.fF - den * c.deny; denied += den; empty += Math.max(0, cap - shows); full += sf; spill += df - sf;
    }
    return { rev: rev / S / 100000, denied: denied / S, empty: empty / S, full: full / S, spill: spill / S, fare };
  }
  function model(v, c) {
    const o = sim(v, c);
    const ys = []; for (let y = 0; y <= 100; y += 10) ys.push(y);
    return { metric: o.rev, kpis: [['Expected revenue per flight (INR lakh)', o.rev.toFixed(2)], ['Full-fare passengers', o.full.toFixed(0) + ' (turned away ' + o.spill.toFixed(0) + ')'], ['Empty seats at departure', o.empty.toFixed(1)], ['Passengers denied boarding', o.denied.toFixed(2)]],
      chart: { type: 'line', labels: ys.map(String), x: 'Seats protected for full fare', y: 'INR lakh per flight', series: [{ name: 'Expected revenue', data: ys.map(y => +sim({ ...v, y }, c).rev.toFixed(2)) }] },
      note: c.note };
  }
  const BASE = { seed: 99, cap: 180, muF: 55, sdF: 18, fF: 9800, sdD: 35, dk: 1, ns: 0.06, deny: 18000, note: 'Case: a 180-seat Bengaluru to Delhi evening flight. Leisure travellers book early at the discount fare; business travellers book in the last week at INR 9,800. About 6 percent of booked passengers do not show up. A denied passenger costs about INR 18,000 in compensation and goodwill.' };

  SIMKIT.run({
    id: 'scm-rm', course: 'SCM', courseKey: 'scm', module: 'M3', co: '', icon: '💺', bloom: 'L3 to L5', minutes: 45,
    title: 'Revenue Management Desk', tagline: 'Protect seats for late, high-fare travellers, set the early-bird fare and decide how much to overbook on a Bengaluru to Delhi flight.',
    concept: {
      idea: { title: 'When capacity is fixed and perishable, who gets it matters as much as how much you sell.', html: `<p class="muted"><b style="color:var(--ink)">Revenue management</b> sells fixed, perishable capacity (airline seats, hotel rooms, delivery slots, warehouse space) to different customer segments at different prices. American Airlines and others built these systems after US airline deregulation in 1978, and the practice spread to hotels, railways and logistics.</p>
        <p class="muted" style="margin-top:12px">The key decision is <b style="color:var(--ink)">how many units to protect</b> for high-value customers who book late. <b style="color:var(--ink)">Littlewood's rule</b> says to keep protecting seats while the chance of selling one more seat at the full fare is greater than the ratio of the discount fare to the full fare. <b style="color:var(--ink)">Overbooking</b> covers no-shows but risks denied boarding. In India, IRCTC Tatkal quotas, airline fare buckets and hotel dynamic pricing all use these ideas.</p>` },
      formula: { kicker: 'Littlewood\'s rule', f: 'Protect y seats so that P(full-fare demand > y) = Discount fare ÷ Full fare\nDiscount booking limit = Capacity - y', note: 'With fares of 4,000 and 9,800, keep protecting while the chance of another late full-fare buyer is above about 41 percent.' },
      terms: [['Protection level', 'units held back for higher-paying customers'], ['Booking limit', 'maximum units sold at a lower price'], ['Spill', 'high-value demand turned away because capacity was sold cheaply'], ['Spoilage', 'units left unsold at departure'], ['Overbooking', 'selling more than capacity to offset no-shows']],
      cases: [['American Airlines', 'Its yield management programme in the 1980s is widely credited with large revenue gains after deregulation.'],
        ['IRCTC Tatkal', 'Indian Railways holds a Tatkal quota of berths released at higher prices close to the travel date.'],
        ['Indian airlines', 'Domestic carriers use fare buckets that rise as seats fill and departure approaches.'],
        ['Hotels', 'Hotels in Goa and hill stations change room rates by season, weekday and demand.'],
        ['Logistics capacity', 'Container lines and air cargo sell space with spot and contract rates, protecting space for high-yield cargo.'],
        ['Quick commerce', 'Delivery slots during peak hours can carry a surge fee.']],
      sources: 'Chopra and Meindl, chapter on pricing and revenue management; Littlewood (1972); Talluri and van Ryzin, The Theory and Practice of Revenue Management',
      extra: [{ kicker: 'When revenue management fits', title: 'Conditions', cols: 2, items: [['Perishable capacity', 'An empty seat or room cannot be sold later'], ['Fixed capacity', 'Adding capacity is slow or costly'], ['Segmented customers', 'Different groups value the product differently'], ['Advance sales', 'Bookings arrive before the service date']] }]
    },
    quiz: [
      { q: 'Discount fare 3,000, full fare 9,000. Protect seats while P(full-fare demand > y) is above...', o: ['33 percent', '67 percent', '50 percent', '3 percent'], a: 0 },
      { q: 'Why do airlines overbook?', o: ['Some booked passengers do not show up', 'To raise fares', 'To reduce fuel use', 'Because seats are unlimited'], a: 0 },
      { q: 'What is spill?', o: ['High-fare demand turned away because seats were sold cheaply', 'Seats left empty', 'Fuel waste', 'Lost luggage'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Good fit for revenue management?', bloom: 'L2', pick: 10, panel: 'Does revenue management fit this business?',
        brief: 'Decide whether each business is a good fit for revenue management.',
        buckets: [{ id: 'y', label: 'Good fit' }, { id: 'n', label: 'Poor fit' }],
        items: [{ t: 'Airline seats on a fixed schedule', b: 'y', why: 'Perishable, fixed, segmented.' },
          { t: 'Hotel rooms in Goa during December', b: 'y', why: 'Fixed capacity, peak demand.' },
          { t: 'Bottled water in a supermarket', b: 'n', why: 'Easy to restock; not perishable by date.' },
          { t: 'Railway berths with a Tatkal quota', b: 'y', why: 'Capacity held back for late buyers.' },
          { t: 'Wedding hall bookings for auspicious dates', b: 'y', why: 'Perishable dates with peak demand.' },
          { t: 'Steel sold from a warehouse with plenty of stock', b: 'n', why: 'No capacity pressure.' },
          { t: 'Container slots on a ship to Europe', b: 'y', why: 'Fixed sailing capacity.' },
          { t: 'Cricket stadium seats', b: 'y', why: 'Fixed and perishable.' },
          { t: 'Printer paper for offices', b: 'n', why: 'Storable and easily produced.' },
          { t: 'Cinema seats on a Friday release', b: 'y', why: 'Perishable and segmented.' },
          { t: 'Groceries with long shelf life', b: 'n', why: 'Can be sold later.' },
          { t: 'Peak-hour delivery slots for quick commerce', b: 'y', why: 'Capacity is fixed in the short run.' }],
        debriefTitle: 'Perishable, fixed and segmented', debrief: 'Revenue management pays where capacity is fixed, perishes on a date, and customers differ in what they will pay.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Manage the flight', bloom: 'L4', panel: 'Your revenue plan', goal: 'max', floorRatio: 0.8, metricName: 'expected revenue per flight (INR lakh)', metricDp: 2,
        brief: 'The airline sells deep-discount seats until the flight is full, protects no seats for business travellers and never overbooks. Set the protection level, the overbooking and the early-bird fare.',
        controls, setup: () => BASE, model,
        debriefTitle: 'Protect, overbook a little, price the discount sensibly', debrief: 'Protecting a block of seats for late business demand stops cheap fares from crowding them out. Overbooking by about the expected number of no-shows fills the plane with few denied passengers. A moderate discount keeps leisure demand without giving seats away too cheaply.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Fairness and limits', bloom: 'L5',
        brief: 'Revenue management raises customer and policy issues. Decide.',
        start: { rev: 50, trust: 60, risk: 30 },
        kpis: [{ key: 'rev', label: 'Revenue index' }, { key: 'trust', label: 'Customer trust', suffix: '%' }, { key: 'risk', label: 'Regulatory risk', suffix: '%' }],
        rounds: [
          { title: 'Festival surge', text: 'Diwali week fares could be raised to five times normal.', options: [
            { t: 'Raise fares within a clear cap and add capacity where possible', fx: { rev: 8, trust: -2, risk: -4 }, note: 'Fare caps and extra flights balance revenue and fairness.' },
            { t: 'Charge whatever the system allows', fx: { rev: 12, trust: -15, risk: 15 }, note: 'Extreme surges invite public anger and regulation.' }] },
          { title: 'Denied boarding', text: 'A passenger is bumped from an overbooked flight.', options: [
            { t: 'Ask for volunteers first and pay compensation as per rules', fx: { trust: 8, rev: -2 }, note: 'DGCA rules set compensation for denied boarding in India.' },
            { t: 'Bump the cheapest fare without asking', fx: { trust: -12, risk: 10 }, note: 'Damages trust and breaks rules.' }] },
          { title: 'Fences', text: 'Business travellers buy cheap early tickets.', options: [
            { t: 'Use fences: change fees, refund rules, booking windows', fx: { rev: 8 }, note: 'Fences keep segments separate.' },
            { t: 'One fare for all', fx: { rev: -8 }, note: 'You lose segmentation.' }] },
          { title: 'Data', text: 'How will you improve the forecasts?', options: [
            { t: 'Re-estimate no-show rates and demand by route and season', fx: { rev: 6, risk: -2 }, note: 'Good forecasts are the base of good protection levels.' },
            { t: 'Use one average for all routes', fx: { rev: -4 }, note: 'Routes differ a lot.' }] }],
        score: (s) => 0.45 * Math.min(100, s.rev) + 0.35 * s.trust + 0.2 * (100 - s.risk),
        summary: (s) => 'Revenue index ' + s.rev + ', trust ' + s.trust + '%, regulatory risk ' + s.risk + '%.',
        debriefTitle: 'Revenue with legitimacy', debrief: 'Sustainable revenue management uses fences, fair caps, good forecasts and honest treatment of customers.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your route, your fares', minutes: 10, bloom: 'L5', panel: 'Your revenue plan', goal: 'max', floorRatio: 0.8, metricName: 'expected revenue per flight (INR lakh)', metricDp: 2,
      brief: 'Your team code changes the route\'s demand, full fare, no-show rate and denied-boarding cost. Find the best plan within 10 minutes.',
      controls, model,
      setup: (r) => ({ seed: Math.floor(r() * 1e6), cap: 180, muF: Math.round(25 + r() * 60), sdF: Math.round(10 + r() * 15), fF: Math.round(6500 + r() * 6000), sdD: Math.round(25 + r() * 25), dk: +(0.7 + r() * 0.6).toFixed(2), ns: +(0.02 + r() * 0.08).toFixed(3), deny: Math.round(10000 + r() * 20000), note: 'Your route differs. More late demand means more protection; more no-shows mean more overbooking.' }),
      debrief: 'The best protection level rises with late high-fare demand and the fare gap. Overbooking rises with no-shows and falls with denied-boarding cost.' },
    reflect: { title: 'Who should get the last seat?', prompts: ['What protection level and overbooking did you choose in Mission 2, and why?', 'Explain Littlewood\'s rule with your own numbers.', 'Pick a business with fixed capacity you know (a hotel, bus service, wedding hall, cinema). How could it use revenue management fairly?'],
      rubric: [['Concepts', 'Correct use of protection level, overbooking and Littlewood\'s rule', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific business with fair practices', 'Reasonable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 4 moves to inventory decisions.' }
  });
})();
