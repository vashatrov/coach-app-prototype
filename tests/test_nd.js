// New design (beta) switch: screens render on the same data, actions save, switch off restores old tabs.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()) });
  await p.goto('file://' + __dirname + '/../index.html');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const act = async (a, extra) => { await p.click(`[data-act="${a}"]${extra || ''}`); await p.waitForTimeout(350) };
  const txt = async () => (await p.evaluate(() => document.getElementById('ca-app').textContent)).replace(/ /g, ' ');
  const st = async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')));
  const shot = async n => p.screenshot({ path: SHOT + n + '.png' });
  const back = async () => { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350) };
  const tab = v => act('tab', `[data-v="${v}"]`);
  const tabs = async () => p.$$eval('.ca-tab span:not(.ca-badge)', l => l.map(e => e.textContent));

  ok((await tabs()).join() === 'Клиенты,Календарь,Заметки,Профиль', 'old design by default');
  await tab('settings');
  ok((await txt()).includes('Новый дизайн'), 'profile has the switch');
  await p.check('[data-input="nd"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => localStorage.getItem('coachapp-nd')) === '1', 'switch saved on this device');
  ok((await tabs()).join() === 'Сегодня,Клиенты,Календарь,Заметки', 'coach tabs in new design');
  await back();
  let t = await txt();
  ok(t.includes('Сегодня') && t.includes('Нужно решить') && t.includes('Следующая сессия'), 'Today screen');
  ok(!(await p.$('.ca-bell')), 'no bell in new design');
  await shot('nd-1-today');
  // confirm a request from Today: data changes
  const before = (await st()).clients.flatMap(c => c.sessions).filter(s => s.status === 'pending' && s.wait !== 'client').length;
  await act('confirm-s');
  const after = (await st()).clients.flatMap(c => c.sessions).filter(s => s.status === 'pending' && s.wait !== 'client').length;
  ok(after === before - 1, 'confirm from Today saves (' + before + '→' + after + ')');
  // client card
  await tab('clients');
  ok((await txt()).includes('Статистика'), 'Clients tab with stats');
  await p.click('[data-act="open-client"]'); await p.waitForTimeout(400);
  t = await txt();
  ok(t.includes('Обзор') && t.includes('Записать') && t.includes('Задания'), 'client card: quick actions, segments, overview');
  await shot('nd-2-card');
  for (const [v, w] of [['s', 'Запланированные'], ['g', 'Новая большая цель'], ['n', 'Новая заметка']]) { await act('nd-seg', `[data-v="${v}"]`); ok((await txt()).includes(w), 'segment ' + v + ' shows ' + w) }
  await act('nd-cmenu');
  ok((await p.evaluate(() => document.querySelector('.ca-ov').textContent)).includes('Убрать в архив'), '… menu with archive');
  await act('close');
  await act('nd-seg', '[data-v="o"]');
  await back();
  // profile via avatar
  await tab('today'); await act('nd-prof');
  ok((await txt()).includes('Контакты'), 'avatar opens profile');
  await back();
  // client side
  const anna = (await st()).clients.find(c => c.name.startsWith('Анна')).id;
  await act('me'); await act('demo-as', `[data-v="${anna}"]`); await p.waitForTimeout(400);
  ok((await tabs()).join() === 'Главная,Задания,Дневник,Коуч', 'client tabs in new design');
  t = await txt();
  ok(t.includes('Следующая сессия') && t.includes('Нужно от вас') && t.includes('Задания'), 'client home');
  await shot('nd-3-client-home');
  await tab('coach');
  t = await txt();
  ok(t.includes('Мой коуч') && t.includes('Мои сессии'), 'client coach tab');
  await shot('nd-4-client-coach');
  await tab('progress'); ok((await txt()).includes('Большие цели'), 'client tasks tab');
  await tab('notes'); ok((await txt()).includes('Заметки') || (await txt()).includes('Дневник'), 'client diary tab');
  // switch off
  await tab('coach'); await act('nd-prof');
  await p.uncheck('[data-input="nd"]'); await p.waitForTimeout(400);
  ok((await tabs()).join() === 'Сессии,Задания,Заметки,Профиль', 'switch off: old client tabs');
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close();
})();
