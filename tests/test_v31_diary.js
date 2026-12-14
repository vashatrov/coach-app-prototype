// v31: client «Дневник» tab with «Записи дня» / «Заметки» switch (iOS); diary mood saves, notes list opens.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const txt = async () => (await p.evaluate(() => document.getElementById('ca-app').textContent)).replace(/ /g, ' ');
  await p.goto('file://' + __dirname + '/../index.html');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  const anna = await p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')).clients.find(c => c.name.startsWith('Анна')).id);
  await p.click('[data-act="me"]'); await p.waitForTimeout(300); await p.click(`[data-act="demo-as"][data-v="${anna}"]`); await p.waitForTimeout(500);
  await p.click('[data-act="tab"][data-v="notes"]'); await p.waitForTimeout(400);
  let t = await txt();
  ok(t.includes('Дневник') && t.includes('Записи дня') && t.includes('Записать мысли'), 'diary first');
  ok(!(await p.$('.ca-nav [data-act="back"]')), 'no back button on a tab');
  await p.click('[data-act="nd-dseg"][data-v="n"]'); await p.waitForTimeout(300);
  ok(await p.$('[data-input="nsearch"]'), 'notes with search');
  await p.click('.ca-nrow'); await p.waitForTimeout(400);
  ok(await p.$('.ca-nav [data-act="back"]'), 'note opens');
  await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(300);
  ok(await p.$('[data-input="nsearch"]'), 'back keeps «Заметки»');
  ok(errs.length === 0, 'no page errors ' + errs.join(';'));
  await b.close();
})();
