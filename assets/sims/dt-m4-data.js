// @page dt-m4-data som/data-quality-cleanup Data Quality Clean-up
(function () {
  const TASKS = (r) => {
    const j = (v) => r ? +(v * (0.65 + r() * 0.7)).toFixed(1) : v;
    return [
      { id: 'gov', t: 'Name data owners and add validation rules at entry', d: 'Stops new errors; makes every other fix last about 40 percent longer', cost: 3, value: j(2), gov: 1 },
      { id: 'vend', t: 'De-duplicate 1,800 vendor records', d: 'Duplicates allow double payments and fake vendors', cost: 4, value: j(9) },
      { id: 'bank', t: 'Validate vendor bank details against cancelled cheques', d: 'Prevents payment fraud and failed transfers', cost: 3, value: j(7) },
      { id: 'hsn', t: 'Fill missing HSN codes and GST rates on 6,000 items', d: 'Wrong tax codes mean e-invoice rejections and notices', cost: 5, value: j(10) },
      { id: 'uom', t: 'Fix units of measure on the top 500 SKUs', d: 'Cases versus pieces errors cause wrong orders and stock', cost: 4, value: j(8) },
      { id: 'addr', t: 'Standardise customer addresses with PIN codes and geo-tags', d: 'Cuts failed deliveries and route errors', cost: 4, value: j(6) },
      { id: 'ss', t: 'Recalculate reorder points and lead times on A-class items', d: 'Old parameters drive stockouts and excess', cost: 3, value: j(6) },
      { id: 'inact', t: 'Clean all 40,000 inactive and obsolete items', d: 'Huge effort; rarely used items matter little', cost: 8, value: j(2.5) },
      { id: 'desc', t: 'Rewrite every item description to a new naming standard', d: 'Nice to have; large effort', cost: 6, value: j(2) }];
  };
  function model(sel, items) {
    const gov = items.some((x, i) => sel[i] && x.gov);
    const v = items.reduce((a, x, i) => a + (sel[i] ? x.value * (x.gov ? 1 : gov ? 1.4 : 1) : 0), 0);
    return { metric: v, kpis: [['Yearly losses avoided (INR lakh)', v.toFixed(1)], ['Data owners and entry rules', gov ? 'Yes' : 'No'], ['Tasks funded', sel.reduce((a, b) => a + b, 0)]],
      note: gov ? 'Validation at entry keeps the cleaned data clean, so every fix lasts.' : 'Without owners and entry rules, the data gets dirty again within months.' };
  }

  SIMKIT.run({
    id: 'dt-m4-data', course: 'SOM', courseKey: 'som', module: 'M4', co: 'CO4', icon: '🧹', bloom: 'L3', minutes: 40,
    title: 'Data Quality Clean-up', tagline: 'A Delhi distributor goes live on a new ERP in eight weeks. Spend 25 person-weeks of clean-up where bad data costs the most.',
    concept: {
      idea: { title: 'Garbage in, garbage out, at digital speed.', html: `<p class="muted">Every digital system runs on <b style="color:var(--ink)">master data</b>: items, customers, vendors, prices, units, tax codes and locations. Errors that people once fixed by hand now flow automatically into orders, invoices and plans. Gartner has estimated that poor data quality costs organisations millions of dollars a year on average.</p>
        <p class="muted" style="margin-top:12px">Data quality has several <b style="color:var(--ink)">dimensions</b>: accuracy, completeness, consistency, timeliness, uniqueness and validity. Clean-up should follow the <b style="color:var(--ink)">Pareto principle</b>, fixing the records that cause the most damage first. Lasting quality needs <b style="color:var(--ink)">data governance</b>: named owners, standards and validation at the point of entry. In India, GST e-invoicing and e-way bills have made wrong tax codes and addresses visible quickly.</p>` },
      formula: { kicker: 'Where to clean first', f: 'Priority = Yearly loss caused by the error ÷ Effort to fix', note: 'Fix high-impact records first and stop new errors at the source. Perfect data everywhere is neither possible nor needed.' },
      terms: [['Master data', 'core records shared across processes, such as items, customers and vendors'], ['Accuracy', 'data matches reality'], ['Completeness', 'required fields are filled'], ['Uniqueness', 'no duplicate records'], ['Data governance', 'roles, rules and processes that keep data fit for use']],
      cases: [['GST e-invoicing', 'Invoices with invalid GSTINs or HSN codes are rejected by the invoice registration portal.'],
        ['Vendor fraud', 'Duplicate or fake vendor records are a known route for payment fraud in many firms.'],
        ['ERP go-lives', 'Many ERP failures, including famous ones, trace back to poor master data at go-live.'],
        ['Address quality', 'Indian e-commerce firms invest in address cleaning and geocoding to cut failed deliveries.'],
        ['DAMA DMBOK', 'The Data Management Body of Knowledge sets out standard data quality and governance practices.'],
        ['Pareto in data', 'A small share of items and customers usually drives most transactions and errors.']],
      sources: 'DAMA International, DMBOK; Gartner commentary on data quality costs; GST e-invoicing system rules',
      extra: [{ kicker: 'Six dimensions', title: 'What "good data" means', cols: 3, items: [['Accuracy', 'Correct values'], ['Completeness', 'No missing fields'], ['Consistency', 'Same value in every system'], ['Timeliness', 'Up to date'], ['Uniqueness', 'No duplicates'], ['Validity', 'Right format and range']] }]
    },
    quiz: [
      { q: 'The same vendor appears three times with different codes. Which dimension fails?', o: ['Uniqueness', 'Timeliness', 'Validity', 'Accuracy of prices'], a: 0 },
      { q: 'Why add validation rules at entry?', o: ['To stop new errors at the source', 'To speed up the network', 'To delete old data', 'To reduce licence costs'], a: 0 },
      { q: 'What does the Pareto principle suggest for clean-up?', o: ['Fix the records that cause most damage first', 'Clean every record equally', 'Start with inactive items', 'Clean only after go-live'], a: 0 }
    ],
    missions: [
      { type: 'sort', level: 'Guided · Understand', title: 'Name the dimension', bloom: 'L2', pick: 10, panel: 'Which dimension does each error break?',
        brief: 'Errors found in the Delhi distributor\'s data. Match each to the data quality dimension it breaks.',
        buckets: [{ id: 'a', label: 'Accuracy' }, { id: 'c', label: 'Completeness' }, { id: 'u', label: 'Uniqueness' }, { id: 'v', label: 'Validity or consistency' }],
        items: [{ t: 'A customer PIN code is missing', b: 'c', why: 'A required field is empty.' },
          { t: 'The same retailer is in the system twice', b: 'u', why: 'Duplicate record.' },
          { t: 'GSTIN has 14 characters instead of 15', b: 'v', why: 'Invalid format.' },
          { t: 'Item weight says 5 kg; the real pack is 500 g', b: 'a', why: 'Value does not match reality.' },
          { t: 'Price is INR 120 in the ERP but INR 125 in the sales app', b: 'v', why: 'Inconsistent across systems.' },
          { t: 'Vendor bank IFSC code is blank', b: 'c', why: 'Missing.' },
          { t: 'Two item codes for the same shampoo pack', b: 'u', why: 'Duplicate.' },
          { t: 'Lead time shows 3 days; supplier now takes 10', b: 'a', why: 'Wrong value (and out of date).' },
          { t: 'Date of birth field contains "N/A"', b: 'v', why: 'Invalid value.' },
          { t: 'HSN code missing for new items', b: 'c', why: 'Missing required field.' },
          { t: 'Customer city spelled "Bangalore", "Bengaluru" and "Blr"', b: 'v', why: 'Inconsistent values.' },
          { t: 'Shelf life recorded as 24 months; label says 12', b: 'a', why: 'Inaccurate.' }],
        debriefTitle: 'Name it to fix it', debrief: 'Each dimension needs a different fix: rules for validity, matching for uniqueness, owners for accuracy and mandatory fields for completeness.' },
      { type: 'allocate', level: 'Applied · Apply', title: 'Spend 25 person-weeks', bloom: 'L3', panel: 'Team capacity: 25 person-weeks', budget: 25, unit: 'weeks', costLabel: 'Effort', metricName: 'Yearly losses avoided (INR lakh)',
        brief: 'You have 25 person-weeks before go-live. Choose the clean-up tasks that avoid the most loss.',
        items: TASKS(null).map(x => ({ ...x, d: x.d + ' · avoids INR ' + x.value + ' lakh a year' })), model,
        debriefTitle: 'Govern, then fix what hurts', debrief: 'The best plans set up owners and entry rules, then fix tax codes, vendor duplicates, bank details and units on top SKUs. Cleaning 40,000 inactive items or rewriting every description uses scarce time for little gain.' },
      { type: 'choice', level: 'Analytical · Analyze', title: 'Keeping it clean', bloom: 'L4',
        brief: 'Three months after go-live, data errors creep back. Four decisions follow.',
        start: { quality: 70, speed: 60, cost: 50 },
        kpis: [{ key: 'quality', label: 'Data quality', suffix: '%' }, { key: 'speed', label: 'Speed of work' }, { key: 'cost', label: 'Cost index' }],
        rounds: [
          { title: 'New customers', text: 'Sales creates customers with missing GSTINs to save time.', options: [
            { t: 'Make GSTIN mandatory with format checks and a lookup', fx: { quality: 12, speed: -2 }, note: 'Validation at entry stops errors at the source.' },
            { t: 'Let finance fix it at month end', fx: { quality: -8, cost: 6 }, note: 'Fixing later costs more and invoices bounce.' }] },
          { title: 'Ownership', text: 'Nobody owns item data.', options: [
            { t: 'Make category managers owners with a monthly quality score', fx: { quality: 10 }, note: 'Owners with metrics keep data fit for use.' },
            { t: 'Leave it with IT', fx: { quality: -6 }, note: 'IT can run tools but cannot judge business meaning.' }] },
          { title: 'Tools', text: 'A vendor offers an AI data cleaning tool.', options: [
            { t: 'Pilot it on duplicates with human review', fx: { quality: 6, speed: 4, cost: 4 }, note: 'Tools help, but people must confirm the matches.' },
            { t: 'Let it auto-merge everything', fx: { quality: -10, speed: 6 }, note: 'Wrong merges can corrupt history and payments.' }] },
          { title: 'Measurement', text: 'How will you know quality is holding?', options: [
            { t: 'A data quality dashboard by dimension and owner', fx: { quality: 8, cost: 2 }, note: 'Measured quality stays visible.' },
            { t: 'Wait for complaints', fx: { quality: -8 }, note: 'Complaints arrive late and costly.' }] }],
        score: (s) => 0.55 * Math.min(100, s.quality) + 0.25 * Math.min(100, s.speed) + 0.2 * (100 - s.cost),
        summary: (s) => 'Data quality ' + s.quality + '%, speed ' + s.speed + ', cost index ' + s.cost + '.',
        debriefTitle: 'Quality is a habit, not a project', debrief: 'Entry rules, owners, careful use of tools and measurement keep data clean long after go-live.' }
    ],
    challenge: { type: 'allocate', level: 'Timed · Evaluate', title: 'Your data, your losses', minutes: 8, bloom: 'L4', panel: 'Team capacity: 25 person-weeks', budget: 25, unit: 'weeks', costLabel: 'Effort', metricName: 'Yearly losses avoided (INR lakh)',
      brief: 'Your team code changes how much each error costs. Rebuild the clean-up plan within 8 minutes.',
      items: (r) => TASKS(r).map(x => ({ ...x, d: x.d.split(';')[0] + ' · avoids INR ' + x.value + ' lakh a year' })), model,
      debrief: 'Different firms bleed from different errors. Rank by loss per week of effort and always fix the source.' },
    reflect: { title: 'What does bad data cost?', prompts: ['Which tasks did you fund in Mission 2, and which did you skip?', 'Why does clean-up without governance fail?', 'Give two examples of bad data you have seen (in a college system, an app or your internship or workplace). Name the dimension and the likely cost.'],
      rubric: [['Data quality concepts', 'Correct dimensions, Pareto and governance', 'Mostly correct', 'Partly correct', 'Incorrect'], ['Evidence', 'Uses own choices and numbers', 'Some numbers', 'General', 'None'], ['Application', 'Specific examples with cost', 'Examples without cost', 'Vague', 'Missing'], ['Clarity', 'Clear and well organised', 'Mostly clear', 'Hard to follow in places', 'Unclear']],
      next: 'Next: Legacy Integration connects old machines without stopping the plant.' }
  });
})();
