// v66 (pkg 21): sessions on a day off / vacation (move, cancel, keep), several day groups in the week template,
// visible settings entry and «Правила отмены» status in the coach profile.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const txt = () => p.evaluate(() => document.body.innerText);
  const key = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
  await p.goto('file://' + __dirname + '/../index.html');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  ok(await p.$('.ca-ndava .ca-ndgear'), 'avatar has a gear badge (settings entry)');
  await p.click('.ca-ndava'); await p.waitForTimeout(300);
  ok((await txt()).includes('Рабочее время и календарь'), 'profile: «Работа» group with working time');
  ok(/Правила отмены и переноса\s*(Заданы|Не заданы)/.test(await txt()), 'profile: rules status');
  await p.click('[data-act="open-calset"]'); await p.waitForTimeout(300);
  ok((await txt()).includes('Настройки календаря'), 'opens calendar settings');
  // vacation for the next 14 days
  await p.click('[data-act="add-exc"]'); await p.waitForTimeout(300);
  await p.fill('#sh-date', key(1)); await p.fill('#sh-date2', key(14));
  await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(500);
  let t = await txt();
  ok(t.includes('Сессии в нерабочее время'), 'after the vacation the affected sessions open');
  const n0 = (await p.$$('.ca-scroll [data-act="off-keep"], [data-act="off-keep"]')).length;
  ok(n0 >= 2, 'several affected sessions listed: ' + n0);
  await p.click('[data-act="off-keep"] >> nth=0'); await p.waitForTimeout(300);
  ok((await p.$$('[data-act="off-keep"]')).length === n0 - 1, 'keep removes one from the list');
  ok((await txt()).includes('Вы оставили'), 'kept session shown under «Вы оставили»');
  await p.click('[data-act="off-cancel"] >> nth=0'); await p.waitForTimeout(300);
  ok((await txt()).includes('Отменить сессию'), 'cancel sheet');
  await p.fill('#sh-rsn', 'Я в отпуске'); await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(400);
  ok((await p.$$('[data-act="off-keep"]')).length === n0 - 2, 'cancel removes one from the list');
  if (n0 >= 3) {
    await p.click('[data-act="off-move"] >> nth=0'); await p.waitForTimeout(300);
    ok((await txt()).includes('Перенести сессию'), 'move sheet');
    const dv = await p.inputValue('#sh-date'); ok(dv > key(14), 'move suggests a working day after the vacation: ' + dv);
    await p.fill('#sh-rsn', 'Отпуск'); await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(400);
    if (await p.$('.ca-ov')) { await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(400) }
    ok((await p.$$('[data-act="off-keep"]')).length === n0 - 3, 'move removes one from the list');
  }
  // state saved
  const st = await p.evaluate(() => { const r = []; for (let i = 0; i < localStorage.length; i++) r.push(localStorage.getItem(localStorage.key(i))); return r.join('') });
  ok(st.includes('"cby":"coach"') && st.includes('"keep":true'), 'cby and keep are stored');
  // reload: kept session no longer nags, remaining ones on Today
  await p.reload(); await p.waitForTimeout(600);
  const left = (await p.$$('[data-act="off-keep"]')).length;
  ok(left === Math.max(0, n0 - 3), 'Today lists the unresolved ones: ' + left);
  // several groups in one card
  await p.click('.ca-ndava'); await p.waitForTimeout(300); await p.click('[data-act="open-calset"]'); await p.waitForTimeout(300);
  await p.click('[data-act="add-rule"]'); await p.waitForTimeout(300);
  await p.click('[data-act="rule-add-g"]'); await p.waitForTimeout(200);
  ok((await p.$$('.ca-ov .ca-wdts')).length === 2, 'second group added in the same card');
  await p.click('[data-act="rule-wd"][data-g="1"][data-v="5"]'); await p.waitForTimeout(150);
  await p.click('[data-act="rule-wd"][data-g="0"][data-v="5"]'); await p.waitForTimeout(150);
  ok(await p.$('[data-act="rule-wd"][data-g="0"][data-v="5"].on') && !(await p.$('[data-act="rule-wd"][data-g="1"][data-v="5"].on')), 'a day moves between groups, never in both');
  await p.click('[data-act="rule-wd"][data-g="1"][data-v="6"]'); await p.waitForTimeout(150);
  await p.fill('#sh-from-1', '11:00'); await p.fill('#sh-to-1', '15:00');
  await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(400);
  if (!(await p.$('[data-act="add-rule"]'))) { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(300) }
  t = await txt();
  ok(t.includes('11:00–15:00'), 'both groups saved at once');
  const r1 = (await p.$$('[data-act="rule-del-ask"]')).length;
  await p.click('[data-act="rule-del-ask"] >> nth=' + (r1 - 1)); await p.waitForTimeout(300);
  await p.click('[data-act="confirm-ruledel"]'); await p.waitForTimeout(400);
  if (!(await p.$('[data-act="add-rule"]'))) { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(300) }
  const r2 = (await p.$$('[data-act="rule-del-ask"]')).length; ok(r2 === r1 - 1, 'group deleted right from the list ' + r1 + '→' + r2 + ' ' + (await txt()).slice(0, 200).replace(/\n/g, ' '));
  await p.screenshot({ path: __dirname + '/v66-1-calset.png' });
  ok(errs.length === 0, 'no page errors ' + errs.join(';'));
  await b.close();
})();
