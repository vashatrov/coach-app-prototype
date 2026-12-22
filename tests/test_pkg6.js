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
  const txt = async () => p.evaluate(() => document.getElementById('ca-app').innerText);
  const st = async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')));
  const anna = async () => (await st()).clients.find(c => c.name === 'Анна Смирнова');
  const shot = async n => p.screenshot({ path: SHOT + n + '.png' });

  // coach: client card
  await p.click('[data-act="open-client"]:has-text("Анна")'); await p.waitForTimeout(350);
  let t = await txt();
  ok(t.includes('Уверенно вести переговоры о зарплате') && t.includes('Отложена') && !!(await p.$('.ca-gcheck')), 'goals with checks and «Отложена» (v20)');
  ok(!t.includes('/10'), 'no 5/10 scale');
  ok(/После сессии \d+ \S+/i.test(t), 'tasks grouped by session (v13)');
  ok(t.includes('просрочено'), 'overdue deadline shown');
  ok(t.includes('33%'), 'steps progress in row (v13)');
  ok(t.includes('Недавно выполненные') && t.includes('Записать 3 ситуации'), 'done task shown under recent done (v13)');
  await shot('p6-1-card');
  await p.evaluate(() => document.querySelector('.ca-scroll').scrollTop = 600); await p.waitForTimeout(100); await shot('p6-1b-card-tasks');

  // coach toggles a task
  await p.click('.ca-row:has-text("Один вечер без рабочего чата") [data-act="toggle"]'); await p.waitForTimeout(400);
  let a = await anna(); let tt = a.tasks.find(x => x.title.startsWith('Один вечер'));
  ok(tt.done && tt.doneBy === 'coach' && tt.doneAt, 'coach can mark task done');

  // new goal via sheet
  await act('new-goal');
  ok(await p.$('#sh-gt') !== null, 'goal sheet opens before typing (COACH-106)');
  // v68: the deadline is picked in the app's own calendar
  const setDl = async (k) => { await p.click('.ca-ov [data-act="dl-open"]'); for (let i = 0; i < 24 && !(await p.$('.ca-ov [data-act="dl-set"][data-k="' + k + '"]')); i++) await p.click('.ca-ov [data-act="dl-nav"][data-k="1"]'); await p.click('.ca-ov [data-act="dl-set"][data-k="' + k + '"]') };
  await p.fill('#sh-gt', 'Выступить на конференции'); await setDl('2027-03-01');
  await act('sheet-ok');
  a = await anna(); const ng = a.goals.find(g => g.title === 'Выступить на конференции');
  ok(ng && ng.status === 'active' && ng.deadline === '2027-03-01' && ng.marks.length === 0, 'goal created with deadline, no score');

  // open goal, record mark, change status
  await p.click(`[data-act="open-goal"][data-g="g-a1"]`); await p.waitForTimeout(400);
  t = await txt();
  ok(t.includes('по его ощущениям, приблизился к цели') && t.includes('Задания выполнены'), 'goal view progress');
  ok((await p.$$('.ca-cxd')).length >= 2, 'chart has date labels');
  ok(/После сессии/i.test(t), 'goal tasks grouped by session');
  await shot('p6-2-goal');
  await act('mark-set', '[data-v="7"]');
  a = await anna(); let g1 = a.goals.find(g => g.id === 'g-a1');
  ok(g1.marks.length === 6 && g1.marks[5].v === 7 && g1.marks[5].by === 'coach', 'coach recorded mark 7');
  await act('mark-set', '[data-v="8"]');
  a = await anna(); g1 = a.goals.find(g => g.id === 'g-a1');
  ok(g1.marks.length === 6 && g1.marks[5].v === 8, 'same-day mark replaced');
  await p.click('[data-input="gdone"]'); await p.waitForTimeout(500);
  a = await anna(); g1 = a.goals.find(g => g.id === 'g-a1');
  ok(g1.status === 'done' && g1.doneAt, 'goal marked achieved');
  await shot('p6-2b-goal-done');
  await p.waitForTimeout(2500);
  await p.click('[data-input="gdone"]'); await p.waitForTimeout(400);

  // add task to goal from goal view
  await p.click('[data-act="new-task"][data-g="g-a1"]'); await p.waitForTimeout(350);
  ok(await p.$eval('#sh-goal', e => e.value) === 'g-a1', 'goal preselected in task sheet');
  await shot('p6-2c-task-sheet');
  await p.fill('#sh-tt', 'Записать аргументы для разговора'); await setDl('2027-01-20');
  await act('sheet-ok');
  a = await anna(); let nt = a.tasks.find(x => x.title === 'Записать аргументы для разговора');
  const lastPastId = a.sessions.filter(s => s.status === 'confirmed' && new Date(s.date) < Date.now()).sort((x, y) => new Date(x.date) - new Date(y.date)).pop().id;
  ok(nt && nt.goal === 'g-a1' && nt.deadline === '2027-01-20' && nt.sid === lastPastId, 'task created with goal, deadline and last session');

  // task view: steps
  await p.click(`[data-act="open-ctask"][data-t="${nt.id}"]`); await p.waitForTimeout(350);
  for (const s of ['Первый', 'Второй']) { await p.fill('#ca-new-step', s); await act('add-step') }
  a = await anna(); nt = a.tasks.find(x => x.id === nt.id);
  ok(nt.steps.length === 2, 'steps added');
  for (const s of nt.steps) { await p.click(`[data-act="step-tog"][data-i="${s.id}"]`); await p.waitForTimeout(300) }
  await act('taskq-yes'); if (await p.$('[data-act="goalq-yes"]')) await p.click('.ca-act [data-act="close"]');
  a = await anna(); nt = a.tasks.find(x => x.id === nt.id);
  ok(nt.done && nt.steps.every(s => s.done), 'all steps -> task done');
  await shot('p6-3-task');
  await p.selectOption('[data-input="tgoal"]', ''); await p.waitForTimeout(300);
  a = await anna(); ok(a.tasks.find(x => x.id === nt.id).goal === null, 'goal unlinked in task view');
  await act('back'); await act('back');

  // past session shows its tasks
  await p.click(`[data-act="open-note"][data-s="${lastPastId}"]`); await p.waitForTimeout(350);
  t = await txt(); ok(/Задания после сессии · \d+ из \d+/i.test(t), 'session screen lists its tasks');
  await shot('p6-4-session');
  await act('back');

  // all tasks page
  await act('open-tasks'); t = await txt();
  ok(/После сессии/i.test(t) && t.includes('Записать 3 ситуации'), 'all tasks page grouped by session (v13)');
  await shot('p6-5-alltasks');
  await act('back'); await act('back');

  // client side
  await p.evaluate(() => { const A = JSON.parse(localStorage.getItem('coachapp-accounts-v1')) || { list: [{ id: 'demo', mode: 'demo' }], cur: 'demo' }; A.demoRole = 'client'; localStorage.setItem('coachapp-accounts-v1', JSON.stringify(A)) });
  await p.reload(); await p.waitForTimeout(500);
  await act('tab', '[data-v="progress"]'); t = await txt();
  ok(/После сессии/i.test(t) && t.includes('Все задания'), 'client home tasks by session');
  await act('open-tasks', '[data-c]'); ok((await txt()).includes('отметил коуч'), 'client sees coach mark'); await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350);
  const tabs = await p.$$eval('.ca-tab span:first-of-type', e => e.map(x => x.textContent));
  ok(tabs.includes('Задания'), 'client tab Задания (v20)');
  await shot('p6-6-client-home');

  // own task via sheet
  await p.click('[data-act="new-task"]'); await p.waitForTimeout(350);
  ok(await p.$('#sh-sid') === null, 'client cannot pick session');
  await p.fill('#sh-tt', 'Моё новое задание'); await p.selectOption('#sh-goal', 'g-a2'); await act('sheet-ok');
  a = await anna(); const mt = a.tasks.find(x => x.title === 'Моё новое задание');
  ok(mt && mt.by === 'client' && mt.sid === lastPastId && mt.goal === 'g-a2', 'client own task bound to last session and goal');

  // goals tab
  await act('tab', '[data-v="progress"]'); t = await txt();
  ok(t.includes('Вернуть баланс работы и отдыха') && t.includes('Задания:'), 'client goals tab');
  await shot('p6-7-client-goals');
  await p.click('[data-act="open-goal"][data-g="g-a2"]'); await p.waitForTimeout(350);
  t = await txt(); ok(t.includes('по вашим ощущениям, вы приблизились к цели'), 'client goal view');
  ok(await p.$('[data-act="gstatus"]') !== null, 'client can change status (v14, COACH-117)');
  await act('mark-set', '[data-v="6"]');
  a = await anna(); ok(a.goals.find(g => g.id === 'g-a2').marks.pop().by === 'client', 'client recorded mark');
  await shot('p6-8-client-goal');
  await act('back');
  await act('open-tasks');
  const heads = await p.$$eval('.ca-gh', e => e.map(x => x.textContent));
  ok(heads.length >= 2 && heads.every(h => /^После сессии|^До первой/.test(h)), 'client all tasks grouped by session: ' + heads.join(' | '));
  await shot('p6-9-client-alltasks');

  ok(errs.length === 0, 'no js errors ' + errs.join('; '));
  await b.close();
})();
