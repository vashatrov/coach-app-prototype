// v72 (COACH-165): app feedback by voice (record, listen, delete, send) and the listening page from the Notion card. Fake microphone.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  let sent = null, fail = '';
  await p.route('**/rest/v1/rpc/**', r => { const f = r.request().url().split('/').pop(); if (/^ca_app_feedback/.test(f)) sent = { f, b: JSON.parse(r.request().postData()) };
    if (f === 'ca_app_feedback_audio') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sent.b.p_token[0] === '1' ? { id: 7, at: new Date().toISOString(), role: 'client', sec: 2, body: '<b>Привет</b>', audio: window_audio } : null) });
    return fail ? r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ message: fail }) }) : r.fulfill({ status: 200, contentType: 'application/json', body: '7' }) });
  await p.route('**/auth/v1/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  let window_audio = '';
  const T = () => p.innerText('#ca-app'), url = 'file://' + __dirname + '/../index.html';
  const open = async () => { await p.click('.ca-ndava'); await p.waitForTimeout(300); await p.click('[data-act="app-fb"]'); await p.waitForTimeout(300) };
  await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400); await open();
  ok(/Голосом можно после входа/.test(await T()) && !(await p.$('[data-act="vr-start"]')), 'without an account: text only, with a hint');
  await p.evaluate(() => localStorage.setItem('coachapp-auth-v1', JSON.stringify({ email: 'a@b.c', at: 'x', rt: 'y', exp: Date.now() + 36e5 }))); await p.reload(); await p.waitForTimeout(500);
  if (await p.$('[data-act="pick"]')) await p.click('[data-act="pick"]'); await open();
  await p.fill('#sh-afb', 'Начало'); await p.screenshot({ path: SHOT + 'v72-1-form.png' });
  await p.click('[data-act="vr-start"]'); await p.waitForSelector('[data-act="vr-stop"]'); ok(await p.inputValue('#sh-afb') === 'Начало', 'the text stays when recording starts');
  await p.fill('#sh-afb', 'Начало и ещё'); await p.waitForTimeout(2200); ok(/0:0[23] из 3:00/.test(await T()), 'timer runs'); await p.screenshot({ path: SHOT + 'v72-2-rec.png' });
  await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(100); ok(!sent && /Сначала остановите/.test(await T()), 'cannot send while recording');
  await p.click('[data-act="vr-stop"]'); await p.waitForSelector('audio.ca-vra'); ok(/Запись, 0:0[23]/.test(await T()) && await p.inputValue('#sh-afb') === 'Начало и ещё', 'recorded, text kept');
  ok(await p.evaluate(() => new Promise(r => { const a = document.querySelector('audio'); if (a.readyState) return r(true); a.onloadedmetadata = () => r(true); a.onerror = () => r(false) })), 'the recording plays'); await p.waitForTimeout(2000); await p.screenshot({ path: SHOT + 'v72-3-done.png' });
  await p.click('[data-act="vr-del"]'); ok(!(await p.$('audio')) && await p.$('[data-act="vr-start"]'), 'can be deleted and recorded again');
  await p.click('[data-act="vr-start"]'); await p.waitForSelector('[data-act="vr-stop"]'); await p.waitForTimeout(1300); await p.click('[data-act="vr-stop"]'); await p.waitForSelector('audio');
  await p.fill('#sh-afb', ''); fail = 'rate limit'; await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(500); ok(await p.$('audio') && /Слишком много/.test(await T()), 'on error the recording stays');
  fail = ''; sent = null; await p.waitForTimeout(1900); await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(500);
  ok(sent && sent.f === 'ca_app_feedback_voice' && /^data:audio\/(mp4|webm);base64,[A-Za-z0-9+/]{100}/.test(sent.b.p_audio) && sent.b.p_sec >= 1 && sent.b.p_body === '' && sent.b.p_role === 'coach', 'sent by voice only: ' + (sent && sent.b.p_audio.slice(0, 30) + ' ' + sent.b.p_audio.length)); ok(/Спасибо/.test(await T()), 'thanks');
  window_audio = sent.b.p_audio; sent = null;
  await p.click('[data-act="app-fb"]'); await p.fill('#sh-afb', 'Только текст'); await p.click('.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(400); ok(sent.f === 'ca_app_feedback' && !('p_audio' in sent.b), 'text goes the old way');
  // closing the form stops the microphone
  await p.evaluate(() => { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = c => g(c).then(s => window.__st = s) });
  await p.click('[data-act="app-fb"]'); await p.click('[data-act="vr-start"]'); await p.waitForSelector('[data-act="vr-stop"]'); await p.click('.ca-ov .ca-sheetbar [data-act="close"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => __st.getTracks().every(t => t.readyState === 'ended')), 'closing the form turns the microphone off');
  await p.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error('x'), { name: 'NotAllowedError' })) });
  await p.click('[data-act="app-fb"]'); await p.click('[data-act="vr-start"]'); await p.waitForTimeout(100); ok(/Нет доступа к микрофону/.test(await T()), 'no permission: says what to do');
  // listening page
  const q = await ctx.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.route('**/rest/v1/rpc/ca_app_feedback_audio', r => { const t = JSON.parse(r.request().postData()).p_token; r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(t[0] === '1' ? { id: 7, at: new Date().toISOString(), role: 'client', sec: 2, body: '<b>Привет</b>', audio: window_audio } : null) }) });
  await q.goto(url + '#voice=11111111-1111-1111-1111-111111111111'); await q.waitForSelector('audio'); const qt = await q.innerText('#ca-app'); ok(/Клиент · 0:02/.test(qt) && /<b>Привет<\/b>/.test(qt), 'listening page, text is escaped'); await q.screenshot({ path: SHOT + 'v72-4-listen.png' });
  await q.goto('about:blank'); await q.goto(url + '#voice=21111111-1111-1111-1111-111111111111'); await q.waitForTimeout(400); ok(/Записи нет/.test(await q.innerText('#ca-app')), 'wrong key');
  ok(!errs.length, 'no page errors ' + errs.join()); await b.close();
})();
