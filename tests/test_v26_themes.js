// v26: themes from the iOS app (Лён, Шалфей, Туман, Графит, Мокко, «Как в системе»), old values migrate.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const cls = () => p.evaluate(() => document.getElementById('ca-root').className);
  const v = n => p.evaluate(n => getComputedStyle(document.getElementById('ca-root')).getPropertyValue(n).trim(), n);
  await p.goto('file://' + __dirname + '/../index.html');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  ok((await cls()).includes('th-linen') && !(await cls()).includes('ca-dark'), 'default theme Лён');
  ok((await v('--bg')).toUpperCase() === '#F5F2EC' && (await v('--accent')).toUpperCase() === '#8A7560', 'Лён colours from iOS');
  for (const [old, now, dark] of [['auto', 'linen', false], ['light', 'linen', false], ['dark', 'graphite', true]]) {
    await p.evaluate(o => localStorage.setItem('coachapp-theme', JSON.stringify(o)), old); await p.reload(); await p.waitForTimeout(300);
    const c = await cls(); ok(c.includes('th-' + now) && c.includes('ca-dark') === dark, `old «${old}» → ${now}`);
  }
  await p.emulateMedia({ colorScheme: 'dark' }); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.setItem('coachapp-theme', JSON.stringify('system'))); await p.reload(); await p.waitForTimeout(300);
  ok((await cls()).includes('th-graphite'), '«Как в системе» at night → Графит');
  await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(200);
  ok((await cls()).includes('th-linen'), '…and follows the system switch to Лён');
  await p.click('[data-act="nd-prof"]'); await p.waitForTimeout(300);
  await p.click('[data-act="open-look"]'); await p.waitForTimeout(400); // v58: themes moved to «Оформление»
  const names = await p.$$eval('[data-act="theme"] span', l => l.map(e => e.textContent));
  ok(names.join() === 'Как в системе,Лён,Шалфей,Туман,Графит,Мокко', 'profile lists 6 themes');
  await p.click('[data-act="theme"][data-v="mocha"]'); await p.waitForTimeout(300);
  ok((await cls()).includes('th-mocha') && (await cls()).includes('ca-dark'), 'pick Мокко');
  ok(JSON.parse(await p.evaluate(() => localStorage.getItem('coachapp-theme'))) === 'mocha', 'saved on device');
  ok(await p.$('[data-act="theme"][data-v="mocha"].on'), 'chosen theme marked');
  ok((await v('--on-accent')).toUpperCase() === '#221E1B', 'dark text on light accent');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.ca-large,.ca-ndh,.ca-nd .ca-gh')).fontFamily.includes('serif')), 'serif screen titles');
  ok(errs.length === 0, 'no page errors ' + errs.join(';'));
  await b.close();
})();
