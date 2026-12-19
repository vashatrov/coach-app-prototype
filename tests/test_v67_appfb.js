// v67 (pkg 22, COACH-176): «Написать отзыв о приложении» in the profile sends role, name, text, version, platform to ca_app_feedback.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  let sent = null, mode = 'ok';
  await p.route('**/rest/v1/rpc/ca_app_feedback', r => { sent = JSON.parse(r.request().postData()); return mode === 'ok' ? r.fulfill({ status: 200, body: '7', contentType: 'application/json' }) : r.fulfill({ status: 400, body: JSON.stringify({ message: 'rate limit' }), contentType: 'application/json' }) });
  await p.goto('file://' + __dirname + '/../index.html');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  await p.click('.ca-ndava'); await p.waitForTimeout(300);
  ok(await p.$('[data-act="app-fb"]'), 'profile has «Написать отзыв о приложении»');
  await p.click('[data-act="app-fb"]'); await p.waitForTimeout(300);
  const foot = await p.evaluate(() => document.querySelector('.ca-ov').textContent);
  ok(foot.includes('коуч') && /v\d+/.test(foot) && foot.includes('веб'), 'sheet says what is sent with the text');
  await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(300);
  ok(sent === null && await p.$('.ca-ov'), 'empty text is not sent');
  mode = 'err'; await p.fill('#sh-afb', 'Не нашла, где отпуск'); await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(600);
  ok(await p.$('.ca-ov') && (await p.inputValue('#sh-afb')) === 'Не нашла, где отпуск', 'on error the sheet stays with the text');
  ok((await p.evaluate(() => document.body.innerText)).includes('Слишком много отзывов'), 'rate limit message');
  mode = 'ok'; sent = null; await p.waitForTimeout(1900); await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(600);
  ok(sent && sent.p_role === 'coach' && sent.p_body === 'Не нашла, где отпуск' && /^v\d+/.test(sent.p_version) && /^веб, /.test(sent.p_platform) && sent.p_name, 'request has role, name, text, version, platform');
  ok(!(await p.$('.ca-ov')) && (await p.evaluate(() => document.body.innerText)).includes('Спасибо'), 'sheet closes with thanks');
  await p.screenshot({ path: __dirname + '/v67-1-profile.png' });
  ok(errs.length === 0, 'no page errors ' + errs.join(';'));
  await b.close();
})();
