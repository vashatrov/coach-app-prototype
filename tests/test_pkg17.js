// Package 17 (v21): online / in person (COACH-155), «Не приду» (COACH-156), screen «Изменить запись» with
// the 24-hour rule and a reason (COACH-157), the coach corrects date and time of a past session (COACH-158).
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
  const txt = async () => p.evaluate(() => document.getElementById('ca-app').textContent);
  const sheet = async () => p.evaluate(() => (document.querySelector('.ca-ov') || {}).textContent || '');
  const title = async () => p.evaluate(() => (document.querySelector('.ca-nav-t') || {}).textContent || '');
  const large = async () => p.evaluate(() => (document.querySelector('.ca-large') || {}).textContent || '');
  const st = async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')));
  const cli = async n => (await st()).clients.find(c => c.name.startsWith(n));
  const ses = async (n, id) => (await cli(n)).sessions.find(s => s.id === id);
  const shot = async n => p.screenshot({ path: SHOT + n + '.png' });
  const back = async () => { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350) };
  const as = async id => { while (await p.$('.ca-nav [data-act="back"]')) await back(); await act('me'); await act('demo-as', `[data-v="${id}"]`); await p.waitForTimeout(300) };
  const tab = async v => act('tab', `[data-v="${v}"]`);
  const OFF = 'Личную встречу коуч подтверждает отдельно: место и время.';

  let anna = await cli('Анна');
  const soon = anna.sessions.filter(s => s.status === 'confirmed' && new Date(s.date) > Date.now()).sort((a, b) => new Date(a.date) - new Date(b.date))[0];
  const offS = anna.sessions.find(s => s.fmt === 'offline');
  ok(!!offS && new Date(offS.date) > Date.now(), 'demo: Anna has an upcoming in-person session');
  await as(anna.id); await tab('home');
  // ---- COACH-156: «Не приду» next to «Приду»
  let t = await txt();
  ok(!!(await p.$(`[data-act="no-visit"][data-s="${soon.id}"]`)) && !!(await p.$(`[data-act="visit-ok"][data-s="${soon.id}"]`)), 'visit card: «Не приду» and «Приду»');
  ok(!t.includes('Перенести или отменить</button>') && !(await p.$('.ca-mini[data-act="open-csess"]')), 'old «Перенести или отменить» button gone from the card');
  ok(t.includes('Лично ·'), 'home list shows the format');
  ok(!!(await p.$(`.ca-swbtn[data-act="open-chg"][data-s="${offS.id}"]`)), 'swipe button opens the change screen');
  await shot('p17-1-home');
  await act('no-visit', `[data-s="${soon.id}"]`);
  t = await txt();
  ok(await title() === 'Не приду' && t.includes('Не получается прийти?'), '«Не приду» opens the change screen');
  ok(t.includes('Правило 24 часов') && (t.includes('Бесплатно перенести или отменить можно до') || t.includes('До сессии меньше 24 часов')), '24-hour rule shown');
  ok(t.includes('Перенести на другое время') && t.includes('Отменить сессию') && !!(await p.$('textarea[data-input="chgr"]')), 'move, cancel and reason field');
  await shot('p17-2-novisit');
  // move with a reason
  await p.fill('textarea[data-input="chgr"]', 'Заболел, температура');
  await act('resched', `[data-s="${soon.id}"]`);
  ok(await title() === 'Перенос' && (await txt()).includes('Формат встречи'), 'move opens booking with the format switch');
  await back(); ok(await title() === 'Не приду', 'back from booking returns to the change screen');
  ok(await p.inputValue('textarea[data-input="chgr"]') === 'Заболел, температура', 'reason kept while going back');
  await act('resched', `[data-s="${soon.id}"]`);
  await p.click('.ca-chip[data-act="book"]'); await p.waitForTimeout(300);
  ok((await sheet()).includes('Причина: «Заболел, температура»'), 'move sheet shows the reason');
  await act('confirm-book');
  let s1 = await ses('Анна', soon.id);
  ok(s1.status === 'pending' && s1.movedFrom === soon.date && s1.reason === 'Заболел, температура' && s1.fmt === 'online', 'moved: pending, reason saved, format online');
  ok(await large() === 'Сессии', 'back on «Сессии» after the move');
  // ---- COACH-157: open from the session screen, cancel with a reason
  await act('open-csess', `[data-s="${offS.id}"]`);
  t = await txt();
  ok(t.includes(OFF) && t.includes('Лично ·'), 'in-person session: format and warning on the session screen');
  ok(!(await p.$('[data-act="cancel-s"]')) && !!(await p.$(`[data-act="open-chg"][data-s="${offS.id}"]`)), 'session screen: one button to the change screen');
  await act('open-chg', `[data-s="${offS.id}"]`);
  ok(await title() === 'Изменить запись', 'change screen title');
  ok((await p.inputValue('textarea[data-input="chgr"]')) === '', 'reason empty for a new change');
  await shot('p17-3-change');
  await p.fill('textarea[data-input="chgr"]', 'Командировка');
  await act('cancel-s', `[data-s="${offS.id}"]`);
  ok((await sheet()).includes('Причина: «Командировка»'), 'cancel sheet shows the reason');
  await act('confirm-cancel');
  s1 = await ses('Анна', offS.id);
  ok(s1.status === 'cancelled' && s1.reason === 'Командировка', 'cancelled with reason');
  // ---- COACH-155: book in person
  await act('open-booking');
  t = await txt(); ok(t.includes('Формат встречи') && !t.includes(OFF), 'booking: format switch, online by default');
  await act('book-fmt', '[data-v="offline"]');
  ok((await txt()).includes(OFF), 'in person: warning shown');
  await shot('p17-4-booking-offline');
  const n0 = (await cli('Анна')).sessions.length;
  await p.click('.ca-chip[data-act="book"]'); await p.waitForTimeout(300);
  ok((await sheet()).includes('лично') && (await sheet()).includes(OFF), 'booking sheet: in person + warning');
  await act('confirm-book');
  anna = await cli('Анна');
  const nb = anna.sessions[anna.sessions.length - 1];
  ok(anna.sessions.length === n0 + 1 && nb.fmt === 'offline' && nb.status === 'pending', 'booked in person');
  await act('open-booking'); ok(!(await txt()).includes(OFF), 'next booking starts online again'); await back();

  // Maria opens the app once, so her feed has a snapshot to compare with
  await as((await cli('Мария')).id);
  // ---- coach side
  await as('coach');
  t = await txt();
  ok(t.includes('Отменены клиентами') && t.includes('Причина: «Срочная командировка'), 'coach home: cancelled with reason (demo)');
  await act('open-feed'); t = await txt();
  ok(t.includes('Просит перенести на') && t.includes('причина: Заболел, температура'), 'coach feed: move with reason');
  ok(t.includes('Отменена запись') && t.includes('причина: Командировка'), 'coach feed: cancel with reason');
  await back();
  await tab('clients'); t = await txt();
  ok(t.includes('Причина: «Заболел, температура»'), 'requests list: reason of the move');
  ok(!!(await p.$('.ca-tag.fmt.off')), 'requests list: in-person tag');
  await shot('p17-5-requests');
  await go('open-note', { c: anna.id, s: soon.id }); t = await txt();
  ok(t.includes('Причина переноса') && t.includes('Заболел, температура') && t.includes('Онлайн'), 'coach session: reason of move and format');
  await back();
  await go('open-note', { c: anna.id, s: nb.id }); t = await txt();
  ok(t.includes('Лично') && t.includes('Личная встреча. Договоритесь'), 'coach session: in-person note');
  await back();
  await go('open-note', { c: anna.id, s: offS.id }); t = await txt();
  ok(t.includes('Причина отмены') && t.includes('Командировка'), 'coach session: reason of cancel');
  await back();
  // calendar label
  await tab('calendar');
  // new session sheet has a format
  await go('new-sess', { c: anna.id });
  ok(!!(await p.$('#sh-fmt')), 'new session sheet: format');
  await p.selectOption('#sh-fmt', 'offline');
  await p.fill('#sh-date', new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10)); await p.fill('#sh-from', '07:00');
  await act('sheet-ok');
  anna = await cli('Анна'); ok(anna.sessions[anna.sessions.length - 1].fmt === 'offline' && anna.sessions[anna.sessions.length - 1].by === 'coach', 'coach adds an in-person session');
  // ---- COACH-158: correct a past session
  const maria = await cli('Мария');
  const past = maria.sessions.filter(s => s.status === 'confirmed' && new Date(s.date) < Date.now()).sort((a, b) => new Date(b.date) - new Date(a.date))[0];
  await go('open-note', { c: maria.id, s: past.id });
  ok((await txt()).includes('Изменить дату и время'), 'past session: «Изменить дату и время»');
  await act('sedit', `[data-s="${past.id}"]`);
  ok((await sheet()).includes('Дата и время'), 'edit sheet');
  await shot('p17-6-sedit');
  const tomorrow = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
  await p.fill('#sh-date', tomorrow); await act('sheet-ok');
  ok((await p.$('.ca-ov')) && (await ses('Мария', past.id)).date === past.date, 'future date refused');
  const pd = new Date(past.date); pd.setDate(pd.getDate() - 1);
  const pk = pd.getFullYear() + '-' + String(pd.getMonth() + 1).padStart(2, '0') + '-' + String(pd.getDate()).padStart(2, '0');
  await p.fill('#sh-date', pk); await p.fill('#sh-from', '17:30'); await p.selectOption('#sh-dur', '90');
  await act('sheet-ok');
  let ms = await ses('Мария', past.id);
  ok(new Date(ms.date).getHours() === 17 && new Date(ms.date).getMinutes() === 30 && ms.dur === 90 && ms.edited && ms.edited.from === past.date, 'past session corrected, old time kept in edited');
  t = await txt(); ok(t.includes('Исправлено') && t.includes('было:'), 'coach session shows the correction');
  await as(maria.id);
  await act('open-feed'); ok((await txt()).includes('Коуч исправил время сессии'), 'client feed: corrected time');
  await back();
  await go('open-csess', { s: past.id }); ok((await txt()).includes('Коуч исправил время, было:'), 'client session shows the correction');
  await back();
  // Maria's demo cancellation with a reason
  await go('open-csess', { s: maria.sessions.find(s => s.reason).id }); ok((await txt()).includes('Причина отмены'), 'client sees own reason');
  await back();
  await tab('settings'); ok((await txt()).includes('v21'), 'version v21');
  ok(!errs.length, 'no errors ' + errs.join(' | '));
  await b.close();
})();
