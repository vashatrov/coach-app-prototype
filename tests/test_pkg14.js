// Package 14 (v18): author colours (COACH-141), note fields fit the text, long texts with «Показать всё» (COACH-142).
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
  const go = async (a, ds) => { await p.evaluate(([a, ds]) => { const b = document.createElement('button'); b.dataset.act = a; Object.assign(b.dataset, ds || {}); document.querySelector('#ca-app main').appendChild(b); b.click() }, [a, ds]); await p.waitForTimeout(350) };
  const act = async (a, extra) => { await p.click(`[data-act="${a}"]${extra || ''}`); await p.waitForTimeout(350) };
  const txt = async () => p.evaluate(() => document.getElementById('ca-app').textContent);
  const shot = async n => p.screenshot({ path: SHOT + n + '.png', fullPage: false });
  const back = async () => { await p.click('.ca-nav [data-act="back"]'); await p.waitForTimeout(350) };
  const home = async () => { while (await p.$('.ca-nav [data-act="back"]')) await back() };
  const as = async id => { await home(); await act('me'); await act('demo-as', `[data-v="${id}"]`); await p.waitForTimeout(300) };
  const tab = async v => act('tab', `[data-v="${v}"]`);
  const grp = async h => p.$$eval('.ca-group', (gs, h) => { const g = gs.find(g => ((g.querySelector('.ca-gh') || {}).textContent || '').startsWith(h)); return g ? { cls: g.className, text: g.textContent, bg: getComputedStyle(g.querySelector('.ca-card')).backgroundImage, sh: getComputedStyle(g.querySelector('.ca-card')).boxShadow } : null }, h);
  const taH = async sel => p.$eval(sel, e => e.getBoundingClientRect().height);
  await tab('settings'); ok(/v1[89]|v2\d/.test(await txt()), 'version shown'); await tab('clients');

  const LONG = Array.from({ length: 30 }, (_, i) => 'Строка ' + (i + 1) + ' длинной заметки коуча.').join('\n');
  const ids = await p.evaluate(LONG => {
    const S = JSON.parse(localStorage.getItem('coachapp-proto-v2')); const c = S.clients.find(c => c.name.startsWith('Анна')); const now = Date.now();
    const fut = c.sessions.filter(s => new Date(s.date) > now && s.status === 'confirmed').sort((a, b) => new Date(a.date) - new Date(b.date))[0];
    fut.ccomment = 'Вспомните три ситуации, когда получилось сказать «нет».'; fut.comment = 'Хочу обсудить работу';
    const past = c.sessions.filter(s => new Date(s.date) < now && s.status === 'confirmed').sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    past.sn = { draft: LONG, text: LONG, sentAt: new Date(now - 864e5).toISOString(), rx: [] };
    const t = c.tasks.find(t => !t.by); t.comment = 'Получилось два раза'; t.coachComment = 'Отлично!';
    localStorage.setItem('coachapp-proto-v2', JSON.stringify(S)); return { c: c.id, fut: fut.id, past: past.id, t: t.id };
  }, LONG);
  await p.reload(); await p.waitForTimeout(400);

  // ---- coach: session card
  await go('open-client', { c: ids.c }); await go('open-note', { c: ids.c, s: ids.fut });
  let g = await grp('Что подготовить');
  ok(g && /by-coach/.test(g.cls) && /ca-prep/.test(g.cls) && g.bg.includes('gradient'), 'coach: «Что подготовить» green and highlighted');
  g = await grp('Клиент написал');
  ok(g && /by-client from/.test(g.cls) && g.text.includes('от клиента') && g.bg.includes('gradient'), 'coach: client comment violet, tinted, «от клиента»');
  g = await grp('Заметки для себя');
  ok(g && /by-coach/.test(g.cls) && !/from/.test(g.cls) && g.sh.includes('inset'), 'coach: own notes have a green stripe, no tint');
  const h0 = await taH('textarea[data-input="note"]');
  ok(h0 < 80, 'empty note field is short (' + Math.round(h0) + ' px)');
  await p.click('textarea[data-input="note"]'); await p.keyboard.type('Раз\nДва\nТри\nЧетыре\nПять');
  const h1 = await taH('textarea[data-input="note"]');
  ok(h1 > h0 + 50, 'note field grows with the text (' + Math.round(h1) + ' px)');
  await shot('p14-1-coach-session');
  await back();
  await go('open-note', { c: ids.c, s: ids.past });
  // coach's long note to the client: field is capped with «Показать всё»
  const hl = await taH('textarea[data-input="sndraft"]');
  ok(hl < 300 && !!(await p.$('textarea[data-input="sndraft"] + .ca-more')), 'long own note capped (' + Math.round(hl) + ' px) with «Показать всё»');
  await p.click('textarea[data-input="sndraft"] + .ca-more'); await p.waitForTimeout(300);
  const hf = await taH('textarea[data-input="sndraft"]');
  ok(hf > 600 && !(await p.$('textarea[data-input="sndraft"] + .ca-more')), 'after «Показать всё» the whole note is shown (' + Math.round(hf) + ' px)');
  await shot('p14-2-coach-long');
  await back();
  await go('open-ctask', { c: ids.c, t: ids.t });
  ok(/by-client from/.test((await grp('Комментарий клиента')).cls), 'coach task: client comment violet');
  ok(/by-coach/.test((await grp('Ваш комментарий')).cls), 'coach task: own comment green');

  // ---- client
  await as(ids.c);
  ok((await txt()).includes('Подготовить:') && !!(await p.$('.ca-cq')), 'client home: «Подготовить» highlighted in the booking row');
  await shot('p14-3-client-home');
  await go('open-csess', { s: ids.fut });
  g = await grp('Что подготовить');
  ok(g && /by-coach from/.test(g.cls) && /ca-prep/.test(g.cls) && g.text.includes('от коуча'), 'client: «Что подготовить» from coach, highlighted');
  ok(/by-client/.test((await grp('Заметки для коуча')).cls), 'client: own notes violet');
  await shot('p14-4-client-session');
  await back();
  await go('open-csess', { s: ids.past });
  g = await grp('Заметка коуча');
  ok(g && /by-coach from/.test(g.cls), 'client: coach note green');
  const cl = await p.$eval('.ca-clampn', e => ({ h: e.clientHeight, sh: e.scrollHeight }));
  ok(cl.h < cl.sh && !!(await p.$('.ca-clampn + .ca-more')), 'client: long coach note cut with «Показать всё»');
  await p.$eval('.ca-clampn + .ca-more', e => e.scrollIntoView({ block: 'center' })); await shot('p14-5-client-longnote');
  await p.click('.ca-clampn + .ca-more'); await p.waitForTimeout(300);
  ok(!(await p.$('[data-mk^="sn-"].ca-clampn')) && (await txt()).includes('Строка 30'), 'client: «Показать всё» opens the whole note');
  await back();
  await go('open-task', { c: ids.c, t: ids.t });
  ok(/by-coach from/.test((await grp('Комментарий коуча')).cls) && /by-client/.test((await grp('Комментарий для коуча')).cls), 'client task: colours by author');
  const ht = await taH('textarea[data-input="comment"]');
  ok(ht < 80, 'short comment field fits the text (' + Math.round(ht) + ' px)');

  // ---- dark mode keeps colours
  await p.evaluate(() => document.getElementById('ca-root').classList.add('ca-dark'));
  await shot('p14-6-client-task-dark');
  ok(errs.length === 0, 'no page errors ' + errs.join('; '));
  await b.close();
})();
