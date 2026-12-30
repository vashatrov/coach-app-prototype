// Package 12 (v16): tasks, steps, progress. Demo mode, phone-sized, touch for the rating stars.
const { chromium, devices } = require('playwright');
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
  const tab = async v => act('tab', `[data-v="${v}"]`);
  const anna = await cli('Анна'), annaId = anna.id;
  // ---- COACH-130: rebook buttons on one line (coach home). Make Анна need a rebook: no future sessions.
  await as(annaId); await as('coach'); await tab('settings'); ok(/v\d+/.test(await txt()), 'version shown'); await tab('clients');
  let rb = await p.$$eval('.ca-btns4 .ca-mini', e => e.map(x => { const r = x.getBoundingClientRect(); return [Math.round(r.top), x.scrollWidth <= x.clientWidth + 1] }));
  if (rb.length) {
    ok(rb.length === 4 && new Set(rb.map(x => x[0])).size === 1, 'rebook: 4 buttons in one line ' + JSON.stringify(rb));
    ok(rb.every(x => x[1]), 'rebook: button text fits');
  } else console.log('skip rebook (no «как часто» row in demo)');
  for (const w of [320, 375]) {
    await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(200);
    const r2 = await p.$$eval('.ca-btns4 .ca-mini', e => e.map(x => [Math.round(x.getBoundingClientRect().top), x.scrollWidth <= x.clientWidth + 1]));
    if (r2.length) ok(new Set(r2.map(x => x[0])).size === 1 && r2.every(x => x[1]), 'rebook one line at ' + w + 'px');
  }
  await p.setViewportSize({ width: 390, height: 844 }); await shot('p12-1-coach-home');

  // ---- coach: client card task rows (COACH-134, 136, 131, 135)
  await act('open-client', `[data-c="${annaId}"]`);
  let t = await txt();
  ok(!t.includes('Сам(а)') && !t.includes('Моё'), 'no «Сам(а)»/«Моё»');
  ok(t.includes('от коуча'), 'label «от коуча»');
  const gt = await p.$$eval('.ca-gtag', e => e.map(x => [x.textContent, getComputedStyle(x).color]));
  ok(gt.length && gt.every(x => x[0].length > 3), 'goal label ' + (gt[0] || [])[0]);
  ok(gt.length && gt[0][1] !== (await p.evaluate(() => getComputedStyle(document.querySelector('.ca-accent')).color)), 'goal line not accent colour');
  ok((await p.$$eval('.ca-steph', e => e.map(x => x.textContent)))[0].startsWith('Шаги · '), 'steps header «Шаги · x из y»');
  const sp = await p.$$eval('.ca-group', gs => { const g = gs.find(g => (g.querySelector('.ca-gh') || {}).textContent === 'Задачи'); return g ? [...g.querySelectorAll('.ca-sprog')].map(x => x.textContent) : [] });
  ok(sp.length >= 1 && sp.every(x => /Выполнено \d+ из \d+|Все задачи выполнены/.test(x)), 'progress after each session group ' + JSON.stringify(sp));
  ok(!(await p.$('.ca-group .ca-prog')), 'old overall bar gone');
  await shot('p12-2-coach-card');

  // ---- client: own task label, steps, all-steps animation (COACH-133)
  await as(annaId); await tab('progress');
  await act('new-task', `[data-c="${annaId}"]`);
  await p.fill('#sh-tt', 'Моя проверка'); await act('sheet-ok');
  await p.evaluate(() => { const x = document.querySelector('[data-act="gt-all"][data-v="1"]'); if (x) x.click() }); await p.waitForTimeout(200); t = await txt();
  ok(/добавили вы/i.test(t), 'own task «добавили вы»');
  // task with steps: tick remaining steps from home list
  let a = await cli('Анна'); const ts = a.tasks.find(x => (x.steps || []).length && !x.done);
  for (const s of ts.steps.filter(x => !x.done)) {
    await p.click(`[data-act="step-tog"][data-t="${ts.id}"][data-i="${s.id}"]`); await p.waitForTimeout(60);
  }
  const sparks = await p.$$eval('.ca-spark', e => e.length);
  await p.waitForTimeout(300);
  a = await cli('Анна');
  // v69 (COACH-194): the app asks instead of closing the task by itself
  ok(!a.tasks.find(x => x.id === ts.id).done && (await txt()).includes('Все шаги готовы'), 'all steps → a question, the task is still open');
  await p.click('[data-act="taskq-yes"]'); await p.waitForTimeout(300); a = await cli('Анна');
  ok(a.tasks.find(x => x.id === ts.id).done, 'confirmed → task done');
  ok(sparks >= 18, 'success sparks on last step, ' + sparks);
  await shot('p12-3-steps-done');
  // all tasks of a session → celebration
  await p.waitForTimeout(1600);
  a = await cli('Анна');
  const sid = a.tasks.find(x => x.id === ts.id).sid;
  const rest = a.tasks.filter(x => x.sid === sid && !x.done);
  const openAll = () => p.evaluate(() => { const x = document.querySelector('[data-act="gt-all"][data-v="1"]'); if (x) x.click() });
  for (const r of rest) { await openAll(); await p.waitForTimeout(100); await p.click(`[data-act="toggle"][data-act="toggle"][data-t="${r.id}"]`); await p.waitForTimeout(150); if (await p.$('[data-act="goalq-yes"]')) await p.click('.ca-act [data-act="close"]') }
  await p.waitForSelector('.ca-cele', { timeout: 3000 }).catch(() => {});
  const cele = await p.$eval('.ca-cele', e => e.textContent).catch(() => null);
  ok(cele && cele.includes('Все задачи') && cele.includes('выполнены'), 'session celebration: ' + cele);
  await shot('p12-4-session-cele');
  await p.waitForTimeout(3500); await act('open-tasks', '[data-c]');
  const spAll = await p.$$eval('.ca-sprog.full', e => e.length); await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350);
  ok(spAll >= 1, 'session bar full/green');
  await p.waitForTimeout(3600);

  // ---- client goals tab tree (COACH-137)
  await tab('progress');
  const tree = await p.$$eval('.ca-group', gs => gs.map(g => ({ h: (g.querySelector('.ca-gh') || {}).textContent || '', goal: !!g.querySelector('.ca-gtg [data-act="open-goal"]'), tasks: g.querySelectorAll('.ca-gtt [data-act="open-task"]').length, steps: g.querySelectorAll('.ca-gts [data-act="step-tog"]').length })));
  const g1 = tree.find(x => x.goal);
  ok(g1 && g1.tasks > 0, 'goal card has its tasks right under it ' + JSON.stringify(g1));
  ok(/без цели|без большой цели/i.test(await txt()), 'tasks without goal group');
  // first task visible without scrolling
  const firstTop = await p.$eval('.ca-gtt [data-act="open-task"]', e => e.getBoundingClientRect().top);
  ok(firstTop < 600, 'first task visible on screen, top=' + Math.round(firstTop));
  // collapse: add tasks to goal g-a1 to exceed 3
  for (const n of ['Т1', 'Т2', 'Т3']) { await p.evaluate(([n, id]) => { const S = JSON.parse(localStorage.getItem('coachapp-proto-v2')); const c = S.clients.find(c => c.id === id); c.tasks.push({ id: 'x' + n, title: n, done: false, comment: '', coachComment: '', by: 'coach', goal: 'g-a1', sid: c.tasks[0].sid, steps: [], ord: Date.now() }); localStorage.setItem('coachapp-proto-v2', JSON.stringify(S)) }, [n, annaId]) }
  await p.reload(); await p.waitForTimeout(400); await tab('progress');
  ok(await p.$('[data-act="goal-more"][data-g="g-a1"]') !== null, 'done tasks of a goal are folded');
  const before = await p.$$eval('.ca-gtt [data-act="open-task"]', e => e.length);
  await act('goal-more', '[data-g="g-a1"]');
  const after = await p.$$eval('.ca-gtt [data-act="open-task"]', e => e.length);
  ok(after > before, 'expand shows more tasks ' + before + '→' + after);
  await shot('p12-5-goals-tree');
  // goal page: tasks above progress
  await p.click('[data-act="open-goal"][data-g="g-a1"]'); await p.waitForTimeout(350);
  const hs = await p.$$eval('.ca-gh', e => e.map(x => x.textContent));
  ok(hs.findIndex(h => h.startsWith('Задачи')) > -1 && hs.findIndex(h => h.startsWith('Задачи')) < hs.indexOf('Прогресс'), 'goal page: tasks before progress ' + JSON.stringify(hs));
  await back();
  // long step list collapsed
  await p.evaluate(id => { const S = JSON.parse(localStorage.getItem('coachapp-proto-v2')); const c = S.clients.find(c => c.id === id); const t = c.tasks.find(x => x.id === 'xТ1'); t.steps = [1, 2, 3, 4, 5, 6].map(i => ({ id: 's' + i, t: 'Шаг ' + i, done: false })); localStorage.setItem('coachapp-proto-v2', JSON.stringify(S)) }, annaId);
  await p.reload(); await p.waitForTimeout(400); await tab('progress'); await openAll(); await p.waitForTimeout(200); if (!(await p.$('[data-act="step-tog"][data-t="xТ1"]'))) await act('gt-fold', '[data-i="xТ1"]');
  ok(await p.$$eval('[data-act="step-tog"][data-t="xТ1"]', e => e.length) === 4, 'long steps list shows 4');
  await act('steps-more', '[data-t="xТ1"]');
  ok(await p.$$eval('[data-act="step-tog"][data-t="xТ1"]', e => e.length) === 6, 'expand shows all 6 steps');

  // ---- task view labels
  ok(await p.$$eval('.ca-gts [data-act="step-tog"][data-t="xТ1"]', e => e.length) === 6, 'steps inside the goal tree');
  const own = (await cli('Анна')).tasks.find(x => x.title === 'Моя проверка');
  await tab('progress'); await act('open-tasks', `[data-c="${annaId}"]`);
  await p.click(`[data-act="open-task"][data-t="${own.id}"]`); await p.waitForTimeout(350);
  ok((await txt()).includes('Большая цель'), 'task view field «Большая цель»');
  await b.close();

  // ---- COACH-129: rating stars with touch on a phone
  const b2 = await chromium.launch();
  const ctx = await b2.newContext({ ...devices['iPhone 13'] });
  const q = await ctx.newPage(); q.on('pageerror', e => errs.push('pageerror ' + e.message));
  await q.goto('file://' + __dirname + '/../index.html'); await q.evaluate(() => (localStorage.clear(),localStorage.setItem('coachapp-nd-off','1'))); await q.reload(); await q.waitForTimeout(400);
  const S0 = await q.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')));
  const aid = S0.clients.find(c => c.name.startsWith('Анна')).id;
  await q.tap('[data-act="me"]'); await q.waitForTimeout(300); await q.tap(`[data-act="demo-as"][data-v="${aid}"]`); await q.waitForTimeout(400);
  // v19: no per-session rating; check touch on the «Коуч просит отзыв» stars (Анна has a request)
  const sz = await q.$eval('[data-act="rv-go"][data-v="1"]', e => { const r = e.getBoundingClientRect(); return [r.width, r.height] });
  ok(sz[0] >= 44 && sz[1] >= 44, 'star touch target ≥ 44px ' + sz);
  await q.tap('[data-act="rv-go"][data-v="4"]'); await q.waitForTimeout(400);
  ok((await q.$$eval('.ca-star.on', e => e.length)) === 4, 'tap opens review with 4 stars');
  await q.screenshot({ path: SHOT + 'p12-6-stars.png' });
  await b2.close();
  ok(!errs.length, 'no page errors ' + errs.join('; '));
})();
