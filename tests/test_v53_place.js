// v53: optional meeting place for in-person sessions: set when adding, editable on the session screen, shown to the client
const { chromium } = require('playwright');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++ };
const act = (p, a, ds) => p.evaluate(([a, ds]) => { const b = document.createElement('button'); b.dataset.act = a; Object.assign(b.dataset, ds || {}); document.querySelector('#ca-app').appendChild(b); b.click() }, [a, ds]);
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/../index.html#demo'); await p.waitForTimeout(800);
  await p.click('.ca-lbtn[data-act="new-sess"]'); await p.waitForTimeout(300);
  ok(!(await p.isVisible('#sh-place')), 'place hidden for online');
  await p.selectOption('#sh-fmt', 'offline'); ok(await p.isVisible('#sh-place'), 'place shown for in-person');
  await p.fill('#sh-date', await p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 3); return d.toISOString().slice(0, 10) }));
  await p.fill('#sh-from', '15:00'); await p.fill('#sh-place', 'Кафе «Зерно», Тверская 12');
  await p.click('.ca-sheetbar [data-act="sheet-ok"]'); await p.waitForTimeout(500);
  const sx = await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('coachapp-proto-v2')); for (const c of S.clients) for (const s of c.sessions) if (s.place) return { c: c.id, s: s.id, place: s.place, fmt: s.fmt }; return null });
  ok(sx && sx.place === 'Кафе «Зерно», Тверская 12' && sx.fmt === 'offline', 'place saved with the session');
  await act(p, 'open-note', { c: sx.c, s: sx.s }); await p.waitForTimeout(400);
  ok(await p.$eval('[data-input="splace"]', e => e.value) === sx.place, 'coach session screen shows the place');
  await p.fill('[data-input="splace"]', 'Парк Горького, вход'); await p.waitForTimeout(900);
  const pl = await p.evaluate(([c, s]) => JSON.parse(localStorage.getItem('coachapp-proto-v2')).clients.find(x => x.id === c).sessions.find(x => x.id === s).place, [sx.c, sx.s]);
  ok(pl === 'Парк Горького, вход', 'coach can change the place');
  const LONG = 'Кофейня Текстура, ТРК Город на Рязанке, второй этаж у фонтана';
  await p.fill('[data-input="saddr"]', LONG); await p.waitForTimeout(900);
  const ad = await p.evaluate(([c, s]) => JSON.parse(localStorage.getItem('coachapp-proto-v2')).clients.find(x => x.id === c).sessions.find(x => x.id === s).addr, [sx.c, sx.s]);
  ok(ad === LONG, 'v56: long address saved whole');
  const hh = await p.$eval('[data-input="saddr"]', e => [e.clientHeight, e.scrollHeight]);
  ok(hh[0] >= hh[1] - 2 && hh[0] > 40, 'v56: address field grows to fit (' + hh + ')');
  await p.screenshot({ path: __dirname + '/v53-1-coach-place.png' });
  await act(p, 'demo-as', { v: sx.c }); await p.waitForTimeout(500);
  await act(p, 'open-csess', { s: sx.s }); await p.waitForTimeout(400);
  const t = await p.evaluate(() => document.querySelector('#ca-app').innerText);
  ok(t.includes('Место встречи') && t.includes('Парк Горького, вход'), 'client sees the place');
  ok(t.includes('Адрес') && t.includes('второй этаж у фонтана'), 'v56: client sees the whole address');
  await p.screenshot({ path: __dirname + '/v53-2-client-place.png' });
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close(); process.exit(fails ? 1 : 0)
})();
