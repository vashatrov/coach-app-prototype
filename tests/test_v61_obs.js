// v61 (P-4, COACH-198): «Самонаблюдение» in the client diary of a psychologist's client; shared entries in the
// psychologist's client card and in «Что обсудить» of the next session. Demo data, psy() forced on through a test hook.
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
  const T = await p.innerText('#ca-app');
  // plain coach demo: no self-observation anywhere
  await p.evaluate(() => { const S = __t.S(), ui = __t.ui(); const c = S.clients.find(x => x.name.startsWith('Анна')); ui.role = 'client'; S.currentClientId = c.id; ui.stack = [{ type: 'diary', c: '' }]; __t.render() });
  ok(!/Самонаблюдение/i.test(await p.innerText('#ca-app')), 'coach client: no «Самонаблюдение»');
  await p.evaluate(() => { window.__psy = true; __t.render() });
  ok(/Самонаблюдение/i.test(await p.innerText('#ca-app')), 'psy client: block in the diary');
  await p.click('[data-act="new-obs"]'); await p.waitForTimeout(200);
  const v = await p.innerText('#ca-app');
  ok(/Ситуация/i.test(v) && /Мысли/i.test(v) && /Чувства/i.test(v) && /Тело/i.test(v) && /Что я сделал/i.test(v), 'five fields');
  await p.fill('[data-input="obtxt"][data-f="sit"]', 'Начальник при всех сказал, что отчёт плохой');
  await p.fill('[data-input="obtxt"][data-f="th"]', 'Я ни на что не гожусь');
  await p.click('[data-act="ob-fe"][data-v="1"]'); await p.click('[data-act="ob-fe"][data-v="1"]'); await p.waitForTimeout(100);
  ok(/Насколько сильно 6 из 10/.test(await p.innerText('#ca-app')), 'intensity 0–10');
  await p.check('[data-input="obshared"]', { force: true }); await p.waitForTimeout(200);
  ok(/Психолог увидит эту запись/.test(await p.innerText('#ca-app')), 'share toast');
  await p.screenshot({ path: SHOT + 'v61-1-client-obs.png' });
  const saved = await p.evaluate(() => { const S = __t.S(); const c = S.clients.find(x => x.name.startsWith('Анна')); return c.obs[0] });
  ok(saved && saved.shared && saved.fe === 6 && /отчёт/.test(saved.sit), 'entry stored');
  // psychologist side
  await p.evaluate(() => { const S = __t.S(), ui = __t.ui(); const c = S.clients.find(x => x.name.startsWith('Анна')); ui.role = 'coach'; ui.stack = [{ type: 'client', c: c.id }]; __t.render() });
  await p.waitForTimeout(200);
  const card = await p.innerText('#ca-app');
  ok(/Самонаблюдение/i.test(card) && /1 запись/.test(card), 'card row: 1 запись');
  await p.click('[data-act="open-obsl"]'); await p.waitForTimeout(200);
  ok(/Начальник при всех/.test(await p.innerText('#ca-app')), 'list shows the entry');
  await p.click('[data-act="open-obs"]'); await p.waitForTimeout(200);
  const ov = await p.innerText('#ca-app');
  ok(/Я ни на что не гожусь/.test(ov) && /6 из 10/.test(ov) && !(await p.$('textarea[data-input="obtxt"]')), 'read-only entry for the psychologist');
  await p.screenshot({ path: SHOT + 'v61-2-psy-obs.png' });
  // next session: «Что обсудить»
  await p.evaluate(() => { const S = __t.S(), ui = __t.ui(); const c = S.clients.find(x => x.name.startsWith('Анна')); const ns = c.sessions.filter(s => new Date(s.date) > new Date() && s.status !== 'cancelled').sort((a, b) => new Date(a.date) - new Date(b.date))[0]; ui.nd = true; ui.stack = [{ type: 'note', c: c.id, s: ns.id }]; __t.render() });
  await p.waitForTimeout(200);
  ok(/Что обсудить/i.test(await p.innerText('#ca-app')) && /Начальник при всех/.test(await p.innerText('#ca-app')), 'next session: «Что обсудить»');
  await p.screenshot({ path: SHOT + 'v61-3-discuss.png' });
  // unshare: gone for the psychologist
  await p.evaluate(() => { const S = __t.S(); const c = S.clients.find(x => x.name.startsWith('Анна')); c.obs[0].shared = false; __t.render() });
  ok(!/Что обсудить/i.test(await p.innerText('#ca-app')), 'unshared entry disappears');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close();
})();
