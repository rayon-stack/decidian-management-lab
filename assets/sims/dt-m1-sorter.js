// @page dt-m1-sorter som/digitize-digitalize-transform Digitize, Digitalize or Transform?
(function () {
  const B = [{ id: 'z', label: 'Digitization' }, { id: 'l', label: 'Digitalization' }, { id: 't', label: 'Digital transformation' }];
  const ITEMS = [
    { t: 'Scanning paper delivery challans into PDF files', b: 'z', why: 'Analog information becomes digital. The process does not change.' },
    { t: 'Replacing a paper maintenance logbook with a tablet form that sends alerts', b: 'l', why: 'A process now runs on digital data and gets faster.' },
    { t: 'A pump maker selling "water delivered per month" instead of pumps', b: 't', why: 'The business model and value proposition change.' },
    { t: 'Typing supplier invoices into Excel', b: 'z', why: 'Only the format changes.' },
    { t: 'GST e-invoicing integrated with the ERP so invoices post automatically', b: 'l', why: 'A process is automated on digital rails.' },
    { t: 'Asian Paints using data and automation to run a demand-driven supply chain across its network', b: 't', why: 'A company-wide shift in how operations create value.' },
    { t: 'Barcode labels on warehouse bins', b: 'z', why: 'A physical identifier becomes machine readable.' },
    { t: 'A WMS that directs pickers on the best route using live orders', b: 'l', why: 'Digital data now drives the process.' },
    { t: 'Rolls-Royce TotalCare: airlines pay per engine flying hour', b: 't', why: 'Product-as-a-service changes revenue, risk and the customer relationship.' },
    { t: 'Converting old engineering drawings to CAD files', b: 'z', why: 'Same content, digital format.' },
    { t: 'Sensors on a compressor that trigger a service ticket before failure', b: 'l', why: 'Maintenance becomes data-driven.' },
    { t: 'A tractor maker launching a farm-equipment rental app for small farmers', b: 't', why: 'A new digital business model and a new customer group.' },
    { t: 'Photographing quality inspection sheets', b: 'z', why: 'An image of paper is still just a digital copy.' },
    { t: 'An online vendor portal where suppliers see POs and upload ASNs', b: 'l', why: 'A buying process moves onto a digital platform.' },
    { t: 'A steel maker selling customised, just-in-time coils through a digital platform for MSMEs', b: 't', why: 'New channel, new customer offer and new operating model.' },
    { t: 'Digital weighbridge readings saved to a shared drive', b: 'z', why: 'Data is captured digitally but not used to change the process.' }];

  SIMKIT.run({
    id: 'dt-m1-sorter', course: 'SOM', courseKey: 'som', module: 'M1', co: 'CO1', icon: '🔀', bloom: 'L2 to L4', minutes: 40,
    title: 'Digitize, Digitalize or Transform?', tagline: 'Learn to tell a scanned form from a changed business model, using real initiatives from Indian and global firms.',
    concept: {
      idea: { title: 'Three words that sound alike but mean very different things.', html: `<p class="muted"><b style="color:var(--ink)">Digitization</b> converts analog information into digital form: a scanned invoice, a barcode, a CAD drawing. <b style="color:var(--ink)">Digitalization</b> uses digital data and tools to change a process: a WMS that directs picking, sensors that trigger maintenance. <b style="color:var(--ink)">Digital transformation</b> changes how the whole organisation creates and captures value: new business models, new customers, new ways of working.</p>
        <p class="muted" style="margin-top:12px">Most firms climb these steps in order, because transformation needs reliable digital data and digital processes underneath it. Researchers such as Westerman, Bonnet and McAfee (<b style="color:var(--ink)">Leading Digital</b>, 2014) and Vial (2019) stress that transformation is about strategy, leadership and culture as much as technology.</p>` },
      formula: { kicker: 'A quick test', f: 'Format changed? → Digitization\nProcess changed? → Digitalization\nValue or business model changed? → Transformation', note: 'Ask what is different for the customer and the business, not which technology is used.' },
      terms: [['Digitization', 'analog to digital: the data changes form'], ['Digitalization', 'digital data and tools change how a process runs'], ['Digital transformation', 'organisation-wide change in value, business model and ways of working'], ['Servitization', 'selling outcomes or services built around a product'], ['Industry 4.0', 'connected, data-driven manufacturing using IoT, analytics and automation']],
      cases: [['Asian Paints', 'Widely cited in India for using data and technology to run a highly responsive supply chain and dealer network.'],
        ['Rolls-Royce TotalCare', 'Airlines pay for engine flying hours rather than buying spares and repairs separately.'],
        ['GST e-invoicing', 'Invoices are reported to a government portal in real time, pushing Indian firms to digitalise billing.'],
        ['Tata Steel', 'Has publicly discussed using analytics and digital tools across its plants and customer service.'],
        ['Mahindra', 'Has launched digital platforms for farm equipment and services alongside its tractor business.'],
        ['DHL', 'Uses digital twins, robotics and data platforms across its warehouses and publishes trend reports on logistics technology.']],
      sources: 'Westerman, Bonnet and McAfee (2014), Leading Digital; Vial (2019), Journal of Strategic Information Systems; company reports',
      extra: [{ kicker: 'Why it matters', title: 'Three different budgets and risks', cols: 3, items: [['Digitize', 'Cheap, quick, low risk; little value alone'], ['Digitalize', 'Process gains; needs training and data quality'], ['Transform', 'High value; needs strategy, leadership and culture change']] }]
    },
    quiz: [
      { q: 'A firm scans 10 years of purchase orders into PDF. What is this?', o: ['Digitization', 'Digitalization', 'Digital transformation', 'Servitization'], a: 0 },
      { q: 'Which is digital transformation?', o: ['Selling compressed air by the cubic metre instead of compressors', 'Adding barcodes to bins', 'Emailing invoices instead of posting them', 'Typing data into Excel'], a: 0 },
      { q: 'Why do most firms digitize and digitalize before transforming?', o: ['Transformation needs reliable digital data and processes underneath', 'Regulators require that order', 'Transformation is always cheaper', 'Digitization is a legal requirement'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the level', bloom: 'L2', pick: 10, panel: 'Classify each initiative',
        brief: 'Each initiative comes from a real type of change in Indian and global operations. Decide whether it is digitization, digitalization or digital transformation.',
        buckets: B, items: ITEMS,
        debriefTitle: 'Format, process or value', debrief: 'Ask one question each time: did only the format change, did the process change, or did the way the firm creates value change?' },
      { type: 'sequence', level: 'Applied · Apply', title: 'Climb the ladder at a Pune auto-parts plant', bloom: 'L3', panel: 'Order the steps of the plant\'s journey',
        brief: 'A mid-sized auto-component maker in Pune wants to become a "smart supplier" to OEMs. Put its initiatives in a sensible order.',
        steps: [{ t: 'Put barcodes on bins and scan paper job cards', why: 'Digitization creates the basic data.' },
          { t: 'Clean item and routing master data in the ERP', why: 'Reliable data must come before automation.' },
          { t: 'Connect key machines with IoT sensors to measure OEE', why: 'Digitalization of shop-floor monitoring.' },
          { t: 'Use the data for predictive maintenance and scheduling', why: 'Processes now run on live data.' },
          { t: 'Share live capacity and quality data with OEM customers', why: 'Digital integration with customers.' },
          { t: 'Offer OEMs a guaranteed-availability service contract', why: 'A new value proposition: transformation.' }],
        debriefTitle: 'Each step builds on the last', debrief: 'Without clean data and connected machines, the service contract would be a promise the plant cannot keep. Transformation rests on the earlier steps.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Is this really transformation?', bloom: 'L4',
        brief: 'The CEO of a Coimbatore pump maker says "we are transforming". Four proposals land on your desk.',
        start: { value: 40, risk: 40, buyin: 50 },
        kpis: [{ key: 'value', label: 'Value created' }, { key: 'risk', label: 'Execution risk', suffix: '%' }, { key: 'buyin', label: 'Staff buy-in', suffix: '%' }],
        rounds: [
          { title: 'The first project', text: 'IT proposes a new website and an app with the product catalogue.', options: [
            { t: 'Accept it as digitization and ask what process or value it changes', fx: { value: 5, buyin: 5 }, note: 'Useful, but a catalogue app changes the format, not the business.' },
            { t: 'Announce it as the company\'s digital transformation', fx: { value: 0, buyin: -10 }, note: 'Calling a website transformation creates cynicism.' }] },
          { title: 'Shop floor', text: 'Engineers want sensors on test rigs to cut rework.', options: [
            { t: 'Fund it with a clear process KPI', fx: { value: 12, risk: -5 }, note: 'Digitalization with a measurable goal.' },
            { t: 'Wait until a full Industry 4.0 plan is ready', fx: { value: -4, buyin: -6 }, note: 'Big plans without early wins lose momentum.' }] },
          { title: 'Business model', text: 'Sales suggests selling "pumping hours" to housing societies and farms.', options: [
            { t: 'Pilot it with 50 customers and remote monitoring', fx: { value: 18, risk: 6, buyin: 4 }, note: 'This is transformation: a new revenue model. Piloting manages risk.' },
            { t: 'Reject it: we are a manufacturer', fx: { value: -6 }, note: 'Competitors may take the service relationship.' }] },
          { title: 'People', text: 'Staff fear job losses.', options: [
            { t: 'Explain the plan and offer reskilling', fx: { buyin: 15, risk: -8 }, note: 'Transformation is a people change as much as a technology change.' },
            { t: 'Say nothing until systems are ready', fx: { buyin: -15, risk: 10 }, note: 'Silence feeds rumours and resistance.' }] }],
        score: (s) => 0.5 * Math.min(100, s.value * 1.4) + 0.25 * (100 - s.risk) + 0.25 * s.buyin,
        summary: (s) => 'Value ' + s.value + ', execution risk ' + s.risk + '%, staff buy-in ' + s.buyin + '%.',
        debriefTitle: 'Label it honestly, sequence it well', debrief: 'Real transformation changes value for customers and is backed by digitalised processes and people who believe in it.' }
    ],
    challenge: { type: 'sort', level: 'Timed · Evaluate', title: 'A fresh set of initiatives', minutes: 8, bloom: 'L4', pick: 12, panel: 'Classify each initiative',
      brief: 'Your team code draws a different set of 12 initiatives. Classify all of them within 8 minutes.',
      buckets: B, items: ITEMS,
      debrief: 'Being able to name the level of change helps you set the right budget, timeline and expectations.' },
    reflect: { title: 'Where is your organisation on the ladder?', prompts: ['Which initiative in Mission 1 was hardest to classify, and why?', 'Why is calling every IT project "transformation" a risk?', 'Pick a firm in India or your own country (or the company of your internship or job). Give one example each of its digitization, digitalization and transformation, and say what should come next.'],
      rubric: [['Concepts', 'Clear, correct distinction of the three levels', 'Mostly correct', 'Partly correct', 'Confused'], ['Examples', 'Specific, real examples', 'Some specific', 'Generic', 'Missing'], ['Analysis', 'Explains why sequence matters', 'Some reasoning', 'Little reasoning', 'None'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: the Maturity Diagnostic scores a plant on six dimensions.' }
  });
})();
