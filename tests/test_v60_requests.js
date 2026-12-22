// v60 (P-3, COACH-197): in a psychologist cabinet «Большие цели» read as «Запросы», one button «Завершить запрос» (v69),
// «Влияние на жизнь» 0–10 (v74) instead of «насколько ближе» 1–10, no task progress bars on requests. Demo data, psy() forced on.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push(e.message));
  // test hook: expose a few internals and a switch that turns psy() on (the app runs inside an IIFE)
  await p.route(/app\.js$/, async r => { const fs = require('fs'); let src = fs.readFileSync(__dirname + '/../app.js', 'utf8');
    src = src.replace('function psy(){', 'function psy(){if(window.__psy)return true;');
    src = src.replace(/\}\)\(\);\s*$/, 'window.__t={psyText:psyText,render:render,S:function(){return S},ui:function(){return ui}};})();');
    r.fulfill({ contentType: 'application/javascript', body: src }) });
  await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(600);
  // pure text pass
  const t = await p.evaluate(() => { const psyText = __t.psyText; return [psyText('Большие цели'), psyText('Цель достигнута: «X»'), psyText('В работе уже 3 цели. Лучше не больше трёх'), psyText('Запросы на запись · 2'), psyText('Добавить большую цель'), psyText('Архив целей'), psyText('Цель отложена'), psyText('⁣Цель⁣ коуч')] });
  ok(t[0] === 'Запросы', 'Большие цели → Запросы');
  ok(t[1] === 'Запрос завершён: «X»', 'event text: ' + t[1]);
  ok(t[2] === 'В работе уже 3 запроса. Лучше не больше трёх', 'plural: ' + t[2]);
  ok(t[3] === 'Заявки на запись · 2', 'booking requests → Заявки');
  ok(t[4] === 'Добавить запрос' && t[5] === 'Архив запросов' && t[6] === 'Запрос отложен', 'phrases: ' + t.slice(4, 7).join(' | '));
  ok(t[7] === 'Цель психолог', 'kept text stays');
  const coachTxt = await p.evaluate(() => { __t.render(); return document.getElementById('ca-app').innerText });
  ok(/Запросы/i.test(coachTxt), 'coach cabinet unchanged (booking «Запросы» still there)');
  await p.evaluate(() => { window.__psy = true; __t.render() });
  const home = await p.innerText('#ca-app');
  ok(/Заявки/.test(home) && !/Больш/.test(home), 'psy home: «Заявки»');
  // open a client with goals
  await p.evaluate(() => { const S = __t.S(), ui = __t.ui(); const c = S.clients.find(x => x.goals && x.goals.some(g => !g.arch)); ui.nd = false; ui.role = 'coach'; ui.stack = [{ type: 'client', c: c.id }]; __t.render() });
  await p.waitForTimeout(300);
  const card = await p.innerText('#ca-app');
  ok(/Запросы/i.test(card) && !/цел[ьией]/i.test(card), 'client card: Запросы, no «цель» ' + (card.match(/.{0,30}[Цц]ел[ьией].{0,30}/g)||[]).join(' / '));
  ok(await p.$$eval('.ca-goal .ca-bar', l => l.length) === 0, 'no progress bars on requests');
  await p.screenshot({ path: SHOT + 'v60-1-psy-card.png' });
  await p.evaluate(() => { const S = __t.S(), ui = __t.ui(); const c = S.clients.find(x => x.goals && x.goals.some(g => !g.arch)); const g = c.goals.find(g => !g.arch); ui.stack.push({ type: 'goal', c: c.id, g: g.id }); __t.render() });
  await p.waitForTimeout(300);
  const gv = await p.innerText('#ca-app');
  ok(/Запрос/i.test(gv) && /Завершить запрос/.test(gv) && !/Стало лучше|Отложить/.test(gv) && /Насколько это сейчас влияет на жизнь клиента/.test(gv) && !/цел[ьией]/i.test(gv), 'request screen wording');
  ok(!/ближе/.test(gv), 'no «насколько ближе»');
  await p.click('[data-act="mark-set"][data-v="0"]'); await p.waitForTimeout(200);
  ok(/Оценка записана: 0 из 10/.test(await p.innerText('#ca-app')), 'a tap on 0 saves the mark at once');
  await p.screenshot({ path: SHOT + 'v60-2-psy-request.png' });
  // the client of a psychologist sees the status but cannot change it
  await p.evaluate(() => { const ui = __t.ui(); ui.role = 'client'; __t.render() });
  await p.waitForTimeout(200);
  const cv = await p.innerText('#ca-app');
ok(!(await p.$('[data-act="goal-done"]')) && !(await p.$('[data-act="gstatus"]')) && /Завершает запрос психолог/.test(cv), 'client: cannot finish the request');
  // v69 (COACH-207): one button instead of statuses
  await p.evaluate(() => { __t.ui().role = 'coach'; __t.render() }); await p.click('[data-act="goal-done"]'); await p.waitForTimeout(300);
  ok(/Запрос завершён/.test(await p.innerText('#ca-app')) && await p.evaluate(() => { const u = __t.ui().stack.slice(-1)[0]; return __t.S().clients.find(c => c.id === u.c).goals.find(g => g.id === u.g).status }) === 'done', 'request finished');
  await p.click('[data-act="goal-done"]'); await p.waitForTimeout(200); ok(/Завершить запрос/.test(await p.innerText('#ca-app')), 'and returned to work');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
