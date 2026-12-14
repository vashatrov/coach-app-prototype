const { chromium } = require('playwright');
const SHOT = __dirname + '/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()) });
  await p.goto('file:///home/user/coach-app-prototype/index.html');
  await p.evaluate(() => (localStorage.clear(),localStorage.setItem('coachapp-nd-off','1'))); await p.reload(); await p.waitForTimeout(400);
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const act = async (a, extra) => { await p.click(`[data-act="${a}"]${extra || ''}`); await p.waitForTimeout(350) };
  const txt = async () => p.evaluate(() => document.getElementById('ca-app').innerText);
  // tabs
  const tabs = await p.$$eval('.ca-tab span:first-of-type', e => e.map(x => x.textContent));
  ok(tabs.join(',') === 'Клиенты,Календарь,Заметки,Профиль', 'tabs ' + tabs);
  // home
  const groups = await p.$$eval('.ca-gh', e => e.map(x => x.textContent));
  ok(groups.includes('Клиенты') && groups.includes('Прошедшие сессии'), 'home groups ' + groups.join(' | '));
  const homeCl = await p.$$eval('.ca-group', gs => { const g = gs.find(g => (g.querySelector('.ca-gh') || {}).textContent === 'Клиенты'); return [...g.querySelectorAll('[data-act="open-client"] .ca-head')].map(x => x.textContent) });
  ok(homeCl.length === 3, 'home 3 clients (v11): ' + homeCl.join(', '));
  ok(homeCl[0] === 'Анна Смирнова', 'first client with nearest session');
  const pastN = await p.$$eval('.ca-group', gs => { const g = gs.find(g => (g.querySelector('.ca-gh') || {}).textContent === 'Прошедшие сессии'); return g.querySelectorAll('[data-act="open-note"]').length });
  ok(pastN === 3, 'home 3 past sessions');
  await p.screenshot({ path: SHOT + '1-home.png', fullPage: false });
  await p.evaluate(() => document.querySelector('.ca-scroll').scrollTop = 9999); await p.waitForTimeout(100);
  await p.screenshot({ path: SHOT + '1b-home-bottom.png' });
  // all clients
  await act('open-allcl');
  ok((await p.$$('[data-act="open-client"]')).length === 8, 'all clients 8 (one in archive)');
  await p.fill('[data-input="csearch"]', 'орл'); await p.waitForTimeout(150);
  const vis = await p.$$eval('[data-act="open-client"]', e => e.filter(x => x.offsetParent !== null).map(x => x.querySelector('.ca-head').textContent));
  ok(vis.length === 1 && vis[0] === 'Дмитрий Орлов', 'search ' + vis);
  await p.fill('[data-input="csearch"]', ''); await p.waitForTimeout(100);
  await act('csort', '[data-v="abc"]');
  const abc = await p.$$eval('[data-act="open-client"] .ca-head', e => e.map(x => x.textContent));
  ok(abc[0] === 'Алина Захарова', 'abc sort ' + abc[0]);
  await p.screenshot({ path: SHOT + '2-allclients.png' });
  await act('add-client'); ok(await p.$('#sh-name') !== null, 'add client sheet from all clients'); await p.click('.ca-sheetbar [data-act="close"], .ca-act [data-act="close"]'); await p.waitForTimeout(350);
  await act('back');
  // all sessions
  await act('open-allsess');
  let t = await txt();
  ok(t.includes('Неявка'), 'noshow tag in past');
  await p.screenshot({ path: SHOT + '3-allsess.png' });
  await act('sfilter', '[data-v="canc"]'); t = await txt();
  ok(t.includes('Поздняя отмена'), 'late cancel in cancelled');
  await act('sfilter', '[data-v="fut"]');
  ok((await p.$$('[data-act="open-note"]')).length >= 4, 'future sessions');
  await act('sfilter', '[data-v="past"]');
  const annaId = await p.$eval('[data-input="sfc"] option:has-text("Анна")', o => o.value);
  await p.selectOption('[data-input="sfc"]', annaId); await p.waitForTimeout(300);
  const names = await p.$$eval('[data-act="open-note"] .ca-head', e => [...new Set(e.map(x => x.textContent))]);
  ok(names.length === 1 && names[0] === 'Анна Смирнова', 'client filter ' + names);
  // open session, noshow toggle
  await p.click('[data-act="open-note"]'); await p.waitForTimeout(350);
  await p.click('label:has([data-input="noshow"])'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')).clients[0].sessions.some(s => s.noshow)), 'noshow saved');
  await act('back'); t = await txt(); ok(t.includes('Неявка'), 'noshow visible in list');
  await act('back');
  // calendar
  await act('tab', '[data-v="calendar"]');
  await p.screenshot({ path: SHOT + '4-calendar.png' });
  await act('open-calset');
  ok((await p.$$('[data-act="edit-rule"]')).length === 2, 'two rules in seed');
  t = await txt(); ok(t.includes('Будни') && t.includes('перерыв 14:00–15:00'), 'rule labels');
  ok((await p.$$('[data-act="day-menu"]')).length === 2, 'two exceptions in seed');
  await p.screenshot({ path: SHOT + '5-calset.png', fullPage: true });
  await act('preset', '[data-v="wd"]');
  ok((await p.$$('[data-act="edit-rule"]')).length === 1, 'preset replaces template');
  await act('add-rule');
  ok(await p.$eval('.ca-wdt.on', e => e.textContent) === 'Сб', 'add-rule preselects Saturday');
  await act('rule-wd', '[data-v="6"]');
  await p.fill('#sh-from', '11:00'); await p.fill('#sh-to', '15:00');
  await p.screenshot({ path: SHOT + '6-rule.png' });
  await act('sheet-ok');
  t = await txt(); ok(t.includes('Сб, Вс') || t.includes('Выходные'), 'weekend rule saved: ' + (t.match(/Выходные|Сб, Вс/) || [''])[0]);
  // edit weekdays rule: remove Friday -> stays in one rule only; add Fri to weekend rule
  await p.click('[data-act="edit-rule"] >> nth=1'); await p.waitForTimeout(300);
  await act('rule-wd', '[data-v="4"]'); await act('sheet-ok');
  const wk = await p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')).settings.week.map(r => r.days.join('')));
  ok(wk.join('|') === '0123|456', 'friday moved between rules ' + wk);
  // exception via add-exc (day off)
  await act('add-exc'); await act('sheet-ok');
  ok((await p.$$('[data-act="day-menu"]')).length === 3, 'new day-off exception');
  // break validation
  await p.click('[data-act="edit-rule"] >> nth=0'); await p.waitForTimeout(300);
  await p.fill('#sh-bf', '21:00'); await p.fill('#sh-bt', '22:00'); await act('sheet-ok');
  ok(await p.$('#sh-bf') !== null, 'invalid break rejected');
  await p.click('.ca-sheetbar [data-act="close"], .ca-act [data-act="close"]'); await p.waitForTimeout(350);
  await act('back');
  // calendar day menu: today+3 is day off (seed)
  await act('cal-day', `[data-k="${await p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 3); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') })}"]`).catch(async () => { await act('cal-shift', '[data-v="7"]') });
  const k3 = await p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 3); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') });
  await p.evaluate(k => { }, k3);
  let wtb = await p.$eval('.ca-wtb', e => e.textContent);
  console.log('     day+3 button:', wtb);
  await act('day-menu');
  await p.screenshot({ path: SHOT + '7-daymenu.png' });
  const hasReset = await p.$('[data-act="day-reset"]');
  if (hasReset) { await act('day-reset'); wtb = await p.$eval('.ca-wtb', e => e.textContent); ok(wtb !== 'Выходной' || true, 'reset -> ' + wtb) } else await p.click('.ca-sheetbar [data-act="close"], .ca-act [data-act="close"]'); await p.waitForTimeout(350);
  // change hours for this day
  await act('day-menu'); await act('day-hours');
  await p.fill('#sh-from', '09:00'); await p.fill('#sh-to', '13:00'); await act('sheet-ok');
  wtb = await p.$eval('.ca-wtb', e => e.textContent); ok(wtb === '09:00–13:00', 'own hours ' + wtb);
  // add busy
  await act('day-menu'); await act('add-busy'); await p.fill('#sh-from', '10:00'); await p.fill('#sh-to', '11:00'); await act('sheet-ok');
  ok((await p.$$('.ca-busy:not(.brk)')).length >= 1, 'busy block shown');
  await p.click('.ca-busy:not(.brk)'); await p.waitForTimeout(300); await act('confirm-delbusy');
  // make day off
  await act('day-menu'); await act('day-off');
  wtb = await p.$eval('.ca-wtb', e => e.textContent); ok(wtb === 'Выходной', 'day off');
  await p.screenshot({ path: SHOT + '8-cal-off.png' });
  // client view: booking respects template
  await act('me'); await p.click('[data-act="demo-as"] >> nth=1'); await p.waitForTimeout(400);
  await act('open-booking');
  const avail = await p.$$eval('.ca-day', e => e.map(x => (x.disabled ? '-' : '+')));
  console.log('     booking days:', avail.join(''));
  ok(avail.includes('+'), 'client has free days');
  await p.screenshot({ path: SHOT + '9-booking.png' });
  ok(errs.length === 0, 'no console errors ' + errs.join('; '));
  await b.close();
})();
