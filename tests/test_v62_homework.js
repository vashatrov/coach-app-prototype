// v62 (P-5, COACH-199): «Домашние задания» wording, 5 homework templates in the psychologist's new task sheet,
// «Вести дневник самонаблюдения N дней» ticks one step per diary day on the client side. Demo data, psy() forced on.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push(e.message));
  await p.route(/app\.js$/, async r => { const fs = require('fs'); let src = fs.readFileSync(__dirname + '/../app.js', 'utf8');
    src = src.replace('function psy(){', 'function psy(){if(window.__psy)return true;');
    src = src.replace(/\}\)\(\);\s*$/, 'window.__t={render:render,S:function(){return S},ui:function(){return ui}};})();');
    r.fulfill({ contentType: 'application/javascript', body: src }) });
  await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(600);
  const anna = () => p.evaluate(() => __t.S().clients.find(x => x.name.startsWith('Анна')).id);
  const cid = await anna();
  // coach: no templates
  await p.evaluate(c => { const ui = __t.ui(); ui.sheet = { type: 'ntask', c }; __t.render() }, cid);
  ok(!(await p.$('[data-act="tpl"]')), 'coach: no ready templates');
  await p.evaluate(() => { window.__psy = true; __t.render() });
  ok(await p.$$eval('[data-act="tpl"]', l => l.length) === 5, 'psy: 5 templates');
  ok(/Новое домашнее задание/.test(await p.innerText('#ca-app')), 'sheet title');
  await p.click('[data-act="tpl"][data-v="d0"]');
  ok((await p.inputValue('#sh-tt')) === 'Вести дневник самонаблюдения' && !!(await p.$('#sh-dn')), 'diary template fills title and days');
  await p.selectOption('#sh-dn', '3');
  await p.waitForTimeout(600); await p.screenshot({ path: SHOT + 'v62-1-templates.png' });
  await p.click('[data-act="sheet-ok"]'); await p.waitForTimeout(200);
  const t = await p.evaluate(c => { const x = __t.S().clients.find(y => y.id === c).tasks.slice(-1)[0]; return { dn: x.dn, n: x.steps.length, from: x.dfrom, title: x.title } }, cid);
  ok(t.dn === 3 && t.n === 3 && !!t.from, 'task with 3 diary steps');
  // headers
  await p.evaluate(c => { const ui = __t.ui(); ui.nd = false; ui.role = 'coach'; ui.stack = [{ type: 'tasks', c }]; __t.render() }, cid);
  ok(/Все домашние задания/.test(await p.innerText('#ca-app')), 'Все домашние задания');
  // client writes diary
  await p.evaluate(c => { const S = __t.S(), ui = __t.ui(); ui.role = 'client'; S.currentClientId = c; ui.stack = [{ type: 'diary', c: '' }]; __t.render() }, cid);
  await p.click('.ca-mood >> nth=3'); await p.waitForTimeout(200);
  let st = await p.evaluate(c => { const x = __t.S().clients.find(y => y.id === c).tasks.find(y => y.dn); return [x.steps.filter(s => s.done).length, x.done] }, cid);
  ok(st[0] === 1 && !st[1], 'today counts: 1 of 3');
  await p.evaluate(c => { const S = __t.S(); const cl = S.clients.find(y => y.id === c); const k = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) };
    cl.diary.push({ day: k(1), mood: 3, text: '', shared: false, at: new Date().toISOString() }); cl.obs = cl.obs || []; cl.obs.push({ id: 'ob-x-abcd', day: k(2), sit: 'x', th: '', feel: '', fe: null, body: '', act: '', shared: false, at: new Date().toISOString() }); __t.render() }, cid);
  st = await p.evaluate(c => { const x = __t.S().clients.find(y => y.id === c).tasks.find(y => y.dn); return [x.steps.filter(s => s.done).length, x.done] }, cid);
  ok(st[0] === 3 && st[1], 'three days (diary + self-observation) complete the task');
  await p.evaluate(() => { const ui = __t.ui(); ui.stack = []; ui.tab.client = 'progress'; ui.nd = true; __t.render() });
  await p.screenshot({ path: SHOT + 'v62-2-client-tasks.png' });
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
