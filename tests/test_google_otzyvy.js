// google/otzyvy.gs with Google services stubbed: saving, no duplicates after a crash, formulas, failures.
const fs = require('fs'), path = require('path'), vm = require('vm');
let ok = 0, bad = 0; const chk = (n, c) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'FAIL', n); };
const props = {}, files = [], rows = [], triggers = []; let failDone = false, folders = 0, books = 0;
const db = [
  { id: 2, created_at: '2026-12-22T18:05:00+00:00', role: 'coach', name: 'Ирина', body: '=IMPORTXML("http://x")', version: 'v74', platform: 'веб', sec: null, voice: false },
  { id: 3, created_at: '2026-12-22T21:30:00+00:00', role: 'client', name: 'Анна', body: '', version: 'v74', platform: 'веб, iPhone', sec: 65, voice: true, audio: 'data:audio/mp4;base64,' + Buffer.from('звук').toString('base64') },
  { id: 4, created_at: '2026-12-22T21:31:00+00:00', role: 'psy', name: 'П', body: 'Текст', version: '', platform: '', sec: 5, voice: true, audio: 'мусор' }];
const range = (r, c, n) => ({ getValues: () => rows.slice(r - 1, r - 1 + n).map(x => [x[c - 1]]), getValue: () => rows[r - 1][c - 1], setFontWeight() {}, setNumberFormat() {}, setWrap() {} });
const sheet = { appendRow: r => rows.push(r), getLastRow: () => rows.length, getRange: range, setFrozenRows() {}, setColumnWidth() { return sheet; } };
const book = { getId: () => 'b', getUrl: () => 'book', getSheets: () => [sheet], setSpreadsheetTimeZone() {} };
const folder = { getId: () => 'f', getUrl: () => 'folder', getFilesByName: n => { const l = files.filter(x => x.n === n); return { hasNext: () => l.length > 0, next: () => ({ getUrl: () => 'u/' + n }) }; }, createFile: b => { files.push(b); return { getUrl: () => 'u/' + b.n }; } };
const ctx = { console: { log() {} },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
  DriveApp: { createFolder: () => { folders++; return folder; }, getFolderById: () => folder, getFileById: () => ({ moveTo() {} }) },
  SpreadsheetApp: { create: () => { books++; return book; }, openById: () => book, flush() {} },
  ScriptApp: { getProjectTriggers: () => triggers.slice(), deleteTrigger: t => triggers.splice(triggers.indexOf(t), 1), newTrigger: f => ({ timeBased: () => ({ everyMinutes: () => ({ create: () => triggers.push({ getHandlerFunction: () => f }) }) }) }) },
  Utilities: { formatDate: d => new Date(+d + 108e5).toISOString().slice(0, 16).replace('T', ' ').replace(':', '-'), base64Decode: s => Buffer.from(s, 'base64'), newBlob: (b, t, n) => ({ b, t, n }) },
  UrlFetchApp: { fetch: (u, o) => { const fn = u.split('/').pop(), p = JSON.parse(o.payload), f = db.find(x => x.id === p.p_id); let code = 200, out = null;
    if (fn === 'ca_fb_new') out = db.filter(x => !x.done).map(({ audio, ...x }) => x);
    if (fn === 'ca_fb_sound') out = f.audio;
    if (fn === 'ca_fb_done') { if (failDone) code = 500; else { f.done = true; f.url = p.p_url; code = 204; } }
    return { getResponseCode: () => code, getContentText: () => code === 204 ? '' : JSON.stringify(out) }; } } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '../google/otzyvy.gs'), 'utf8'), ctx);
const run = f => { try { ctx[f](); return ''; } catch (e) { return e.message; } };
failDone = true; let e = run('start');
chk('base not answering is reported', /№2/.test(e) && /№3/.test(e));
failDone = false; e = run('start');
chk('broken sound does not stop the others', /№4/.test(e) && !/№3/.test(e) && db[0].done && db[1].done && !db[2].done);
chk('no duplicate rows or files after a crash', rows.length === 3 && files.length === 1);
chk('one folder, one table, one timer', folders === 1 && books === 1 && triggers.length === 1);
chk('formula stays text', rows[1][4][0] === "'");
chk('sound decoded, named in Moscow time', files[0].b.toString() === 'звук' && files[0].n === 'Отзыв 3 · 2026-12-23 00-30 · Клиент.m4a');
chk('link in the table and in the base', rows[2][5] === 'u/' + files[0].n && db[1].url === rows[2][5] && rows[2][6] === "'1:05");
db[2].audio = db[1].audio; chk('repaired one goes through', run('collect') === '' && rows.length === 4);
chk('nothing new: nothing happens', run('collect') === '' && rows.length === 4);
console.log(`${ok} ok, ${bad} failed`);
