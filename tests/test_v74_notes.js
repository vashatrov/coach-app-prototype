// v74 (COACH-214, 100, 208, 181): own task templates, titles of session notes and of the note about a client, neutral scale wording, diary title. Demo data.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message));
  await p.route(/app\.js$/, async r => { let src = require('fs').readFileSync(__dirname + '/../app.js', 'utf8');
    src = src.replace('function psy(){', 'function psy(){if(window.__psy)return true;').replace('var DY_TITLE=true;', 'var DY_TITLE=!window.__noT;');
    src = src.replace(/\}\)\(\);\s*$/, 'window.__t={render:render,ser:ser,fromRows:fromRows,tplGet:tplGet,S:function(){return S},ui:function(){return ui}};})();');
    r.fulfill({ contentType: 'application/javascript', body: src }) });
  const start = async () => { await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(400);
    await p.evaluate(() => { const S = __t.S(), c = S.clients.find(x => x.name.startsWith('Анна')); S.clients = [c]; S.currentClientId = c.id; const at = h => new Date(Date.now() + h * 36e5).toISOString();
      c.sessions = [{ id: 'lp', date: at(-24 * 3), dur: 60, status: 'confirmed', paid: true, crx: [], note: '' }, { id: 'nx', date: at(20), dur: 60, status: 'confirmed', crx: [], note: '' }]; c.about = null; S.notes = []; __t.render() }) };
  const T = () => p.innerText('#ca-app');
  const go = (role, stack, tab) => p.evaluate(([role, stack, tab]) => { const ui = __t.ui(), id = __t.S().clients[0].id; ui.role = role; ui.sheet = null; ui.toast = null; ui.stack = stack.map(x => Object.assign({ c: id }, x)); if (tab) ui.tab[role] = tab; __t.render() }, [role, stack, tab || '']);
  const sheet = () => p.evaluate(() => { const ui = __t.ui(); ui.role = 'coach'; ui.toast = null; ui.sheet = { type: 'ntask', c: __t.S().clients[0].id }; __t.render() });
  const ses = i => p.evaluate(i => JSON.parse(JSON.stringify(__t.S().clients[0].sessions[i])), i);
  const wide = () => p.evaluate(() => { const s = document.querySelector('.ca-scroll'); return s.scrollWidth <= s.clientWidth });
  const shot = async n => { await p.waitForTimeout(400); await p.screenshot({ path: SHOT + n + '.png' }) };
  const tpls = () => p.evaluate(() => __t.tplGet().map(x => x.t));
  await start();
  // templates of a coach
  await sheet(); ok(!await p.$('[data-act="tpl"]') && await p.$('#sh-svt'), 'coach: no ready templates, «save as a template» is offered');
  await p.fill('#sh-tt', 'Записать <b>3</b> успеха недели'); await p.click('label:has(#sh-svt)'); await shot('v74-1-save'); await p.click('[data-act="sheet-ok"]');
  ok((await tpls()).join() === 'Записать <b>3</b> успеха недели' && /Задание и шаблон сохранены/.test(await T()), 'task and template saved');
  await go('coach', [{ type: 'tpls' }]); ok(/<b>3<\/b>/.test(await p.inputValue('[data-input="tpl-t"]')), 'list shows it as text');
  await p.fill('#ca-new-tpl', 'Прочитать главу'); await p.press('#ca-new-tpl', 'Enter'); await p.fill('#ca-new-tpl', 'прочитать ГЛАВУ'); await p.click('[data-act="tpl-add"]');
  ok((await tpls()).length === 2 && /уже есть/.test(await T()), 'added; no duplicates');
  await p.fill('[data-input="tpl-t"] >> nth=1', 'Прочитать главу 3 и выписать мысли'); await p.click('[data-act="tpl-del"] >> nth=0'); ok((await tpls()).join() === 'Прочитать главу 3 и выписать мысли', 'edited, deleted');
  await p.click('[data-act="tpl-undo"]'); ok((await tpls()).length === 2 && /успеха/.test((await tpls())[0]), 'delete undone, same place'); await shot('v74-2-templates'); ok(await wide(), 'templates fit');
  await sheet(); await p.click('[data-act="tpl"] >> nth=1'); ok(await p.inputValue('#sh-tt') === 'Прочитать главу 3 и выписать мысли' && !await p.$('#sh-svt'), 'template fills the task'); await shot('v74-3-pick'); await p.click('[data-act="sheet-ok"]');
  ok(await p.evaluate(() => { const t = __t.S().clients[0].tasks.slice(-1)[0]; return t.title === 'Прочитать главу 3 и выписать мысли' && t.steps.length === 0 }), 'task from a template');
  await p.evaluate(() => { const ui = __t.ui(); ui.role = 'client'; ui.stack = []; ui.sheet = { type: 'ntask', c: __t.S().clients[0].id }; __t.render() }); ok(!await p.$('[data-act="tpl"]') && !await p.$('#sh-svt'), 'client sees no templates');
  // titles of the coach
  await go('coach', [{ type: 'about' }]); await p.fill('[data-input="aboutt"]', 'Главное'); await p.fill('[data-input="about"]', 'Дочь Лиза'); await shot('v74-4-about');
  await go('coach', [{ type: 'note', s: 'lp' }]); ok(/^Сессия \d/.test(await p.getAttribute('[data-input="notet"]', 'placeholder')), 'default title: the session');
  await p.fill('[data-input="notet"]', 'Страх оценки'); await p.fill('[data-input="note"]', 'Мешает на встречах'); await p.fill('[data-input="sntitle"]', 'План <i>недели</i>'); await p.fill('[data-input="sndraft"]', 'Три шага');
  await p.click('[data-act="share-n"]'); await p.fill('[data-input="sntitle"]', 'ЧЕРНОВИК'); ok(/Есть правки/.test(await T()) && (await ses(0)).sn.title === 'План <i>недели</i>', 'a changed title is an edit to send');
  await go('coach', [{ type: 'note', s: 'lp' }]); await p.evaluate(() => document.querySelector('[data-input="notet"]').scrollIntoView({ block: 'center' })); await shot('v74-5-session'); ok(await wide(), 'session fits');
  await go('coach', [], 'notes'); let t = await T(); ok(/Страх оценки\s*Мешает на встречах/.test(t) && /Главное\s*Дочь Лиза/.test(t), 'titles in «Заметки»'); await shot('v74-6-notes');
  await p.fill('[data-input="nsearch"]', 'страх оц'); ok(await p.$$eval('.ca-nrow', l => l.filter(x => x.style.display !== 'none').length) === 1, 'search by a title');
  await go('coach', [{ type: 'note', s: 'nx' }]); ok(/Ваша заметка с прошлой сессии\s*Страх оценки\. Мешает/.test(await T()), 'title in the summary');
  // client
  await go('client', [{ type: 'csess', s: 'lp' }]); t = await T(); ok(/План <i>недели<\/i>\s*Три шага/.test(t) && !/ЧЕРНОВИК|Страх оценки|Главное/.test(t), 'client: sent title only');
  await p.fill('[data-input="cstitle"]', 'Мой вывод'); await p.fill('[data-input="csdraft"]', 'Пробую отказать'); await p.click('[data-act="share-n"]'); await p.fill('[data-input="pnotet"]', 'ЛИЧНОЕ'); await p.fill('[data-input="pnote"]', 'для себя'); await shot('v74-7-client');
  await go('coach', [{ type: 'note', s: 'lp' }]); t = await T(); ok(/Мой вывод\s*Пробую отказать/.test(t) && !/ЛИЧНОЕ/.test(t), 'coach: shared title, not the private one');
  await go('coach', [{ type: 'note', s: 'nx' }]); ok(/Мой вывод\. Пробую/.test(await T()), 'client title in the summary');
  // diary
  const today = await p.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') });
  await p.evaluate(() => { __t.S().clients[0].diary = [] }); await go('client', [{ type: 'dentry', n: today }]); await p.fill('[data-input="dytitle"]', 'Смелый день'); await shot('v74-8-diary');
  await go('client', [{ type: 'diary' }]); ok(/Смелый день/.test(await T()), 'an entry with only a title is listed');
  await go('coach', [{ type: 'dentry', n: today }]); ok(/недоступна/.test(await T()), 'private entry stays private');
  await p.evaluate(() => { __t.S().clients[0].diary[0].shared = true }); await go('coach', [{ type: 'dentry', n: today }]); ok(/Смелый день/.test(await T()), 'shared entry with its title');
  // storage
  const rt = await p.evaluate(() => { const S = __t.S(), c = S.clients[0], s = c.sessions[0], row = (k, o) => { const y = __t.ser(k, o, c); return { id: y[0], kind: y[2] || k, data: JSON.parse(JSON.stringify(y[1])) } };
    const rows = [row('client', c), row('session', s), row('note', s), row('about'), row('snote', s), row('csnote', s), row('pnote', s), row('diary', c.diary[0]), row('tpls')], n = __t.fromRows(rows, { mode: 'coach' }), m = __t.fromRows(rows, { mode: 'client', cid: c.id }), x = n.clients[0].sessions[0];
    return { kind: rows[8].kind, tpls: n.tpls.length, notes: n.notes.filter(x => x.by === 'coach').length, noteT: x.noteT, ab: n.clients[0].about.title, sn: [x.sn.title, x.sn.draftT], cs: x.cs.title, pn: m.clients[0].sessions[0].pn.title, dy: n.clients[0].diary[0].title, sess: JSON.stringify(rows[1]) } });
  ok(rt.kind === 'note' && rt.tpls === 2 && rt.notes === 0 && rt.noteT === 'Страх оценки' && rt.ab === 'Главное' && rt.sn.join() === 'План <i>недели</i>,ЧЕРНОВИК' && rt.cs === 'Мой вывод' && rt.pn === 'ЛИЧНОЕ' && rt.dy === 'Смелый день' && !/Страх/.test(rt.sess), 'everything reads back ' + JSON.stringify(rt).slice(0, 200));
  await go('coach', [{ type: 'note', s: 'lp' }]); await p.click('[data-act="revoke-n"]'); await p.click('[data-act="confirm-revoke"]'); ok((await ses(0)).sn.title === '' && (await ses(0)).sn.draftT === 'ЧЕРНОВИК', 'revoked: only the draft title stays');
  // psychologist
  await p.evaluate(() => { window.__psy = true; __t.S().tpls = null }); await sheet(); ok(await p.$$eval('[data-act="tpl"]', l => l.length) === 5, 'psychologist: five ready ones');
  await go('coach', [{ type: 'tpls' }]); ok(!await p.$('[data-act="tpl-reset"]') && await p.evaluate(() => [...document.querySelectorAll('textarea.ca-ckt')].every(e => e.scrollHeight <= e.clientHeight + 1)), 'no reset while untouched; long templates are not cut');
  await p.click('[data-act="tpl-del"] >> nth=1'); await p.fill('#ca-new-tpl', 'Своё'); await p.click('[data-act="tpl-add"]'); await shot('v74-9-psy'); await p.click('[data-act="tpl-reset"]'); ok((await tpls()).length === 6 && (await tpls())[5] === 'Своё', 'ready ones are back, the own one stays');
  await sheet(); await p.click('[data-act="tpl"] >> nth=0'); await p.selectOption('#sh-dn', '3'); await p.click('[data-act="sheet-ok"]'); ok(await p.evaluate(() => __t.S().clients[0].tasks.slice(-1)[0].steps.length) === 3, 'diary template still makes steps');
  const g = await p.evaluate(() => __t.S().clients[0].goals[0].id); await go('coach', [{ type: 'goal', g }]); t = await T(); ok(/влияет на жизнь клиента/.test(t) && /совсем не влияет/.test(t) && !/беспокоит/i.test(t), 'scale, psychologist'); await p.evaluate(() => document.querySelector('.ca-scale').scrollIntoView({ block: 'center' })); await shot('v74-10-scale');
  await go('client', [{ type: 'goal', g }]); ok(/влияет на вашу жизнь/.test(await T()), 'scale, client');
  await p.evaluate(() => { window.__psy = false }); await go('client', [{ type: 'goal', g }]); ok(/приблизились к цели/.test(await T()), 'coach scale untouched');
  // the switch of the diary title
  await p.addInitScript(() => { window.__noT = true }); await start(); await p.evaluate(k => { __t.S().clients[0].diary = [{ day: k, mood: 4, title: 'СКРЫТ', text: 'т', shared: true, at: new Date().toISOString() }] }, today);
  await go('client', [{ type: 'dentry', n: today }]); const off1 = await p.$('[data-input="dytitle"]'); await go('client', [{ type: 'diary' }]); ok(!off1 && !/СКРЫТ/.test(await T()), 'DY_TITLE=false hides the title');
  ok(!errs.length, 'no page errors ' + errs.join('; ')); await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1) });
