// LSCM&SOM Lab data collector, version 4
// Stores scores and usage events, checks student registration against the Roster and class codes,
// and serves data to the faculty dashboard behind a PIN.
const VERSION = 'v4';
const PIN = 'CHANGE-THIS-PIN'; // set your own PIN here before deploying; never share it with students

const SCORE_HEAD = ['Timestamp','Course','Module','CO','Bloom','Simulation','Mission','Roll No','Name','Section',
  'Team Code','Score','Max Score','Time (min)','Attempt','Reflection','Detail'];
const EVENT_HEAD = ['Timestamp','Event','Course','Module','Simulation','Tab','Roll No','Name','Section',
  'Team Code','Seconds','Device','Detail'];
const ROSTER_HEAD = ['Roll No','Name','Section','Course'];
const SECTION_HEAD = ['Section','Class Code'];
const REG_HEAD = ['Timestamp','Roll No','Name','Section','Status','Decided At'];

function tab_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); }
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function clip_(v, n) { v = (v === undefined || v === null) ? '' : String(v); return v.length > n ? v.slice(0, n) : v; }
function norm_(v) { return String(v === undefined || v === null ? '' : v).trim().toUpperCase().replace(/\s+/g, ''); }

// Finds a column by words in its header, so your own Roster headings still work
function col_(head, words) {
  for (let i = 0; i < head.length; i++) { const h = String(head[i]).toLowerCase(); if (words.some(w => h.indexOf(w) >= 0)) return i; }
  return -1;
}

// Roster as { ROLL: {roll, name, section} }, cached for 2 minutes
function roster_(fresh) {
  const cache = CacheService.getScriptCache();
  if (!fresh) { const c = cache.get('roster'); if (c) return JSON.parse(c); }
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Roster');
  const map = {};
  if (sh && sh.getLastRow() >= 2) {
    const all = sh.getDataRange().getValues(); const head = all.shift();
    const r = col_(head, ['roll', 'usn', 'reg']), n = col_(head, ['name']), s = col_(head, ['sec']);
    all.forEach(row => { const k = norm_(row[r < 0 ? 0 : r]); if (k) map[k] = { roll: String(row[r < 0 ? 0 : r]).trim(), name: n < 0 ? '' : String(row[n]).trim(), section: s < 0 ? '' : String(row[s]).trim() }; });
  }
  try { cache.put('roster', JSON.stringify(map), 120); } catch (e) {}
  return map;
}

// Class codes as { SECTION: CODE }
function codes_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sections');
  const map = {};
  if (sh && sh.getLastRow() >= 2) sh.getDataRange().getValues().slice(1).forEach(row => { if (norm_(row[0])) map[norm_(row[0])] = norm_(row[1]); });
  return map;
}

function write_(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (d.type === 'event') {
      tab_('Events', EVENT_HEAD).appendRow([new Date(), clip_(d.event, 30), clip_(d.course, 60), clip_(d.module, 20),
        clip_(d.sim, 80), clip_(d.tab, 40), clip_(d.roll, 40), clip_(d.name, 80), clip_(d.section, 20),
        clip_(d.team, 20), Number(d.seconds) || 0, clip_(d.device, 20), clip_(d.detail, 200)]);
    } else {
      tab_('Scores', SCORE_HEAD).appendRow([new Date(), clip_(d.course, 60), clip_(d.module, 20), clip_(d.co, 10),
        clip_(d.bloom, 10), clip_(d.sim, 80), clip_(d.mission, 40), clip_(d.roll, 40), clip_(d.name, 80),
        clip_(d.section, 20), clip_(d.team, 20), d.score === undefined ? '' : d.score, d.max === undefined ? '' : d.max,
        d.minutes || '', d.attempt || '', clip_(d.reflection, 3000), clip_(d.detail, 300)]);
    }
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  try {
    let d = {};
    if (e && e.postData && e.postData.contents) {
      try { d = JSON.parse(e.postData.contents); } catch (x) { d = e.parameter || {}; }
    } else if (e && e.parameter) { d = e.parameter; }
    // only students on the Roster are recorded
    if (!roster_()[norm_(d.roll)]) return out_({ ok: false, version: VERSION, error: 'Not registered' });
    write_(d);
    return out_({ ok: true, version: VERSION });
  } catch (err) {
    return out_({ ok: false, version: VERSION, error: String(err) });
  }
}

