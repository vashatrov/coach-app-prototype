// v28: coach session screen in the iOS layout: header card, notes on top, rare actions in «…».
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')));
  const txt = async () => (await p.evaluate(() => document.getElementById('ca-app').textContent)).replace(/ /g, ' ');
  await p.goto('file://' + __dirname + '/../index.html');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  await p.click('.ca-scroll [data-act="open-note"]'); await p.waitForTimeout(400);
  ok(await p.$('.ca-ndhead .ca-ndwhen'), 'header card with the date');
  let t = await txt();
  ok(t.indexOf('Что подготовить') < t.indexOf('Заметки для себя') && t.includes('Заметки для клиента'), 'preparation and notes on the screen');
  ok(!t.includes('Клиент не пришёл'), 'no-show is not on the screen');
  await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(300);
  const d = await st(); let c = null, s = null;
  for (const x of d.clients) { const y = x.sessions.filter(q => q.status === 'confirmed' && new Date(q.date) < new Date()).pop(); if (y && !(x.pkgs || []).length) { c = x; s = y; break } }
  if (!c) { c = d.clients.find(x => x.name.startsWith('Анна')); s = c.sessions.filter(q => q.status === 'confirmed' && new Date(q.date) < new Date()).pop() }
  await p.evaluate(([ci, si]) => { }, [c.id, s.id]);
  await p.click('[data-act="tab"][data-v="clients"]'); await p.waitForTimeout(300);
  await p.click(`[data-act="open-client"][data-c="${c.id}"]`); await p.waitForTimeout(300);
  await p.click('[data-act="nd-seg"][data-v="s"]'); await p.waitForTimeout(300);
  await p.click(`[data-act="open-note"][data-s="${s.id}"]`); await p.waitForTimeout(400);
  await p.click('[data-act="nds-menu"]'); await p.waitForTimeout(300);
  t = await p.evaluate(() => document.querySelector('.ca-act').textContent);
  ok(t.includes('Изменить дату и время') && t.includes('Клиент не пришёл'), '«…» has time fix and no-show');
  await p.click('[data-act="nds-noshow"]'); await p.waitForTimeout(300);
  const ns = async () => (await st()).clients.find(x => x.id === c.id).sessions.find(x => x.id === s.id);
  ok((await ns()).noshow === true, 'no-show saved');
  ok((await txt()).includes('Неявка'), 'no-show tag in header');
  await p.click('[data-act="nds-menu"]'); await p.waitForTimeout(300);
  const want = (await ns()).paid === true ? 'false' : 'true';
  if (await p.$(`[data-act="nds-pay"][data-v="${want}"]`)) {
    await p.click(`[data-act="nds-pay"][data-v="${want}"]`); await p.waitForTimeout(300);
    ok(String((await ns()).paid) === want, 'payment set from «…»');
  } else { console.log('skip payment: session is in a package'); await p.click('.ca-act [data-act="close"]'); await p.waitForTimeout(200) }
  await p.click('[data-act="nds-menu"]'); await p.waitForTimeout(300);
  await p.click('[data-act="nds-noshow"]'); await p.waitForTimeout(300);
  ok(!(await ns()).noshow, 'no-show removed');
  ok(errs.length === 0, 'no page errors ' + errs.join(';'));
  await b.close();
})();
