// Package 16 (v20): client sections «Сессии» (with booking inside, COACH-149/150) and «Задачи» (COACH-151),
// goal achieved with a check (COACH-152), «что помогло, что мешало» (COACH-153), client archives goals (COACH-154).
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
  const title = async () => p.evaluate(() => (document.querySelector('.ca-nav-t') || {}).textContent || '');
  const large = async () => p.evaluate(() => (document.querySelector('.ca-large') || {}).textContent || '');
  const st = async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')));
  const cli = async n => (await st()).clients.find(c => c.name.startsWith(n));
  const goal = async (n, g) => (await cli(n)).goals.find(x => x.id === g);
  const shot = async n => p.screenshot({ path: SHOT + n + '.png' });
  const back = async () => { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350) };
  const as = async id => { while (await p.$('.ca-nav [data-act="back"]')) await back(); await act('me'); await act('demo-as', `[data-v="${id}"]`); await p.waitForTimeout(300) };
  const tab = async v => act('tab', `[data-v="${v}"]`);
  const groupText = async h => p.$$eval('.ca-group', (gs, h) => { const g = gs.find(g => ((g.querySelector('.ca-gh') || {}).textContent || '').startsWith(h)); return g ? g.textContent : null }, h);
  const tabs = async () => p.$$eval('.ca-tab', e => e.map(x => x.dataset.v + ':' + x.querySelector('span').textContent + (x.classList.contains('on') ? '*' : '')));

  const anna = await cli('Анна');
  await as(anna.id); await tab('home');
  // ---- COACH-149/150: «Сессии», booking inside
  ok(JSON.stringify(await tabs()) === JSON.stringify(['home:Сессии*', 'progress:Задачи', 'notes:Заметки', 'settings:Профиль']), 'client tabs: ' + (await tabs()).join(', '));
  ok(await large() === 'Сессии', 'sessions screen title');
  let t = await txt();
  ok(t.includes('Записаться на сессию') && t.includes('Мои записи') && t.includes('Прошедшие сессии'), 'sessions screen: booking button, upcoming, past');
  ok(!(await groupText('Задачи')), 'no task block on «Сессии»');
  await shot('p16-1-sessions');
  await act('open-booking');
  ok(await title() === 'Запись на сессию' && !!(await p.$('.ca-nav [data-act="back"]')), 'booking opens as a screen with «Назад»');
  ok((await tabs())[0].endsWith('*'), 'tab «Сессии» stays highlighted');
  await shot('p16-2-booking');
  await back(); ok(await large() === 'Сессии', 'back to «Сессии»');
  await act('open-booking');
  const n0 = (await cli('Анна')).sessions.length;
  await p.click('.ca-chip[data-act="book"]'); await p.waitForTimeout(300); await act('confirm-book');
  ok((await cli('Анна')).sessions.length === n0 + 1 && await large() === 'Сессии', 'booked, back on «Сессии»');
  // reschedule opens the same screen
  const fut = (await cli('Анна')).sessions.filter(s => s.status === 'confirmed' && new Date(s.date) > Date.now())[0];
  await act('open-csess', `[data-s="${fut.id}"]`); await act('open-chg', `[data-s="${fut.id}"]`); await act('resched', `[data-s="${fut.id}"]`);
  ok(await title() === 'Перенос' && (await txt()).includes('Перенос записи'), 'reschedule screen');
  await back(); await back(); await back(); ok(await large() === 'Сессии', 'back from reschedule');
  await act('open-booking'); ok(await title() === 'Запись на сессию', 'reschedule mode cleared after back');
  await back();
  // old links still work
  await p.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'tab'; b.dataset.v = 'booking'; document.querySelector('#ca-app main').appendChild(b); b.click() }); await p.waitForTimeout(350);
  ok(await title() === 'Запись на сессию', 'old «tab booking» opens the booking screen'); await back();

  // ---- COACH-151: «Задачи»
  await tab('progress');
  ok(await large() === 'Задачи', 'tasks tab title');
  t = await txt();
  ok(t.includes('Большие цели') && t.includes('Уверенно вести переговоры') && t.includes('Подготовить вопрос'), 'goals → tasks tree inside «Задачи»');
  ok(await p.$('[data-act="new-task"]') && t.includes('Все задачи'), 'own task button and «Все задачи»');
  await shot('p16-3-tasks');

  // ---- COACH-152/153: check and summary
  ok(!!(await p.$('[data-act="goal-done"][data-g="g-a2"]')), 'goal row has a check');
  await act('goal-done', '[data-g="g-a2"]');
  let g = await goal('Анна', 'g-a2');
  ok(g.status === 'done' && g.statusBy === 'client' && g.doneAt, 'check marks the goal achieved');
  ok(await p.$('#sh-refl') && (await txt()).includes('Что помогло, что мешало'), 'summary sheet opens');
  ok((await p.$eval('#sh-refl', e => e.placeholder)).includes('Что помогло'), 'summary hint');
  await shot('p16-4-refl-sheet');
  await p.fill('#sh-refl', 'Помогло: прогулки без телефона. Мешало: работа по вечерам.'); await act('sheet-ok');
  g = await goal('Анна', 'g-a2');
  ok(g.refl.startsWith('Помогло') && g.reflAt, 'summary saved');
  t = await groupText('Достигнутые цели');
  ok(t && t.includes('Вернуть баланс'), 'goal moved to «Достигнутые цели»');
  ok(await p.$eval('.ca-goal.is-done .ca-done', e => e.textContent.includes('Вернуть баланс')), 'achieved goal struck through');
  await shot('p16-5-done');
  // goal page: switch and summary field
  await act('open-goal', '[data-g="g-a2"]');
  ok(await p.$eval('[data-input="gdone"]', e => e.checked), 'goal page: «Цель достигнута» switch on');
  ok(!(await p.$('.ca-seg [data-act="gstatus"]')), 'no status tabs any more');
  ok((await p.$eval('[data-input="grefl"]', e => e.value)).startsWith('Помогло'), 'summary editable on goal page');
  await p.fill('[data-input="grefl"]', 'Помогло: прогулки. Мешало: вечерняя работа. Дальше: спорт.'); await p.waitForTimeout(900);
  ok((await goal('Анна', 'g-a2')).refl.includes('Дальше'), 'summary autosaved');
  await shot('p16-6-goal-page');
  await back();
  // «Потом» skips the summary
  await act('goal-done', '[data-g="g-a1"]');
  await act('refl-later');
  g = await goal('Анна', 'g-a1');
  ok(g.status === 'done' && !g.refl && !(await p.$('#sh-refl')), '«Потом» closes without summary');
  await act('goal-done', '[data-g="g-a1"]');
  ok((await goal('Анна', 'g-a1')).status === 'active', 'second tap: goal back in work');
  // paused goal: «Вернуть в работу»
  await act('open-goal', '[data-g="g-a3"]');
  ok((await txt()).includes('Вернуть в работу'), 'paused goal: «Вернуть в работу»');

  // ---- COACH-154: archive
  ok((await txt()).includes('Удалить цель'), 'client sees «Удалить цель»');
  await act('arch-goal');
  ok((await txt()).includes('уйдёт в архив'), 'confirm sheet explains the archive');
  await act('confirm-archgoal');
  g = await goal('Анна', 'g-a3');
  ok(g.arch && g.archBy === 'client' && await large() === 'Задачи', 'goal archived, back on «Задачи»');
  ok(!!(await p.$('.ca-toast [data-act="unarch-goal"]')), 'toast with «Вернуть»');
  await p.click('.ca-toast [data-act="unarch-goal"]'); await p.waitForTimeout(350);
  ok(!(await goal('Анна', 'g-a3')).arch, 'undo from toast');
  await act('open-goal', '[data-g="g-a3"]'); await act('arch-goal'); await act('confirm-archgoal');
  await p.waitForTimeout(5200);
  t = await txt();
  ok(!t.includes('Пробежать полумарафон') && t.includes('Архив целей'), 'archived goal hidden, archive row shown');
  await act('open-garch');
  ok(await title() === 'Архив целей' && (await txt()).includes('Пробежать полумарафон'), 'archive screen');
  await shot('p16-7-archive');
  await act('unarch-goal', '[data-g="g-a3"]');
  ok(!(await goal('Анна', 'g-a3')).arch && (await txt()).includes('Архив пуст'), 'restored from archive');
  await back();
  await act('open-goal', '[data-g="g-a3"]'); await act('arch-goal'); await act('confirm-archgoal');
  // task of an archived goal: in «без большой цели», goal select keeps it
  const a2 = await cli('Анна');
  await act('new-task', `[data-c="${a2.id}"]`); await p.fill('#sh-tt', 'Задание к цели'); await p.selectOption('#sh-goal', 'g-a1'); await act('sheet-ok');

  // ---- coach side
  await as('coach');
  await act('open-feed'); t = await txt();
  ok(t.includes('Цель достигнута: «Вернуть баланс'), 'coach feed: goal achieved');
  ok(t.includes('Цель убрана в архив: «Пробежать полумарафон»'), 'coach feed: goal archived');
  await back();
  await act('open-client', `[data-c="${anna.id}"]`);
  t = await groupText('Большие цели');
  ok(t.includes('Архив целей') && !t.includes('Пробежать полумарафон'), 'coach card: archive row');
  await act('open-goal', '[data-g="g-a2"]');
  t = await groupText('Что помогло, что мешало');
  ok(t && t.includes('Дальше: спорт') && !(await p.$('[data-input="grefl"]')), 'coach reads the summary');
  await shot('p16-8-coach-goal');
  await p.click('[data-input="gdone"]'); await p.waitForTimeout(400);
  ok((await goal('Анна', 'g-a2')).status === 'active', 'coach unchecks via switch');
  await p.click('[data-input="gdone"]'); await p.waitForTimeout(400);
  ok((await goal('Анна', 'g-a2')).status === 'done' && !(await p.$('#sh-refl')), 'coach checks: no summary sheet for the coach');
  await back();
  await act('open-garch', `[data-c="${anna.id}"]`);
  ok((await txt()).includes('Пробежать полумарафон') && (await txt()).includes('убрал клиент'), 'coach archive screen');
  await act('unarch-goal', '[data-g="g-a3"]');
  g = await goal('Анна', 'g-a3'); ok(!g.arch && g.archBy === 'coach', 'coach restores');
  await back(); await back();
  // client feed
  await as(anna.id);
  await act('open-feed'); t = await txt();
  ok(t.includes('Цель возвращена из архива: «Пробежать полумарафон»'), 'client feed: goal restored by the coach');
  await back();
  // summary edit alone → coach event
  await tab('progress'); await act('open-goal', '[data-g="g-a2"]');
  await p.fill('[data-input="grefl"]', 'Новые итоги'); await p.waitForTimeout(900);
  await as('coach'); await act('open-feed');
  ok((await txt()).includes('Итоги по цели «Вернуть баланс'), 'coach feed: summary');
  await back();
  await tab('settings'); ok(/v\d+/.test(await txt()), 'version shown');

  ok(!errs.length, 'no errors ' + errs.join(' | '));
  await b.close();
})();
