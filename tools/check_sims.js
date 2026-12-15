// Validates every simulation spec in assets/sims against docs/SIM-SPEC.md.
// usage: node tools/check_sims.js [file ...]
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'assets', 'sims');
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => path.join(dir, f));
const BANNED = [/\u2014/, /\bCMS Business School\b/i, /\bJAIN\b/];
let bad = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8'), errs = [];
  const head = src.match(/\/\/\s*@page\s+(\S+)\s+(\S+)\s+(.+)/);
  if (!head) errs.push('missing @page header');
  BANNED.forEach(b => { if (b.test(src)) errs.push('banned text ' + b); });
  let C = null; global.SIMKIT = { run: c => { C = c; } };
  try { delete require.cache[require.resolve(path.resolve(f))]; require(path.resolve(f)); } catch (e) { errs.push('load error ' + e.message); }
  if (C) {
    ['id', 'course', 'courseKey', 'module', 'icon', 'title', 'tagline', 'concept', 'quiz', 'missions', 'challenge', 'reflect'].forEach(k => { if (C[k] == null) errs.push('missing ' + k); });
    if (head && C.id !== head[1]) errs.push('id does not match @page');
    if (!Array.isArray(C.quiz) || C.quiz.length < 3) errs.push('quiz needs 3 questions');
    if (!Array.isArray(C.missions) || C.missions.length !== 3) errs.push('need exactly 3 missions');
    const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
    [...(C.missions || []), C.challenge].forEach((sp, i) => {
      if (!sp) return; const tag = i < 3 ? 'M' + (i + 1) : 'challenge';
      if (sp.type === 'sort' && (!sp.items || !sp.buckets)) errs.push(tag + ' sort needs items and buckets');
      if (sp.type === 'sort') sp.items.forEach(x => { if (!sp.buckets.some(b => b.id === x.b)) errs.push(tag + ' item with unknown bucket: ' + x.t); });
      if (sp.type === 'sliders') {
        try { const ctx = sp.setup ? sp.setup(R) : {}; const v = Object.fromEntries(sp.controls.map(c => [c.id, c.value])); const r = sp.model(v, ctx); if (!isFinite(r.metric)) errs.push(tag + ' default metric not finite'); }
        catch (e) { errs.push(tag + ' model error ' + e.message); }
      }
      if (sp.type === 'choice' && (!sp.rounds || !sp.score)) errs.push(tag + ' choice needs rounds and score');
      if (!sp.debrief) errs.push(tag + ' missing debrief');
    });
    if (!C.reflect || !C.reflect.rubric || C.reflect.rubric.length < 4) errs.push('rubric needs 4 rows');
  }
  if (errs.length) { bad++; console.log('FAIL', path.basename(f), '\n  ' + errs.join('\n  ')); }
}
console.log(files.length + ' specs checked, ' + bad + ' with problems');
process.exitCode = bad ? 1 : 0;
