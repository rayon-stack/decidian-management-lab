// Decidian Management Lab data collector, version 8 (adds class contests, market games, peer reviews and benchmarks)
// v7: certificates.
// v6: scores and events are split into one tab per course group, so no single tab grows too large.
// Open to learners from any university:
//  - independent learners register with name, email and institution and get instant access
//  - faculty request a class; the site owner approves it; the faculty member gets a class code and a dashboard PIN
//  - class students register with the class code; classes can be Open (instant) or Roster (checked against the Roster tab)
// Stores scores and usage, and serves each faculty member only their own classes.
const VERSION = 'v10';
const PIN = 'CHANGE-THIS-PIN'; // the site owner's admin PIN; set it before deploying and never share it
const SITE = 'https://rayon-stack.github.io/decidian-management-lab/';

const SCORE_HEAD = ['Timestamp','Course','Module','CO','Bloom','Simulation','Mission','Roll No','Name','Section',
  'Team Code','Score','Max Score','Time (min)','Attempt','Reflection','Detail','Class Code','Institution'];
const EVENT_HEAD = ['Timestamp','Event','Course','Module','Simulation','Tab','Roll No','Name','Section',
  'Team Code','Seconds','Device','Detail','Class Code','Institution'];
const ROSTER_HEAD = ['Roll No','Name','Section','Course','Class Code'];
const CLASS_HEAD = ['Class Code','Class Name','Institution','Faculty Name','Faculty Email','Course','Faculty PIN',
  'Approval','Status','Requested','Section'];
const LEARNER_HEAD = ['Timestamp','Learner ID','Name','Email','Institution','Programme','Country','Class Code','Roll No','Status','Consent'];
const REG_HEAD = ['Timestamp','Roll No','Name','Section','Status','Decided At','Class Code'];
const REQ_HEAD = ['Timestamp','Type','Learner ID','Name','Detail','Status'];
const CONTEST_HEAD = ['Contest ID','Class Code','Simulation','Title','Status','Created'];
const GAME_HEAD = ['Game ID','Class Code','Type','Title','Teams','Rounds','Round','Status','Deadline','Created','Seed'];
const DEC_HEAD = ['Timestamp','Game ID','Round','Team','Roll No','Name','Decision'];
const RES_HEAD = ['Timestamp','Game ID','Round','Team','Result','State'];
const PEER_HEAD = ['Timestamp','Class Code','Context','Reviewer ID','Reviewer','Team','Peer','Contribution','Collaboration','Reliability','Comment'];
const LIKE_HEAD = ['Page','Likes','Updated'];
const FEED_HEAD = ['Timestamp','Page','Type','Rating','Message','Email','Name','Learner ID','Class Code','Status'];
const CERT_HEAD = ['Timestamp','Certificate ID','Type','Course','Grade','Score','Detail','Issued On','Learner ID','Name','Institution','Class Code'];

