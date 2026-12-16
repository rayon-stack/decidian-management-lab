// Decidian Management Lab data collector, version 7 (adds certificates)
// v6: scores and events are split into one tab per course group, so no single tab grows too large.
// Open to learners from any university:
//  - independent learners register with name, email and institution and get instant access
//  - faculty request a class; the site owner approves it; the faculty member gets a class code and a dashboard PIN
//  - class students register with the class code; classes can be Open (instant) or Roster (checked against the Roster tab)
// Stores scores and usage, and serves each faculty member only their own classes.
const VERSION = 'v7';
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
function write_(d) {
  lock_(() => {
    if (d.type === 'cert') { writeCert_(d); return; }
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
  return {
    ok: true, version: VERSION, admin: w.admin,
    scores: objsAll_('Scores', 20000).filter(inScope), events: objsAll_('Events', 30000).filter(inScope),
    roster: roster.filter(inScope), registrations: objs_('Registrations').filter(inScope),
    classes: cls, learners: w.admin ? learners : learners.map(l => { const o = Object.assign({}, l); delete o['Email']; return o; }),
    requests: w.admin ? objs_('Requests') : []
  };
}

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.test === '1') {
      write_({ type: 'score', course: 'TEST', sim: 'Connection test', mission: 'Test row', name: 'Site owner', score: 100, max: 100 });
      return out_({ ok: true, version: VERSION, msg: 'Test row added to the Scores tab' });
    }
    if (p.action === 'cert') return out_(Object.assign({ ok: true, version: VERSION }, certLookup_(p.id)));
    if (p.action === 'check') return out_(Object.assign({ ok: true, version: VERSION }, check_(p)));
    if (p.action === 'classreq') return out_(Object.assign({ version: VERSION }, classRequest_(p)));
    if (p.action === 'delreq') {
      if (!String(p.id || '').trim()) return out_({ ok: false, version: VERSION, error: 'Missing ID' });
      lock_(() => tab_('Requests', REQ_HEAD).appendRow([new Date(), 'Deletion', clip_(p.id, 120), clip_(p.name, 80), clip_(p.detail, 300), 'Open']));
      return out_({ ok: true, version: VERSION });
    }
    const w = who_(p.pin);
    if (['data', 'approve', 'reject', 'classapprove', 'classreject'].indexOf(p.action) >= 0) {
      if (!w) return out_({ ok: false, version: VERSION, error: 'Wrong PIN' });
      if (p.action === 'data') return out_(dataFor_(w));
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
