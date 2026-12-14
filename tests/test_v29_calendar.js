// v29: coach calendar day as a list (iOS): sessions, free windows, busy time; tapping opens booking / session.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  await p.goto('file://' + __dirname + '/../index.html');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  await p.click('[data-act="tab"][data-v="calendar"]'); await p.waitForTimeout(400);
  ok(!(await p.$('.ca-tl')), 'no hour grid in new design');
  // find a future day with a session
  let found = false;
  for (let i = 0; i < 14 && !found; i++) {
    if (await p.$('.ca-agenda [data-act="open-note"]')) { found = true; break }
    await p.click('[data-act="cal-shift"][data-v="7"]').catch(() => {}); await p.waitForTimeout(100);
    for (let j = 0; j < 7; j++) { await p.click(`[data-act="cal-day"] >> nth=${j}`); await p.waitForTimeout(150); if (await p.$('.ca-agenda [data-act="open-note"]')) { found = true; break } }
  }
  ok(found, 'a day lists its sessions');
  ok(await p.$('.ca-agh .ca-ndwhen'), 'day title');
  const free = await p.$('[data-act="tl-tap"]');
  if (free) { await free.click(); await p.waitForTimeout(300); ok(await p.evaluate(() => document.body.textContent.includes('Новая сессия')), 'free window opens booking'); await p.getByText('Отмена', { exact: true }).first().click(); await p.waitForTimeout(400) }
  await p.click('.ca-agenda [data-act="open-note"]'); await p.waitForTimeout(400);
  ok(await p.$('.ca-ndhead'), 'session row opens the session screen');
  await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(300);
  await p.click('[data-act="day-menu"]'); await p.waitForTimeout(300);
  ok(await p.$('.ca-ov'), 'day «…» opens the day menu');
  ok(errs.length === 0, 'no page errors ' + errs.join(';'));
  await b.close();
})();