// ---------- helpers ----------
// ---------- course groups: one Scores tab and one Events tab per group ----------
// Supply chain and operations stay in the original tabs. Add a line here when a new wave of courses goes live.
const GROUPS = { SCM: '', SOM: '', DT: '', OR: ' Quant', BS: ' Quant', ME: ' Quant' };
function group_(course) { const c = String(course || '').toUpperCase(); for (const k in GROUPS) if (c.indexOf(k) === 0) return GROUPS[k]; return ' Other'; }
function groupTabs_(base) { return ss_().getSheets().map(s => s.getName()).filter(n => n === base || n.indexOf(base + ' ') === 0); }
function objsAll_(base, limit) { return groupTabs_(base).reduce((a, n) => a.concat(objs_(n, limit)), []); }

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function tab_(name, head) {
  let sh = ss_().getSheetByName(name);
  if (!sh) sh = ss_().insertSheet(name);
  if (sh.getLastRow() === 0) { sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
// adds any missing columns at the end of an existing header row, keeping old data in place
function ensureHead_(sh, head) {
  const have = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(String);
  const missing = head.filter(h => have.indexOf(h) < 0);
  if (missing.length) sh.getRange(1, have.filter(String).length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
}
function clip_(v, n) { v = (v === undefined || v === null) ? '' : String(v); return v.length > n ? v.slice(0, n) : v; }
function norm_(v) { return String(v === undefined || v === null ? '' : v).trim().toUpperCase().replace(/\s+/g, ''); }
function col_(head, words) {
  for (let i = 0; i < head.length; i++) { const h = String(head[i]).toLowerCase(); if (words.some(w => h.indexOf(w) >= 0)) return i; }
  return -1;
}
function table_(name) {
  const sh = ss_().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return { sh, head: sh ? sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(String) : [], rows: [] };
  const all = sh.getDataRange().getValues();
  return { sh, head: all.shift().map(String), rows: all };
}
function objs_(name, limit) {
  const t = table_(name);
  const body = limit && t.rows.length > limit ? t.rows.slice(t.rows.length - limit) : t.rows;
  return body.map(r => { const o = {}; t.head.forEach((h, i) => { if (h) o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; }); return o; });
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function lock_(fn) { const l = LockService.getScriptLock(); l.waitLock(10000); try { return fn(); } finally { l.releaseLock(); } }
function rand_(chars, n) { let s = ''; for (let i = 0; i < n; i++) s += chars.charAt(Math.floor(Math.random() * chars.length)); return s; }

// ---------- classes ----------
function classes_() {
  return objs_('Classes').map(c => ({ code: norm_(c['Class Code']), name: String(c['Class Name'] || ''), inst: String(c['Institution'] || ''),
    faculty: String(c['Faculty Name'] || ''), email: String(c['Faculty Email'] || ''), course: String(c['Course'] || ''),
    pin: String(c['Faculty PIN'] || ''), approval: String(c['Approval'] || 'Open'), status: String(c['Status'] || ''), section: String(c['Section'] || '') }));
}
function classByCode_(code) { code = norm_(code); return classes_().find(c => c.code === code && c.status === 'Approved'); }

// ---------- membership: everyone allowed to send scores ----------
function roster_(fresh) {
  const cache = CacheService.getScriptCache();
  if (!fresh) { const c = cache.get('roster5'); if (c) return JSON.parse(c); }
  const t = table_('Roster'); const map = {};
  const r = col_(t.head, ['roll', 'usn', 'reg']), n = col_(t.head, ['name']), s = col_(t.head, ['sec']), k = col_(t.head, ['class code']);
  t.rows.forEach(row => { const id = norm_(row[r < 0 ? 0 : r]); if (id) map[id] = { roll: String(row[r < 0 ? 0 : r]).trim(), name: n < 0 ? '' : String(row[n]).trim(), section: s < 0 ? '' : String(row[s]).trim(), code: k < 0 ? '' : norm_(row[k]) }; });
  try { cache.put('roster5', JSON.stringify(map), 120); } catch (e) {}
  return map;
}
function learners_(fresh) {
  const cache = CacheService.getScriptCache();
  if (!fresh) { const c = cache.get('learners5'); if (c) return JSON.parse(c); }
  const map = {};
  objs_('Learners').forEach(l => { if (String(l['Status']) === 'Approved') map[norm_(l['Learner ID'])] = 1; });
  try { cache.put('learners5', JSON.stringify(map), 120); } catch (e) {}
  return map;
}
function member_(id) { id = norm_(id); return !!(id && (roster_()[id] || learners_()[id])); }
function clearCache_() { CacheService.getScriptCache().removeAll(['roster5', 'learners5']); }

function upsertLearner_(o) {
  return lock_(() => {
    const sh = tab_('Learners', LEARNER_HEAD);
    const all = sh.getDataRange().getValues(); const id = norm_(o.id);
    const row = [new Date(), o.id, o.name, o.email, o.inst, o.prog, o.country, o.code, o.roll, o.status, o.consent ? 'Yes' : 'No'];
    for (let i = 1; i < all.length; i++) {
      if (norm_(all[i][1]) === id) { row[0] = all[i][0]; sh.getRange(i + 1, 1, 1, row.length).setValues([row]); clearCache_(); return; }
    }
    sh.appendRow(row); clearCache_();
  });
}

// ---------- student registration check ----------
function check_(p) {
  const name = clip_(String(p.name || '').trim(), 80);
  if (!name) return { status: 'invalid' };
  if (String(p.consent) !== '1' && String(p.consent) !== 'true') return { status: 'consent' };
  if (p.mode === 'ind') {
    const email = String(p.email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { status: 'invalid' };
    upsertLearner_({ id: email, name: name, email: email, inst: clip_(p.inst, 120), prog: clip_(p.prog, 80), country: clip_(p.country, 60), code: '', roll: '', status: 'Approved', consent: true });
    return { status: 'approved', id: email };
  }
  const roll = norm_(p.roll);
  if (!roll) return { status: 'invalid' };
  const cls = classByCode_(p.code);
  if (!cls) return { status: 'badcode' };
  const section = cls.section || cls.name;
  if (cls.approval !== 'Roster') {
    upsertLearner_({ id: cls.code + ':' + roll, name: name, email: '', inst: cls.inst, prog: cls.course, country: '', code: cls.code, roll: String(p.roll).trim(), status: 'Approved', consent: true });
    return { status: 'approved', section: section, cls: cls.name, inst: cls.inst };
  }
  const r = roster_()[roll];
  if (r && (!r.code || r.code === cls.code) && (r.code || !cls.section || norm_(r.section) === norm_(cls.section)))
    return { status: 'approved', name: r.name || name, section: section, cls: cls.name, inst: cls.inst };
  return lock_(() => {
    const sh = tab_('Registrations', REG_HEAD); ensureHead_(sh, REG_HEAD);
    const all = sh.getDataRange().getValues();
    for (let i = 1; i < all.length; i++) {
      if (norm_(all[i][1]) === roll && norm_(all[i][6] || cls.code) === cls.code) return { status: String(all[i][4]) === 'Rejected' ? 'rejected' : 'pending' };
    }
    sh.appendRow([new Date(), clip_(p.roll, 40), name, section, 'Pending', '', cls.code]);
    return { status: 'pending' };
  });
}

// ---------- faculty: decide on a roster registration ----------
function decideReg_(roll, approve, codes) {
  roll = norm_(roll);
  return lock_(() => {
    const sh = tab_('Registrations', REG_HEAD); ensureHead_(sh, REG_HEAD);
    const all = sh.getDataRange().getValues();
    for (let i = 1; i < all.length; i++) {
      if (norm_(all[i][1]) !== roll) continue;
      const code = norm_(all[i][6]);
      if (codes && codes.indexOf(code) < 0) continue;
      sh.getRange(i + 1, 5, 1, 2).setValues([[approve ? 'Approved' : 'Rejected', new Date()]]);
      if (approve && !roster_(true)[roll]) {
        const rs = tab_('Roster', ROSTER_HEAD); ensureHead_(rs, ROSTER_HEAD);
        const head = rs.getRange(1, 1, 1, rs.getLastColumn()).getValues()[0];
        const row = head.map(() => '');
        const put = (w, v) => { const c = col_(head, w); if (c >= 0) row[c] = v; };
        put(['roll', 'usn', 'reg'], all[i][1]); put(['name'], all[i][2]); put(['sec'], all[i][3]); put(['class code'], code);
        rs.appendRow(row);
      }
      clearCache_();
      return { ok: true };
    }
    return { ok: false, error: 'Registration not found for your classes' };
  });
}

// ---------- faculty class requests ----------
function classRequest_(p) {
  const name = clip_(String(p.fname || '').trim(), 80), email = String(p.femail || '').trim().toLowerCase();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !String(p.inst || '').trim()) return { ok: false, error: 'Please fill in your name, a valid email and your institution.' };
  return lock_(() => {
    const sh = tab_('Classes', CLASS_HEAD); ensureHead_(sh, CLASS_HEAD);
    const existing = classes_();
    if (existing.some(c => c.email.toLowerCase() === email && c.name === String(p.cname || '').trim() && c.status === 'Pending')) return { ok: true, status: 'requested' };
    let code; do { code = rand_('ABCDEFGHJKLMNPQRSTUVWXYZ', 3) + rand_('23456789', 4); } while (existing.some(c => c.code === code));
    const samePin = existing.find(c => c.email.toLowerCase() === email && c.pin);
    const pin = samePin ? samePin.pin : rand_('0123456789', 6);
    sh.appendRow([code, clip_(p.cname, 80), clip_(p.inst, 120), name, email, clip_(p.course, 60), pin, p.approval === 'Roster' ? 'Roster' : 'Open', 'Pending', new Date(), '']);
    return { ok: true, status: 'requested' };
  });
}
function classDecide_(code, approve) {
  code = norm_(code);
  const res = lock_(() => {
    const t = table_('Classes'); const ci = t.head.indexOf('Class Code'), si = t.head.indexOf('Status');
    for (let i = 0; i < t.rows.length; i++) {
      if (norm_(t.rows[i][ci]) !== code) continue;
      t.sh.getRange(i + 2, si + 1).setValue(approve ? 'Approved' : 'Rejected');
      const o = {}; t.head.forEach((h, k) => o[h] = t.rows[i][k]); return o;
    }
    return null;
  });
  if (!res) return { ok: false, error: 'Class not found' };
  let mailed = false;
  if (approve && res['Faculty Email']) {
    try {
      MailApp.sendEmail(String(res['Faculty Email']), 'Your Decidian Management Lab class is ready',
        'Dear ' + res['Faculty Name'] + ',\n\nYour class "' + res['Class Name'] + '" on Decidian Management Lab is approved.\n\n' +
        'Class code for your students: ' + res['Class Code'] + '\n' +
        'Your faculty dashboard PIN: ' + res['Faculty PIN'] + '\n\n' +
        'Students open ' + SITE + ', press Register, choose "I have a class code" and enter the code.\n' +
        'Your dashboard: ' + SITE + 'faculty/ (enter your PIN). It shows only your own students.\n\n' +
        'Please keep the PIN private.\n\nDr Ravishankar S Ulle\nDecidian Management Lab');
      mailed = true;
    } catch (e) { mailed = false; }
  }
  return { ok: true, mailed: mailed, code: res['Class Code'], pin: res['Faculty PIN'], email: res['Faculty Email'] };
}

// Market game engines, written so the same code can be pasted into Code.gs (no Node-only features).
const GAME_DEFS = {
  scm: {
    title: 'Supply Chain League', unit: 'thousand fans', rounds: 6,
    story: 'Your team runs a ceiling fan brand selling through dealers and modern trade across India. Every quarter you set the price, buy stock from a local plant (arrives this quarter) or import cheaper (arrives next quarter), choose transport, and spend on marketing. All teams sell into the same market: what rivals do changes your sales. Summer quarters (rounds 2 and 6) are the peak.',
    decisions: [
      { id: 'price', label: 'Price per fan (INR)', min: 1800, max: 3200, step: 50, value: 2400 },
      { id: 'local', label: 'Buy from local plant (thousand fans, arrive this quarter, INR 1,500 each)', min: 0, max: 60, step: 1, value: 20 },
      { id: 'imp', label: 'Import (thousand fans, arrive next quarter, INR 1,150 each)', min: 0, max: 60, step: 1, value: 0 },
      { id: 'mode', label: 'Transport to dealers', options: [['rail', 'Rail: INR 40 a fan, slower, lowest CO2'], ['road', 'Road: INR 70 a fan, standard'], ['air', 'Express: INR 140 a fan, fastest']], value: 'road' },
      { id: 'mkt', label: 'Marketing this quarter (INR lakh)', min: 0, max: 60, step: 5, value: 15 }],
    kpis: [['sales', 'Fans sold (thousand)', 1], ['fill', 'Fill rate %', 0], ['share', 'Market share %', 1], ['profit', 'Profit (INR lakh)', 1], ['inv', 'Closing stock (thousand)', 1], ['co2', 'CO2 (tonnes)', 0]],
    weights: 'Balanced score: 40% cumulative profit, 30% average fill rate, 20% market share, 10% low CO2 per fan.'
  },
  ops: {
    title: 'Operations League', unit: 'thousand brake assemblies', rounds: 6,
    story: 'Your team runs a plant making brake assemblies for two-wheeler makers. Every quarter you set the price, plan output, choose shifts, add production lines (ready next quarter), and spend on quality and maintenance. Buyers split their orders between all teams by price, quality and delivery reliability.',
    decisions: [
      { id: 'price', label: 'Price per assembly (INR)', min: 700, max: 1300, step: 25, value: 1000 },
      { id: 'plan', label: 'Planned output (thousand)', min: 0, max: 120, step: 2, value: 40 },
      { id: 'shifts', label: 'Shifts per day', options: [['1', '1 shift'], ['2', '2 shifts'], ['3', '3 shifts (night shift is less efficient)']], value: '1' },
      { id: 'lines', label: 'New production lines to buy (INR 90 lakh each, ready next quarter)', min: 0, max: 3, step: 1, value: 0 },
      { id: 'qual', label: 'Quality programme: training, SPC, poka-yoke (INR lakh)', min: 0, max: 40, step: 5, value: 5 },
      { id: 'maint', label: 'Preventive maintenance (INR lakh)', min: 0, max: 30, step: 5, value: 5 }],
    kpis: [['sales', 'Assemblies sold (thousand)', 1], ['fill', 'Delivery reliability %', 0], ['defect', 'Defect rate %', 1], ['util', 'Capacity used %', 0], ['share', 'Market share %', 1], ['profit', 'Profit (INR lakh)', 1]],
    weights: 'Balanced score: 40% cumulative profit, 25% delivery reliability, 20% quality (low defects), 15% market share.'
  }
};
function gameRng_(seed) { let h = 2166136261; for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function gameClean_(type, d) { // clamp and default every decision so bad input cannot break the market
  const out = {}; (GAME_DEFS[type].decisions).forEach(k => {
    if (k.options) { const v = String(d && d[k.id] != null ? d[k.id] : k.value); out[k.id] = k.options.some(o => o[0] === v) ? v : k.value; }
    else { let v = Number(d && d[k.id]); if (!isFinite(v)) v = k.value; v = Math.min(k.max, Math.max(k.min, v)); out[k.id] = Math.round(v / k.step) * k.step; }
  }); return out;
}
function gameStart_(type) { return type === 'scm' ? { inv: 8, pipe: 0, rep: 0.9, cum: 0, fills: [], shares: [], co2u: [] } : { lines: 2, newLines: 0, inv: 4, rep: 0.9, qcum: 5, cum: 0, fills: [], shares: [], defects: [] }; }
// one round for all teams. teams: [{team, d (clean decisions), s (state)}] -> [{team, r (results), s (new state)}]
function gameRound_(type, teams, round, seedKey) {
  const rng = gameRng_(seedKey + '|' + round);
  const avgP = teams.reduce((a, t) => a + t.d.price, 0) / teams.length;
  if (type === 'scm') {
    const season = [1.0, 1.35, 0.9, 0.8, 1.05, 1.4, 1.0, 1.3][(round - 1) % 8];
    const M = 40 * teams.length * season * Math.pow(1.03, round - 1) * Math.pow(avgP / 2400, -1.0) * (0.95 + 0.1 * rng());
    const MODE = { rail: [40, 0.96, 1.0], road: [70, 1.0, 2.2], air: [140, 1.06, 3.5] };
    const A = teams.map(t => Math.pow(t.d.price / avgP, -2.5) * (1 + 0.25 * Math.log(1 + t.d.mkt / 10)) * MODE[t.d.mode][1] * Math.pow(t.s.rep, 1.2));
    const sumA = A.reduce((a, x) => a + x, 0);
    const port = rng() < 0.25;   // port congestion: imports due this quarter arrive a quarter late, for every team
    const rows = teams.map((t, i) => { const dem = M * A[i] / sumA, avail = t.s.inv + (port ? 0 : t.s.pipe) + t.d.local; const sold = Math.min(dem, avail); return { t, dem, avail, sold, left: avail - sold, lost: dem - sold }; });
    const spill = rows.reduce((a, r) => a + r.lost * 0.4, 0); const room = rows.reduce((a, r) => a + r.left, 0);
    if (spill > 0 && room > 0) rows.forEach(r => { const extra = Math.min(r.left, spill * r.left / room); r.sold += extra; r.left -= extra; r.spill = extra; });
    const totalSold = rows.reduce((a, r) => a + r.sold, 0) || 1;
    return rows.map(r => {
      const t = r.t, d = t.d, m = MODE[d.mode], fill = r.dem > 0 ? Math.min(1, (r.sold - (r.spill || 0)) / r.dem) : 1;
      const rev = r.sold * d.price / 100, buy = d.local * 15 + d.imp * 11.5, ship = r.sold * m[0] / 100, hold = r.left * 1.8, fixed = 40;
      const writeoff = t.last ? (r.left + d.imp + (port ? t.s.pipe : 0)) * 6 : 0;   // last round: unsold and incoming stock sold off at a loss
      const profit = rev - buy - ship - hold - d.mkt - fixed - writeoff, co2 = r.sold * m[2], share = r.sold / totalSold;
      const s = { inv: r.left, pipe: d.imp + (port ? t.s.pipe : 0), dem: r.dem, rep: 0.6 * t.s.rep + 0.4 * fill, cum: t.s.cum + profit, fills: t.s.fills.concat([fill]), shares: t.s.shares.concat([share]), co2u: t.s.co2u.concat([m[2]]) };
      return { team: t.team, s, r: { demand: +r.dem.toFixed(1), sales: +r.sold.toFixed(1), fill: +(100 * fill).toFixed(0), share: +(100 * share).toFixed(1), revenue: +rev.toFixed(1), profit: +profit.toFixed(1), cum: +s.cum.toFixed(1), inv: +r.left.toFixed(1), co2: +co2.toFixed(0), price: d.price, mode: d.mode, mkt: d.mkt, port: port ? 1 : 0, arriving: +s.pipe.toFixed(1) } };
    });
  }
  // operations
  const season = [1.0, 1.1, 1.25, 0.95, 1.15, 1.3, 1.0, 1.2][(round - 1) % 8];
  const M = 45 * teams.length * season * Math.pow(avgP / 1000, -0.6) * (0.95 + 0.1 * rng());
  const SH = { '1': 1, '2': 1.9, '3': 2.6 };
  const pre = teams.map(t => {
    const d = t.d, q = 0.5 * t.s.qcum + d.qual, defect = 0.02 + 0.1 * Math.exp(-q / 12);
    const lossRate = 0.18 * Math.exp(-d.maint / 8), loss = Math.min(0.35, lossRate * (0.5 + rng()));
    const cap = t.s.lines * 12 * SH[d.shifts] * (1 - loss), out = Math.min(d.plan, cap);
    return { q, defect, loss, cap, out, good: out * (1 - defect) };
  });
  const A = teams.map((t, i) => Math.pow(t.d.price / avgP, -3) * Math.pow((1 - pre[i].defect) / 0.98, 6) * Math.pow(t.s.rep, 1.5));
  const sumA = A.reduce((a, x) => a + x, 0);
  const rows = teams.map((t, i) => { const dem = M * A[i] / sumA, avail = t.s.inv + pre[i].good, sold = Math.min(dem, avail); return { t, p: pre[i], dem, sold, left: avail - sold, lost: dem - sold }; });
  const spill = rows.reduce((a, r) => a + r.lost * 0.3, 0), room = rows.reduce((a, r) => a + r.left, 0);
  if (spill > 0 && room > 0) rows.forEach(r => { const extra = Math.min(r.left, spill * r.left / room); r.sold += extra; r.left -= extra; r.spill = extra; });
  const totalSold = rows.reduce((a, r) => a + r.sold, 0) || 1;
  return rows.map(r => {
    const t = r.t, d = t.d, p = r.p, fill = r.dem > 0 ? Math.min(1, (r.sold - (r.spill || 0)) / r.dem) : 1;
    const rev = r.sold * d.price / 100, mat = p.out * 5.2, scrap = p.out * p.defect * 3, labour = t.s.lines * Number(d.shifts) * 6 * (d.shifts === '3' ? 1.15 : 1);
    const dep = t.s.lines * 4, capex = d.lines * 90, hold = r.left * 0.6, fixed = 30;
    const writeoff = t.last ? r.left * 3 : 0;
    const profit = rev - mat - scrap - labour - dep - d.qual - d.maint - hold - fixed - capex - writeoff, share = r.sold / totalSold;
    const s = { lines: t.s.lines + d.lines, newLines: d.lines, inv: r.left, dem: r.dem, rep: 0.6 * t.s.rep + 0.4 * fill, qcum: p.q, cum: t.s.cum + profit, fills: t.s.fills.concat([fill]), shares: t.s.shares.concat([share]), defects: t.s.defects.concat([p.defect]) };
    return { team: t.team, s, r: { demand: +r.dem.toFixed(1), sales: +r.sold.toFixed(1), fill: +(100 * fill).toFixed(0), defect: +(100 * p.defect).toFixed(1), util: +(100 * p.out / Math.max(0.1, p.cap)).toFixed(0), capacity: +p.cap.toFixed(1), breakdown: +(100 * p.loss).toFixed(0), share: +(100 * share).toFixed(1), revenue: +rev.toFixed(1), profit: +profit.toFixed(1), cum: +s.cum.toFixed(1), inv: +r.left.toFixed(1), lines: s.lines, price: d.price } };
  });
}
// balanced scorecard across teams after any round
function gameBoard_(type, states) { // states: [{team, s}]
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const cum = states.map(x => x.s.cum), cmax = Math.max.apply(null, cum), cmin = Math.min.apply(null, cum);
  const prof = c => cmax === cmin ? 100 : 100 * (c - cmin) / (cmax - cmin);
  const sh = states.map(x => avg(x.s.shares)), smax = Math.max.apply(null, sh) || 1;
  return states.map((x, i) => {
    const fill = 100 * avg(x.s.fills), share = 100 * sh[i] / smax; let score, extra;
    if (type === 'scm') { const cu = avg(x.s.co2u) || 2.2, green = 100 * 1.0 / cu; score = 0.4 * prof(x.s.cum) + 0.3 * fill + 0.2 * share + 0.1 * green; extra = { green: +green.toFixed(0) }; }
    else { const q = 100 * (1 - (avg(x.s.defects) - 0.02) / 0.1); score = 0.4 * prof(x.s.cum) + 0.25 * fill + 0.2 * Math.max(0, q) + 0.15 * share; extra = { quality: +Math.max(0, q).toFixed(0) }; }
    return Object.assign({ team: x.team, score: +score.toFixed(1), cum: +x.s.cum.toFixed(1), fill: +fill.toFixed(0), share: +(100 * sh[i]).toFixed(1) }, extra);
  }).sort((a, b) => b.score - a.score);
}

// =====================================================================
// v8: class contests (level 1), market games (level 2), peer reviews, benchmarks
// =====================================================================
const cache_ = () => CacheService.getScriptCache();
function cached_(key, secs, fn) { const c = cache_(); const v = c.get(key); if (v) return JSON.parse(v); const r = fn(); try { c.put(key, JSON.stringify(r), secs); } catch (e) {} return r; }
const ARENA_KEY_ = /^arena:[A-Za-z0-9-]+:\d{4}-W\d{2}$/;

// ---------- level 1: contests and leaderboards ----------
function contests_(code) { code = norm_(code); return objs_('Contests').filter(c => norm_(c['Class Code']) === code).map(c => ({ id: String(c['Contest ID']), sim: String(c['Simulation']), title: String(c['Title']), status: String(c['Status']), created: c['Created'] })); }
function contestNew_(w, p) {
  const code = norm_(p.code); if (!w.admin && w.codes.indexOf(code) < 0) return { ok: false, error: 'Not your class' };
  if (!classByCode_(code)) return { ok: false, error: 'Class not found' };
  const id = 'C' + rand_('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6);
  lock_(() => tab_('Contests', CONTEST_HEAD).appendRow([id, code, clip_(p.sim, 40), clip_(p.title || 'Class contest', 80), 'Open', new Date()]));
  return { ok: true, id };
}
function contestSet_(w, id, status) {
  return lock_(() => { const t = table_('Contests'); for (let i = 0; i < t.rows.length; i++) { if (String(t.rows[i][0]) !== String(id)) continue;
    if (!w.admin && w.codes.indexOf(norm_(t.rows[i][1])) < 0) return { ok: false, error: 'Not your class' };
    t.sh.getRange(i + 2, 5).setValue(status); return { ok: true }; } return { ok: false, error: 'Contest not found' }; });
}
// best score per player for one contest or one weekly open-arena key; names are shortened in the public arena
function board_(key) {
  key = String(key || '');
  const isArena = ARENA_KEY_.test(key), isContest = /^contest:C[A-Z0-9]{6}$/.test(key);
  if (!isArena && !isContest) return { ok: false, error: 'Unknown board' };
  return cached_('bd|' + key, 20, () => {
    const rows = objsAll_('Scores', 20000).filter(r => String(r['Detail'] || '').indexOf(key + ' ') === 0 || String(r['Detail'] || '') === key);
    const by = {};
    rows.forEach(r => { const id = norm_(r['Class Code']) + ':' + norm_(r['Roll No']); const sc = Number(r['Score']) || 0;
      const o = by[id] || (by[id] = { name: String(r['Name'] || ''), team: String(r['Team Code'] || ''), inst: String(r['Institution'] || ''), best: 0, tries: 0, last: '' });
      o.best = Math.max(o.best, sc); o.tries++; if (String(r['Timestamp']) > o.last) o.last = String(r['Timestamp']); });
    let list = Object.keys(by).map(k => by[k]).sort((a, b) => b.best - a.best || a.tries - b.tries);
    if (isArena) list = list.map(o => ({ name: o.name.split(/\s+/)[0] + ' ' + ((o.name.split(/\s+/)[1] || '').charAt(0)) + '.', inst: o.inst, best: o.best, tries: o.tries }));
    const teams = {}; if (!isArena) list.forEach(o => { if (!o.team) return; const t = teams[o.team] || (teams[o.team] = { team: o.team, best: 0, sum: 0, n: 0 }); t.best = Math.max(t.best, o.best); t.sum += o.best; t.n++; });
    const tl = Object.keys(teams).map(k => ({ team: k, avg: +(teams[k].sum / teams[k].n).toFixed(1), best: teams[k].best, members: teams[k].n })).sort((a, b) => b.avg - a.avg);
    let title = ''; if (isContest) { const c = objs_('Contests').find(x => 'contest:' + x['Contest ID'] === key); if (c) title = String(c['Title']) + ' · ' + c['Simulation'] + (String(c['Status']) !== 'Open' ? ' (closed)' : ''); }
    return { ok: true, key, title, players: list.slice(0, 200), teams: tl };
  });
}

// ---------- benchmarks: average score per simulation and mission, for everyone and for one class ----------
function benchAll_() {
  return cached_('bench2', 600, () => {
    const agg = {};
    objsAll_('Scores', 20000).forEach(r => { const sim = String(r['Simulation'] || ''), m = String(r['Mission'] || ''), sc = Number(r['Score']), mx = Number(r['Max Score']) || 100;
      if (!sim || !m || !isFinite(sc) || r['Score'] === '' || String(r['Course']) === 'TEST') return; const k = sim + '|' + m;
      const o = agg[k] || (agg[k] = { s: 0, n: 0 }); o.s += 100 * sc / mx; o.n++; });
    const out = {}; Object.keys(agg).forEach(k => out[k] = [+(agg[k].s / agg[k].n).toFixed(1), agg[k].n]); return out;
  });
}
function benchFor_(sim, code) {
  const all = benchAll_(), res = { all: {}, cls: {} };
  Object.keys(all).forEach(k => { const [s, m] = k.split('|'); if (s === sim) res.all[m] = { avg: all[k][0], n: all[k][1] }; });
  code = norm_(code);
  if (code) res.cls = cached_('bc|' + sim + '|' + code, 300, () => { const a = {}; objsAll_('Scores', 20000).forEach(r => { if (String(r['Simulation']) !== sim || norm_(r['Class Code']) !== code || r['Score'] === '') return; const m = String(r['Mission']); const o = a[m] || (a[m] = { s: 0, n: 0 }); o.s += 100 * Number(r['Score']) / (Number(r['Max Score']) || 100); o.n++; }); const o = {}; Object.keys(a).forEach(m => o[m] = { avg: +(a[m].s / a[m].n).toFixed(1), n: a[m].n }); return o; });
  return Object.assign({ ok: true }, res);
}

// ---------- teammates and peer reviews ----------
function teammates_(code, team) {
  code = norm_(code); team = norm_(team); if (!code || !team) return { ok: true, names: [] };
  return cached_('tm|' + code + '|' + team, 120, () => {
    const names = {}; objsAll_('Scores', 20000).concat(objsAll_('Events', 30000)).forEach(r => { if (norm_(r['Class Code']) === code && norm_(r['Team Code']) === team && r['Name']) names[String(r['Name']).trim()] = 1; });
    objs_('Decisions').forEach(r => { if (norm_(r['Team']) === team && r['Name']) { const g = game_(r['Game ID']); if (g && g.code === code) names[String(r['Name']).trim()] = 1; } });
    return { ok: true, names: Object.keys(names).sort() };
  });
}
function writePeer_(d) {
  const sh = tab_('Peer Reviews', PEER_HEAD); tab_('Likes', LIKE_HEAD); tab_('Feedback', FEED_HEAD); const peers = Array.isArray(d.peers) ? d.peers.slice(0, 12) : [];
  const n = (v) => { v = Number(v); return v >= 1 && v <= 5 ? v : ''; };
  peers.forEach(x => sh.appendRow([new Date(), clip_(d.classCode, 20), clip_(d.context, 60), clip_(d.roll, 80), clip_(d.name, 80), clip_(d.team, 20), clip_(x.peer, 80), n(x.c), n(x.k), n(x.r), clip_(x.note, 400)]));
}

// ---------- level 2: market games ----------
function games_() { return objs_('Games').map(g => ({ id: String(g['Game ID']), code: norm_(g['Class Code']), type: String(g['Type']), title: String(g['Title']), teams: String(g['Teams']).split(',').map(norm_).filter(String), rounds: Number(g['Rounds']) || 6, round: Number(g['Round']) || 0, status: String(g['Status']), deadline: g['Deadline'] ? String(g['Deadline']) : '', created: g['Created'], seed: String(g['Seed']) })); }
function game_(id) { return games_().find(g => g.id === String(id)); }
function gameSet_(id, fields) { // fields: { Round, Status, Deadline }
  const t = table_('Games'); for (let i = 0; i < t.rows.length; i++) { if (String(t.rows[i][0]) !== String(id)) continue;
    Object.keys(fields).forEach(h => { const c = t.head.indexOf(h); if (c >= 0) t.sh.getRange(i + 2, c + 1).setValue(fields[h]); }); return true; } return false;
}
function gameNew_(w, p) {
  const code = norm_(p.code); if (!w.admin && w.codes.indexOf(code) < 0) return { ok: false, error: 'Not your class' };
  if (!classByCode_(code)) return { ok: false, error: 'Class not found' };
  const type = GAME_DEFS[p.type] ? p.type : 'scm';
  let teams = String(p.teams || '').split(/[,\s]+/).map(norm_).filter(String);
  if (!teams.length) { const n = Math.min(12, Math.max(2, Number(p.n) || 4)); teams = Array.from({ length: n }, (_, i) => 'T' + (i + 1)); }
  teams = teams.filter((x, i) => teams.indexOf(x) === i).slice(0, 12);
  if (teams.length < 2) return { ok: false, error: 'At least two teams are needed' };
  const rounds = Math.min(8, Math.max(2, Number(p.rounds) || 6)), id = 'G' + rand_('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6);
  lock_(() => tab_('Games', GAME_HEAD).appendRow([id, code, type, clip_(p.title || GAME_DEFS[type].title, 80), teams.join(','), rounds, 0, 'Ready', '', new Date(), rand_('abcdefghijkmnpqrstuvwxyz23456789', 10)]));
  return { ok: true, id, teams };
}
function decisions_(id, round) { const out = {}; objs_('Decisions').forEach(r => { if (String(r['Game ID']) === String(id) && Number(r['Round']) === Number(round)) { try { out[norm_(r['Team'])] = { d: JSON.parse(r['Decision']), by: String(r['Name'] || ''), at: r['Timestamp'] }; } catch (e) {} } }); return out; }
function results_(id) { return objs_('Results').filter(r => String(r['Game ID']) === String(id)).map(r => { let x = {}, st = {}; try { x = JSON.parse(r['Result']); st = JSON.parse(r['State']); } catch (e) {} return { round: Number(r['Round']), team: norm_(r['Team']), r: x, s: st }; }); }
function writeDecision_(d) {
  const g = game_(d.gameId); if (!g) return;
  if (g.status !== 'Open' || Number(d.round) !== g.round || norm_(d.classCode) !== g.code || g.teams.indexOf(norm_(d.team)) < 0) return;
  const sh = tab_('Decisions', DEC_HEAD), clean = JSON.stringify(gameClean_(g.type, d.decision || {}));
  const all = sh.getDataRange().getValues();
  for (let i = 1; i < all.length; i++) if (String(all[i][1]) === g.id && Number(all[i][2]) === g.round && norm_(all[i][3]) === norm_(d.team)) { sh.getRange(i + 1, 1, 1, 7).setValues([[new Date(), g.id, g.round, norm_(d.team), clip_(d.roll, 80), clip_(d.name, 80), clean]]); return; }
  sh.appendRow([new Date(), g.id, g.round, norm_(d.team), clip_(d.roll, 80), clip_(d.name, 80), clean]);
}
function gameRun_(w, id) {
  return lock_(() => {
    const g = game_(id); if (!g) return { ok: false, error: 'Game not found' };
    if (!w.admin && w.codes.indexOf(g.code) < 0) return { ok: false, error: 'Not your class' };
    if (g.status !== 'Open') return { ok: false, error: 'Open a round first' };
    const dec = decisions_(g.id, g.round), past = results_(g.id), prevRound = {}, prevDec = g.round > 1 ? decisions_(g.id, g.round - 1) : {};
    past.filter(x => x.round === g.round - 1).forEach(x => prevRound[x.team] = x.s);
    const teams = g.teams.map(t => ({ team: t, d: gameClean_(g.type, dec[t] ? dec[t].d : (prevDec[t] ? prevDec[t].d : {})), s: prevRound[t] || gameStart_(g.type), last: g.round >= g.rounds }));
    const out = gameRound_(g.type, teams, g.round, g.seed), sh = tab_('Results', RES_HEAD);
    out.forEach(x => sh.appendRow([new Date(), g.id, g.round, x.team, JSON.stringify(Object.assign({ submitted: dec[x.team] ? 1 : 0 }, x.r)), JSON.stringify(x.s)]));
    gameSet_(g.id, { Status: g.round >= g.rounds ? 'Finished' : 'Results', Deadline: '' });
    cache_().remove('gm|' + g.code);
    return { ok: true, round: g.round, finished: g.round >= g.rounds, missing: g.teams.filter(t => !dec[t]) };
  });
}
function gameOpen_(w, id, minutes) {
  return lock_(() => {
    const g = game_(id); if (!g) return { ok: false, error: 'Game not found' };
    if (!w.admin && w.codes.indexOf(g.code) < 0) return { ok: false, error: 'Not your class' };
    if (g.status === 'Open') return { ok: false, error: 'Round ' + g.round + ' is already open' };
    if (g.status === 'Finished' || g.round >= g.rounds) return { ok: false, error: 'The game is finished' };
    const dl = new Date(Date.now() + Math.min(10080, Math.max(1, Number(minutes) || 15)) * 60000).toISOString();
    gameSet_(g.id, { Round: g.round + 1, Status: 'Open', Deadline: dl }); cache_().remove('gm|' + g.code);
    return { ok: true, round: g.round + 1, deadline: dl };
  });
}
// what a team sees: the game, its own decision this round, every team's published results, and the scoreboard
function gameView_(code, team) {
  code = norm_(code); team = norm_(team);
  const mine = games_().filter(g => g.code === code); if (!mine.length) return { ok: true, game: null };
  const live = mine.filter(g => g.status !== 'Finished'), g = (live.length ? live : mine)[(live.length ? live : mine).length - 1];
  if (g.status === 'Open' && g.deadline && Date.now() > new Date(g.deadline).getTime()) { gameRun_({ admin: true }, g.id); return gameView_(code, team); }   // deadline passed: run the round
  const res = results_(g.id), last = {}; res.forEach(x => { if (!last[x.team] || x.round > last[x.team].round) last[x.team] = x; });
  const states = g.teams.filter(t => last[t]).map(t => ({ team: t, s: last[t].s }));
  const dec = g.status === 'Open' ? decisions_(g.id, g.round) : {};
  return { ok: true, game: { id: g.id, type: g.type, title: g.title, teams: g.teams, rounds: g.rounds, round: g.round, status: g.status, deadline: g.deadline,
    def: GAME_DEFS[g.type], mine: dec[team] ? dec[team].d : null, mineBy: dec[team] ? dec[team].by : '', submitted: Object.keys(dec),
    results: res.map(x => ({ round: x.round, team: x.team, r: x.r })), board: states.length ? gameBoard_(g.type, states) : [], inGame: g.teams.indexOf(team) >= 0 } };
}

// ---------- writes ----------
function writeCert_(d) {
  const sh = tab_('Certificates', CERT_HEAD), id = norm_(d.id);
  const row = [new Date(), id, clip_(d.certType, 20), clip_(d.course, 20), clip_(d.grade, 2), d.score === undefined ? '' : d.score,
    clip_(d.detail, 200), "'" + clip_(d.date, 20), clip_(d.roll, 80), clip_(d.name, 80), clip_(d.institution, 120), clip_(d.classCode, 20)];
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().map(r => norm_(r[0])) : [];
  const at = ids.indexOf(id);
  if (at >= 0) sh.getRange(at + 2, 1, 1, row.length).setValues([row]); else sh.appendRow(row);   // one row per certificate, updated on re-issue
}
function certLookup_(id) {
  id = norm_(id); if (!id) return { found: false };
  const r = objs_('Certificates').find(o => norm_(o['Certificate ID']) === id);
  if (!r) return { found: false };
  const day = (v) => v instanceof Date ? Utilities.formatDate(v, 'Asia/Kolkata', 'yyyy-MM-dd') : String(v || '').replace(/^'/, '').slice(0, 10);
  return { found: true, id, type: r['Type'], course: r['Course'], grade: r['Grade'], score: r['Score'], detail: r['Detail'], date: day(r['Issued On']), name: r['Name'], inst: r['Institution'] };   // no email or roll number
}
// ---------- likes: one count per page, no personal data ----------
function likeKey_(k) { k = String(k || '').toLowerCase().slice(0, 90); return /^[a-z0-9\-\/]+$/.test(k) ? k : ''; }
function likes_(page) {
  page = likeKey_(page); if (!page) return { ok: false, error: 'Unknown page' };
  const c = cache_(), ck = 'lk|' + page, hit = c.get(ck);
  if (hit !== null) return { ok: true, page, likes: Number(hit) };
  const t = table_('Likes'), r = t.rows.find(x => String(x[0]) === page), n = r ? Number(r[1]) || 0 : 0;
  c.put(ck, String(n), 300); return { ok: true, page, likes: n };
}
function writeLike_(d) {
  const page = likeKey_(d.page); if (!page) return;
  const delta = Number(d.delta) === -1 ? -1 : 1, sh = tab_('Likes', LIKE_HEAD), t = table_('Likes');
  const i = t.rows.findIndex(x => String(x[0]) === page);
  if (i < 0) { if (delta > 0) sh.appendRow([page, 1, new Date()]); }
  else sh.getRange(i + 2, 2, 1, 2).setValues([[Math.max(0, (Number(t.rows[i][1]) || 0) + delta), new Date()]]);
  cache_().remove('lk|' + page);
}
// ---------- feedback: anyone may send it; only the site owner sees it ----------
function writeFeedback_(d) {
  const msg = clip_(String(d.message || '').trim(), 1000); if (msg.length < 5) return;
  const types = ['Suggestion', 'Problem', 'Content error', 'Praise', 'Other'], type = types.indexOf(d.ftype) >= 0 ? d.ftype : 'Other';
  const rating = [1, 2, 3, 4, 5].indexOf(Number(d.rating)) >= 0 ? Number(d.rating) : '';
  const email = /^[^\s@]{1,64}@[^\s@]{1,120}\.[a-z]{2,}$/i.test(String(d.email || '').trim()) ? String(d.email).trim().slice(0, 190) : '';
  tab_('Feedback', FEED_HEAD).appendRow([new Date(), clip_(d.page, 120), type, rating, msg, email, clip_(d.name, 80), clip_(d.roll, 60), clip_(norm_(d.classCode), 20), 'New']);
}
function write_(d) {
  lock_(() => {
    if (d.type === 'cert') { writeCert_(d); return; }
    if (d.type === 'decision') { writeDecision_(d); return; }
    if (d.type === 'peer') { writePeer_(d); return; }
    if (d.type === 'event') {
      const sh = tab_('Events' + group_(d.course), EVENT_HEAD);
      sh.appendRow([new Date(), clip_(d.event, 30), clip_(d.course, 60), clip_(d.module, 20), clip_(d.sim, 80), clip_(d.tab, 40),
        clip_(d.roll, 80), clip_(d.name, 80), clip_(d.section, 40), clip_(d.team, 20), Number(d.seconds) || 0, clip_(d.device, 20),
        clip_(d.detail, 200), clip_(d.classCode, 20), clip_(d.institution, 120)]);
    } else {
      const sh = tab_('Scores' + group_(d.course), SCORE_HEAD);
      sh.appendRow([new Date(), clip_(d.course, 60), clip_(d.module, 20), clip_(d.co, 10), clip_(d.bloom, 10), clip_(d.sim, 80),
        clip_(d.mission, 40), clip_(d.roll, 80), clip_(d.name, 80), clip_(d.section, 40), clip_(d.team, 20),
        d.score === undefined ? '' : d.score, d.max === undefined ? '' : d.max, d.minutes || '', d.attempt || '',
        clip_(d.reflection, 3000), clip_(d.detail, 300), clip_(d.classCode, 20), clip_(d.institution, 120)]);
    }
  });
}

function doPost(e) {
  try {
    let d = {};
    if (e && e.postData && e.postData.contents) { try { d = JSON.parse(e.postData.contents); } catch (x) { d = e.parameter || {}; } }
    else if (e && e.parameter) d = e.parameter;
    if (d.type === 'like') { lock_(() => writeLike_(d)); return out_({ ok: true, version: VERSION }); }   // anyone may like a page, guests too
    if (d.type === 'feedback') { lock_(() => writeFeedback_(d)); return out_({ ok: true, version: VERSION }); }   // anyone may send feedback
    if (!member_(d.roll) && !member_(norm_(d.classCode) + ':' + norm_(d.roll))) return out_({ ok: false, version: VERSION, error: 'Not registered' });
    write_(d);
    return out_({ ok: true, version: VERSION });
  } catch (err) { return out_({ ok: false, version: VERSION, error: String(err) }); }
}

// ---------- reads ----------
function who_(pin) {
  pin = String(pin || '');
  if (!pin) return null;
  if (pin === PIN && PIN !== 'CHANGE-THIS-PIN') return { admin: true, codes: null };
  const mine = classes_().filter(c => c.status === 'Approved' && c.pin && c.pin === pin);
  if (!mine.length) return null;
  return { admin: false, codes: mine.map(c => c.code), sections: mine.map(c => norm_(c.section)).filter(String), classes: mine };
}
function dataFor_(w) {
  const inScope = (r) => {
    if (w.admin) return true;
    const code = norm_(r['Class Code']);
    if (code) return w.codes.indexOf(code) >= 0;
    return w.sections.length && w.sections.indexOf(norm_(r['Section'])) >= 0;   // rows saved before v5 carry only the section
  };
  const ros = roster_(true);
  const roster = Object.keys(ros).map(k => ({ 'Roll No': ros[k].roll, 'Name': ros[k].name, 'Section': ros[k].section, 'Class Code': ros[k].code }));
  const cls = classes_().filter(c => w.admin || w.codes.indexOf(c.code) >= 0)
    .map(c => ({ 'Class Code': c.code, 'Class Name': c.name, 'Institution': c.inst, 'Faculty Name': c.faculty, 'Faculty Email': c.email, 'Course': c.course,
      'Approval': c.approval, 'Status': c.status, 'Section': c.section, 'Faculty PIN': w.admin ? c.pin : '' }));
  const learners = objs_('Learners').filter(inScope);
  const owner = w.admin ? { feedback: objs_('Feedback', 500), likes: objs_('Likes') } : {};
  return Object.assign({
    ok: true, version: VERSION, admin: w.admin,
    scores: objsAll_('Scores', 20000).filter(inScope), events: objsAll_('Events', 30000).filter(inScope),
    roster: roster.filter(inScope), registrations: objs_('Registrations').filter(inScope),
    classes: cls, learners: w.admin ? learners : learners.map(l => { const o = Object.assign({}, l); delete o['Email']; return o; }),
    requests: w.admin ? objs_('Requests') : [],
    contests: objs_('Contests').filter(inScope), games: games_().filter(g => w.admin || w.codes.indexOf(g.code) >= 0).map(g => Object.assign({}, g, { seed: '', submitted: g.status === 'Open' ? Object.keys(decisions_(g.id, g.round)) : [], board: (() => { const res = results_(g.id), last = {}; res.forEach(x => { if (!last[x.team] || x.round > last[x.team].round) last[x.team] = x; }); const st = g.teams.filter(t => last[t]).map(t => ({ team: t, s: last[t].s })); return st.length ? gameBoard_(g.type, st) : []; })() })),
    peers: objs_('Peer Reviews').filter(inScope), bench: benchAll_()
  }, owner);
}

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.test === '1') {
      write_({ type: 'score', course: 'TEST', sim: 'Connection test', mission: 'Test row', name: 'Site owner', score: 100, max: 100 });
      return out_({ ok: true, version: VERSION, msg: 'Test row added to the Scores tab' });
    }
    if (p.action === 'likes') return out_(Object.assign({ version: VERSION }, likes_(p.page)));
    if (p.action === 'cert') return out_(Object.assign({ ok: true, version: VERSION }, certLookup_(p.id)));
    if (p.action === 'contests') return out_({ ok: true, version: VERSION, contests: contests_(p.code).filter(c => c.status === 'Open') });
    if (p.action === 'board') return out_(Object.assign({ version: VERSION }, board_(p.key)));
    if (p.action === 'bench') return out_(Object.assign({ version: VERSION }, benchFor_(String(p.sim || ''), p.code)));
    if (p.action === 'teammates') return out_(Object.assign({ version: VERSION }, teammates_(p.code, p.team)));
    if (p.action === 'game') return out_(Object.assign({ version: VERSION }, gameView_(p.code, p.team)));
    if (p.action === 'check') return out_(Object.assign({ ok: true, version: VERSION }, check_(p)));
    if (p.action === 'classreq') return out_(Object.assign({ version: VERSION }, classRequest_(p)));
    if (p.action === 'delreq') {
      if (!String(p.id || '').trim()) return out_({ ok: false, version: VERSION, error: 'Missing ID' });
      lock_(() => tab_('Requests', REQ_HEAD).appendRow([new Date(), 'Deletion', clip_(p.id, 120), clip_(p.name, 80), clip_(p.detail, 300), 'Open']));
      return out_({ ok: true, version: VERSION });
    }
    const w = who_(p.pin);
    if (['data', 'approve', 'reject', 'classapprove', 'classreject', 'contestnew', 'contestclose', 'gamenew', 'gameopen', 'gamerun', 'gameend'].indexOf(p.action) >= 0) {
      if (!w) return out_({ ok: false, version: VERSION, error: 'Wrong PIN' });
      if (p.action === 'data') return out_(dataFor_(w));
      if (p.action === 'contestnew') return out_(Object.assign({ version: VERSION }, contestNew_(w, p)));
      if (p.action === 'contestclose') return out_(Object.assign({ version: VERSION }, contestSet_(w, p.id, 'Closed')));
      if (p.action === 'gamenew') return out_(Object.assign({ version: VERSION }, gameNew_(w, p)));
      if (p.action === 'gameopen') return out_(Object.assign({ version: VERSION }, gameOpen_(w, p.id, p.minutes)));
      if (p.action === 'gamerun') return out_(Object.assign({ version: VERSION }, gameRun_(w, p.id)));
      if (p.action === 'gameend') { const g = game_(p.id); if (!g || (!w.admin && w.codes.indexOf(g.code) < 0)) return out_({ ok: false, version: VERSION, error: 'Game not found' }); lock_(() => gameSet_(g.id, { Status: 'Finished', Deadline: '' })); return out_({ ok: true, version: VERSION }); }
      if (p.action === 'approve' || p.action === 'reject') return out_(Object.assign({ version: VERSION }, decideReg_(p.roll, p.action === 'approve', w.admin ? null : w.codes)));
      if (!w.admin) return out_({ ok: false, version: VERSION, error: 'Only the site owner can approve classes' });
      return out_(Object.assign({ version: VERSION }, classDecide_(p.code, p.action === 'classapprove')));
    }
    return out_({ ok: true, version: VERSION, msg: 'Decidian Management Lab endpoint is running' });
  } catch (err) { return out_({ ok: false, version: VERSION, error: String(err) }); }
}

// Run once from the editor after pasting this version.
// Adds new tabs and columns, and turns each row of the old Sections tab into an approved Roster class owned by the site owner.
function setup() {
  ensureHead_(tab_('Scores', SCORE_HEAD), SCORE_HEAD);
  ensureHead_(tab_('Events', EVENT_HEAD), EVENT_HEAD);
  ensureHead_(tab_('Roster', ROSTER_HEAD), ROSTER_HEAD);
  ensureHead_(tab_('Registrations', REG_HEAD), REG_HEAD);
  const cs = tab_('Classes', CLASS_HEAD); ensureHead_(cs, CLASS_HEAD);
  tab_('Learners', LEARNER_HEAD); tab_('Requests', REQ_HEAD); tab_('Certificates', CERT_HEAD);
  tab_('Contests', CONTEST_HEAD); tab_('Games', GAME_HEAD); tab_('Decisions', DEC_HEAD); tab_('Results', RES_HEAD); tab_('Peer Reviews', PEER_HEAD);
  const have = classes_().map(c => c.code);
  const sec = ss_().getSheetByName('Sections');
  if (sec && sec.getLastRow() >= 2) {
    sec.getDataRange().getValues().slice(1).forEach(r => {
      const code = norm_(r[1]); if (!code || have.indexOf(code) >= 0) return;
      cs.appendRow([code, String(r[0]), 'Own classes', 'Site owner', '', '', '', 'Roster', 'Approved', new Date(), String(r[0])]);
    });
  }
  clearCache_();
  Logger.log('Ready. Classes: ' + classes_().length);
}
