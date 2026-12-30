const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()) });
  await p.goto('file://' + __dirname + '/../index.html');
  await p.evaluate(() => (localStorage.clear(),localStorage.setItem('coachapp-nd-off','1'))); await p.reload(); await p.waitForTimeout(400);
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const act = async (a, extra) => { await p.click(`[data-act="${a}"]${extra || ''}`); await p.waitForTimeout(350) };
  const txt = async () => p.evaluate(() => document.getElementById('ca-app').textContent);
  const st = async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')));
  const cli = async n => (await st()).clients.find(c => c.name.startsWith(n));
  const shot = async n => p.screenshot({ path: SHOT + n + '.png' });
  const back = async () => { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350) };
  const groupRows = async (h, sel) => p.$$eval('.ca-group', (gs, a) => { const g = gs.find(g => (g.querySelector('.ca-gh') || {}).textContent === a[0]); return g ? g.querySelectorAll(a[1]).length : -1 }, [h, sel]);

  // COACH-110 home: 3 per block
  ok(await groupRows('Клиенты', '[data-act="open-client"]') === 3, 'home: 3 clients');
  ok(await groupRows('Прошедшие сессии', '[data-act="open-note"]') === 3, 'home: 3 past sessions');
  let t = await txt();
  ok(t.includes('Статистика') && /\d+ сесси/.test(t), 'home: stats entry');
  await shot('p7-1-home');
  await p.evaluate(() => document.querySelector('.ca-scroll').scrollTop = 9999); await p.waitForTimeout(100); await shot('p7-1b-home-bottom');

  // COACH-112 coach stats
  await act('open-stats'); t = await txt();
  ok(t.includes('Проведено') && t.includes('Выдано вами') && t.includes('Выполнили клиенты') && t.toLowerCase().includes('по клиентам'), 'coach stats page');
  const per = await p.$$eval('.ca-group', gs => { const g = gs.find(g => /клиентам/i.test((g.querySelector('.ca-gh') || {}).textContent)); return [...g.querySelectorAll('.ca-sub')].map(x => x.textContent) });
  let held = 0, mins = 0; per.forEach(x => { const m = x.match(/^(\d+) сесс\S* · ([\d,]+) ч/); if (m) { held += +m[1]; mins += parseFloat(m[2].replace(',', '.')) * 60 } });
  const tileVal = async l => p.$$eval('.ca-tile', (e, l) => { const x = e.find(x => x.querySelector('span').textContent.startsWith(l)); return x ? x.querySelector('b').textContent : null }, l);
  ok(await tileVal('Проведено') === String(held), 'sessions held = ' + held);
  ok(await tileVal('Часов') === String(Math.round(mins / 6) / 10).replace('.', ','), 'hours = ' + mins / 60);
  ok(await tileVal('Неявок') === '1', 'one no-show');
  ok((await tileVal('Клиентов')) === '8', 'clients 8 (+archive)');
  await shot('p7-2-coach-stats');
  await back();

  // COACH-114 client stats in card + data section (COACH-104)
  await p.click('[data-act="open-client"]:has-text("Анна")'); await p.waitForTimeout(350);
  t = await txt();
  ok(!t.includes('Сессий проведено'), 'stats moved out of the card (v14, COACH-126)');
  ok(t.includes('Данные о клиенте') && t.includes('Анкета заполнена') && !t.includes('Анкета знакомства'), 'one «Данные о клиенте» block');
  ok(t.includes('Убрать клиента в архив'), 'archive button at the bottom');
  await shot('p7-3-card');
  await p.click('.ca-nav-r [data-act="open-about"]'); await p.waitForTimeout(350);
  t = await txt();
  ok(t.includes('Имя и фамилия') && t.includes('Заметки о клиенте') && t.includes('Анкета знакомства') && t.includes('С каким запросом') && t.includes('Сессий проведено') && t.includes('Задач выполнено'), 'data page: name, notes, intake, stats');
  await shot('p7-4-data');
  // COACH-103 edit name
  await p.fill('[data-input="clname"]', 'Анна Смирнова-Ли'); await p.waitForTimeout(900);
  ok(!!(await cli('Анна Смирнова-Ли')), 'name edited');
  await back(); t = await txt();
  ok(t.includes('Анна Смирнова-Ли'), 'card shows new name');

  // COACH-51 reaction 🎉
  await act('open-tasks');
  ok(await p.$('.ca-cheer.on') !== null, 'demo done task has 🎉');
  const cheerOff = await p.$('.ca-cheer:not(.on)');
  let before = (await cli('Анна')).tasks.filter(x => (x.rx || []).length).length;
  if (cheerOff) { await cheerOff.click(); await p.waitForTimeout(400) }
  let after = (await cli('Анна')).tasks.filter(x => (x.rx || []).length).length;
  ok(!cheerOff || after === before + 1, 'quick 🎉 on done task row');
  await p.click('[data-act="open-ctask"]:has-text("Записать 3 ситуации")', { position: { x: 120, y: 16 } }); await p.waitForTimeout(350);
  t = await txt(); ok(t.includes('Реакция клиенту'), 'reaction block in task');
  await act('rx-open'); await act('rx', '[data-e="👏"]');
  let tk = (await cli('Анна')).tasks.find(x => x.title.startsWith('Записать 3'));
  ok(tk.rx.includes('🎉') && tk.rx.includes('👏'), 'picker adds reaction ' + tk.rx);
  await shot('p7-5-task-rx');
  await back(); await back();

  // COACH-103 archive via button + undo
  await act('arch-cl', '.ca-red');
  t = await txt(); ok(t.includes('в архив?') && t.includes('Будущие записи'), 'confirm sheet with upcoming warning');
  await shot('p7-6-arch-confirm');
  await act('confirm-archcl');
  ok(!!(await cli('Анна')).archived, 'archived');
  t = await txt(); ok(t.includes('в архиве') && t.includes('Вернуть'), 'toast with undo');
  await p.click('.ca-toast [data-act="unarch-cl"]'); await p.waitForTimeout(350);
  ok(!(await cli('Анна')).archived, 'undo restores');

  // archive via swipe in all clients
  await act('tab', '[data-v="clients"]');
  await act('open-allcl');
  const row = await p.$('.ca-swr:has-text("Игорь")'); const bb = await row.boundingBox();
  await p.mouse.move(bb.x + bb.width - 30, bb.y + bb.height / 2); await p.mouse.down();
  for (let i = 1; i <= 8; i++) await p.mouse.move(bb.x + bb.width - 30 - i * 18, bb.y + bb.height / 2 + 1);
  await p.mouse.up(); await p.waitForTimeout(300);
  ok(await p.$('.ca-swr.open:has-text("Игорь")') !== null, 'swipe reveals «В архив»');
  await shot('p7-7-swipe');
  await p.click('.ca-swr.open .ca-swbtn'); await p.waitForTimeout(350);
  await act('confirm-archcl');
  ok(!!(await cli('Игорь')).archived, 'archived by swipe');
  t = await txt(); ok(!(await p.$('.ca-swr:has-text("Игорь")')), 'gone from list');
  await act('open-arch'); t = await txt();
  ok(t.includes('Игорь Петров') && t.includes('Сергей Волков'), 'archive page lists both');
  await shot('p7-8-archive');
  await p.click('.ca-row:has-text("Игорь") [data-act="unarch-cl"]'); await p.waitForTimeout(350);
  ok(!(await cli('Игорь')).archived, 'restored from archive page');
  // archived card banner
  await p.click('[data-act="open-client"]:has-text("Сергей")'); await p.waitForTimeout(350);
  t = await txt(); ok(t.includes('В архиве с') && t.includes('Вернуть из архива'), 'archived card banner');
  await back(); await back(); await back();

  // new session sheet lists only active clients
  await act('tab', '[data-v="calendar"]');
  await p.evaluate(() => document.querySelector('[data-act="cal-new"]') && document.querySelector('[data-act="cal-new"]').click()); await p.waitForTimeout(300);
  const opts = await p.$$eval('#sh-cl option', e => e.map(x => x.textContent));
  ok(opts.length > 0 && !opts.includes('Сергей Волков'), 'archived not offered for booking');
  await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelector('.ca-ov') && document.querySelector('.ca-ov').click()); await p.waitForTimeout(300);

  // home: "show all" upcoming when > 3
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('coachapp-proto-v2')); const c = s.clients.find(c => c.name.startsWith('Мария')); for (let i = 1; i <= 3; i++) { const d = new Date(); d.setDate(d.getDate() + i + 10); d.setHours(12, 0, 0, 0); c.sessions.push({ id: 'x' + i, date: d.toISOString(), dur: 60, status: 'confirmed', note: '' }) } localStorage.setItem('coachapp-proto-v2', JSON.stringify(s)) });
  await p.reload(); await p.waitForTimeout(400);
  ok(await groupRows('Ближайшие сессии', '[data-act="open-client"]') === 3, 'upcoming: 3');
  ok(await p.$('[data-act="open-allsess"][data-v="fut"]') !== null, 'upcoming: show all');

  // client side: stats on goals tab + reaction visible
  await act('me'); await p.click('[data-act="demo-as"]:has-text("Анна")'); await p.waitForTimeout(400);
  await act('tab', '[data-v="progress"]'); t = await txt();
  ok(t.includes('Сессий пройдено') && t.includes('Больших целей достигнуто'), 'client stats on goals tab');
  await p.evaluate(() => document.querySelector('.ca-scroll').scrollTop = 9999); await p.waitForTimeout(100); await shot('p7-9-client-stats');
  await act('open-tasks'); t = await txt();
  ok(t.includes('от коуча'), 'client sees coach reaction in list');
  await p.click('[data-act="open-task"]:has-text("Записать 3")', { position: { x: 120, y: 16 } }); await p.waitForTimeout(350);
  t = await txt(); ok(t.includes('Реакция коуча'), 'client sees reaction in task');
  await shot('p7-10-client-task');

  ok(errs.length === 0, 'no errors ' + errs.join('; '));
  await b.close();
})();
