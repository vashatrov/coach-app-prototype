// Package 13 (v17): client card sessions in two blocks, booking request as a full card, many «Пора записать снова».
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
  const shot = async n => p.screenshot({ path: SHOT + n + '.png', fullPage: false });
  const back = async () => { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350) };
  const home = async () => { while (await p.$('.ca-nav [data-act="back"]')) await back() };
  const as = async id => { await home(); await act('me'); await act('demo-as', `[data-v="${id}"]`); await p.waitForTimeout(300) };
  const tab = async v => act('tab', `[data-v="${v}"]`);
  const gh = async () => p.$$eval('.ca-gh', e => e.map(x => x.textContent));
  const groupText = async h => p.$$eval('.ca-group', (gs, h) => { const g = gs.find(g => ((g.querySelector('.ca-gh') || {}).textContent || '').startsWith(h)); return g ? g.textContent : null }, h);
  const now = Date.now();
  await tab('settings'); ok(/v1[7-9]|v2\d/.test(await txt()), 'version shown'); await tab('clients');
  let anna = await cli('Анна');
  const fut = anna.sessions.filter(s => new Date(s.date) > now && s.status === 'confirmed').sort((x, y) => new Date(x.date) - new Date(y.date));
  await p.evaluate(id => { const S = JSON.parse(localStorage.getItem('coachapp-proto-v2')); S.clients.forEach(c => c.sessions.forEach(s => { if (s.id === id) { s.status = 'pending'; s.wait = 'coach'; s.by = 'client'; s.comment = 'Хочу обсудить отпуск'; s.movedFrom = new Date(new Date(s.date).getTime() - 864e5).toISOString() } })); localStorage.setItem('coachapp-proto-v2', JSON.stringify(S)) }, fut[fut.length - 1].id);
  await p.reload(); await p.waitForTimeout(400);
  anna = await cli('Анна');
  const req = anna.sessions.find(s => s.id === fut[fut.length - 1].id);

  // ---- COACH-139: request opens a full card (from home)
  ok(!!(await p.$(`[data-act="open-req"][data-s="${req.id}"]`)), 'home request row is tappable');
  await shot('p13-0-home-request');
  await act('open-req', `[data-s="${req.id}"]`);
  let t = await txt();
  ok((await p.textContent('.ca-nav')).includes('Запрос на запись'), 'title «Запрос на запись»');
  ok(t.includes('просит перенести сессию') && t.includes('Было: '), 'reschedule request text');
  ok(!!(await p.$(`[data-act="confirm-s"][data-s="${req.id}"]`)) && !!(await p.$(`[data-act="decline-s"][data-s="${req.id}"]`)), 'confirm/decline buttons in the card');
  ok(t.includes('Заметки для себя') && t.includes('Заметки для клиента'), 'notes fields in the request card');
  if (req.comment) ok(t.includes('Клиент написал') && t.includes(req.comment), 'client comment shown');
  const btnTop = await p.$eval(`[data-act="confirm-s"][data-s="${req.id}"]`, e => e.getBoundingClientRect().top);
  const noteTop = await p.$eval('[data-input="note"]', e => e.getBoundingClientRect().top);
  ok(btnTop < noteTop, 'buttons above notes');
  // header opens the client card when we did not come from it
  ok(!!(await p.$(`button[data-act="open-client"][data-c="${anna.id}"]`)), 'header opens client card');
  await p.fill('[data-input="note"]', 'Спросить про отпуск'); await p.waitForTimeout(700);
  await p.evaluate(() => { document.activeElement.blur(); document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0 }) }); await p.waitForTimeout(200);
  await shot('p13-1-request-card');
  await act('open-client', `[data-c="${anna.id}"]`);
  ok((await p.$eval('.ca-group', g => g.textContent)).includes('Просит подтвердить'), 'client card opened from the request');
  // from client card: request row opens card, header is not a link back
  await p.click(`.ca-req [data-act="open-req"][data-s="${req.id}"]`); await p.waitForTimeout(350);
  ok(!(await p.$(`button[data-act="open-client"][data-c="${anna.id}"]`)), 'header not a link when opened from the client card');
  ok(await p.$eval('[data-input="note"]', e => e.value) === 'Спросить про отпуск', 'note saved on the request');
  await act('confirm-s', `[data-s="${req.id}"]`);
  t = await txt();
  ok((await p.textContent('.ca-nav')).includes('Сессия') && !t.includes('просит подтвердить'), 'after confirm: plain session card');
  ok((await cli('Анна')).sessions.find(s => s.id === req.id).status === 'confirmed', 'request confirmed');
  await back();

  // ---- COACH-138: two separate blocks in the client card
  const h = await gh();
  const gi = h.findIndex(s => s.startsWith('Запланированные сессии')), gp = h.findIndex(s => s.startsWith('Прошедшие сессии'));
  ok(gi >= 0 && gp === gi + 1, 'two blocks: ' + h.filter(s => /сесси/.test(s)).join(' | '));
  ok(!h.includes('Сессии'), 'old single «Сессии» block gone');
  const fg = await groupText('Запланированные сессии'), pg = await groupText('Прошедшие сессии');
  ok(fg.includes('Добавить сессию') && fg.includes('Частота встреч'), 'planned block: add + frequency');
  ok(!pg.includes('Добавить сессию'), 'past block without add');
  const a2 = await cli('Анна'); const np = a2.sessions.filter(s => new Date(s.date) <= now).length;
  ok(np <= 3 || pg.includes('Показать все' + np), 'past block «Показать все» ' + np);
  await p.evaluate(() => { const g = [...document.querySelectorAll('.ca-gh')].find(x => x.textContent.startsWith('Запланированные сессии')); g.scrollIntoView() }); await p.waitForTimeout(200);
  await shot('p13-2-card-sessions');

  // ---- COACH-140: many clients to rebook
  await home();
  const s0 = await st();
  // every client with a session in the last 14 days: drop future sessions → «Пора записать снова»
  s0.clients.forEach(c => { c.sessions = c.sessions.filter(s => new Date(s.date) <= now); if (c.every === 0) c.every = 7 });
  await p.evaluate(s => localStorage.setItem('coachapp-proto-v2', JSON.stringify(s)), s0); await p.reload(); await p.waitForTimeout(500);
  const due = +(await p.$eval('[data-act="open-rebook"] .ca-val', e => e.textContent).catch(() => 0));
  ok(due > 3, 'demo now has ' + due + ' clients to rebook');
  let g = await groupText('Пора записать снова');
  ok(g && (g.match(/Позже/g) || []).length === 3, 'home shows 3 rows');
  ok(g.includes('Показать всех' + due), '«Показать всех» with count');
  await shot('p13-3-home-rebook');
  await act('open-rebook');
  ok((await p.textContent('.ca-nav')).includes('Пора записать снова · ' + due), 'screen title with count');
  const rows = await p.$$eval('.ca-btns2, .ca-btns4', e => e.length);
  ok(rows === due, 'screen lists all ' + due);
  const s1 = await st(); const cids = await p.$$eval('.ca-group [data-act="open-client"]', e => e.map(x => x.dataset.c));
  const order = cids.map(id => Math.max(...s1.clients.find(c => c.id === id).sessions.filter(s => new Date(s.date) <= now && s.status === 'confirmed').map(s => new Date(s.date).getTime())));
  ok(order.every((v, i) => !i || order[i - 1] <= v), 'longest waiting first');
  await shot('p13-4-rebook-screen');
  // «Позже» on the screen removes a client, list stays
  await p.click('[data-act="cnb-hide"]'); await p.waitForTimeout(400);
  ok((await p.textContent('.ca-nav')).includes('Пора записать снова · ' + (due - 1)), '«Позже» removes one, stays on screen');
  // propose from the screen
  const pb = await p.$('[data-act="propose-next"]');
  if (pb) { await pb.click(); await p.waitForTimeout(400); ok((await p.$$eval('.ca-btns2, .ca-btns4', e => e.length)) === due - 2, 'propose removes the client from the list') }
  await back();
  g = await groupText('Пора записать снова');
  ok(!g || (g.match(/Позже/g) || []).length <= 3, 'home still max 3');

  ok(!errs.length, 'no errors ' + errs.join(' | '));
  await b.close();
})();
