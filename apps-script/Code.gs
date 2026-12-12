// LSCM&SOM Lab data collector, version 3
// Stores scores and usage events, and serves data to the faculty dashboard behind a PIN.
const VERSION = 'v3';
const PIN = 'CHANGE-THIS-PIN'; // set your own PIN here before deploying; never share it with students

const SCORE_HEAD = ['Timestamp','Course','Module','CO','Bloom','Simulation','Mission','Roll No','Name','Section',
  'Team Code','Score','Max Score','Time (min)','Attempt','Reflection','Detail'];
const EVENT_HEAD = ['Timestamp','Event','Course','Module','Simulation','Tab','Roll No','Name','Section',
  'Team Code','Seconds','Device','Detail'];
const ROSTER_HEAD = ['Roll No','Name','Section','Course'];

function tab_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); }
  if (sh.getLastRow() === 0 || sh.getLastColumn() < head.length) {
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function clip_(v, n) { v = (v === undefined || v === null) ? '' : String(v); return v.length > n ? v.slice(0, n) : v; }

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
    write_(d);
    return out_({ ok: true, version: VERSION });
  } catch (err) {
    return out_({ ok: false, version: VERSION, error: String(err) });
  }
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
    if (p.action === 'data') {
      if (String(p.pin || '') !== PIN || PIN === 'CHANGE-THIS-PIN') return out_({ ok: false, version: VERSION, error: 'Wrong PIN' });
      return out_({ ok: true, version: VERSION, scores: rows_('Scores', 20000), events: rows_('Events', 30000), roster: rows_('Roster') });
    }
    return out_({ ok: true, version: VERSION, msg: 'LSCM&SOM Lab endpoint is running' });
  } catch (err) {
    return out_({ ok: false, version: VERSION, error: String(err) });
  }
}

// Run once from the editor: creates the Scores, Events and Roster tabs
function setup() {
  tab_('Scores', SCORE_HEAD);
  tab_('Events', EVENT_HEAD);
  tab_('Roster', ROSTER_HEAD);
  Logger.log('Tabs ready');
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
