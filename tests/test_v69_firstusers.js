// v69 (COACH-194, 208, 209, 211): nothing closes by itself, scores by a tap, account names. Demo data.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message));
  await p.route(/app\.js$/, async r => { const fs = require('fs'); let src = fs.readFileSync(__dirname + '/../app.js', 'utf8');
    src = src.replace('function psy(){', 'function psy(){if(window.__psy)return true;');
    src = src.replace(/\}\)\(\);\s*$/, 'window.__t={render:render,A:A,label:accLabel,type:accType,sheet:accSheet,S:function(){return S},ui:function(){return ui}};})();');
    r.fulfill({ contentType: 'application/javascript', body: src }) });
  await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(500);
  const T = () => p.innerText('#ca-app');
  const goal = () => p.evaluate(() => __t.S().clients[0].goals.find(g => g.id === 'gx'));
  const task = (id) => p.evaluate(id => __t.S().clients[0].tasks.find(t => t.id === id), id);
  await p.evaluate(() => { const c = __t.S().clients[0], ui = __t.ui(); __t.S().currentClientId = c.id; c.goals = [{ id: 'gx', title: 'Новая работа', status: 'active', marks: [], ord: 1 }];
    c.tasks = [{ id: 'tx', title: 'Обновить резюме', done: false, goal: 'gx', sid: null, comment: '', coachComment: '', steps: [{ id: 's1', t: 'Черновик', done: false }], ord: 1 }]; c.sessions = [];
    ui.role = 'client'; ui.stack = [{ type: 'task', c: c.id, t: 'tx' }]; __t.render() });
  await p.click('[data-act="step-tog"][data-i="s1"]'); await p.waitForTimeout(200);
  ok(/Считать задание «Обновить резюме» выполненным/.test(await T()) && !(await task('tx')).done, 'last step: the client is asked, the task is open');
  await p.screenshot({ path: SHOT + 'v69-4-taskq.png' });
  await p.click('.ca-act [data-act="close"]'); ok(!(await task('tx')).done, '«Пока нет» leaves the task open');
  await p.click('[data-act="step-tog"][data-i="s1"]'); await p.click('[data-act="step-tog"][data-i="s1"]'); await p.click('[data-act="taskq-more"]'); await p.waitForTimeout(450);
  ok(await p.evaluate(() => document.activeElement.id) === 'ca-new-step', '«Добавить ещё шаг» puts the cursor in the new step');
  await p.fill('#ca-new-step', 'Отправить'); await p.click('[data-act="add-step"]'); ok((await task('tx')).steps.length === 2, 'step added');
  await p.click('[data-act="step-tog"]:not(.on)'); await p.click('[data-act="taskq-yes"]'); await p.waitForTimeout(200);
  ok((await task('tx')).done && (await goal()).status === 'active' && /Цель «Новая работа» достигнута\?/.test(await T()), 'last task: asked about the goal, the goal is open');
  await p.click('[data-act="goalq-more"]'); ok(/Новое задание/.test(await T()), '«Добавить ещё задание» opens the form'); await p.click('.ca-ov [data-act="close"]');
  // score
  await p.evaluate(() => { const ui = __t.ui(); ui.stack = [{ type: 'goal', c: __t.S().clients[0].id, g: 'gx' }]; __t.render() });
  ok(/Оценки пока нет/.test(await T()) && /по вашим ощущениям, вы приблизились к цели/.test(await T()) && !(await p.$('.ca-scale .on')), 'no number before the first score');
  await p.click('[data-act="mark-set"][data-v="4"]'); ok((await goal()).marks.length === 1 && /Первая оценка: 4 из 10/.test(await T()), 'one tap saves the score');
  await p.click('[data-act="mark-set"][data-v="4"]'); ok((await goal()).marks.length === 0, 'second tap removes it');
  await p.evaluate(() => { __t.S().clients[0].goals[0].marks = [{ at: new Date(Date.now() - 9 * 864e5).toISOString(), v: 3, by: 'client' }]; __t.render() });
  await p.click('[data-act="mark-set"][data-v="6"]'); ok(/Было 3 · сейчас 6 из 10/.test(await T()), 'first and current score side by side');
  await p.waitForTimeout(2000); await p.evaluate(() => document.querySelector('.ca-scale').scrollIntoView({ block: 'center' })); await p.screenshot({ path: SHOT + 'v69-5-scale.png' });
  // request screen of a psychologist
  await p.evaluate(() => { window.__psy = true; const ui = __t.ui(); ui.role = 'coach'; ui.stack = [{ type: 'goal', c: __t.S().clients[0].id, g: 'gx' }]; __t.render() }); await p.screenshot({ path: SHOT + 'v69-6-request.png' });
  await p.evaluate(() => { __t.ui().stack = [{ type: 'client', c: __t.S().clients[0].id }]; __t.ui().cseg = 'g'; __t.render() }); await p.screenshot({ path: SHOT + 'v69-7-requests.png' });
  await p.evaluate(() => { window.__psy = false });
  // account list
  const l = await p.evaluate(() => { const A = __t.A; A.list = [{ id: 'p1', mode: 'coach', code: 'p1', name: 'Евгений Бобров' }, { id: 'k1', mode: 'coach', code: 'k1', name: 'Евгений Бобров' }, { id: 'c1', mode: 'client', ccode: 'c1', name: 'Евгений Б', coachName: 'Анна Р', spec: 'psy' }, { id: 'c2', mode: 'client', ccode: 'c2', name: 'Евгений Б', coachName: 'Владимир Ш', spec: '' }];
    A.cur = 'k1'; const ui = __t.ui(); ui.role = 'coach'; ui.stack = []; ui.sheet = { type: 'acc' }; __t.render(); return A.list.map(x => __t.type(x)) });
  ok(l.join('|') === 'Аккаунт психолога|Аккаунт коуча|Аккаунт клиента · психолог Анна Р|Аккаунт клиента · коуч Владимир Ш', 'account types: ' + l.join('|'));
  ok(/Аккаунт клиента · 2 специалиста/.test(await T()) && await p.$$eval('.ca-ov [data-act="switch"]', e => e.length) === 1, 'client accounts are one row');
  await p.screenshot({ path: SHOT + 'v69-8-accounts.png' });
  await p.click('[data-act="cl-group"]'); ok(await p.$$eval('.ca-ov [data-act="switch"]', e => e.length) === 3 && /психолог Анна Р/.test(await T()), 'a tap shows the specialists');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
