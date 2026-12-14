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
  const as = async id => { while (await p.$('.ca-nav [data-act="back"]')) await back(); await act('me'); await act('demo-as', `[data-v="${id}"]`); await p.waitForTimeout(300) };
  const pnGroup = async () => p.$$eval('.ca-group', gs => { const g = gs.find(g => ((g.querySelector('.ca-gh') || {}).textContent || '').includes('из раздела')); return g ? g.textContent : null });
  const tab = async v => act('tab', `[data-v="${v}"]`);
  const groupText = async h => p.$$eval('.ca-group', (gs, h) => { const g = gs.find(g => ((g.querySelector('.ca-gh') || {}).textContent || '').startsWith(h)); return g ? g.textContent : null }, h);

  // make a client request for Anna (future session, waits for the coach)
  let a = await cli('Анна');
  const now = Date.now();
  const fut = a.sessions.filter(s => new Date(s.date) > now && s.status === 'confirmed').sort((x, y) => new Date(x.date) - new Date(y.date));
  const reqId = fut[fut.length - 1].id;
  await p.evaluate(id => { const S = JSON.parse(localStorage.getItem('coachapp-proto-v2')); S.clients.forEach(c => c.sessions.forEach(s => { if (s.id === id) { s.status = 'pending'; s.wait = 'coach'; s.by = 'client'; s.comment = 'Хочу обсудить отпуск' } })); localStorage.setItem('coachapp-proto-v2', JSON.stringify(S)) }, reqId);
  await p.reload(); await p.waitForTimeout(400);

  // COACH-127: request right under the name
  await p.click('[data-act="open-client"]:has-text("Анна")'); await p.waitForTimeout(400);
  const g0 = await p.$eval('.ca-group', g => g.textContent);
  ok(g0.includes('Просит подтвердить время') && g0.includes('Хочу обсудить отпуск'), 'request in the first block');
  const order = await p.$eval('.ca-group', g => { const h = g.innerHTML; return [h.indexOf('Анна Смирнова'), h.indexOf('Просит подтвердить'), h.indexOf('data-act="invite"')] });
  ok(order[0] < order[1] && (order[2] < 0 || order[1] < order[2]), 'order: name, request, invite ' + order);
  await shot('p10-1-request');

  // COACH-125 (v17 COACH-138: two separate blocks): planned / past
  const ghs = await p.$$eval('.ca-gh', e => e.map(x => x.textContent));
  const gi = ghs.findIndex(s => s.startsWith('Запланированные сессии')), gp = ghs.findIndex(s => s.startsWith('Прошедшие сессии'));
  ok(gi >= 0 && gp > gi, 'planned block before past block: ' + ghs.filter(s => /сесси/.test(s)).join(' | '));
  const pastCount = a.sessions.filter(s => new Date(s.date) <= now).length;
  const pastG = await p.$$eval('.ca-group', gs => { const g = gs.find(g => ((g.querySelector('.ca-gh') || {}).textContent || '').startsWith('Прошедшие сессии')); return g ? g.textContent : '' });
  ok(pastCount > 3 ? pastG.includes('Показать все' + pastCount) : true, 'past: 3 and «Показать все» (' + pastCount + ')');
  const ids = async pre => p.$$eval('.ca-group', (gs, pre) => { const g = gs.find(g => ((g.querySelector('.ca-gh') || {}).textContent || '').startsWith(pre)); return g ? [...g.querySelectorAll('[data-act="open-note"]')].map(x => x.dataset.s) : [] }, pre);
  const sd = id => new Date(a.sessions.find(s => s.id === id).date).getTime();
  const pl = (await ids('Запланированные')).map(sd), ps = (await ids('Прошедшие')).map(sd);
  ok(pl.every((v, i) => !i || pl[i - 1] <= v) && pl.every(v => v > now), 'planned: future, nearest first');
  ok(ps.length <= 3 && ps.every((v, i) => !i || ps[i - 1] >= v) && ps.every(v => v <= now), 'past: latest first, max 3');
  // COACH-126: no stats in the card
  let t = await txt();
  ok(!t.includes('Сессий проведено') && !t.includes('Неявки не считаются'), 'no stats in card');
  await shot('p10-2-card');
  // confirm the request from the card
  await p.click(`.ca-req [data-act="confirm-s"][data-s="${reqId}"]`); await p.waitForTimeout(400);
  ok(!(await p.$eval('.ca-group', g => g.textContent)).includes('Просит подтвердить'), 'request confirmed from the card');
  a = await cli('Анна'); ok(a.sessions.find(s => s.id === reqId).status === 'confirmed', 'status confirmed');
  if (pastCount > 3) { await act('open-allsess', '[data-c]'); t = await txt();
    ok(t.includes('Все сессии') && await p.$eval('[data-input="sfc"]', e => e.value) === a.id, '«Показать все» opens all sessions filtered by Anna'); await back(); }

  // stats in «Данные о клиенте»
  await act('open-about', '.ca-row'); t = await txt();
  const sg = await groupText('Статистика');
  ok(!!sg && sg.includes('За всё время') && sg.includes('Сессий проведено') && !sg.includes('Неявки'), 'stats in data page, «За всё время» under title');
  ok(await p.$eval('.ca-ghs', e => getComputedStyle(e).textTransform) === 'none', 'subtitle not uppercase');
  await shot('p10-3-about');
  await back();

  // COACH-118: «Что подготовить к сессии» only for future sessions
  await p.click(`[data-act="open-note"][data-s="${reqId}"]`); await p.waitForTimeout(350);
  t = await txt();
  ok(t.includes('Что подготовить к сессии') && !t.includes('Комментарий для клиента'), 'future session: «Что подготовить к сессии»');
  ok(t.includes('Клиент написал') && !t.includes('Комментарий клиента'), 'client comment titled «Клиент написал»');
  await p.fill('[data-input="sccomment"]', 'Список вопросов про отпуск'); await p.waitForTimeout(900);
  await shot('p10-4-future-sess');
  await back();
  const pastS = a.sessions.filter(s => new Date(s.date) <= now).sort((x, y) => new Date(y.date) - new Date(x.date))[0];
  await p.click(`[data-act="open-note"][data-s="${pastS.id}"]`); await p.waitForTimeout(350);
  t = await txt();
  ok(!t.includes('Что подготовить к сессии') && !(await p.$('[data-input="sccomment"]')), 'past session: no such field');
  await back();

  // COACH-128 (seed): Anna's shared note from «Заметки» in the coach's session card
  const seedN = (await st()).notes.find(n => n.by === 'client' && n.sentAt);
  await p.click(`[data-act="open-note"][data-s="${seedN.sid}"]`).catch(async () => { await act('open-allsess', '[data-c]'); await p.click(`[data-act="open-note"][data-s="${seedN.sid}"]`) });
  await p.waitForTimeout(350);
  let pg = await pnGroup();
  ok(!!pg && pg.includes('Три фразы') && pg.includes('Дайте подумать'), 'coach sees shared note in session card');
  await p.click('[data-act="rx-open"][data-k^="pn-"]'); await p.waitForTimeout(250);
  await p.click('.ca-rxpick [data-act="rx"][data-e="❤️"], .ca-rxpick [data-act="rx"]:not(.on)'); await p.waitForTimeout(350);
  ok(((await st()).notes.find(n => n.id === seedN.id).rx || []).length === 2, 'coach reaction saved on client note');
  await shot('p10-5-coach-pn');

  // «Показать все» for a client with more than 3 past sessions
  await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('coachapp-proto-v2')), c = S.clients.find(x => x.name.startsWith('Игорь'));
    for (let i = 1; i <= 3; i++) c.sessions.push({ id: 'xp' + i, date: new Date(Date.now() - (40 + i * 7) * 864e5).toISOString(), dur: 60, status: 'confirmed', note: '', by: 'coach', comment: '', ccomment: '' });
    localStorage.setItem('coachapp-proto-v2', JSON.stringify(S)) });
  while (await p.$('.ca-nav [data-act="back"]')) await back();
  await p.reload(); await p.waitForTimeout(400);
  const many = (await st()).clients.find(c => c.sessions.filter(s => new Date(s.date) <= now).length > 3);
  if (many) {
    while (await p.$('.ca-nav [data-act="back"]')) await back();
    await act('open-allcl');
    await p.click(`[data-act="open-client"][data-c="${many.id}"]`); await p.waitForTimeout(350);
    const np = many.sessions.filter(s => new Date(s.date) <= now).length;
    ok((await p.$$eval('.ca-group', gs => (gs.find(g => ((g.querySelector('.ca-gh') || {}).textContent || '').startsWith('Прошедшие сессии')) || {}).textContent || '')).includes('Показать все' + np), many.name + ': «Показать все (' + np + ')»');
    await act('open-allsess', '[data-c]');
    ok(await p.$eval('[data-input="sfc"]', e => e.value) === many.id && (await txt()).includes('Все сессии'), 'opens «Все сессии» filtered by the client');
    await shot('p10-9-allsess');
  } else ok(false, 'no client with > 3 past sessions in demo');

  // client side
  const annaId = a.id;
  await as(annaId);
  // COACH-117: client changes goal status
  await tab('progress');
  await p.click('[data-act="open-goal"][data-g="g-a2"]'); await p.waitForTimeout(350);
  ok(!!(await p.$('[data-act="gstatus"]')), 'client sees status switch');
  await p.click('[data-act="gstatus"][data-v="paused"]'); await p.waitForTimeout(400);
  let g = (await cli('Анна')).goals.find(x => x.id === 'g-a2');
  ok(g.status === 'paused' && g.statusBy === 'client' && !!g.statusAt, 'client paused goal');
  await shot('p10-6-client-goal');
  await back();
  // COACH-118 client side: prep text on the future session
  await tab('home');
  await p.click(`[data-act="open-csess"][data-s="${reqId}"]`); await p.waitForTimeout(350);
  t = await txt();
  ok(t.includes('Что подготовить к сессии') && t.includes('Список вопросов про отпуск') && !t.includes('Комментарий коуча'), 'client sees «Что подготовить к сессии»');
  await back();

  // COACH-128: new note in «Заметки», bind to a session, share
  await tab('notes');
  await act('new-fnote');
  t = await txt(); ok(!t.includes('Поделиться с коучем'), 'free note: no share block');
  ok(t.includes('привяжите её к сессии'), 'hint to bind to a session');
  await p.selectOption('[data-input="fsid"]', pastS.id); await p.waitForTimeout(350);
  ok(!!(await p.$('[data-act="share-fn"][disabled]')), 'share disabled while empty');
  await p.fill('[data-input="ftitle"]', 'Вопрос коучу'); await p.fill('[data-input="ftext"]', 'Как не соглашаться сразу?'); await p.waitForTimeout(900);
  ok(!(await p.$('[data-act="share-fn"][disabled]')), 'share enabled after typing');
  await act('share-fn');
  let nn = (await st()).notes.find(n => n.title === 'Вопрос коучу');
  ok(!!nn.sentAt && nn.shText === 'Как не соглашаться сразу?' && nn.shTitle === 'Вопрос коучу', 'note shared');
  await p.fill('[data-input="ftext"]', 'Как не соглашаться сразу? И как просить время?'); await p.waitForTimeout(900);
  t = await txt(); ok(t.includes('Отправить изменения') && t.includes('Есть правки'), 'edit after share shows «Отправить изменения»');
  nn = (await st()).notes.find(n => n.title === 'Вопрос коучу');
  ok(nn.shText === 'Как не соглашаться сразу?', 'shared copy unchanged until resend');
  await shot('p10-7-client-share');
  await back();
  t = await txt(); ok(t.includes('Вопрос коучу') && /отправлено/.test(t), 'notes list: marked as sent');

  // back to coach: sees old copy, feed events
  await as('coach');
  await act('open-feed'); t = await txt();
  ok(t.includes('Цель отложена: «Вернуть баланс'), 'feed: client paused goal');
  ok((t.match(/Заметка к сессии/g) || []).length >= 1, 'feed: note to session');
  await p.click('[data-act="ev-open"]:has-text("Цель отложена")'); await p.waitForTimeout(350);
  t = await txt(); ok(t.includes('сменил(а) статус'), 'coach goal view: who changed status');
  await back(); await back();
  await tab('notes'); t = await txt();
  ok(t.includes('Вопрос коучу') && t.includes('от клиента'), 'coach notes tab: client note');
  await p.click('.ca-nrow:has-text("Вопрос коучу")'); await p.waitForTimeout(350);
  pg = await pnGroup();
  ok(!!pg && pg.includes('Как не соглашаться сразу?') && !pg.includes('просить время'), 'coach sees the shared copy, not the draft');
  await shot('p10-8-coach-note');

  // client unbinds → revoked
  await as(annaId); await tab('notes');
  await p.click('.ca-nrow:has-text("Вопрос коучу")'); await p.waitForTimeout(350);
  await p.selectOption('[data-input="fsid"]', ''); await p.waitForTimeout(400);
  nn = (await st()).notes.find(n => n.title === 'Вопрос коучу');
  ok(!nn.sentAt && !nn.shText, 'unbinding revokes the share');
  // revoke via sheet on the seed note
  await back();
  await p.click(`.ca-nrow:has-text("Три фразы")`); await p.waitForTimeout(350);
  await act('revoke-fn'); await act('confirm-revoke');
  ok(!(await st()).notes.find(n => n.id === seedN.id).sentAt, 'revoke from the note');
  await as('coach'); await tab('notes'); t = await txt();
  ok(!t.includes('Вопрос коучу') && !t.includes('Три фразы'), 'coach no longer sees revoked notes');

  ok(errs.length === 0, 'no JS errors ' + errs.join(' | '));
  await b.close();
})();
