const { chromium } = require('playwright');
const R = require(__dirname + '/rows.json'); R.client = R.coach;
(async () => {
  const b = await chromium.launch(); const errs = [], puts = [];
  const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1 };
  async function open(hash) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message));
    await p.route(/supabase|jsdelivr|unpkg/, async r => {
      const u = r.request().url(); if (!u.includes('/rpc/')) return r.abort();
      const fn = u.split('/rpc/')[1], body = JSON.parse(r.request().postData() || '{}');
      let res = '"2026-12-03T13:00:00Z"';
      if (fn === 'ca_get') res = JSON.stringify(R.coach); else if (fn === 'ca_client_get') res = JSON.stringify(R.client);
      else if (fn === 'ca_links_list') res = JSON.stringify(R.links); else if (fn === 'ca_invite') res = '"' + body.p_new + '"';
      else puts.push([fn, body]);
      r.fulfill({ status: 200, contentType: 'application/json', body: res });
    });
    await p.goto('file:///home/user/coach-app-prototype/index.html' + hash); await p.waitForTimeout(1200); return p;
  }
  const p = await open('#coach=k9707a3c3298747714f8e731696c32d93');
  await p.click('[data-act="tab"][data-v="calendar"]'); await p.waitForTimeout(300);
  for (let i = 0; i < 3; i++) { if (await p.$('[data-k="2026-12-10"].ca-wd')) break; await p.click('[data-act="cal-shift"][data-v="7"]'); await p.waitForTimeout(200) }
  await p.click('.ca-wd[data-k="2026-12-10"]'); await p.waitForTimeout(300);
  ok(await p.$eval('.ca-wtb', e => e.textContent) === '10:00–20:00', 'Dec10 template hours');
  const bz = await p.$$eval('.ca-busy', e => e.map(x => x.textContent)); ok(bz.join('|') === 'Перерыв 14:00–15:00|Занято 16:00–17:00', 'busy+break ' + bz);
  await p.click('.ca-wd[data-k="2026-12-11"]'); await p.waitForTimeout(300);
  ok(await p.$eval('.ca-wtb', e => e.textContent) === 'Выходной', 'Dec11 off');
  // make own hours on Dec 11 and check payload
  await p.click('[data-act="day-menu"]'); await p.waitForTimeout(300); await p.click('[data-act="day-hours"]'); await p.waitForTimeout(300);
  await p.fill('#sh-from', '12:00'); await p.fill('#sh-to', '18:00'); await p.click('.ca-sheetbar [data-act="sheet-ok"]'); await p.waitForTimeout(800);
  const dp = puts.filter(x => x[1].p_kind === 'day').pop(); console.log('     day put:', JSON.stringify(dp && dp[1].p_data));
  ok(dp && dp[1].p_data.own === true && dp[1].p_data.from === '12:00' && dp[1].p_data.off === false, 'own-hours payload');
  // template edit -> profile payload
  await p.click('[data-act="open-calset"]'); await p.waitForTimeout(300); await p.click('[data-act="preset"][data-v="all"]'); await p.waitForTimeout(800);
  const pp = puts.filter(x => x[1].p_kind === 'profile').pop(); ok(pp && pp[1].p_data.settings.week[0].days.length === 7, 'profile week payload');
  // all sessions shows noshow
  await p.click('[data-act="tab"][data-v="clients"]'); await p.waitForTimeout(300);
  await p.click('[data-act="open-allsess"]'); await p.waitForTimeout(300);
  ok((await p.innerText('#ca-app')).includes('Неявка'), 'noshow from server shown');
  // client
  const c = await open('#join=c02a3e9b1475f959cc964a63c2cff3eb5');
  await c.click('[data-act="tab"][data-v="booking"]'); await c.waitForTimeout(400);
  const days = await c.$$eval('.ca-day', e => e.map(x => x.getAttribute('data-k') + (x.disabled ? '-' : '+')));
  console.log('     client days:', days.slice(0, 12).join(' '));
  ok(days.includes('2026-12-11-') && days.includes('2026-12-12-') && days.includes('2026-12-10+'), 'client booking follows template+exceptions');
  await c.click('.ca-day[data-k="2026-12-10"]'); await c.waitForTimeout(300);
  const chips = await c.$$eval('.ca-chip', e => e.map(x => x.textContent)); console.log('     Dec10 chips:', chips.join(' '));
  ok(!chips.some(x => x.startsWith('14:00') || x.startsWith('16:00') || x.startsWith('13:30') || x.startsWith('15:30')), 'break and busy excluded');
  ok(errs.length === 0, 'no page errors ' + errs.join(';'));
  await b.close();
})();
