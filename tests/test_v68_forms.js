// v68 (COACH-204): text typed in a form survives redraws, a tap beside the form and the deadline calendar. Demo data.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message));
  await p.route(/app\.js$/, async r => { const fs = require('fs'); let src = fs.readFileSync(__dirname + '/../app.js', 'utf8');
    src = src.replace('function psy(){', 'function psy(){if(window.__psy)return true;');
    src = src.replace(/\}\)\(\);\s*$/, 'window.__t={render:render,safe:safeRender,toast:toast,S:function(){return S},ui:function(){return ui}};})();');
    r.fulfill({ contentType: 'application/javascript', body: src }) });
  await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(500);
  const open = (sh) => p.evaluate(sh => { const ui = __t.ui(); ui.role = 'coach'; ui.sheet = Object.assign({ c: __t.S().clients[0].id }, sh); __t.render() }, sh);
  const act = (a, k) => p.click('[data-act="' + a + '"]' + (k != null ? '[data-k="' + k + '"]' : ''));
  const V = (id) => p.$eval('#' + id, e => e.type === 'checkbox' ? e.checked : e.value);
  const pad = n => String(n).padStart(2, '0');

  // the case from the video: psychologist, new request, deadline
  await p.evaluate(() => { window.__psy = true });
  await open({ type: 'ngoal' }); await p.waitForTimeout(350);
  ok(/Новый запрос/.test(await p.innerText('.ca-ov')), 'psychologist: «Новый запрос»');
  await p.fill('#sh-gt', 'Тестовый запрос');
  await act('dl-open');
  ok(await V('sh-gt') === 'Тестовый запрос', 'text stays when the calendar opens');
  ok(/Не выбран/.test(await p.innerText('.ca-dlb')), 'no date until one is picked');
  await p.waitForTimeout(350);
  ok(await p.evaluate(() => document.activeElement.id !== 'sh-gt'), 'the title does not grab focus back');
  await act('dl-nav', 1);
  await p.screenshot({ path: SHOT + 'v68-1-calendar.png' });
  const nx = new Date(); nx.setDate(1); nx.setMonth(nx.getMonth() + 1); const key = nx.getFullYear() + '-' + pad(nx.getMonth() + 1) + '-15';
  await act('dl-set', key);
  ok(/15/.test(await p.innerText('.ca-dlb')) && await V('sh-gt') === 'Тестовый запрос', 'date picked, text stays');
  await act('dl-open'); await p.click('.ca-dlx');
  ok(/Не выбран/.test(await p.innerText('.ca-dlb')) && await V('sh-gt') === 'Тестовый запрос', 'date cleared, text stays');
  await act('dl-open'); await act('dl-nav', 1); await act('dl-set', key);
  // background update while a field is focused, then the focus leaves
  await p.focus('#sh-gt'); await p.evaluate(() => { __t.safe(); document.activeElement.blur() }); await p.waitForTimeout(60);
  ok(await V('sh-gt') === 'Тестовый запрос', 'background update + tap on an empty place: text stays');
  await p.evaluate(() => __t.toast('x', true)); await p.waitForTimeout(2000);
  ok(await V('sh-gt') === 'Тестовый запрос', 'a message on top does not clear the form');
  await p.mouse.click(195, 30); await p.waitForTimeout(50);
  ok(await p.$('#sh-gt') && await V('sh-gt') === 'Тестовый запрос', 'a tap beside a filled form keeps it');
  await act('sheet-ok');
  const g = await p.evaluate(() => { const c = __t.S().clients[0]; return c.goals[c.goals.length - 1] });
  ok(g.title === 'Тестовый запрос' && g.deadline === key, 'request saved with its deadline');
  await p.evaluate(() => { window.__psy = false });
  // saved goal: change and clear
  await p.evaluate(id => { const ui = __t.ui(); ui.stack = [{ type: 'goal', c: __t.S().clients[0].id, g: id }]; __t.render() }, g.id);
  await act('dl-open'); await p.click('.ca-dlx');
  ok(await p.evaluate(id => __t.S().clients[0].goals.find(x => x.id === id).deadline, g.id) === null, 'deadline of a saved goal can be cleared');
  // an empty form still closes on a tap beside it
  await open({ type: 'ngoal' }); await p.mouse.click(195, 30); await p.waitForTimeout(50);
  ok(!(await p.$('.ca-ov')), 'an empty form closes on a tap beside it');
  await open({ type: 'ngoal' }); ok(await V('sh-gt') === '', 'next form starts empty'); 
  await p.fill('#sh-gt', 'abc'); await p.click('.ca-ov [data-act="close"]'); ok(!(await p.$('.ca-ov')), '«Отмена» closes a filled form');
  // every other form: fill all fields, redraw, compare
  const day = key;
  const forms = [{ type: 'ntask' }, { type: 'client' }, { type: 'nsess', cid: null, k: day, from: '10:00', dur: 60, agreed: true, cmt: '' }, { type: 'npkg', n: 5, price: '', at: day, paid: false }, { type: 'space' }, { type: 'appfb', text: '' }, { type: 'day', pick: true, k: day, from: '10:00', to: '18:00' }];
  for (const f of forms) {
    await open(f); await p.waitForTimeout(280);
    const r = await p.evaluate(() => { const q = () => [...document.querySelectorAll('.ca-ov input[id^="sh-"],.ca-ov textarea[id^="sh-"],.ca-ov select[id^="sh-"]')];
      const set = e => { if (e.type === 'checkbox') e.checked = !e.checked; else if (e.tagName === 'SELECT') e.selectedIndex = e.options.length - 1; else e.value = e.type === 'date' ? '2027-02-03' : e.type === 'time' ? '11:30' : e.type === 'number' ? '7' : 'текст ' + e.id };
      q().forEach(set); const snap = () => q().map(e => e.id + '=' + (e.type === 'checkbox' ? e.checked : e.value)).join('|'); const a = snap(); __t.render(); __t.toast('x'); return { a, b: snap(), n: q().length } });
    ok(r.n > 0 && r.a === r.b, f.type + ': ' + r.n + ' fields survive a redraw' + (r.a === r.b ? '' : '\n' + r.a + '\n' + r.b));
  }
  // task: template wins over typed text, new step field keeps text on redraw and empties after adding
  await p.evaluate(() => { const ui = __t.ui(), c = __t.S().clients[0]; ui.sheet = null; ui.stack = [{ type: 'ctask', c: c.id, t: c.tasks[0].id }]; __t.render() });
  await p.fill('#ca-new-step', 'Шаг А'); await p.evaluate(() => __t.toast('x')); ok(await V('ca-new-step') === 'Шаг А', 'new step text survives a redraw');
  await p.click('[data-act="add-step"]'); ok(await V('ca-new-step') === '', 'step field is empty after adding');
  await p.evaluate(() => { window.__psy = true }); await open({ type: 'ntask' }); await p.fill('#sh-tt', 'моё'); await p.click('[data-act="tpl"][data-v="d0"]');
  ok(await V('sh-tt') !== 'моё', 'a template replaces the text');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