// Student registration check: approved, pending, badcode, rejected or invalid
function check_(p) {
  const roll = norm_(p.roll), name = clip_(String(p.name || '').trim(), 80), sec = norm_(p.section), code = norm_(p.code);
  if (!roll || !name) return { status: 'invalid' };
  const r = roster_()[roll];
  const codes = codes_();
  const secKey = r && r.section ? norm_(r.section) : sec;
  if (!code || !codes[secKey] || codes[secKey] !== code) return { status: 'badcode' };
  if (r) return { status: 'approved', name: r.name || name, section: r.section || p.section };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = tab_('Registrations', REG_HEAD);
    const all = sh.getDataRange().getValues();
    for (let i = 1; i < all.length; i++) {
      if (norm_(all[i][1]) === roll) {
        const st = String(all[i][4]);
        if (st === 'Rejected') return { status: 'rejected' };
        return { status: 'pending' };
      }
    }
    sh.appendRow([new Date(), clip_(p.roll, 40), name, clip_(p.section, 20), 'Pending', '']);
    return { status: 'pending' };
  } finally { lock.releaseLock(); }
}

// Faculty decision on a registration: Approve adds the student to the Roster
function decide_(roll, approve) {
  roll = norm_(roll);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = tab_('Registrations', REG_HEAD);
    const all = sh.getDataRange().getValues();
    for (let i = 1; i < all.length; i++) {
      if (norm_(all[i][1]) !== roll) continue;
      sh.getRange(i + 1, 5, 1, 2).setValues([[approve ? 'Approved' : 'Rejected', new Date()]]);
      if (approve && !roster_(true)[roll]) {
        const rs = tab_('Roster', ROSTER_HEAD);
        const head = rs.getRange(1, 1, 1, Math.max(1, rs.getLastColumn())).getValues()[0];
        const row = head.map(() => '');
        const put = (words, v) => { const c = col_(head, words); if (c >= 0) row[c] = v; };
        put(['roll', 'usn', 'reg'], all[i][1]); put(['name'], all[i][2]); put(['sec'], all[i][3]);
        rs.appendRow(row);
      }
      CacheService.getScriptCache().remove('roster');
      return { ok: true };
    }
    return { ok: false, error: 'Roll number not found in Registrations' };
  } finally { lock.releaseLock(); }
}

function rows_(name, limit) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const all = sh.getDataRange().getValues();
  const head = all.shift().map(String);
  const body = limit && all.length > limit ? all.slice(all.length - limit) : all;
  return body.map(r => { const o = {}; head.forEach((h, i) => { o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; }); return o; });
}

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.test === '1') {
      write_({ type: 'score', course: 'TEST', sim: 'Connection test', mission: 'Test row', name: 'Professor Rayon', score: 100, max: 100 });
      return out_({ ok: true, version: VERSION, msg: 'Test row added to the Scores tab' });
    }
    if (p.action === 'check') return out_(Object.assign({ ok: true, version: VERSION }, check_(p)));
    const faculty = String(p.pin || '') === PIN && PIN !== 'CHANGE-THIS-PIN';
    if (p.action === 'data' || p.action === 'approve' || p.action === 'reject') {
      if (!faculty) return out_({ ok: false, version: VERSION, error: 'Wrong PIN' });
      if (p.action !== 'data') return out_(Object.assign({ version: VERSION }, decide_(p.roll, p.action === 'approve')));
      const ros = roster_(true);
      return out_({ ok: true, version: VERSION, scores: rows_('Scores', 20000), events: rows_('Events', 30000),
        roster: Object.keys(ros).map(k => ({ 'Roll No': ros[k].roll, 'Name': ros[k].name, 'Section': ros[k].section })),
        registrations: rows_('Registrations'), sections: rows_('Sections') });
    }
    return out_({ ok: true, version: VERSION, msg: 'LSCM&SOM Lab endpoint is running' });
  } catch (err) {
    return out_({ ok: false, version: VERSION, error: String(err) });
  }
}

// Run once from the editor: creates any missing tabs (Scores, Events, Roster, Sections, Registrations)
function setup() {
  tab_('Scores', SCORE_HEAD);
  tab_('Events', EVENT_HEAD);
  tab_('Roster', ROSTER_HEAD);
  tab_('Sections', SECTION_HEAD);
  tab_('Registrations', REG_HEAD);
  CacheService.getScriptCache().remove('roster');
  Logger.log('Tabs ready');
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
