// Package 19 (v23): daily limit (COACH-162), exceptions for a period (COACH-163), client event about new steps (COACH-164).
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()) });
  await p.goto('file://' + __dirname + '/../index.html');
  await p.evaluate(() => (localStorage.clear(),localStorage.setItem('coachapp-nd-off','1'))); await p.reload(); await p.waitForTimeout(400);
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const act = async (a, extra) => { await p.click(`[data-act="${a}"]${extra || ''}`); await p.waitForTimeout(350) };
  const go = async (a, ds) => { await p.evaluate(([a, ds]) => { const b = document.createElement('button'); b.dataset.act = a; Object.assign(b.dataset, ds || {}); document.querySelector('#ca-app main').appendChild(b); b.click() }, [a, ds]); await p.waitForTimeout(350) };
  const txt = async () => (await p.evaluate(() => document.getElementById('ca-app').textContent)).replace(/ /g, ' ');
  const sheet = async () => (await p.evaluate(() => (document.querySelector('.ca-ov') || {}).textContent || '')).replace(/ /g, ' ');
  const st = async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')));
  const setSt = async s => { await p.evaluate(s => localStorage.setItem('coachapp-proto-v2', JSON.stringify(s)), s); await p.reload(); await p.waitForTimeout(500) };
  const cli = async n => (await st()).clients.find(c => c.name.startsWith(n));
  const shot = async n => p.screenshot({ path: SHOT + n + '.png' });
  const back = async () => { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350) };
  const as = async id => { while (await p.$('.ca-nav [data-act="back"]')) await back(); await act('me'); await act('demo-as', `[data-v="${id}"]`); await p.waitForTimeout(300) };
  const tab = async v => act('tab', `[data-v="${v}"]`);
  const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return d };
  const free = s => { const busy = new Set(); s.clients.forEach(c => c.sessions.forEach(x => busy.add(key(new Date(x.date))))); return busy };

  // ---- COACH-162: limit in settings
  ok((await st()).settings.maxM === 360, 'demo: limit 6 h a day');
  await tab('calendar'); await act('open-calset');
  let t = await txt();
  ok(t.includes('Не больше сессий в день') && t.includes('6 ч'), 'calendar settings show the limit');
  await act('maxm', '[data-v="-1"]'); ok((await st()).settings.maxM === 330, 'limit −30 min');
  for (let i = 0; i < 11; i++) await act('maxm', '[data-v="-1"]');
  ok((await st()).settings.maxM === 0 && (await txt()).includes('Без лимита'), 'limit down to «Без лимита»');
  await act('maxm', '[data-v="1"]'); await act('maxm', '[data-v="1"]'); await act('maxm', '[data-v="1"]');
  ok((await st()).settings.maxM === 90, 'limit set to 1.5 h');
  await p.$eval('#ca-maxm', e => e.scrollIntoView()); await shot('p19-1-limit');
  // pick two free weekdays (Mon–Fri, template 10–20) with no sessions
  let s = await st(); const busy = free(s); const days = [];
  for (let i = 2; i < 30 && days.length < 2; i++) { const d = plus(i), w = (d.getDay() + 6) % 7; if (w < 5 && !busy.has(key(d)) && !(days.length && key(plus(i - 1)) !== days[0])) days.push(key(d)); else if (days.length === 1) days.length = 0, (w < 5 && !busy.has(key(d)) && days.push(key(d))) }
  ok(days.length === 2, 'found two free working days ' + days.join(','));
  const D = days[0], D2 = days[1];
  const igor = s.clients.find(c => c.name.startsWith('Игорь'));
  const dt = new Date(D + 'T10:00'); igor.sessions.push({ id: 'lim-1', date: dt.toISOString(), dur: 90, status: 'confirmed', note: '', comment: '', ccomment: '', by: 'coach', wait: 'client' });
  await setSt(s);
  await as((await cli('Анна')).id);
  await act('open-booking');
  const dis = await p.$eval(`.ca-day[data-k="${D}"]`, e => e.disabled).catch(() => null);
  const en = await p.$eval(`.ca-day[data-k="${D2}"]`, e => e.disabled).catch(() => null);
  ok(dis === true, 'client: day with 1.5 h booked is closed');
  ok(en === false, 'client: next day still open');
  await shot('p19-2-client-booking');
  await back();
  await as('coach'); await tab('calendar');
  await go('cal-day', { k: D });
  ok((await txt()).includes('лимит набран'), 'coach calendar: «лимит набран» on that day');
  await go('cal-day', { k: D2 });
  ok(!(await txt()).includes('лимит набран'), 'coach calendar: no mark on a free day');

  // ---- COACH-163: period exception
  await act('open-calset'); await act('add-exc');
  t = await sheet(); ok(t.includes('По') && t.includes('Выходной (отпуск)'), 'exception sheet has «С» and «По»');
  const A = key(plus(40)), B = key(plus(53));
  await p.fill('#sh-date', A); await p.fill('#sh-date2', B);
  await shot('p19-3-period-sheet');
  await act('sheet-ok');
  s = await st();
  let offs = s.days.filter(d => d.off && d.key >= A && d.key <= B).length;
  ok(offs === 14, 'vacation: 14 days off saved (' + offs + ')');
  t = await txt(); ok(/14 дней/.test(t), 'exceptions list shows the period as one row');
  await shot('p19-4-period-list');
  await act('exc-range', `[data-k="${A}"]`);
  ok((await sheet()).includes('Убрать исключение на весь период'), 'period menu');
  await act('exc-edit');
  ok(await p.$eval('#sh-date2', e => e.value) === B, 'edit opens with the period');
  await p.fill('#sh-date2', key(plus(46))); await p.click('#sh-off'); await p.fill('#sh-from', '12:00'); await p.fill('#sh-to', '16:00');
  await act('sheet-ok');
  s = await st();
  ok(s.days.filter(d => d.key >= A && d.key <= key(plus(46)) && !d.off && d.own && d.from === '12:00').length === 7, 'period changed to 12–16 for 7 days');
  ok(!s.days.some(d => d.key > key(plus(46)) && d.key <= B && (d.off || d.own)), 'days cut from the period are back to the template');
  await act('exc-range', `[data-k="${A}"]`); await act('range-reset');
  s = await st(); ok(!s.days.some(d => d.key >= A && d.key <= B && (d.off || d.own)), 'period removed');
  await act('add-exc'); await p.fill('#sh-date', A); await p.fill('#sh-date2', key(plus(30))); await act('sheet-ok');
  ok((await sheet()).includes('По') && (await txt()).includes('«По» не может быть раньше «С»'), 'reverse period rejected');
  await go('close');

  // ---- COACH-164: new steps from the coach show up in the client's feed
  await as((await cli('Анна')).id);  // Anna opens the app once (feed snapshot)
  await as('coach');
  const anna = await cli('Анна'); const tk = anna.tasks.find(x => !x.done && !x.deleted);
  await go('open-task', { c: anna.id, t: tk.id });
  await p.fill('#ca-new-step', 'Позвонить наставнику'); await act('add-step');
  await p.fill('#ca-new-step', 'Записать итоги'); await act('add-step');
  const st1 = (await cli('Анна')).tasks.find(x => x.id === tk.id).steps;
  ok(st1.slice(-2).every(x => x.by === 'coach'), 'steps remember who added them');
  await as(anna.id);
  await act('open-feed'); t = await txt();
  ok(t.includes('Новые шаги (2) в задании «' + tk.title + '»'), 'client feed: «Новые шаги (2) в задании …»');
  await shot('p19-5-client-feed');
  await back();
  // client ticks a step: «by» survives, no event for the client herself
  await go('open-task', { c: anna.id, t: tk.id });
  const sid = st1[st1.length - 1].id;
  await act('step-tog', `[data-i="${sid}"]`);
  const st2 = (await cli('Анна')).tasks.find(x => x.id === tk.id).steps.find(x => x.id === sid);
  ok(st2.done && st2.by === 'coach', 'ticking keeps «by»');
  await p.fill('#ca-new-step', 'Мой шаг'); await act('add-step');
  ok((await cli('Анна')).tasks.find(x => x.id === tk.id).steps.slice(-1)[0].by === 'client', 'client step marked client');
  await as('coach'); await as(anna.id); await act('open-feed');
  ok(((await txt()).match(/Новые шаги|Новый шаг/g) || []).length === 1, 'client\'s own step gives no event');

  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close();
})();
