// v70 (COACH-205, 206): the client adds a goal, edits goals, tasks and steps, links a task to a goal; the coach sees what changed. Demo data.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message));
  await p.route(/app\.js$/, async r => { let src = require('fs').readFileSync(__dirname + '/../app.js', 'utf8');
    src = src.replace('function psy(){', 'function psy(){if(window.__psy)return true;');
    src = src.replace(/\}\)\(\);\s*$/, 'window.__t={render:render,diff:feedDiff,facts:feedFacts,S:function(){return S},ui:function(){return ui}};})();');
    r.fulfill({ contentType: 'application/javascript', body: src }) });
  await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(500);
  const T = () => p.innerText('#ca-app');
  const C = (f, a) => p.evaluate(`(${f})(__t.S().clients[0],${JSON.stringify(a === undefined ? null : a)})`);
  const go = (role, stack, tab) => p.evaluate(([role, stack, tab]) => { const ui = __t.ui(), id = __t.S().clients[0].id; ui.role = role; ui.sheet = null; ui.toast = null; ui.stack = stack.map(x => Object.assign({ c: id }, x)); if (tab) ui.tab.client = tab; __t.render() }, [role, stack, tab || '']);
  const snap = () => p.evaluate(() => { const ui = __t.ui(), r = ui.role; ui.role = 'coach'; window.__f = JSON.parse(JSON.stringify(__t.facts())); ui.role = r });
  const events = () => p.evaluate(() => { const ui = __t.ui(), r = ui.role; ui.role = 'coach'; const e = __t.diff(window.__f, __t.facts()).map(x => x.txt); ui.role = r; return e });
  const save = async () => { await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(150) };
  await p.evaluate(() => { const c = __t.S().clients[0]; __t.S().currentClientId = c.id; c.sessions = []; c.trash = [];
    c.goals = [{ id: 'gx', title: 'Новая работа', status: 'active', marks: [], ord: 1, by: 'coach' }];
    c.tasks = [{ id: 'tx', title: 'Обновить резюме', done: false, by: 'coach', goal: null, sid: null, comment: '', coachComment: '', steps: [{ id: 's1', t: 'Черновик', done: false, by: 'coach' }], ord: 1 }] });
  await snap();
  // add
  await go('client', [], 'progress'); ok(/от коуча/i.test(await T()), 'the goal of the coach is marked');
  await p.click('[data-act="new-goal"]'); await p.fill('#sh-gt', 'Переехать к морю'); await p.screenshot({ path: SHOT + 'v70-1-newgoal.png' }); await save();
  ok(await C('c=>c.goals.length===2&&c.goals[1].by==="client"'), 'the client adds a goal'); ok(/Добавили вы/.test(await T()), 'and it is marked');
  await p.waitForTimeout(2500); await p.screenshot({ path: SHOT + 'v70-2-goals.png' });
  ok((await events()).join() === 'Клиент добавил цель «Переехать к морю»', 'coach event: goal added');
  // edit the goal of the coach
  await snap(); await go('client', [{ type: 'goal', g: 'gx' }]); await p.click('[data-act="edit-goal"]'); await p.fill('#sh-gt', 'Работа по душе'); await p.click('.ca-ov [data-act="dl-open"]'); await p.click('.ca-ov [data-act="dl-nav"][data-k="1"]'); await p.click('.ca-ov [data-act="dl-set"]:not([disabled])');
  ok(await p.inputValue('#sh-gt') === 'Работа по душе', 'text survives the calendar'); await save();
  ok(await C('c=>{const g=c.goals[0];return g.title==="Работа по душе"&&!!g.deadline&&g.prevT==="Новая работа"&&g.editBy==="client"}'), 'goal edited');
  let e = await events(); ok(e.length === 2 && e[0] === 'Клиент изменил цель «Новая работа». Теперь: «Работа по душе»' && /поставил дедлайн/.test(e[1]), 'coach events: text and deadline');
  await p.waitForTimeout(2500); await p.screenshot({ path: SHOT + 'v70-3-goal-client.png' });
  await go('coach', [{ type: 'goal', g: 'gx' }]); ok(/Клиент изменил/.test(await T()) && /Было: «Новая работа»/.test(await T()), 'coach sees what it was'); await p.screenshot({ path: SHOT + 'v70-4-goal-coach.png' });
  await p.fill('[data-input="gtitle"]', 'Работа мечты'); ok(await C('c=>c.goals[0].editBy==="coach"&&!c.goals[0].prevT'), 'coach edit clears the note');
  // task
  await snap(); await go('client', [{ type: 'task', t: 'tx' }]); await p.click('[data-act="edit-task"]'); await p.fill('#sh-tt', 'Обновить резюме и портфолио'); await save();
  await p.selectOption('[data-input="tgoal"]', 'gx'); ok(await C('c=>c.tasks[0].goal==="gx"&&c.tasks[0].title==="Обновить резюме и портфолио"&&c.tasks[0].by==="coach"'), 'task edited and linked');
  await p.click('.ca-icobtn[data-act="edit-step"]'); await p.fill('#sh-st', 'Черновик на страницу'); await save(); ok(await C('c=>c.tasks[0].steps[0].t==="Черновик на страницу"&&c.tasks[0].steps[0].id==="s1"'), 'step edited');
  e = await events(); ok(e.length === 3 && /Теперь: «Обновить резюме и портфолио»/.test(e[0]) && /к цели «Работа мечты»/.test(e[1]) && /изменил шаг/.test(e[2]), 'coach events: text, goal, step');
  await p.waitForTimeout(2500); await p.screenshot({ path: SHOT + 'v70-5-task-client.png' });
  // cancel and empty
  await p.click('[data-act="edit-task"]'); await p.fill('#sh-tt', ''); await save(); ok(/Напишите задачу/.test(await T()), 'empty text refused'); await p.click('.ca-ov [data-act="close"] >> text=Отмена'); ok(await C('c=>c.tasks[0].title!==""'), 'cancel keeps the text');
  await go('coach', [{ type: 'ctask', t: 'tx' }]); ok(/Было: «Обновить резюме»/.test(await T()), 'coach sees the old text of the task');
  // psychologist: requests, no names in events
  await p.evaluate(() => { window.__psy = true; const c = __t.S().clients[0]; c.goals[0].editAt = null; c.tasks[0].goal = null }); await snap();
  await go('client', [], 'progress'); await p.waitForTimeout(100); ok(await p.getAttribute('[data-act="new-goal"]', 'aria-label') === 'Добавить запрос', 'psychologist: «Добавить запрос»');
  await p.click('[data-act="new-goal"]'); ok(/Новый запрос/.test(await T()), 'form of a request'); await p.fill('#sh-gt', 'Тревога'); await save();
  await go('client', [{ type: 'goal', g: 'gx' }]); ok(/Изменить запрос/.test(await T()) && !/цель/i.test(await T()), 'no «цель» on the request screen'); await p.screenshot({ path: SHOT + 'v70-6-request.png' });
  await p.click('[data-act="edit-goal"]'); ok(!/цел[ьи]/i.test(await T()), 'no «цель» in the edit form'); await p.fill('#sh-gt', 'Спокойный сон'); await save();
  await go('client', [{ type: 'task', t: 'tx' }]); await p.selectOption('[data-input="tgoal"]', 'gx');
  e = await events(); console.log(e); ok(e.length === 3 && !/«|Тревога|сон/.test(e.join()), 'events of a psychologist have no names');
  ok(!errs.length, 'no page errors ' + errs.join()); await b.close();
})();
