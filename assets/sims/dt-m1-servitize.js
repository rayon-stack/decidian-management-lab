// @page dt-m1-servitize som/product-to-service Product to Service
(function () {
  const controls = [
    { id: 'fee', label: 'Monthly fee per pump (INR)', min: 1200, max: 3200, step: 100, value: 1500 },
    { id: 'yrs', label: 'Contract length', options: [['2', '2 years'], ['3', '3 years'], ['5', '5 years'], ['7', '7 years']], value: '7' },
    { id: 'g', label: 'Uptime guarantee', options: [['95', '95 percent'], ['97', '97 percent'], ['99', '99 percent']], value: '99' },
    { id: 'mnt', label: 'Maintenance model', options: [['react', 'Reactive: fix when it breaks'], ['prev', 'Preventive: fixed service schedule'], ['pred', 'Predictive: IoT sensors and remote monitoring']], value: 'react' }];
  function model(v, c) {
    const yrs = +v.yrs, g = +v.g;
    const avail = { react: 94, prev: 97, pred: 98.8 }[v.mnt];
    const svc = { react: 520, prev: 430, pred: 330 + c.iot }[v.mnt];
    const capex = c.capex / (8 * 12);                                        // pump life about 8 years
    const setup = c.install / (yrs * 12);                                    // installation spread over the contract
    const penalty = Math.max(0, g - avail) * c.pen;                           // service credits when uptime falls short
    const cost = capex + setup + svc + penalty;
    const wtp = c.own + (g - 95) * c.uptimeVal + (yrs <= 3 ? 120 : yrs >= 7 ? -150 : 0);   // farmers and societies dislike very long lock-ins
    const adopt = 1 / (1 + Math.exp(-(wtp - v.fee) / 380));
    const n = c.market * adopt;
    const profit = n * (v.fee - cost) / 100000;                              // INR lakh a month
    return { metric: profit, kpis: [['Monthly profit (INR lakh)', profit.toFixed(2)], ['Customers who sign', Math.round(n).toLocaleString('en-IN')], ['Margin per pump (INR)', Math.round(v.fee - cost)], ['Achieved uptime', avail + '%']],
      chart: { type: 'bar', stacked: true, horizontal: true, labels: ['Cost per pump a month', 'Fee'], series: [{ name: 'Pump (capex)', data: [Math.round(capex), 0], stack: 'a' }, { name: 'Installation', data: [Math.round(setup), 0], stack: 'a' }, { name: 'Service', data: [Math.round(svc), 0], stack: 'a' }, { name: 'Uptime penalties', data: [Math.round(penalty), 0], stack: 'a' }, { name: 'Fee', data: [0, v.fee], stack: 'a' }] },
      note: (penalty > 0 ? '<b style="color:var(--coral)">You promised more uptime than your maintenance model delivers,</b> so service credits eat your margin. ' : '') + c.note };
  }
  const BASE = { capex: 52000, install: 7000, iot: 110, pen: 300, own: 2100, uptimeVal: 160, market: 4000, note: 'Case: a Coimbatore pump maker offers "water pumping as a service" to housing societies around Bengaluru. Owning a pump costs a society about INR 2,100 a month in capital, repairs and downtime.' };

  SIMKIT.run({
    id: 'dt-m1-servitize', course: 'SOM', courseKey: 'som', module: 'M1', co: 'CO1', icon: '⚙️', bloom: 'L3 to L5', minutes: 50,
    title: 'Product to Service', tagline: 'Turn a pump into a monthly service: price it, set the uptime promise and choose the maintenance model that makes the promise pay.',
    concept: {
      idea: { title: 'Customers want outcomes, not machines.', html: `<p class="muted"><b style="color:var(--ink)">Servitization</b> means selling the outcome of a product (flying hours, compressed air, clean water, light) rather than the product itself. Well known examples include <b style="color:var(--ink)">Rolls-Royce TotalCare</b> for aircraft engines, <b style="color:var(--ink)">Kaeser</b> selling compressed air by volume, <b style="color:var(--ink)">Philips</b> providing light as a service at Schiphol Airport, and <b style="color:var(--ink)">Hilti</b> fleet management for power tools.</p>
        <p class="muted" style="margin-top:12px">Digital technology makes this possible. <b style="color:var(--ink)">IoT sensors</b> let the provider monitor machines remotely, predict failures and bill by use. But the risk shifts to the provider: if the machine fails, the provider pays. Baines and Lightfoot describe this shift as moving from base services to <b style="color:var(--ink)">advanced, outcome-based services</b>.</p>` },
      formula: { kicker: 'Service margin', f: 'Margin per unit = Fee - (Asset cost + Service cost + Penalties for missed uptime)', note: 'A higher uptime promise lets you charge more, but only if your maintenance model can deliver it.' },
      terms: [['Servitization', 'shifting from selling products to selling services and outcomes'], ['Outcome-based contract', 'the customer pays for a result, such as uptime or volume'], ['Service level agreement (SLA)', 'the promised level of service, with penalties if missed'], ['Predictive maintenance', 'using sensor data to fix machines before they fail'], ['Lock-in', 'the length and terms that tie a customer to the provider']],
      cases: [['Rolls-Royce TotalCare', 'Airlines pay per engine flying hour; Rolls-Royce monitors engines and manages maintenance.'],
        ['Kaeser Sigma Air Utility', 'Customers pay for compressed air delivered, while Kaeser owns and runs the compressors.'],
        ['Philips at Schiphol', 'Philips provides lighting as a service, keeping ownership of the fittings and their efficiency.'],
        ['Hilti Fleet Management', 'Contractors pay a monthly fee for a managed fleet of power tools with repairs included.'],
        ['Michelin', 'Has offered fleet tyre services billed by distance driven.'],
        ['Indian rentals', 'Equipment rental and pay-per-use models are growing in Indian agriculture and construction.']],
      sources: 'Baines and Lightfoot (2013), Made to Serve; Vandermerwe and Rada (1988); company descriptions of the services cited',
      extra: [{ kicker: 'Three levels of service', title: 'Baines and Lightfoot', cols: 3, items: [['Base', 'Product plus spares and warranty'], ['Intermediate', 'Maintenance, repair, training, monitoring'], ['Advanced', 'Outcome or availability contracts; provider carries the risk']] }]
    },
    quiz: [
      { q: 'Which is an outcome-based service?', o: ['Paying per engine flying hour', 'Buying a spare part', 'A one-year warranty', 'A product catalogue'], a: 0 },
      { q: 'Fee INR 2,000; asset INR 550, service INR 400, penalties INR 150 per month. Margin per unit?', o: ['INR 900', 'INR 1,450', 'INR 1,050', 'INR 2,000'], a: 0 },
      { q: 'What enables most modern servitization?', o: ['IoT monitoring and data', 'Larger warehouses', 'Longer payment terms', 'Lower import duties'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Base, intermediate or advanced?', bloom: 'L2', pick: 10, panel: 'Classify each offer',
        brief: 'A pump maker could offer many services. Place each in Baines and Lightfoot\'s three levels.',
        buckets: [{ id: 'b', label: 'Base' }, { id: 'i', label: 'Intermediate' }, { id: 'a', label: 'Advanced' }],
        items: [{ t: 'Selling spare impellers', b: 'b', why: 'Product support.' },
          { t: 'A 2-year warranty', b: 'b', why: 'Part of the product offer.' },
          { t: 'Annual maintenance contract with scheduled visits', b: 'i', why: 'Maintaining the customer\'s asset.' },
          { t: 'Price per thousand litres pumped', b: 'a', why: 'Payment for outcome.' },
          { t: 'Training society staff to operate pumps', b: 'i', why: 'A service around the product.' },
          { t: 'Guaranteed 99 percent water availability with penalties', b: 'a', why: 'Provider carries performance risk.' },
          { t: 'Installation and commissioning', b: 'b', why: 'Delivering the product.' },
          { t: 'Remote condition monitoring with alerts to the customer', b: 'i', why: 'Supports the customer\'s operation.' },
          { t: 'Provider owns, runs and insures the pump room', b: 'a', why: 'Full outcome responsibility.' },
          { t: 'Repair on call, billed per visit', b: 'i', why: 'Maintenance service.' },
          { t: 'Product manuals online', b: 'b', why: 'Basic product support.' },
          { t: 'Energy savings shared with the customer under contract', b: 'a', why: 'Payment tied to results.' }],
        debriefTitle: 'More value, more risk', debrief: 'Moving from base to advanced services raises revenue and loyalty but shifts operating risk to the provider.' },
      { type: 'sliders', level: 'Applied · Apply and Analyze', title: 'Price pump-as-a-service', bloom: 'L4', panel: 'Your service offer', goal: 'max', floorRatio: 0.3, metricName: 'monthly profit (INR lakh)', metricDp: 2,
        brief: 'Design an offer for housing societies around Bengaluru. Set the fee, contract length, uptime promise and maintenance model for the most monthly profit.',
        controls, setup: () => BASE, model,
        debriefTitle: 'The promise must match the capability', debrief: 'Strong offers pair a high uptime promise with predictive maintenance, keep contracts at a length customers accept, and price below what owning plus the uptime promise is worth to the customer. Promising 99 percent with reactive repair loses money.' },
      { type: 'choice', level: 'Analytical · Evaluate', title: 'Scaling the service', bloom: 'L5',
        brief: 'Your pilot with 200 societies worked. Four decisions shape the scale-up.',
        start: { profit: 50, risk: 50, loyalty: 50 },
        kpis: [{ key: 'profit', label: 'Profit index' }, { key: 'risk', label: 'Business risk', suffix: '%' }, { key: 'loyalty', label: 'Customer loyalty', suffix: '%' }],
        rounds: [
          { title: 'Cash flow', text: 'You now own every pump, so cash goes out up front.', options: [
            { t: 'Finance the fleet through a leasing partner', fx: { profit: 4, risk: -10 }, note: 'Asset-heavy service models need financing partners.' },
            { t: 'Fund it all from working capital', fx: { risk: 15 }, note: 'Fast growth can drain cash.' }] },
          { title: 'Sales team', text: 'Salespeople earn commission on pump units sold.', options: [
            { t: 'Pay commission on contract value and renewals', fx: { profit: 8, loyalty: 6 }, note: 'Incentives must match the new model.' },
            { t: 'Keep unit-based commission', fx: { profit: -6, loyalty: -4 }, note: 'Sales will keep pushing pump sales instead.' }] },
          { title: 'Data', text: 'Sensor data shows some societies waste water at night.', options: [
            { t: 'Offer a water-saving add-on with shared savings', fx: { profit: 8, loyalty: 10 }, note: 'Data creates new services and deepens the relationship.' },
            { t: 'Ignore it, not our business', fx: { loyalty: -3 }, note: 'You leave value on the table.' }] },
          { title: 'Dealers', text: 'Dealers fear losing pump sales and service income.', options: [
            { t: 'Make dealers local service partners with a fee per pump', fx: { risk: -8, loyalty: 5 }, note: 'Bringing channel partners along reduces conflict.' },
            { t: 'Bypass dealers completely', fx: { risk: 10, profit: 3 }, note: 'Channel conflict can hurt the core business.' }] }],
        score: (s) => 0.4 * Math.min(100, s.profit) + 0.3 * (100 - s.risk) + 0.3 * s.loyalty,
        summary: (s) => 'Profit index ' + s.profit + ', business risk ' + s.risk + '%, loyalty ' + s.loyalty + '%.',
        debriefTitle: 'Servitization changes the whole firm', debrief: 'Finance, sales incentives, data use and channel partners all have to change for a service model to scale.' }
    ],
    challenge: { type: 'sliders', level: 'Timed · Evaluate', title: 'Your market, your offer', minutes: 10, bloom: 'L5', panel: 'Your service offer', goal: 'max', floorRatio: 0.3, metricName: 'monthly profit (INR lakh)', metricDp: 2,
      brief: 'Your team code changes the pump cost, the value customers put on uptime, their cost of owning and the penalty rate. Design the most profitable offer within 10 minutes.',
      controls, model,
      setup: (r) => ({ capex: Math.round(40000 + r() * 25000), install: Math.round(5000 + r() * 4000), iot: Math.round(80 + r() * 80), pen: Math.round(200 + r() * 250), own: Math.round(1700 + r() * 900), uptimeVal: Math.round(80 + r() * 160), market: Math.round(3000 + r() * 2000), note: 'Your market has its own costs and customer values. Check the margin chart.' }),
      debrief: 'The right offer depends on what customers value and what your operations can deliver. Data and maintenance capability make the promise credible.' },
    reflect: { title: 'Should this firm sell products or outcomes?', prompts: ['Describe your best offer in Mission 2. Why did it work?', 'What risks does a manufacturer take on when it sells outcomes instead of products?', 'Pick a manufacturer in India or your own country (tractors, two-wheelers, ACs, medical equipment). Design a service offer for it and say what digital capability it needs.'],
      rubric: [['Servitization concepts', 'Correct use of levels, SLA and risk shift', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own numbers', 'One number', 'General', 'None'], ['Application', 'Specific, viable service design', 'Viable but general', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Module 2 puts sensors on the shop floor. Where is OEE lost?' }
  });
})();
