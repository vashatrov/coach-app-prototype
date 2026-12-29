// Отзывы о приложении → Google Диск. Вставить в script.google.com и один раз запустить функцию start.
// Дальше скрипт сам раз в 5 минут забирает новые отзывы: запись файлом в папку, текст и ссылка строкой в таблицу.
// Файлы видны только владельцу Диска. KEY секретный: в репозитории его нет, скрипт с ключом никому не пересылать.
var KEY = 'ВСТАВИТЬ_КЛЮЧ';
var URL_BASE = 'https://gslgggiricazluyinvqj.supabase.co/rest/v1/rpc/';
var API_KEY = 'sb_publishable_5D0xql2UX91MEr7_f_QOBw_ic0ZNXN2';
var TITLE = 'Отзывы о приложении';
var ZONE = 'Europe/Moscow';
var HEAD = ['№', 'Когда (Москва)', 'Кто', 'Имя', 'Текст', 'Запись', 'Длина', 'Версия', 'Устройство'];
var ROLES = { coach: 'Коуч', client: 'Клиент', psy: 'Психолог' };
var EXT = { mp4: 'm4a', webm: 'webm', ogg: 'ogg', mpeg: 'mp3', aac: 'aac', wav: 'wav' };

function start() {
  var place = getPlace();
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'collect') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('collect').timeBased().everyMinutes(5).create();
  var n = collect();
  console.log('Готово. Перенесено отзывов: ' + n);
  console.log('Таблица: ' + place.book.getUrl());
  console.log('Папка: ' + place.folder.getUrl());
}

function collect() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return 0;
  try {
    var list = ask('ca_fb_new', {});
    if (!list.length) return 0;
    var place = getPlace(), sheet = place.book.getSheets()[0], failed = [], n = 0;
    list.forEach(function (f) {
      try { save(f, place.folder, sheet); n++; } catch (e) { failed.push('№' + f.id + ': ' + e.message); }
    });
    // Ошибка видна в журнале и приходит письмом от Google; отзыв останется в базе и попробуется снова.
    if (failed.length) throw new Error('Не перенеслись отзывы ' + failed.join('; '));
    return n;
  } finally { lock.releaseLock(); }
}

function save(f, folder, sheet) {
  var row = findRow(sheet, f.id), link = '';
  if (row) link = String(sheet.getRange(row, 6).getValue());
  else {
    var at = new Date(f.created_at), who = ROLES[f.role] || 'Другое';
    if (f.voice) link = saveSound(f, folder, at, who);
    sheet.appendRow([f.id, at, who, plain(f.name), plain(f.body), link, f.sec ? length(f.sec) : '', plain(f.version), plain(f.platform)]);
    SpreadsheetApp.flush();
  }
  ask('ca_fb_done', { p_id: f.id, p_url: link });
}

function saveSound(f, folder, at, who) {
  var m = /^data:(audio\/([a-z0-9]+));base64,(.+)$/.exec(ask('ca_fb_sound', { p_id: f.id }) || '');
  if (!m) throw new Error('нет звука');
  var name = 'Отзыв ' + f.id + ' · ' + Utilities.formatDate(at, ZONE, 'yyyy-MM-dd HH-mm') + ' · ' + who + '.' + (EXT[m[2]] || m[2]);
  var old = folder.getFilesByName(name); // запись уже легла в прошлый раз, а строка не успела
  if (old.hasNext()) return old.next().getUrl();
  return folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[3]), m[1], name)).getUrl();
}

function findRow(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (Number(ids[i][0]) === Number(id)) return i + 2;
  return 0;
}

// Текст пишут посторонние: апостроф не даёт таблице принять его за формулу.
function plain(s) { s = String(s || ''); return /^[\s=+\-@']/.test(s) ? "'" + s : s; }

function length(sec) { return "'" + Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); }

function ask(fn, data) {
  data.p_key = KEY;
  var r = UrlFetchApp.fetch(URL_BASE + fn, {
    method: 'post', contentType: 'application/json', headers: { apikey: API_KEY },
    payload: JSON.stringify(data), muteHttpExceptions: true
  });
  var code = r.getResponseCode(), text = r.getContentText();
  if (code >= 300) throw new Error('База ответила ' + code + ': ' + text.slice(0, 200));
  return text ? JSON.parse(text) : null;
}

// Папка и таблица создаются один раз. Их можно переименовать и переложить: скрипт помнит их по номеру.
function getPlace() {
  var p = PropertiesService.getScriptProperties(), folderId = p.getProperty('folder'), bookId = p.getProperty('book'), folder, book;
  if (folderId) folder = DriveApp.getFolderById(folderId);
  else { folder = DriveApp.createFolder(TITLE); p.setProperty('folder', folder.getId()); }
  if (bookId) book = SpreadsheetApp.openById(bookId);
  else {
    book = SpreadsheetApp.create(TITLE);
    book.setSpreadsheetTimeZone(ZONE);
    var s = book.getSheets()[0];
    s.appendRow(HEAD);
    s.setFrozenRows(1);
    s.getRange('A1:I1').setFontWeight('bold');
    s.getRange('B2:B').setNumberFormat('dd.MM.yyyy HH:mm');
    s.getRange('E2:E').setWrap(true);
    s.setColumnWidth(2, 130).setColumnWidth(5, 420).setColumnWidth(6, 220);
    DriveApp.getFileById(book.getId()).moveTo(folder);
    p.setProperty('book', book.getId());
  }
  return { folder: folder, book: book };
}
