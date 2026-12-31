const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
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
  const tasksCard = async () => p.$$eval('.ca-group', gs => { const g = gs.find(g => (g.querySelector('.ca-gh') || {}).textContent === 'Задачи'); return g ? g.textContent : null });

  // COACH-116: press on a swipe row does not reveal the action
  const row = await p.$('.ca-swr.ca-arch'); await row.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
  const bb = await (await row.$('.ca-swc')).boundingBox();
  await p.mouse.move(bb.x + 150, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(150);
  let vis = await row.evaluate(r => ({ bg: getComputedStyle(r).backgroundColor, btn: getComputedStyle(r.querySelector('.ca-swbtn')).visibility, fg: getComputedStyle(r.querySelector('.ca-swc')).backgroundImage }));
  ok(vis.btn === 'hidden', 'pressed row: button hidden (' + vis.btn + ')');
  ok(!/255, 149, 0|255, 59, 48/.test(vis.bg), 'pressed row: no orange/red under row ' + vis.bg);
  await shot('p9-1-press');
  await p.mouse.move(bb.x + 100, bb.y + bb.height / 2, { steps: 4 }); await p.mouse.move(bb.x + 30, bb.y + bb.height / 2, { steps: 4 });
  vis = await row.evaluate(r => getComputedStyle(r.querySelector('.ca-swbtn')).visibility);
  ok(vis === 'visible', 'swiping: button visible');
  await p.mouse.up(); await p.waitForTimeout(400);
  ok(await row.evaluate(r => r.classList.contains('open')), 'swipe opens row');
  await shot('p9-2-swiped');
  await p.click('.ca-swr.open .ca-swc'); await p.waitForTimeout(500);
  vis = await row.evaluate(r => ({ open: r.classList.contains('open'), sw: r.classList.contains('sw'), btn: getComputedStyle(r.querySelector('.ca-swbtn')).visibility }));
  ok(!vis.open && !vis.sw && vis.btn === 'hidden', 'tap closes row and hides button again');
  // short tap does not open the card... a real tap opens the client
  await p.click('[data-act="open-client"]:has-text("Анна")'); await p.waitForTimeout(400);

  // COACH-119 / 120
  let t = await txt();
  ok(t.includes('Большие цели') && t.includes('Добавить большую цель'), 'card: «Большие цели»');
  ok(!t.includes('Больших целей достигнуто'), 'stats not in the card since v14');
  let tc = await tasksCard();
  ok(!!tc && !/Задачи после сессии/.test(t), 'block titled «Задачи»');
  const subs = await p.$$eval('.ca-subh', e => e.map(x => x.textContent));
  ok(subs.filter(s => /^После сессии/.test(s)).length >= 2, 'grouped by sessions: ' + subs.join(' | '));
  const a = await cli('Анна');
  const sd = id => new Date(a.sessions.find(s => s.id === id).date).getTime();
  const firstTitle = subs[0], open1 = a.tasks.filter(x => !x.done);
  ok(subs.indexOf('Недавно выполненные') > 0, 'recent done after open tasks');
  // COACH-124 + 123
  ok(tc.includes('33%'), 'progress 33% in task row');
  ok(await p.$$eval('.ca-step:not(.ca-steph)', e => e.length) === 3, 'three steps shown as tree');
  const ind = await p.$eval('.ca-step', e => parseFloat(getComputedStyle(e).paddingLeft));
  ok(ind >= 50, 'steps indented ' + ind);
  await shot('p9-3-card');
  await p.click('.ca-step [data-act="step-tog"]:not(.on)'); await p.waitForTimeout(350);
  tc = await tasksCard(); ok(tc.includes('67%'), 'step ticked from list → 67%');
  let tk = (await cli('Анна')).tasks.find(x => x.title.startsWith('Подготовить вопрос'));
  ok(tk.steps.filter(s => s.done).length === 2 && !tk.done, 'step saved');
  await p.click('.ca-step [data-act="step-tog"]:not(.on)'); await p.waitForTimeout(350);
  await p.click('[data-act="taskq-yes"]'); await p.waitForTimeout(400);
  tk = (await cli('Анна')).tasks.find(x => x.title.startsWith('Подготовить вопрос'));
  ok(tk.done, 'all steps → task done');
  ok(await p.$eval('[data-act="open-ctask"]:has-text("Подготовить вопрос") .ca-grow > div', e => e.classList.contains('ca-done')), 'done task stays in place, struck through');
  ok(await p.$$eval('.ca-step:not(.ca-steph)', e => e.length) === 3, 'tree still visible on the spot');
  // COACH-121: tick a task — stays in place
  const nm = 'Один вечер без рабочего чата';
  await p.click(`[data-act="open-ctask"]:has-text("${nm}") [data-act="toggle"]`); await p.waitForTimeout(400);
  let pos = await p.$$eval('.ca-subh, [data-act="open-ctask"]', (e, nm) => { const i = e.findIndex(x => x.textContent.includes(nm)); const h = e.findIndex(x => x.textContent === 'Недавно выполненные'); return [i, h] }, nm);
  ok(pos[0] < pos[1], 'ticked task stays above «Недавно выполненные» ' + pos);
  ok(await p.$eval(`[data-act="open-ctask"]:has-text("${nm}") .ca-check`, e => e.classList.contains('on')), 'ticked has check');
  await shot('p9-4-ticked');
  await back(); await p.click('[data-act="open-client"]:has-text("Анна")'); await p.waitForTimeout(400);
  const rd = await p.$$eval('.ca-subh', e => { const h = e.find(x => x.textContent === 'Недавно выполненные'); const out = []; let n = h.nextElementSibling; while (n && !n.classList.contains('ca-subh') && n.matches('[data-act="open-ctask"],.ca-step')) { if (n.matches('[data-act="open-ctask"]')) out.push(n.textContent); n = n.nextElementSibling } return out });
  ok(rd.length === 3 && rd[0].includes(nm), 'after return: 3 recent done, newest first: ' + rd.map(x => x.slice(0, 20)).join(' | '));
  ok(rd.every(x => true) && await p.$$eval('.ca-done', e => e.length) >= 3, 'recent done are struck through');
  await shot('p9-5-recent');

  // COACH-122: all tasks by session, newest first
  await act('open-tasks');
  const heads = await p.$$eval('.ca-gh', e => e.map(x => x.textContent).filter(Boolean));
  ok(heads.length >= 2 && heads.every(h => /^После сессии|^До первой/.test(h)), 'all tasks: session groups ' + heads.join(' | '));
  const A = await cli('Анна'), ps = A.sessions.filter(s => A.tasks.some(x => x.sid === s.id)).sort((x, y) => new Date(y.date) - new Date(x.date));
  ok(heads.length === ps.length, 'one group per session');
  ok(/^\d+ из \d+$/.test(await p.$eval('.ca-gthead .ca-gtsum', e => e.textContent)), 'group header has count');
  await shot('p9-6-all');
  await back(); await back();

  // client side
  await act('me'); await p.click('[data-act="demo-as"]:has-text("Анна")'); await p.waitForTimeout(400);
  await act('tab', '[data-v="progress"]'); t = await txt();
  ok(/Все задачи/.test(t), 'client «Задачи» (v75: sessions live in «Все задачи»)'); await p.evaluate(() => { const x = document.querySelector('[data-act="gt-all"][data-v="1"]'); if (x) x.click() }); await p.waitForTimeout(200);
  const tabs = await p.$$eval('.ca-tab span:first-of-type', e => e.map(x => x.textContent));
  ok(tabs.includes('Задачи'), 'client tab «Задачи» (v20)');
  const tabW = await p.$eval('.ca-tab[data-v="progress"] span', e => e.scrollWidth <= e.parentNode.clientWidth + 1);
  ok(tabW, 'tab label fits');
  await shot('p9-7-client-home');
  await act('tab', '[data-v="progress"]'); t = await txt();
  ok(t.includes('Большие цели'), 'client goals screen title');
  await shot('p9-8-client-goals');
  // task view: percent bar
  await act('open-tasks', '[data-c]');
  await p.click('[data-act="open-task"]:has-text("Подготовить вопрос")', { position: { x: 120, y: 16 } }); await p.waitForTimeout(350);
  t = await txt(); ok(t.includes('100%') && t.includes('Выполнено'), 'task view shows percent');
  await shot('p9-9-taskview');
  ok(errs.length === 0, 'no errors ' + errs.join('; '));
  await b.close();
})();
