// v65: a new client reaches the cabinet: paste field on «Вход», mandatory registration, «open in this account?», home-screen hint, coach message.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
const users = {}, tokens = {}, spaces = {}, links = {}, items = {}, recovers = [];
let nid = 1, rateLimit = false, CONFIRM = false; const resends = [];
const sess = uid => { const t = 'T' + (nid++), r = 'R' + (nid++); tokens[t] = uid; tokens[r] = uid; return { access_token: t, refresh_token: r, expires_in: 3600, user: { id: uid, email: Object.keys(users).find(e => users[e].id === uid) } } };
function rpc(fn, b, uid) {
  const gateS = c => { const s = spaces[c]; if (s && c[0] === 'p' && (!s.owner || s.owner !== uid)) throw 'login required'; if (s && s.owner && s.owner !== uid) throw 'login required' };
  const gateL = c => { const l = links[c]; if (l && l.space[0] === 'p' && !l.owner) throw 'login required (new)'; if (l && l.owner && l.owner !== uid) throw 'login required' };
  const busyOf = sc => { const o = spaces[sc] && spaces[sc].owner; if (!o) return []; const r = []; for (const c in spaces) if (c !== sc && spaces[c].owner === o) for (const it of Object.values(items[c] || {})) if (it.kind === 'session' && ['pending', 'confirmed'].includes(it.data.status)) r.push({ date: it.data.date, dur: it.data.dur || 60 }); return r };
  const its = c => (items[c] = items[c] || {});
  switch (fn) {
    case 'ca_create_space': spaces[b.p_code] = spaces[b.p_code] || { owner: null }; return true;
    case 'ca_claim_space': { if (!uid) throw 'login required'; const s = spaces[b.p_code]; if (!s) throw 'no such space'; if (s.owner && s.owner !== uid) throw 'taken'; s.owner = uid; return true }
    case 'ca_claim_link': { if (!uid) throw 'login required'; const l = links[b.p_ccode]; if (!l) throw 'no such link'; if (l.owner && l.owner !== uid) throw 'taken'; if (spaces[l.space].owner === uid) throw 'own client'; l.owner = uid; return true }
    case 'ca_me': { if (!uid) return []; const r = [];
      for (const c in spaces) if (spaces[c].owner === uid) r.push({ role: 'coach', code: c, cid: null, name: (its(c).p || {}).data?.coachName, coach_name: null });
      for (const k in links) if (links[k].owner === uid) { const l = links[k]; r.push({ role: 'client', code: k, cid: l.cid, name: its(l.space)[l.cid]?.data?.name, coach_name: (its(l.space)['profile'] || {}).data?.coachName }) }
      return r }
    case 'ca_get': gateS(b.p_code); return Object.values(its(b.p_code));
    case 'ca_put': gateS(b.p_code); its(b.p_code)[b.p_id] = { id: b.p_id, kind: b.p_kind, data: b.p_data, updated_at: new Date().toISOString() }; return new Date().toISOString();
    case 'ca_del': gateS(b.p_code); delete its(b.p_code)[b.p_id]; return true;
    case 'ca_links_list': gateS(b.p_code); return Object.keys(links).filter(k => links[k].space === b.p_code).map(k => ({ client_id: links[k].cid, ccode: k }));
    case 'ca_invite': { gateS(b.p_code); const ex = Object.keys(links).find(k => links[k].space === b.p_code && links[k].cid === b.p_client_id); if (ex) return ex; links[b.p_new] = { space: b.p_code, cid: b.p_client_id, owner: null }; return b.p_new }
    case 'ca_client_get': { gateL(b.p_ccode); const l = links[b.p_ccode]; if (!l) return []; const it = its(l.space); return Object.values(it).filter(r => r.kind === 'profile' || (r.kind === 'client' && r.id === l.cid) || (r.data && r.data.cid === l.cid)) }
    case 'ca_client_put': { gateL(b.p_ccode); const l = links[b.p_ccode]; its(l.space)[b.p_id] = { id: b.p_id, kind: b.p_kind, data: b.p_data }; return new Date().toISOString() }
    case 'ca_client_del': gateL(b.p_ccode); return true;
    case 'ca_busy': gateS(b.p_code); return busyOf(b.p_code);
    case 'ca_client_busy': gateL(b.p_ccode); return busyOf(links[b.p_ccode].space);
    default: return null;
  }
}
async function handle(r) {
  const req = r.request(), u = new URL(req.url()), body = JSON.parse(req.postData() || 'null') || {};
  const auth = req.headers()['authorization'] || '', uid = tokens[auth.replace('Bearer ', '')] || null;
  const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS, body: '' });
  const json = (st, o) => r.fulfill({ status: st, headers: CORS, contentType: 'application/json', body: JSON.stringify(o) });
  if (u.pathname.startsWith('/rest/v1/rpc/')) {
    try { return json(200, rpc(u.pathname.split('/').pop(), body, uid)) } catch (e) { return json(400, { message: String(e) }) }
  }
  const p = u.pathname.replace('/auth/v1/', '');
  if (p === 'signup') { if (users[body.email]) return json(422, { error_code: 'user_already_exists', msg: 'User already registered' }); if (body.password.length < 6) return json(422, { error_code: 'weak_password', msg: 'Password should be at least 6 characters' }); users[body.email] = { id: 'u' + (nid++), pw: body.password, unconfirmed: CONFIRM, redirect: u.searchParams.get('redirect_to'), meta: body.data || {} }; if (CONFIRM) return json(200, { id: users[body.email].id, email: body.email }); return json(200, sess(users[body.email].id)) }
  if (p === 'resend') { resends.push(body.email); return json(200, {}) }
  if (p === 'token') {
    const gt = u.searchParams.get('grant_type');
    if (gt === 'password') { const x = users[body.email]; if (!x || x.pw !== body.password) return json(400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' }); if (x.unconfirmed) return json(400, { error_code: 'email_not_confirmed', msg: 'Email not confirmed' }); return json(200, sess(x.id)) }
    if (gt === 'refresh_token') { const id = tokens[body.refresh_token]; if (!id) return json(400, { error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' }); delete tokens[body.refresh_token]; return json(200, sess(id)) }
  }
  if (p === 'user') { if (!uid) return json(401, { msg: 'no' }); const em = Object.keys(users).find(e => users[e].id === uid);
    if (req.method() === 'PUT') { if (body.password.length < 6) return json(422, { error_code: 'weak_password', msg: 'weak' }); users[em].pw = body.password } return json(200, { id: uid, email: em, user_metadata: users[em].meta || {} }) }
  if (p.startsWith('recover') && rateLimit) return json(429, { error_code: 'over_email_send_rate_limit'.slice(0, 0) + 'over_request_rate_limit', msg: 'For security purposes, you can only request this after 45 seconds.' });
  if (p.startsWith('recover')) { recovers.push([body.email, u.searchParams.get('redirect_to')]); return json(200, {}) }
  if (p === 'logout') return r.fulfill({ status: 204, headers: CORS, body: '' });
  return r.abort();
}
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  async function open(hash, ctx) {
    ctx = ctx || await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] }); const p = await ctx.newPage();
    await p.addInitScript(() => { try { localStorage.setItem('coachapp-nd-off', '1'); localStorage.setItem('coachapp-welcome-test', '1') } catch (e) {} });
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errs.push(m.text()) });
    await p.route(/supabase\.co/, handle); await p.route(/jsdelivr|unpkg/, r => r.abort());
    await p.goto('file://' + __dirname + '/../index.html' + (hash || '')); await p.waitForTimeout(700); p.ctx = ctx; return p;
  }
  // file:// localStorage is not reliably kept across navigations in headless Chromium: carry it over explicitly
  async function seeded(ls) { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(d => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]) } }, ls); return c }
  const dumpLS = p => p.evaluate(() => Object.assign({}, localStorage));
  const H = p => ({
    act: async (a, extra) => { await p.click(`[data-act="${a}"]${extra || ''}`); await p.waitForTimeout(500) },
    ok_: async () => { await p.click('.ca-sheetbar [data-act="sheet-ok"]'); await p.waitForTimeout(900) },
    txt: async () => (await p.evaluate(() => document.getElementById('ca-app').textContent)).replace(/ /g, ' '),
    sheet: async () => (await p.evaluate(() => (document.querySelector('.ca-ov') || {}).textContent || '')).replace(/ /g, ' '),
    toast: async () => p.evaluate(() => (document.querySelector('.ca-toast') || {}).textContent || ''),
    A: async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-accounts-v1')) || { list: [], cur: 'demo' }),
  });
  const btn = (pg, a, ds) => pg.evaluate(([a, ds]) => { const b = document.createElement('button'); b.dataset.act = a; Object.assign(b.dataset, ds || {}); document.querySelector('#ca-app').appendChild(b); b.click() }, [a, ds]);

  // 1. coach: cabinet, two clients, invitations with a ready message
  const c1 = await open(); const h1 = H(c1);
  await btn(c1, 'w-client'); ok(await c1.$('.ca-ov #sh-inv') !== null, '«Я клиент» opens the field for the invitation'); await btn(c1, 'close');
  await h1.act('new-space'); await c1.fill('#sh-name', 'Мария Коуч'); await c1.fill('.ca-ov #sh-email', 'maria@test.ru'); await c1.fill('.ca-ov #sh-pw', 'secret1'); await h1.ok_();
  const kcode = Object.keys(spaces).find(c => c[0] === 'k'); ok(kcode && spaces[kcode].owner, 'coach cabinet created');
  const inv = async (name) => { await btn(c1, 'add-client'); await c1.waitForTimeout(400); await c1.fill('#sh-name', name); await h1.ok_(); await c1.waitForTimeout(500);
    let l = await c1.evaluate(() => (document.getElementById('sh-link') || {}).value || '');
    if (!l) { const cid = Object.values(items[kcode]).find(r => r.kind === 'client' && r.data.name === name).id; await btn(c1, 'invite', { c: cid }); await c1.waitForTimeout(600); l = await c1.evaluate(() => (document.getElementById('sh-link') || {}).value || '') }
    return l };
  const link1 = await inv('Анна Клиент'); const code1 = (link1.match(/join=(\w+)/) || [])[1]; ok(!!code1, 'invite 1 created');
  ok(await c1.$('[data-act="copy-msg"]') !== null, 'invite sheet has «Скопировать сообщение с инструкцией»');
  await h1.act('copy-msg'); const msg = await c1.evaluate(() => navigator.clipboard.readText());
  ok(msg.includes(link1) && /Анна/.test(msg) && /«Вход»/.test(msg), 'message has the name, the link and the instruction');
  await btn(c1, 'close'); await c1.waitForTimeout(300);
  const link2 = await inv('Борис Клиент'); const code2 = (link2.match(/join=(\w+)/) || [])[1]; ok(!!code2 && code2 !== code1, 'invite 2 created');
  await btn(c1, 'close'); await c1.waitForTimeout(300);

  // v69: psychologist signs up from the start screen
  const q1 = await open(); const hq = H(q1); await q1.screenshot({ path: SHOT + 'v69-1-welcome.png' }); await btn(q1, 'new-space', { v: 'psy' });
  ok(/аккаунт психолога/.test(await hq.sheet()), '«Я психолог» opens the psychologist sign-up');
  await q1.fill('.ca-ov #sh-name', 'Павел Психолог'); await q1.fill('.ca-ov #sh-email', 'pavel@test.ru'); await q1.fill('.ca-ov #sh-pw', 'secret2'); await hq.ok_(); await q1.waitForTimeout(700);
  const pc = Object.keys(spaces).find(c => c[0] === 'p'); ok(pc && spaces[pc].owner === users['pavel@test.ru'].id && items[pc].profile.data.prof.spec === 'psy', 'psychologist account created from scratch');
  ok(await q1.evaluate(() => document.getElementById('ca-app').classList.contains('ca-psy')), 'psychologist mode is on');
  await btn(q1, 'add-client'); await q1.waitForTimeout(300); await q1.fill('#sh-name', 'Ольга Новая'); await hq.ok_(); await q1.waitForTimeout(700);
  ok(/Клиент добавлен/.test(await hq.sheet()) && /join=c/.test(await q1.$eval('#sh-link', e => e.value)), 'the invitation link is shown right after adding a client');
  await q1.screenshot({ path: SHOT + 'v69-3-invite.png' });

  // 2. client on a new device (e.g. the home-screen app): pastes the link on «Вход»
  const k1 = await open(); const hk = H(k1);
  await btn(k1, 'w-client'); await k1.screenshot({ path: SHOT + 'v69-2-client.png' }); await k1.fill('#sh-inv', 'привет'); await hk.act('inv-open'); ok(/Не похоже на ссылку/.test(await hk.toast()), 'garbage is refused with a hint');
  await k1.fill('#sh-inv', 'Вот ссылка: ' + link1); await hk.act('inv-open'); await k1.waitForTimeout(400);
  let sh = await hk.sheet(); ok(/Регистрация/.test(sh) && /Анна, коуч Мария Коуч приглашает/.test(sh), 'pasted link opens registration with the invitation: ' + sh.slice(0, 120));
  ok(!(await hk.A()).list.some(x => x.ccode === code1), 'nothing opened before registration');
  await k1.fill('.ca-ov #sh-email', 'anna@test.ru'); await k1.fill('.ca-ov #sh-pw', 'annapw1'); await hk.ok_(); await k1.waitForTimeout(600);
  ok(links[code1].owner === users['anna@test.ru'].id, 'invitation pinned to the client account');
  sh = await hk.sheet(); ok(/экран «Домой»/.test(sh) && /anna@test\.ru/.test(sh), 'browser shows the home-screen hint');
  await k1.screenshot({ path: SHOT + 'v65-2-inhome.png' });
  await btn(k1, 'close'); await k1.waitForTimeout(300); ok((await hk.txt()).includes('Анна'), 'client is in the cabinet');

  // 3. registration is mandatory: Cancel leaves nothing on the device
  const k3 = await open('#join=' + code2); const h3 = H(k3);
  ok(/Регистрация/.test(await h3.sheet()) && /Борис/.test(await h3.sheet()), 'invitation link opens registration first');
  await k3.screenshot({ path: SHOT + 'v65-1-register.png' });
  await btn(k3, 'close'); await k3.waitForTimeout(300);
  ok(!(await h3.A()).list.some(x => x.ccode === code2) && await k3.$('[data-act="w-client"]') !== null, 'after «Отмена» no cabinet, back on «Вход»');
  await btn(k3, 'w-client'); await k3.fill('#sh-inv', '  ' + code2.toUpperCase() + ' '); await h3.act('inv-open'); await k3.waitForTimeout(300);
  ok(/Борис/.test(await h3.sheet()), 'bare code (upper case, spaces) works too');

  // 4. home-screen app: plain sign-in finds the cabinet
  const k4 = await open(); const h4 = H(k4);
  await k4.fill('#sh-email', 'anna@test.ru'); await k4.fill('#sh-pw', 'annapw1'); await h4.act('w-login'); await k4.waitForTimeout(900);
  ok((await h4.txt()).includes('Анна'), 'sign-in on another device opens the client cabinet');

  // 5. someone else is signed in: ask first; the coach cannot take the client's invitation
  const c5 = await open('#join=' + code2, await seeded(await dumpLS(c1))); const h5 = H(c5); await c5.waitForSelector('[data-act="inv-here"]', { timeout: 4000 }).catch(() => {});
  sh = await h5.sheet(); ok(/Открыть в этом аккаунте/.test(sh) && /maria@test\.ru/.test(sh), 'signed-in coach is asked before pinning');
  await c5.screenshot({ path: SHOT + 'v65-3-joinas.png' });
  await h5.act('inv-here'); await c5.waitForTimeout(400);
  ok(/ваш клиент/.test(await h5.toast()) && !links[code2].owner, 'coach cannot pin own client invitation');
  await btn(c5, 'close'); await c5.waitForTimeout(300);

  // 6. Anna's device, Boris's link: «Войти в другой аккаунт» → Boris registers
  const k6 = await open('#join=' + code2, await seeded(await dumpLS(k4))); const h6 = H(k6); await k6.waitForSelector('[data-act="inv-other"]', { timeout: 4000 }).catch(() => {});
  ok(/Открыть в этом аккаунте/.test(await h6.sheet()), 'signed-in client is asked too');
  await h6.act('inv-other'); sh = await h6.sheet(); ok(/Вход/.test(sh) && /Борис/.test(sh), 'other account: sign-in sheet with the invitation');
  await h6.act('login-mode'); await k6.fill('.ca-ov #sh-email', 'boris@test.ru'); await k6.fill('.ca-ov #sh-pw', 'borispw'); await h6.ok_(); await k6.waitForTimeout(600);
  ok(links[code2].owner === users['boris@test.ru'].id && links[code1].owner === users['anna@test.ru'].id, 'Boris owns his invitation, Anna keeps hers');

  // 7. a signed-in user adds a cabinet by link from «Кто в приложении»
  await btn(k1, 'me'); await k1.waitForTimeout(400);
  ok(await k1.$('[data-act="add-inv"]') !== null, '«Добавить специалиста по приглашению» in the cabinet list');
  await H(k1).act('add-inv'); await k1.fill('.ca-ov #sh-inv', link2); await k1.screenshot({ path: SHOT + 'v65-4-addinv.png' });
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await b.close();
})();
