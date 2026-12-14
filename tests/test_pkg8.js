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
  const bell = async () => p.evaluate(() => { const x = document.querySelector('.ca-bell .ca-bdot'); return x ? +x.textContent : 0 });
  const as = async id => { await act('me'); await act('demo-as', `[data-v="${id}"]`); await p.waitForTimeout(300) };
  const groupText = async h => p.$$eval('.ca-group', (gs, h) => { const g = gs.find(g => (g.querySelector('.ca-gh') || {}).textContent === h); return g ? g.textContent : null }, h);

  // coach: counters
  let n = await bell();
  ok(n >= 5, 'coach bell count ' + n);
  ok(await p.$eval('.ca-tab[data-v="clients"] .ca-badge', e => +e.textContent) === n, 'tab badge = bell');
  ok(await p.$$eval('.ca-cnt', e => e.length) >= 1, 'client row has red count');
  let t = await groupText('Пора записать снова');
  ok(t && t.includes('Мария Ким') && t.includes('Дмитрий Орлов'), 'rebook block: Maria and Dmitry');
  ok(t.includes('как часто встречаетесь') && t.includes('Предложить'), 'rebook: ask for Maria, propose for Dmitry');
  await shot('p8-1-coach-home');

  // feed
  await act('open-feed'); t = await txt();
  ['Просит запись', 'Новое задание: «Прогуляться', 'Заметка к сессии', 'Заполнена анкета', 'Комментарий к заданию', 'Самооценка по цели'].forEach(x => ok(t.includes(x), 'coach feed: ' + x));
  ok((await groupText('Ждут ответа') || '').includes('Игорь'), 'feed: request waits answer');
  await shot('p8-2-coach-feed');
  await back();
  ok(await bell() === 1, 'after feed only the request is counted: ' + await bell());
  ok(await p.$$eval('.ca-cnt', e => e.length) === 0, 'row counts cleared');

  // open event -> task with marker, then client card markers
  await act('open-feed');
  await p.click('[data-act="ev-open"]:has-text("Прогуляться")'); await p.waitForTimeout(400);
  t = await txt(); ok(t.includes('Прогуляться час без телефона') && await p.$('.ca-nav [data-act="back"]'), 'event opens the task: ' + t.slice(0, 80));
  await back(); t = await txt(); ok(t.includes('Анна'), 'back goes to client card');
  await back(); await back();

  // periodicity + propose
  const maria = await cli('Мария');
  await act('every-set', `[data-c="${maria.id}"][data-v="7"]`);
  t = await groupText('Пора записать снова'); ok(t.includes('Мария Ким') && (t.match(/Предложить/g) || []).length === 2, 'Maria now has a proposal button');
  await act('propose-next', `[data-c="${maria.id}"]`);
  let m2 = await cli('Мария'); let pr = m2.sessions.find(s => s.status === 'pending');
  ok(m2.every === 7 && pr && pr.wait === 'client' && pr.by === 'coach', 'proposal created for Maria');
  t = await groupText('Пора записать снова'); ok(!t || !t.includes('Мария'), 'Maria left rebook block');
  // periodicity in client card
  const anna = await cli('Анна');
  await act('open-client', `[data-c="${anna.id}"]`); t = await txt(); ok(t.includes('Частота встреч') && t.includes('Раз в неделю'), 'card shows frequency');
  await act('every-menu'); await act('every-set', '[data-v="14"]'); ok((await cli('Анна')).every === 14, 'frequency changed from card');
  const soon = (await cli('Анна')).sessions.find(s => s.status === 'confirmed' && new Date(s.date) - Date.now() < 30 * 36e5 && new Date(s.date) > Date.now());
  await act('open-note', `[data-s="${soon.id}"]`); t = await txt(); ok(t.includes('пока не подтвердил'), 'coach sees visit not confirmed yet');
  await back(); await back();

  // client Anna
  await as(anna.id); await p.waitForTimeout(300);
  n = await bell(); ok(n >= 5, 'client bell ' + n);
  ok(await p.$eval('.ca-tab[data-v="home"] .ca-badge', e => +e.textContent) === n, 'client home tab badge');
  t = await txt(); ok(t.includes('Подтвердите, что придёте') && (t.includes('Бесплатно отменить') || t.includes('меньше суток')), 'visit reminder card');
  ok(await p.$$eval('.ca-new', e => e.length) >= 2, 'new markers on home');
  await shot('p8-3-client-home');
  await act('open-feed'); t = await txt();
  ['Предлагает запись', 'Заметка к сессии', 'Новое задание', '🎉 за задание', 'Запись подтверждена'].forEach(x => ok(t.includes(x), 'client feed: ' + x));
  await shot('p8-4-client-feed');
  await back();
  await act('visit-ok'); let a2 = await cli('Анна'); ok(a2.sessions.find(s => s.id === soon.id).visit, 'visit saved');
  t = await txt(); ok(!t.includes('Подтвердите, что придёте') && t.includes('вы подтвердили визит'), 'card gone, row says confirmed');
  // client adds own task
  await act('tab', '[data-v="progress"]'); await act('new-task'); await p.fill('#sh-tt', 'Новое от клиента'); await act('sheet-ok');

  // coach sees it
  await as('coach'); await act('open-feed'); t = await txt();
  ok(t.includes('Подтверждён визит') && t.includes('Новое задание: «Новое от клиента»'), 'coach feed gets client actions');
  await back();
  t = await txt(); ok(t.includes('Придёт'), 'upcoming shows visit tag');

  // client Maria gets the proposal; Dmitry gets rebook card
  await as(maria.id); await act('open-feed'); t = await txt(); ok((await groupText('Ждут ответа') || '').includes('Коуч предлагает время'), 'Maria feed: proposal waits answer'); await back();
  const dima = await cli('Дмитрий');
  await as(dima.id); await act('tab', '[data-v="home"]'); t = await txt(); ok(t.includes('Запишитесь на следующую встречу') && t.includes('раз в 2 недели'), 'Dmitry sees next-booking card');
  await shot('p8-5-client-next');
  await p.click('.ca-mini.pri[data-act="book"]'); await p.waitForTimeout(300); await act('confirm-book');
  let d2 = await cli('Дмитрий'); ok(d2.sessions.some(s => s.status === 'pending' && s.by === 'client'), 'Dmitry booked from card');
  t = await txt(); ok(!t.includes('Запишитесь на следующую встречу'), 'next card gone after booking');
  await as('coach'); await act('open-feed'); t = await txt(); ok(t.includes('Дмитрий Орлов') && t.includes('Просит запись'), 'coach sees Dmitry request'); await back();

  // reset clears feed
  await act('tab', '[data-v="settings"]'); await act('reset'); await act('confirm-reset'); await act('tab', '[data-v="clients"]');
  ok(await bell() >= 5, 'after reset seeded feed is back');
  ok(errs.length === 0, 'no errors ' + errs.join(' | '));
  await b.close();
})();
