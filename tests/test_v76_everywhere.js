// v76: the structure goal → task → steps on every screen with tasks (overview, home, sessions, all tasks, goal page), and the version line in the profile. Demo data.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const src = () => require('fs').readFileSync(__dirname + '/../app.js', 'utf8').replace('function psy(){', 'function psy(){if(window.__psy)return true;')
    .replace(/\}\)\(\);\s*$/, 'window.__t={render:render,psyText:psyText,S:function(){return S},ui:function(){return ui}};})();');
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
  const open = async () => { const p = await cx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.route(/app\.js$/, r => r.fulfill({ contentType: 'application/javascript', body: src() }));
    await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(400);
    await p.evaluate(([d2, d5, d9, dm]) => { const S = __t.S(), c = S.clients[0]; S.currentClientId = c.id; c.trash = []; c.imgs = [];
      const at = h => new Date(Date.now() + h * 36e5).toISOString(), st = (id, t, done) => ({ id, t, done: !!done, by: 'coach' });
      c.sessions = [{ id: 'lp', date: at(-150), dur: 60, status: 'confirmed', paid: true, crx: [] }, { id: 'nx', date: at(130), dur: 60, status: 'confirmed', crx: [] }];
      const t = (id, title, x) => Object.assign({ id, title, done: false, by: 'coach', comment: '', coachComment: '', steps: [], rx: [], sid: 'lp', goal: null, ord: 1 }, x);
      c.goals = [{ id: 'g1', title: 'Выйти на новую должность', status: 'active', marks: [], ord: 1, by: 'coach' }, { id: 'g2', title: 'Больше отдыхать', status: 'active', marks: [], ord: 2, by: 'client' }, { id: 'g3', title: 'Наладить сон', status: 'done', doneAt: at(-90), marks: [], ord: 3, by: 'coach' }];
      c.tasks = [t('t1', 'Обновить резюме', { goal: 'g1', deadline: d2, steps: [st('s1', 'Собрать проекты за год', 1), st('s2', 'Переписать «О себе»'), st('s3', 'Показать коллеге')] }),
        t('t2', 'Поговорить с руководителем', { goal: 'g1', deadline: d9, steps: [st('s4', 'Выписать три достижения'), st('s5', 'Назначить встречу')] }), t('t3', 'Прочитать главу о переговорах', { goal: 'g1', done: true, doneAt: at(-20), doneBy: 'client' }),
        t('t4', 'Один вечер без рабочего чата', { goal: 'g2', deadline: d5 }), t('t5', 'Гулять по часу в выходные', { goal: 'g2', by: 'client' }), t('t6', 'Задание без изменений в тексте', { deadline: dm })];
      __t.render() }, [day(2), day(5), day(9), day(12)]); return p };
  let p = await open();
  const T = () => p.innerText('#ca-app'), C = f => p.evaluate(`(${f})(__t.S().clients[0])`);
  const go = (role, stack, tab) => p.evaluate(([role, stack, tab]) => { const ui = __t.ui(), id = __t.S().clients[0].id; ui.role = role; ui.sheet = null; ui.toast = null; ui.stack = stack.map(x => Object.assign({ c: id }, x)); if (tab) ui.tab[role] = tab; __t.render() }, [role, stack, tab || '']);
  const wide = async m => ok(await p.evaluate(() => { const s = document.querySelector('.ca-scroll'); return s.scrollWidth <= s.clientWidth }), 'no sideways scroll: ' + m);
  const shot = async n => { await p.evaluate(() => { __t.ui().toast = null; __t.render() }); await p.waitForTimeout(300); await p.screenshot({ path: SHOT + n + '.png' }) };
  const act = (a, x) => p.click(`#ca-app [data-act="${a}"]${x || ''}`);
  const word = async m => { const t = (await T()).split('Задание без изменений в тексте').join(''); ok(!/задани/i.test(t), 'no «задания»: ' + m + ' ' + (t.match(/.{0,20}задани.{0,20}/i) || '')) };
  const tree = () => p.evaluate(() => [...document.querySelectorAll('.ca-gt')].map(x => ({ goal: (x.querySelector('.ca-gtg .ca-gtn') || {}).textContent || '', tasks: [...x.querySelectorAll('.ca-gtt .ca-gtn')].map(e => e.textContent), steps: x.querySelectorAll('.ca-gts').length })));
  const flat = async m => ok(await p.locator('#ca-app .ca-row[data-act="open-task"], #ca-app .ca-row[data-act="open-ctask"]').count() === 0, 'no flat task rows: ' + m);
  const full = async n => { await p.setViewportSize({ width: 390, height: 1500 }); await shot(n); await p.setViewportSize({ width: 390, height: 844 }) };
  const check = async (n, m) => { await flat(m); await wide(m); await word(m); await full(n); return tree() };
  // client home: the nearest tasks under their goals
  await go('client', [], 'home'); let r = await check('v76-1-client-home', 'client home');
  ok(r.length === 2 && r[0].goal === 'Выйти на новую должность' && r[0].tasks.join() === 'Обновить резюме,Поговорить с руководителем' && r[0].steps === 3 && r[1].tasks.join() === 'Один вечер без рабочего чата', 'home: goals, tasks, steps ' + JSON.stringify(r));
  ok(/Ещё открытых: 1/.test(await T()), 'home: says how many are left out');
  await act('step-tog', '[data-i="s2"]'); ok(await C('c=>c.tasks[0].steps[1].done'), 'home: a step is ticked');
  await act('gt-fold', '[data-i="h:g1"]'); ok(!/Обновить резюме/.test(await T()), 'home: a goal folds'); await act('tab', '[data-v="progress"]'); ok(/Обновить резюме/.test(await T()), 'folding on home does not fold the tree'); await go('client', [], 'home');
  await act('new-task', '[data-g="g2"]'); ok(await p.inputValue('#sh-goal') === 'g2', 'home: + adds to the goal'); await go('client', [], 'home');
  await act('gt-jump', '[data-g="g2"]'); ok(/Гулять по часу/.test(await T()), 'the rest is in the tree');
  // client session, all tasks, goal
  await go('client', [{ type: 'csess', s: 'lp' }]); r = await check('v76-2-client-session', 'client session'); ok(r.length === 3 && r[2].goal === 'Без цели' && r[0].tasks.length === 3 && r[0].steps === 5, 'session: tree with done tasks ' + JSON.stringify(r)); ok(/1 из 6/.test(await T()), 'session: total');
  await act('new-task', '[data-g="g1"]'); await p.fill('#sh-tt', 'Новая из сессии'); await act('sheet-ok'); ok(await C('c=>c.tasks.some(x=>x.title==="Новая из сессии"&&x.goal==="g1"&&x.sid==="lp")'), 'session: the new task keeps the session and the goal');
  await go('client', [{ type: 'tasks' }]); r = await check('v76-3-all-tasks', 'all tasks'); ok(r.length === 3 && /После сессии/i.test(await T()), 'all tasks: by session, then by goal');
  await go('client', [{ type: 'goal', g: 'g1' }]); r = await check('v76-4-goal', 'goal page'); ok(r.length === 1 && r[0].tasks.length === 4 && r[0].steps === 5, 'goal page: tasks and steps ' + JSON.stringify(r)); await p.close();
  // coach
  p = await open(); await p.evaluate(() => { __t.ui().cseg = 'o' }); await go('coach', [{ type: 'client' }]); r = await check('v76-5-coach-overview', 'coach overview'); ok(r.length === 3 && r[0].tasks.length === 2 && r[0].steps === 3, 'overview: the tree ' + JSON.stringify(r)); ok(!/После сессии/.test(await T()), 'overview: no flat list');
  // v77: «Цели» became a part of «Обзор»
  ok((await p.locator('.ca-ndseg button').allInnerTexts()).join() === 'Обзор,Сессии,Заметки', 'three sections in the client card'); ok(/Достигнутые цели/.test(await T()) && /Наладить сон/.test(await T()) && /Все задачи/.test(await T()), 'overview: achieved goals and all tasks'); await p.evaluate(() => { __t.ui().cseg = 'g'; __t.render() }); ok(/Большие цели/.test(await T()), 'an old «Цели» state opens the overview');
  await go('coach', [{ type: 'note', s: 'lp' }]); r = await check('v76-6-coach-session', 'coach session'); ok(r.length === 3 && await p.locator('[data-act="task-cheer"]').count() === 1, 'coach session: tree with the reaction');
  await go('coach', [{ type: 'note', s: 'nx' }]); r = await check('v76-7-coach-next', 'coach next session'); ok(r.length === 3 && /Сводка к сессии/.test(await T()) && /сделано 1 из 6/.test(await T()), 'summary: tree');
  await act('goal-done', '[data-g="g1"]'); ok(await C('c=>c.goals[0].status==="done"'), 'a goal is ticked from the summary');
  const ver = async m => { const v = p.locator('#ca-app p', { hasText: /^Версия v\d+/ }); ok(await v.count() === 1 && await v.isVisible(), 'the version is visible in the profile: ' + m) };
  await go('coach', [], 'today'); await act('nd-prof'); await ver('coach'); await p.evaluate(() => { document.querySelector('.ca-scroll').scrollTop = 99999 }); await p.screenshot({ path: SHOT + 'v76-8-version.png' }); await go('client', [], 'home'); await act('nd-prof'); await ver('client'); await p.close();
  // psychologist
  p = await open(); await p.evaluate(() => { window.__psy = true; __t.ui().cseg = 'o' }); await go('coach', [{ type: 'client' }]); await flat('psychologist'); await full('v76-9-psy');
  for (const [role, st, tb] of [['coach', [{ type: 'client' }]], ['coach', [{ type: 'note', s: 'lp' }]], ['coach', [{ type: 'note', s: 'nx' }]], ['client', [], 'home'], ['client', [{ type: 'csess', s: 'lp' }]], ['client', [{ type: 'tasks' }]]]) { await go(role, st, tb); const x = await T(); ok(/Домашние задания/.test(x) && !/задач|цел[ьие]/i.test(x), 'psychologist words: ' + role + ' ' + JSON.stringify(st) + ' ' + (x.match(/.{0,20}(задач|цел[ьие]).{0,20}/i) || '')) }
  ok(!errs.length, 'no page errors ' + errs.join()); await b.close();
})();
