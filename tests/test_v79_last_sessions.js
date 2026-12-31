// v79: «Последние сессии» on the coach and psychologist home screen, marks for a missing note or tasks, «Все» opens the past list. Demo data.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const src = () => require('fs').readFileSync(__dirname + '/../app.js', 'utf8').replace('function psy(){', 'function psy(){if(window.__psy)return true;')
    .replace(/\}\)\(\);\s*$/, 'window.__t={render:render,S:function(){return S},ui:function(){return ui}};})();');
  const p = await cx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/app\.js$/, r => r.fulfill({ contentType: 'application/javascript', body: src() }));
  await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(400);
  const set = (psy) => p.evaluate(psy => { window.__psy = psy; const S = __t.S(), ui = __t.ui(); S.notes = [];
    const at = h => new Date(Date.now() + h * 36e5).toISOString();
    S.clients.forEach(c => { c.sessions = []; c.tasks = []; });
    const [a, b2] = S.clients;
    const s = (id, h, x) => Object.assign({ id, date: at(h), dur: 60, status: 'confirmed', crx: [] }, x);
    a.sessions = [s('full', -30, { note: 'Итоги' }), s('old', -600), s('fut', 50)];
    b2.sessions = [s('none', -5), s('noshow', -80, { noshow: true }), s('canc', -10, { status: 'cancelled' })];
    a.tasks = [{ id: 't1', title: 'Шаг', done: false, by: 'coach', sid: 'full', steps: [], rx: [], ord: 1 }];
    ui.role = 'coach'; ui.stack = []; ui.tab.coach = 'today'; ui.nd = true; __t.render() }, psy);
  const home = () => p.evaluate(() => [...document.querySelectorAll('#ca-app .ca-last')].map(e => e.dataset.s + ':' + e.querySelector('.ca-grow .ca-sub').textContent));
  await set(false);
  let r = await home();
  ok(r.map(x => x.split(':')[0]).join() === 'none,full,noshow', 'three newest held sessions: ' + r.join(' | '));
  ok(r[0] === 'none:Нет заметки · нет задач', 'both missing');
  ok(!/Нет/.test(r[1]) && !/Нет/.test(r[2]), 'nothing missing / no-show is not marked');
  await p.locator('#ca-app .ca-last').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: SHOT + 'v79-1-coach-home.png' });
  await p.click('#ca-app .ca-last[data-s="none"]'); ok(await p.locator('#ca-app textarea[data-input="note"]').count() === 1, 'row opens the session');
  await set(false); await p.click('#ca-app [data-act="open-allsess"][data-v="past"]');
  ok(await p.locator('#ca-app [data-act="open-note"]').count() === 4, '«Все» lists all past sessions');
  await set(true); r = await home(); ok(r[0] === 'none:Нет заметки · нет заданий', 'psychologist wording: ' + r[0]);
  await p.evaluate(() => { __t.S().clients.forEach(c => c.sessions = []); __t.render() });
  ok(!(await p.textContent('#ca-app')).includes('Последние сессии'), 'hidden without past sessions');
  // bell on the home screen: coach, psychologist, client
  for (const [role, psy, tab] of [['coach', false, 'today'], ['coach', true, 'today'], ['client', false, 'home']]) {
    await p.evaluate(([role, psy, tab]) => { window.__psy = psy; const S = __t.S(), ui = __t.ui(), c = S.clients[0]; S.currentClientId = c.id;
      c.sessions = [{ id: 'rq', date: new Date(Date.now() + 90 * 36e5).toISOString(), dur: 60, status: 'pending', wait: role === 'coach' ? 'coach' : 'client', crx: [] }];
      ui.role = role; ui.stack = []; ui.tab[role] = tab; ui.nd = true; __t.render() }, [role, psy, tab]);
    const who = psy ? 'psychologist' : role;
    ok(await p.locator('#ca-app header .ca-bell .ca-bdot').isVisible(), 'bell with a number: ' + who);
    ok(await p.locator('#ca-app .ca-tabbar .ca-badge').count() === 0, 'no second number on the home tab: ' + who);
    await p.screenshot({ path: SHOT + 'v79-2-' + who + '.png' });
    await p.click('#ca-app header .ca-bell');
    ok((await p.textContent('#ca-app .ca-nav-t')) === 'Уведомления', 'bell opens notifications: ' + who);
    await p.click('#ca-app .ca-nav-l button');
  }
  ok(!errs.length, 'no page errors ' + errs.join(';'));
  await b.close();
})();
