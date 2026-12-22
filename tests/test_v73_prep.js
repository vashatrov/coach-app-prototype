// v73 (COACH-79, 86, 29, 54, 55): summary before a session, deadline reminders, notification settings, coach checklists. Demo data.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message));
  await p.route(/app\.js$/, async r => { let src = require('fs').readFileSync(__dirname + '/../app.js', 'utf8');
    src = src.replace('function psy(){', 'function psy(){if(window.__psy)return true;');
    src = src.replace(/\}\)\(\);\s*$/, 'window.__t={render:render,ser:ser,fromRows:fromRows,feedSync:feedSync,ntOn:ntOn,FEED:FEED,HID:HID,S:function(){return S},ui:function(){return ui}};})();');
    r.fulfill({ contentType: 'application/javascript', body: src }) });
  await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(500);
  const T = () => p.innerText('#ca-app');
  const go = (role, stack, tab) => p.evaluate(([role, stack, tab]) => { const ui = __t.ui(), id = __t.S().clients[0].id; ui.role = role; ui.sheet = null; ui.toast = null; ui.stack = stack.map(x => Object.assign({ c: id }, x)); if (tab) ui.tab[role] = tab; __t.render() }, [role, stack, tab || '']);
  const rem = () => p.evaluate(() => { __t.feedSync(false); return __t.FEED.ev.filter(e => e.rem).map(e => e.txt) });
  const wide = () => p.evaluate(() => { const s = document.querySelector('.ca-scroll'); return s.scrollWidth <= s.clientWidth });
  const shot = async n => { await p.waitForTimeout(350); await p.screenshot({ path: SHOT + n + '.png' }) };
  await p.evaluate(() => { const S = __t.S(), c = S.clients[0]; S.clients = [c]; S.currentClientId = c.id; S.notes = [];
    const at = h => new Date(Date.now() + h * 36e5).toISOString(), day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
    window.__at = at; window.__day = day; c.rq = null; c.pkgs = []; c.every = null; c.imgs = [];
    c.sessions = [{ id: 'old', date: at(-24 * 20), dur: 60, status: 'confirmed', paid: true, crx: [] }, { id: 'lp', date: at(-24 * 6), dur: 60, status: 'confirmed', paid: null, crx: [], note: 'Мешает страх оценки' }, { id: 'nx', date: at(20), dur: 60, status: 'confirmed', crx: [] }, { id: 'far', date: at(24 * 9), dur: 60, status: 'confirmed', crx: [] }];
    c.sessions[1].cs = { draft: 'Хочу <b>разобрать</b> отказ', text: 'Хочу <b>разобрать</b> отказ', sentAt: at(-24 * 5), rx: [] };
    const t = (id, title, x) => Object.assign({ id, title, done: false, by: 'coach', comment: '', coachComment: '', steps: [], rx: [], sid: 'lp', ord: 1 }, x);
    c.tasks = [t('t1', 'Записать три ситуации', { done: true, doneAt: at(-30), doneBy: 'client', comment: 'Получилось две' }), t('t2', 'Прочитать главу', { deadline: day(1) }), t('t3', 'Вечер без чата', { deadline: day(-2) }), t('t4', 'Письмо руководителю', { deadline: day(3) }), t('t0', 'Старое дело', { done: true, doneAt: at(-24 * 15), sid: 'old' })];
    c.goals = [{ id: 'g1', title: 'Вести переговоры', status: 'active', deadline: day(0), by: 'coach', marks: [{ at: at(-24 * 8), v: 5, by: 'client' }, { at: at(-24), v: 6, by: 'client' }], ord: 1 }];
    c.diary = [{ day: day(-1), mood: 4, text: 'Ок', shared: true, at: at(-24) }, { day: day(-2), mood: 1, text: 'СЕКРЕТ', shared: false, at: at(-48) }]; __t.FEED.key = null; localStorage.clear() });
  // summary
  await go('coach', [], 'today'); await p.evaluate(() => { __t.feedSync(false) });
  ok(/Сделано 1 из 4 заданий, 1 заметка, дневник: 1/.test(await T()), 'home: one line of the summary'); await shot('v73-1-home');
  await go('coach', [{ type: 'note', s: 'nx' }]); let t = await T();
  ok(/Не сделано · 3/.test(t) && /Сделано · 1/.test(t) && /Получилось две/.test(t) && !/Старое дело/.test(t), 'tasks with comments, only since the last session');
  ok(/было 5, стало 6/.test(t) && /Хочу <b>разобрать<\/b> отказ/.test(t) && /Дневник: 1 запись/.test(t) && /Мешает страх оценки/.test(t), 'marks, note, diary, own note');
  ok(!/СЕКРЕТ/.test(t) && !/очень плохо/i.test(t), 'private diary stays private'); ok(await wide(), 'no sideways overflow'); await shot('v73-2-brief');
  ok(!/Чек-лист знакомства/.test(t), 'no first-meeting list for an old client');
  await go('coach', [{ type: 'note', s: 'far' }]); ok(!/Сводка к сессии/.test(await T()), 'only at the nearest session');
  // coach reminder
  let r = await rem(); ok(r.length === 1 && /^Сводка к сессии .* готова: сделано 1 из 4/.test(r[0]), 'coach reminder once ' + r.join()); ok((await rem()).length === 1, 'not repeated');
  await go('coach', [{ type: 'notif' }]); ok(/Сводка перед сессией/.test(await T()) && await wide(), 'coach settings'); await shot('v73-3-notif-coach');
  await p.click('[data-act="ntf-br"][data-v="3"]'); ok(await p.evaluate(() => /on/.test(document.querySelector('[data-act="ntf-br"][data-v="3"]').className)), 'choice kept'); await rem(); ok(await p.evaluate(() => !__t.FEED.ev.some(e => e.rem && !e.read)), '3 h: no unread early reminder left');
  await p.click('input[data-input="ntf"][data-v="tg"]'); ok(await p.evaluate(() => !__t.ntOn({ k: 't' }) && !__t.ntOn({ k: 'g' }) && __t.ntOn({ k: 's' }) && __t.ntOn({ k: 'in' })), 'tasks off, bookings always on');
  // after-session list
  await go('coach', [{ type: 'note', s: 'lp' }]); t = await T(); ok(/Чек-лист после сессии\s*3 из 5/.test(t), 'ticks itself: note, task, next session ' + (t.match(/Чек-лист.*\s*.*/) || [''])[0]);
  await p.click('[data-act="ck-open"]'); await shot('v73-4-after'); ok(await wide(), 'no overflow');
  await p.click('[data-act="ck-tog"][data-v="a2"]'); await p.click('[data-act="ck-tog"][data-v="a1"]'); ok(/3 из 5/.test(await T()) && await p.$('[data-v="a1"][aria-checked="false"]') && await p.$('[data-v="a2"][aria-checked="true"]'), 'a tap overrides both ways');
  const rt = await p.evaluate(() => { const S = __t.S(), c = S.clients[0], s = c.sessions[1], x = __t.ser('note', s, c), row = (k, o, cc) => { const y = __t.ser(k, o, cc); return { id: y[0], kind: y[2] || k, data: JSON.parse(JSON.stringify(y[1])) } };
    S.ckl = { after: { on: true, items: [{ id: 'u1', t: 'Мой пункт' }] } }; const n = __t.fromRows([row('client', c), row('session', s, c), row('note', s, c), row('ckl')], { mode: 'coach' }); const out = { kind: x[2] || 'note', ck: n.clients[0].sessions[0].ck, ckl: n.ckl, notes: n.notes.length, sess: JSON.stringify(__t.ser('session', s, c)) }; S.ckl = null; return out });
  ok(rt.kind === 'note' && rt.ck.a1 === 0 && rt.ck.a2 === 1 && rt.ckl.after.items[0].t === 'Мой пункт' && rt.notes === 0 && !/"ck"/.test(rt.sess), 'saved in private notes only, reads back');
  // first meeting + editor
  await p.evaluate(() => { const c = __t.S().clients[0]; window.__all = c.sessions; c.sessions = [c.sessions[2]] }); await go('coach', [{ type: 'note', s: 'nx' }]); t = await T();
  ok(/Чек-лист знакомства\s*1 из 6/.test(t) && /конфиденциальности/.test(t), 'first meeting: open, the goal ticked itself'); await shot('v73-5-first');
  await p.click('[data-act="open-ckl"]'); await p.waitForTimeout(400); await p.fill('#ca-ck-first', 'Спросить про <i>формат</i>'); await p.press('#ca-ck-first', 'Enter'); await p.click('[data-act="ck-del"][data-k="first"][data-v="f1"]');
  await p.fill('[data-input="ck-t"][data-v="f4"]', 'Моя формулировка'); await shot('v73-6-editor'); ok(await wide(), 'editor fits');
  await go('coach', [{ type: 'note', s: 'nx' }]); t = await T(); ok(/0 из 6/.test(t) && /Спросить про <i>формат<\/i>/.test(t) && !/Рассказать, как/.test(t) && /Моя формулировка/.test(t), 'edited list works, an edited item no longer ticks itself');
  await go('coach', [{ type: 'ckl' }]); await p.click('input[data-input="ck-on"][data-k="first"]'); await go('coach', [{ type: 'note', s: 'nx' }]); ok(!/Чек-лист знакомства/.test(await T()), 'switched off');
  await go('coach', [{ type: 'ckl' }]); await p.click('[data-act="ck-reset"][data-k="first"]'); ok(await p.evaluate(() => !__t.S().ckl.first), 'back to default');
  await p.evaluate(() => { __t.S().clients[0].sessions = window.__all });
  // client
  await go('client', [], 'home'); r = await rem(); ok(r.length === 3 && r.some(x => /Прочитать главу.*завтра/.test(x)) && r.some(x => /цели «Вести переговоры»: сегодня/.test(x)) && r.some(x => /Вечер без чата.*прошёл/.test(x)), 'client: tomorrow, today, passed ' + r.join(' / '));
  await go('client', [], 'home'); t = await T(); ok(/Подходит срок/.test(t) && !/Сводка|Чек-лист/.test(t), 'client card; nothing of the coach'); await shot('v73-7-client');
  await go('client', [{ type: 'feed' }]); ok(/Напоминание/.test(await T()) && await p.$('[data-act="open-notif"]'), 'in the list of notifications');
  await go('client', [], 'home'); await p.click('[data-act="due-hide"]'); ok(!/Подходит срок/.test(await T()), '«Понятно» hides'); ok((await rem()).length === 3, 'no repeats');
  await go('client', [{ type: 'notif' }]); await shot('v73-8-notif-client'); await p.click('[data-act="ntf-dl"][data-v="3"]'); r = await rem(); ok(r.some(x => /Письмо руководителю/.test(x)), '3 days ahead');
  await p.evaluate(() => { const c = __t.S().clients[0]; window.__psy = true; c.tasks.push(Object.assign({}, c.tasks[1], { id: 't9' })) }); r = await rem(); ok(/^Срок задания: завтра/.test(r[0]), 'psychologist: no text of the task ' + r[0]);
  await p.click('[data-act="ntf-dl"][data-v="-1"]'); await go('client', [], 'home'); ok(!/Подходит срок|Срок прошёл/.test(await T()), 'switched off');
  await go('coach', [{ type: 'note', s: 'nx' }]); t = await T(); ok(/Влияние на жизнь: было 5, стало 6/.test(t) && !/коуч/i.test(t), 'psychologist wording');
  ok(!errs.length, 'no page errors ' + errs.join()); await b.close();
})();
