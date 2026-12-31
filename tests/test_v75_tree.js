// v75: goals → tasks → steps as one tree for the client, the coach and the psychologist; «Задачи» instead of «Задания» (a psychologist keeps «задания»). Demo data.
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
  // client
  await go('client', [], 'progress'); await wide('client'); await word('client tree'); ok(await p.evaluate(() => { const L = q => { const e = document.querySelector(q), r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().left }, st = document.querySelector('.ca-gtsteps'); return getComputedStyle(st).backgroundColor === 'rgba(0, 0, 0, 0)' && Math.abs(L('.ca-gtsteps .ca-gtcap span') - L('.ca-gtt .ca-gtn')) < 1.5 && Math.abs(document.querySelector('.ca-gts .ca-gtck span').getBoundingClientRect().left - L('.ca-gtt .ca-gtn')) < 1.5 }), 'steps have no panel and start under the text of the task'); await shot('v75-1-client');
  let t = await T(); ok(/Задачи/.test(t) && /Шаги/.test(t) && /ближайшая/.test(t), 'captions and the nearest task'); ok(/Собрать проекты/.test(t) && !/Назначить встречу/.test(t) && !/Гулять/.test(t), 'only the branch of the nearest task is open');
  ok(/Дальше: Один вечер/.test(t), 'a folded goal says what is next'); ok(/Задание без изменений в тексте/.test(t), 'words the person wrote stay as they are');
  await act('step-tog', '[data-i="s2"]'); ok(await C('c=>c.tasks[0].steps[1].done') && /2 из 3/.test(await T()), 'a step is ticked in the tree');
  await act('new-step', '[data-t="t1"]'); await p.fill('#sh-st', 'Отправить двум знакомым'); await act('sheet-ok'); ok(await C('c=>c.tasks[0].steps.length===4&&c.tasks[0].steps[3].by==="client"') && /2 из 4/.test(await T()), 'a step is added in the tree');
  await act('new-step', '[data-t="t1"]'); await act('sheet-ok'); ok(await C('c=>c.tasks[0].steps.length===4'), 'an empty step is refused'); await go('client', [], 'progress');
  await act('new-task', '[data-g="g1"]'); ok(await p.inputValue('#sh-goal') === 'g1', 'a new task goes to its goal'); await p.fill('#sh-tt', 'Обновить профиль'); await act('sheet-ok'); ok(await C('c=>c.tasks.some(x=>x.title==="Обновить профиль"&&x.goal==="g1")') && /Обновить профиль/.test(await T()), 'and is seen there');
  await act('toggle', '[data-t="t1"]'); ok(/Поговорить с руководителем/.test(await T()), 'ticking the nearest task does not fold the goal'); await act('toggle', '[data-t="t1"]');
  await act('gt-fold', '[data-i="g2"]'); ok(/Гулять по часу/.test(await T()), 'a goal opens');
  await p.close(); p = await open(); await go('client', [], 'progress'); ok(/Гулять по часу/.test(await T()), 'open goals are remembered after a restart');
  await act('gt-all'); ok(/Назначить встречу/.test(await T()) && /Свернуть всё/.test(await T()), 'unfold all'); await wide('unfolded'); await act('gt-all'); ok(!/Обновить резюме\n/.test((await T()).split('Дальше')[0]) && /Развернуть всё/.test(await T()), 'fold all'); await shot('v75-2-folded');
  await act('open-goal', '[data-g="g1"]'); ok(/Изменить цель/.test(await T()), 'the goal page opens from the tree'); await word('goal page');
  await go('client', [], 'home'); await word('client home'); await shot('v75-3-home'); await act('gt-jump', '[data-g="g2"]'); ok(/Один вечер/.test(await T()) && /Большие цели/.test(await T()), 'the rest of a goal is in the tree'); await wide('jump');
  await act('open-task', '[data-t="t4"]'); await word('task page'); await go('client', [{ type: 'tasks' }]); await word('all tasks'); await go('client', [{ type: 'csess', s: 'lp' }]); await word('client session');
  await go('client', [], 'progress'); await p.evaluate(() => { const c = __t.S().clients[0]; c.goals = []; c.tasks = []; __t.render() }); ok(/Больших целей пока нет/.test(await T()) && await p.locator('[data-act="new-task"]').count() === 1, 'empty: a task can still be added'); await p.close();
  // coach
  p = await open(); await p.evaluate(() => { localStorage.removeItem('coachapp-fold'); const ui = __t.ui(); ui.gtm = null; ui.gtd = null; ui.cseg = 'o' }); await go('coach', [{ type: 'client' }]); await wide('coach'); await word('coach tree'); await shot('v75-4-coach'); await p.evaluate(() => document.querySelector('.ca-gthead').scrollIntoView()); await p.waitForTimeout(100); await p.screenshot({ path: SHOT + 'v75-5-coach-tree.png' });
  await act('new-step', '[data-t="t1"]'); await p.fill('#sh-st', 'Созвониться'); await act('sheet-ok'); ok(await C('c=>c.tasks[0].steps[3].by==="coach"'), 'the coach adds a step');
  await act('goal-more', '[data-g="g1"]'); ok(/Прочитать главу/.test(await T()) && await p.locator('[data-act="task-cheer"]').count() === 1, 'done tasks unfold, with the reaction');
  for (const [s, n] of [['o', 'overview'], ['s', 'sessions'], ['n', 'notes']]) { await act('nd-seg', `[data-v="${s}"]`); await word('coach ' + n) }
  await p.evaluate(() => { __t.ui().stack.push({ type: 'note', c: __t.S().clients[0].id, s: 'lp' }); __t.render() }); await word('coach session');
  for (const x of ['templates', 'stats', 'feed', 'notif']) { await go('coach', [{ type: x }]).catch(() => { }); await word('coach ' + x) } await go('coach', [{ type: 'ctask', t: 't1' }]); await word('coach task');
  // dark theme
  await p.evaluate(() => { const r = document.getElementById('ca-root'); r.className = r.className.replace(/th-\w+/, 'th-graphite'); __t.ui().cseg = 'o' }); await go('client', [], 'progress'); await shot('v75-6-dark');
  await p.close();
  // psychologist
  p = await open(); await p.evaluate(() => { localStorage.removeItem('coachapp-fold'); const ui = __t.ui(); ui.gtm = null; ui.gtd = null; ui.cseg = 'o'; window.__psy = true }); await go('coach', [{ type: 'client' }]); await p.evaluate(() => document.querySelector('.ca-gthead').scrollIntoView()); await p.waitForTimeout(100); await p.screenshot({ path: SHOT + 'v75-7-psy.png' });
  t = await T(); ok(/Запросы/.test(t) && /Домашние задания/.test(t) && /ближайшее/.test(t) && !/цел[ьие]/i.test(t) && !/задач/i.test(t), 'psychologist: requests and homework'); ok(await p.locator('.ca-gtg [data-act="goal-done"]').count() === 0, 'a request has no tick');
  await act('new-task', '[data-g="g1"]'); ok(!/задач|цел[ьие]/i.test(await T()), 'homework form'); await go('client', [], 'home'); ok(!/задач/i.test(await T()), 'psychologist\'s client home'); await go('client', [], 'progress'); ok(!/задач|цел[ьие]/i.test(await T()), 'psychologist\'s client tree');
  ok(!errs.length, 'no page errors ' + errs.join()); await b.close();
})();
