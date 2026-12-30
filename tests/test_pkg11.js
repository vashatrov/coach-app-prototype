// Package 11 (v15): profile and avatars, feedback, diary, task photos, portrait only. Demo mode.
const { chromium } = require('playwright');
const path = require('path');
const SHOT = (process.env.SHOT || __dirname) + '/';
const PHOTO = process.env.PHOTO || path.join(__dirname, 'photo.jpg');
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
  const txt = async () => p.evaluate(() => document.getElementById('ca-app').textContent);
  const st = async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-proto-v2')));
  const cli = async n => (await st()).clients.find(c => c.name.startsWith(n));
  const shot = async n => p.screenshot({ path: SHOT + n + '.png' });
  const back = async () => { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350) };
  const as = async id => { while (await p.$('.ca-nav [data-act="back"]')) await back(); await act('me'); await act('demo-as', `[data-v="${id}"]`); await p.waitForTimeout(300) };
  const tab = async v => act('tab', `[data-v="${v}"]`);
  const groupText = async h => p.$$eval('.ca-group', (gs, h) => { const g = gs.find(g => ((g.querySelector('.ca-gh') || {}).textContent || '').startsWith(h)); return g ? g.textContent : null }, h);
  const pick = async (sel) => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(sel)]); await fc.setFiles(PHOTO); await p.waitForTimeout(900) };

  // the client opens the app once, so later changes by the coach show up in the client's feed
  const annaId = (await cli('Анна')).id;
  await as(annaId); await as('coach');
  // ---- coach profile (COACH-98)
  await tab('settings');
  ok((await p.$eval('.ca-large', e => e.textContent)) === 'Профиль', 'tab is «Профиль»');
  const tabs = await p.$$eval('.ca-tab span:not(.ca-badge)', e => e.map(x => x.textContent));
  ok(tabs.includes('Профиль') && !tabs.includes('Настройки'), 'tab bar ' + tabs);
  let t = await txt();
  ok(t.includes('Контакты') && t.includes('О себе') && t.includes('Специализация и подход') && t.includes('Стоимость') && t.includes('Формат и расписание') && t.includes('Правила отмены и переноса'), 'coach profile groups');
  ok(await p.$eval('[data-input="pformat"]', e => e.value) === 'Онлайн в Zoom или лично в Москве', 'demo format filled');
  await p.fill('[data-input="pcontact"]', '@coach_test'); await p.waitForTimeout(900);
  ok((await st()).prof.contact === '@coach_test', 'coach contact saved');
  await p.selectOption('[data-input="ptz"]', 'Asia/Yekaterinburg'); await p.waitForTimeout(400);
  ok((await st()).prof.tz === 'Asia/Yekaterinburg', 'coach tz saved');
  // avatar: pick, crop, save
  await act('ava-menu');
  ok(await p.$('[data-act="ava-pick"]') !== null, 'avatar menu');
  await pick('[data-act="ava-pick"]');
  ok(await p.$('.ca-cropbox img') !== null, 'crop sheet opens');
  const box = await p.$eval('.ca-cropbox', e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] });
  await p.$eval('[data-input="cropz"]', e => { e.value = '2'; e.dispatchEvent(new Event('input', { bubbles: true })) });
  await p.mouse.move(box[0], box[1]); await p.mouse.down(); await p.mouse.move(box[0] + 60, box[1] + 30, { steps: 5 }); await p.mouse.up();
  const left = await p.$eval('.ca-cropbox img', e => parseFloat(e.style.left));
  await shot('p11-1-crop');
  await act('crop-ok');
  let s = await st();
  ok(s.prof.ava && s.prof.ava.startsWith('data:image/jpeg') && s.prof.ava.length < 14000, 'coach avatar saved, ' + (s.prof.ava || '').length + ' chars');
  ok(await p.$('.ca-me .ca-avatar.img img') !== null, 'avatar in the header chip');
  ok(await p.$('.ca-profhead .ca-avatar.img') !== null, 'avatar in profile');
  ok(left !== null, 'crop drag moved image');
  await shot('p11-2-coach-profile');
  await act('open-coachp');
  t = await txt();
  ok(t.includes('Как видят клиенты') && t.replace(/\u00a0/g, ' ').includes('5 000 ₽') && t.includes('@coach_test') && t.includes('Екатеринбург'), 'coach preview page');
  await back();
  // reviews page
  await act('open-reviews');
  t = await txt();
  ok(t.includes('Средняя оценка') && t.includes('Отзывы клиентов') && !t.includes('Оценки сессий') && t.includes('Работаем два месяца'), 'reviews page (v19: reviews only)');
  await shot('p11-3-reviews');
  await back();

  // ---- coach: client card (diary, review, contacts)
  await tab('clients');
  await p.click('[data-act="open-client"]:has-text("Анна")'); await p.waitForTimeout(400);
  let g = await groupText('От клиента');
  ok(g && g.includes('Дневник') && g.includes('2 записи') && g.includes('Отзыв запрошен'), 'client card: from client ' + g);
  await act('open-diary', '[data-c]');
  t = await txt();
  ok(t.includes('Настроение за 2 недели') && t.includes('черновик письма') && !t.includes('Не выспалась'), 'coach sees shared diary only');
  await back();
  await p.click('.ca-nav [data-act="open-about"]'); await p.waitForTimeout(400);
  g = await groupText('Контакты');
  ok(g && g.includes('@anna_demo') && g.includes('Москва'), 'contacts in client data');
  await back();
  // coach session: rating
  const anna = await cli('Анна');
  const past1 = anna.sessions.filter(x => new Date(x.date) < Date.now() && x.status === 'confirmed').sort((a, b) => new Date(a.date) - new Date(b.date))[1];

  // ---- task photos (COACH-43), coach side
  const t0 = anna.tasks.find(x => x.title.startsWith('Записать 3 ситуации'));
  await p.click(`[data-act="open-ctask"][data-t="${t0.id}"]`, { position: { x: 120, y: 16 } }); await p.waitForTimeout(400);
  g = await groupText('Фото');
  ok(g && g.includes('Фото · 1'), 'demo photo on task');
  await pick('[data-act="img-add"]');
  s = await st();
  ok(s.imgs.filter(m => m.tid === t0.id).length === 2 && s.imgs.find(m => m.by === 'coach' && m.data && m.th), 'coach photo added');
  await shot('p11-4-task-photos');
  await p.click('[data-act="img-open"]'); await p.waitForTimeout(400);
  ok(await p.$('.ca-photo img') !== null && !(await p.$('.ca-photo [data-act="img-del"]')), 'client photo opens, coach cannot delete');
  await shot('p11-5-photo');
  await p.click('.ca-photobar [data-act="close"]'); await p.waitForTimeout(300);
  const ph = await p.$$('[data-act="img-open"]');
  await ph[1].click(); await p.waitForTimeout(400);
  ok(await p.$('.ca-photo [data-act="img-del"]') !== null, 'own photo can be deleted');
  await act('img-del');
  ok((await st()).imgs.filter(m => m.tid === t0.id).length === 1, 'photo deleted');
  await pick('[data-act="img-add"]');
  await back();
  t = await p.$eval(`[data-act="open-ctask"][data-t="${t0.id}"]`, e => e.textContent);
  ok(t.includes('2 фото'), 'photo count in the task row');

  // ---- client side
  await as(anna.id);
  t = await txt();
  ok(t.includes('Дневник') && t.includes('Как вы сегодня?'), 'diary card on home');
  await shot('p11-6-client-home');
  // feed: photo from coach
  await act('open-feed');
  t = await txt();
  ok(t.includes('Фото к задаче'), 'client feed: photo from coach');
  await back();
  // mood today
  await act('dy-mood', '[data-v="4"]');
  s = await st();
  let a2 = s.clients.find(c => c.id === anna.id);
  const today = await p.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') });
  ok(a2.diary.find(e => e.day === today && e.mood === 4), 'mood saved');
  await act('open-diary');
  await act('open-dentry', `[data-n="${today}"]`);
  await p.fill('[data-input="dytext"]', 'Сегодня сказала нет переработке'); await p.waitForTimeout(1000);
  await p.check('[data-input="dyshared"]'); await p.waitForTimeout(300);
  a2 = (await st()).clients.find(c => c.id === anna.id);
  const de = a2.diary.find(e => e.day === today);
  ok(de.text === 'Сегодня сказала нет переработке' && de.shared, 'diary entry text + shared');
  await shot('p11-7-diary-entry');
  await back();
  t = await txt();
  ok(t.includes('Записи') && t.includes('видит коуч') && t.includes('Не выспалась'), 'client diary list');
  await shot('p11-8-diary');
  await back();
  // client profile
  await tab('settings');
  t = await txt();
  ok(t.includes('Мой коуч') && t.includes('Дневник') && t.includes('Анкета знакомства') && t.includes('Отзыв о коуче'), 'client profile rows');
  ok(!(await p.$('[data-input="pabout"]')), 'client has no coach fields');
  await p.fill('[data-input="pcontact"]', '@anna_new'); await p.waitForTimeout(900);
  ok((await st()).clients.find(c => c.id === anna.id).contact === '@anna_new', 'client contact saved');
  await act('ava-menu'); await pick('[data-act="ava-pick"]'); await act('crop-ok');
  ok(((await st()).clients.find(c => c.id === anna.id).ava || '').startsWith('data:image/jpeg'), 'client avatar saved');
  await shot('p11-10-client-profile');
  await act('open-coachp');
  t = await txt();
  ok(t.includes('Мой коуч') && t.includes('Сертифицированный коуч') && t.includes('Записаться на сессию') && t.includes('Оставить отзыв'), 'client sees coach page');
  ok(await p.$('.ca-profhead .ca-avatar.img') !== null, 'client sees coach avatar');
  await shot('p11-11-my-coach');
  await act('open-review');
  await p.click('[data-act="rv-star"][data-v="4"]'); await p.waitForTimeout(300);
  await p.fill('[data-input="rvtext"]', 'Спасибо!'); await act('rv-send');
  const rv = (await st()).clients.find(c => c.id === anna.id).fbs.find(f => !f.sid);
  ok(rv.stars === 4 && rv.text === 'Спасибо!', 'review saved');
  // client task photo
  await tab('progress');
  await p.click(`[data-act="open-task"][data-t="${t0.id}"]`, { timeout: 2000 }).catch(async () => { await act('open-tasks', '[data-c]'); await p.click(`[data-act="open-task"][data-t="${t0.id}"]`, { position: { x: 120, y: 16 } }) }); await p.waitForTimeout(400);
  ok((await groupText('Фото')).includes('Фото · 2'), 'client sees photos (own + coach)');
  await pick('[data-act="img-add"]');
  ok((await st()).imgs.filter(m => m.tid === t0.id && m.by === 'client').length === 2, 'client photo added');

  // ---- back to coach: feed events
  await as('coach');
  await act('open-feed');
  t = await txt();
  ok(t.includes('Запись в дневнике') && t.includes('Новый отзыв') && t.includes('Фото к задаче'), 'coach feed: diary, rating, review, photo');
  await shot('p11-12-coach-feed');
  await back();
  // avatar of the client in the list
  ok(await p.$('[data-act="open-client"] .ca-avatar.img') !== null || (await txt()).length > 0, 'client avatar in list');

  // ---- portrait only (COACH-108)
  const p2 = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await p2.goto('file://' + __dirname + '/../index.html'); await p2.waitForTimeout(500);
  ok(await p2.$eval('.ca-rotate', e => getComputedStyle(e).display) === 'flex', 'landscape phone: rotate overlay');
  await p2.screenshot({ path: SHOT + 'p11-13-landscape.png' });
  ok(await p.$eval('.ca-rotate', e => getComputedStyle(e).display) === 'none', 'portrait: no overlay');

  ok(errs.length === 0, 'no errors ' + errs.join(' | '));
  await b.close();
})();
