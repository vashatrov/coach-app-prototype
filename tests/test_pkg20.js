// Package 20 (v25): sign-in by e-mail and password, claimed cabinets and invites, password change and recovery (COACH-175).
// Mock Supabase in memory: Auth (signup, password, refresh, user, recover, logout) and the schema v15 rules.
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || __dirname) + '/';
const users = {}, tokens = {}, spaces = {}, links = {}, items = {}, recovers = [];
let nid = 1, rateLimit = false, CONFIRM = false; const resends = [];
const sess = uid => { const t = 'T' + (nid++), r = 'R' + (nid++); tokens[t] = uid; tokens[r] = uid; return { access_token: t, refresh_token: r, expires_in: 3600, user: { id: uid, email: Object.keys(users).find(e => users[e].id === uid) } } };
function rpc(fn, b, uid) {
  const gateS = c => { const s = spaces[c]; if (s && s.owner && s.owner !== uid) throw 'login required' };
  const gateL = c => { const l = links[c]; if (l && l.owner && l.owner !== uid) throw 'login required' };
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
    if (req.method() === 'PUT') { if (body.data) users[em].meta = Object.assign({}, users[em].meta, body.data); if (body.password !== undefined) { if (body.password.length < 6) return json(422, { error_code: 'weak_password', msg: 'weak' }); users[em].pw = body.password } } return json(200, { id: uid, email: em, user_metadata: users[em].meta || {} }) }
  if (p.startsWith('recover') && rateLimit) return json(429, { error_code: 'over_email_send_rate_limit'.slice(0, 0) + 'over_request_rate_limit', msg: 'For security purposes, you can only request this after 45 seconds.' });
  if (p.startsWith('recover')) { recovers.push([body.email, u.searchParams.get('redirect_to')]); return json(200, {}) }
  if (p === 'logout') return r.fulfill({ status: 204, headers: CORS, body: '' });
  return r.abort();
}
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
  // file:// localStorage is not reliably shared between pages in headless Chromium: carry it over explicitly
  async function seeded(ls) { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(d => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]) } }, ls); return c }
  const dumpLS = p => p.evaluate(() => Object.assign({}, localStorage));
  async function open(hash, ctx) {
    ctx = ctx || await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); await p.addInitScript(() => localStorage.setItem('coachapp-nd-off', '1'));
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errs.push(m.text()) });
    await p.route(/supabase\.co/, handle); await p.route(/jsdelivr|unpkg/, r => r.abort());
    await p.goto('file://' + __dirname + '/../index.html' + (hash || '')); await p.waitForTimeout(700); p.ctx = ctx; return p;
  }
  const H = p => ({
    act: async (a, extra) => { await p.click(`[data-act="${a}"]${extra || ''}`); await p.waitForTimeout(400) },
    ok_: async () => { await p.click((await p.$('.ca-sheetbar [data-act="sheet-ok"]')) ? '.ca-sheetbar [data-act="sheet-ok"]' : '.ca-ov [data-act="sheet-ok"]'); await p.waitForTimeout(700) },
    txt: async () => (await p.evaluate(() => document.getElementById('ca-app').textContent)).replace(/ /g, ' '),
    sheet: async () => (await p.evaluate(() => (document.querySelector('.ca-ov') || {}).textContent || '')).replace(/ /g, ' '),
    A: async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-accounts-v1')) || { list: [], cur: 'demo' }),
    AU: async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-auth-v1'))),
    prof: async () => { await p.click('[data-act="tab"][data-v="settings"]'); await p.waitForTimeout(400) },
  });

  // 1. coach creates a cabinet with e-mail and password
  const c1 = await open(); const h1 = H(c1);
  await h1.prof(); let t = await h1.txt();
  ok(t.includes('Войти по почте и паролю'), 'demo profile offers sign-in');
  await h1.act('new-space'); ok(!!(await c1.$('#sh-email')) && !!(await c1.$('#sh-pw')), 'new cabinet asks e-mail and password');
  await c1.fill('#sh-name', 'Коуч Тест'); await c1.fill('#sh-email', 'coach@test.ru'); await c1.fill('#sh-pw', '123'); await h1.ok_();
  ok((await h1.txt()).includes('не меньше 6'), 'short password refused');
  await c1.fill('#sh-pw', 'secret1'); await h1.ok_(); await c1.waitForTimeout(500);
  const code = Object.keys(spaces)[0];
  ok(code && spaces[code].owner === users['coach@test.ru'].id, 'cabinet claimed by coach account on server');
  let A = await h1.A(); ok(A.list.find(x => x.id === code).own === 'coach@test.ru', 'device knows the cabinet is protected');
  await h1.prof(); t = await h1.txt();
  ok(t.includes('coach@test.ru') && t.includes('Сменить пароль') && t.includes('Выйти из аккаунта'), 'profile: account, change password, sign out');
  await c1.screenshot({ path: SHOT + 'p20-1-coach-profile.png' });
  // add a client and get the invite
  await c1.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'add-client'; document.querySelector('#ca-app main').appendChild(b); b.click() }); await c1.waitForTimeout(400);
  await c1.fill('#sh-name', 'Анна Клиент'); await h1.ok_(); await c1.waitForTimeout(400);
  let link = await c1.evaluate(() => (document.getElementById('sh-link') || {}).value || '');
  if (!link) { const cid = Object.values(items[code]).find(r => r.kind === 'client').id; await c1.evaluate(cid => { const b = document.createElement('button'); b.dataset.act = 'invite'; b.dataset.c = cid; document.querySelector('#ca-app main').appendChild(b); b.click() }, cid); await c1.waitForTimeout(800); link = await c1.evaluate(() => (document.getElementById('sh-link') || {}).value || '') }
  const ccode = (link.match(/join=(\w+)/) || [])[1];
  ok(!!ccode && links[ccode], 'invite link created ' + (ccode || ''));
  ok(!(await c1.$('[data-act="open-as-client"]')), 'no «open client cabinet here» button');
  ok((await h1.sheet()).includes('придумает почту и пароль'), 'invite note mentions password');

  // 2. client opens the invite and protects it
  const k1 = await open('#join=' + ccode); const hk = H(k1); await k1.waitForTimeout(600);
  let sh = await hk.sheet(); ok(sh.includes('Регистрация') && sh.includes('приглашает'), 'client registers right after opening the invitation (v65)');
  await k1.screenshot({ path: SHOT + 'p20-2-client-protect.png' });
  await k1.fill('#sh-email', 'anna@test.ru'); await k1.fill('#sh-pw', 'annapw1'); await hk.ok_(); await k1.waitForTimeout(500);
  ok(links[ccode].owner === users['anna@test.ru'].id, 'invite claimed by client account');
  ok((await hk.txt()).includes('Анна'), 'client sees own cabinet');

  // 3. the invite link alone no longer opens the cabinet; the coach account cannot open it
  const x1 = await open('#join=' + ccode); const hx = H(x1); await x1.waitForTimeout(500);
  sh = await hx.sheet(); ok(sh.includes('Кабинет защищён паролем'), 'link without sign-in asks to sign in');
  ok(!(await hx.A()).list.some(a => a.id === ccode), 'no client cabinet added without sign-in');
  await x1.fill('#sh-email', 'coach@test.ru'); await x1.fill('#sh-pw', 'secret1'); await hx.ok_(); await x1.waitForTimeout(600);
  A = await hx.A(); ok(!A.list.some(a => a.id === ccode), 'coach account does not get the client cabinet');
  ok(A.list.some(a => a.id === code), 'coach account gets own cabinet instead');
  let thrown = ''; try { rpc('ca_client_get', { p_ccode: ccode }, users['coach@test.ru'].id) } catch (e) { thrown = e } ok(thrown === 'login required', 'server refuses client data to coach account');
  thrown = ''; try { rpc('ca_claim_link', { p_ccode: ccode }, users['coach@test.ru'].id) } catch (e) { thrown = e } ok(thrown === 'taken', 'coach cannot claim the client invite');

  // 4. coach link without sign-in, then sign-in on a new device
  const x2 = await open('#coach=' + code); const h2 = H(x2); await x2.waitForTimeout(500);
  ok((await h2.sheet()).includes('Кабинет защищён паролем'), 'coach link without sign-in asks to sign in');
  await x2.fill('#sh-email', 'coach@test.ru'); await x2.fill('#sh-pw', 'wrong11'); await h2.ok_();
  ok((await h2.txt()).includes('Неверная почта или пароль'), 'wrong password message');
  await x2.fill('#sh-pw', 'secret1'); await h2.ok_(); await x2.waitForTimeout(600);
  A = await h2.A(); ok(A.cur === code, 'coach cabinet opened after sign-in');

  // 5. fresh device: sign in from the account sheet, client cabinet appears
  const x3 = await open(); const h3 = H(x3);
  await h3.act('me'); await h3.act('login', '[data-v="in"]');
  await x3.fill('#sh-email', 'anna@test.ru'); await x3.fill('#sh-pw', 'annapw1'); await h3.ok_(); await x3.waitForTimeout(700);
  A = await h3.A(); ok(A.cur === ccode && A.list.find(a => a.id === ccode).mode === 'client', 'client signs in on a new device and lands in her cabinet');

  // 6. forgot password -> e-mail -> recovery link -> new password
  const x4 = await open(); const h4 = H(x4);
  await h4.prof(); await h4.act('login', '[data-v="in"]'); await x4.fill('#sh-email', 'anna@test.ru'); await h4.act('pw-forgot');
  sh = await h4.sheet(); ok(sh.includes('Сброс пароля') && sh.includes('Отправить ссылку для сброса') && recovers.length === 0, '«Забыли пароль?» opens a separate screen, nothing sent yet');
  ok(await x4.inputValue('#sh-email') === 'anna@test.ru', 'e-mail carried over');
  await h4.act('sheet-ok', '.ca-wmain'); await x4.waitForTimeout(300);
  ok(recovers.length === 1 && recovers[0][0] === 'anna@test.ru' && /index\.html$/.test(recovers[0][1]), 'recovery e-mail requested with redirect to the app');
  sh = await h4.sheet(); ok(sh.includes('Проверьте почту') && sh.includes('anna@test.ru') && sh.includes('no-reply@shatrovphoto.ru') && sh.includes('Спам'), 'reset screen: address, sender, spam hint');
ok(await x4.$eval('#ca-rst', e => e.disabled && /через [01]:\d\d/.test(e.textContent)), 'resend disabled with countdown');
  await x4.screenshot({ path: SHOT + 'p20-4-reset-sent.png' });
  await x4.evaluate(() => { const b = document.getElementById('ca-rst'); b.disabled = false; b.click() }); await x4.waitForTimeout(300);
  ok(recovers.length === 1, 'no second letter during countdown');
  await h4.act('pw-other'); ok(!!(await x4.$('#sh-email')), '«Указать другую почту» returns to the form');
  await h4.act('pw-forgot'); await h4.act('sheet-ok', '.ca-wmain'); ok(recovers.length === 1 && (await h4.sheet()).includes('Проверьте почту'), 'forgot again within a minute shows the screen without sending');
  // server rate limit: clear the local countdown, server answers 429
  rateLimit = true; await x4.evaluate(() => localStorage.removeItem('coachapp-reset'));
  await x4.evaluate(() => { const b = document.getElementById('ca-rst'); b.disabled = false; b.click() }); await x4.waitForTimeout(500);
  sh = await h4.sheet(); ok(sh.includes('уже отправлено недавно') && await x4.$eval('#ca-rst', e => e.disabled && /через 0:4\d/.test(e.textContent)), 'rate limit: clear message and countdown from the server');
  rateLimit = false;
  const rs = sess(users['anna@test.ru'].id);
  const x5 = await open('#access_token=' + rs.access_token + '&expires_in=3600&refresh_token=' + rs.refresh_token + '&token_type=bearer&type=recovery'); const h5 = H(x5); await x5.waitForTimeout(600);
  ok((await h5.sheet()).includes('Новый пароль'), 'recovery link opens «Новый пароль»');
  ok(!(await x5.evaluate(() => location.hash)), 'tokens removed from the address');
  await x5.fill('#sh-pw', 'newpw22'); await x5.fill('#sh-pw2', 'newpw2X'); await h5.ok_(); ok((await h5.txt()).includes('Пароли не совпадают'), 'mismatch refused');
  await x5.fill('#sh-pw2', 'newpw22'); await h5.ok_(); await x5.waitForTimeout(700);
  ok(users['anna@test.ru'].pw === 'newpw22', 'password changed on server');
  ok((await h5.A()).cur === ccode, 'after recovery the client cabinet is on the device');
  const x6 = await open('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid'); await x6.waitForTimeout(300);
  ok((await H(x6).txt()).includes('устарела'), 'expired e-mail link message');

  // 7. change password from the profile, then sign out
  if (await c1.$('.ca-sheetbar [data-act="close"]')) { await c1.click('.ca-sheetbar [data-act="close"]'); await c1.waitForTimeout(300) }
  await h1.prof(); await h1.act('pw-change'); await c1.fill('#sh-pw', 'secret2'); await c1.fill('#sh-pw2', 'secret2'); await h1.ok_();
  ok(users['coach@test.ru'].pw === 'secret2', 'coach changed password');
  await h1.prof(); await h1.act('signout'); await h1.act('confirm-signout'); await c1.waitForTimeout(400);
  A = await h1.A(); ok(A.cur === 'demo' && !A.list.some(a => a.id === code) && !(await h1.AU()), 'sign out removes protected cabinets and the session');

  // 8. an old cabinet opened by link (not claimed) can be protected from the profile
  spaces.kOLD000000000000000000 = { owner: null }; items.kOLD000000000000000000 = { profile: { id: 'profile', kind: 'profile', data: { coachName: 'Старый Коуч' } } };
  const x7 = await open('#coach=kOLD000000000000000000'); const h7 = H(x7); await x7.waitForTimeout(500);
  await h7.prof(); t = await h7.txt(); ok(t.includes('Защитить вход паролем') && t.includes('любой, у кого она есть'), 'unprotected cabinet offers protection');
  await x7.screenshot({ path: SHOT + 'p20-3-protect.png' });
  await h7.act('login', '[data-v="up"]'); await x7.fill('#sh-email', 'old@test.ru'); await x7.fill('#sh-pw', 'oldpw11'); await h7.ok_(); await x7.waitForTimeout(600);
  ok(spaces.kOLD000000000000000000.owner === users['old@test.ru'].id, 'old cabinet claimed');
  // expired session: refresh fails -> sign-in asked again
  const ls7 = await x7.evaluate(() => { const a = JSON.parse(localStorage.getItem('coachapp-auth-v1')); a.exp = 0; a.rt = 'bad'; localStorage.setItem('coachapp-auth-v1', JSON.stringify(a)); return Object.assign({}, localStorage) }); await x7.close();
  const ctx7 = await seeded(ls7); const x8 = await open('', ctx7);
  await x8.waitForFunction(() => /Кабинет защищён/.test((document.querySelector('.ca-ov') || {}).textContent || ''), null, { timeout: 6000 }).catch(() => {});
  const sx = await H(x8).sheet();
  ok(sx.includes('Кабинет защищён паролем'), 'expired session asks to sign in again');

  // 9. role switch «Я коуч / Я клиент» in the profile when the device has both kinds of cabinets
  spaces.kSW00000000000000000 = { owner: null }; items.kSW00000000000000000 = { profile: { id: 'profile', kind: 'profile', data: { coachName: 'Вова Коуч' } } };
  spaces.kZH00000000000000000 = { owner: null }; items.kZH00000000000000000 = { profile: { id: 'profile', kind: 'profile', data: { coachName: 'Женя Б' } }, cv: { id: 'cv', kind: 'client', data: { name: 'Вова Клиент' } } };
  links.cSW00000000000000000 = { space: 'kZH00000000000000000', cid: 'cv', owner: null };
  const x9 = await open('#coach=kSW00000000000000000'); const h9 = H(x9); await x9.waitForFunction(() => (JSON.parse(localStorage.getItem('coachapp-accounts-v1') || '{}').list || []).some(x => x.id === 'kSW00000000000000000'), null, { timeout: 5000 }).catch(() => console.log('DBG9 kSW never saved'));
  const toProf = async (pg = x9) => { await pg.evaluate(() => { const b = document.createElement('button'); b.dataset.act = document.querySelector('[data-act="nd-prof"]') ? 'nd-prof' : 'tab'; b.dataset.v = 'settings'; document.querySelector('#ca-app main').appendChild(b); b.click() }); await pg.waitForTimeout(400) };
  await toProf(); ok(!(await x9.$('.ca-rolesw')), 'no role switch with only a coach cabinet');
  // v65: an invitation now needs registration first, so put the client cabinet on the device directly
  const ls9 = await dumpLS(x9), a9 = JSON.parse(ls9['coachapp-accounts-v1']); a9.list.push({ id: 'cSW00000000000000000', mode: 'client', ccode: 'cSW00000000000000000', cid: 'cv', name: 'Вова Клиент', coachName: 'Женя Б' }); a9.cur = 'cSW00000000000000000'; ls9['coachapp-accounts-v1'] = JSON.stringify(a9);
  const x9s = await seeded(ls9); { const x9b = await open('', x9s); await x9b.waitForFunction(() => (JSON.parse(localStorage.getItem('coachapp-accounts-v1') || '{}') || {}).cur === 'cSW00000000000000000', null, { timeout: 5000 }); await x9b.waitForSelector('.ca-ov', { timeout: 3000 }).catch(() => {});
  const h9b = H(x9b);
  if (await x9b.$('.ca-sheetbar [data-act="close"]')) { await x9b.click('.ca-sheetbar [data-act="close"]'); await x9b.waitForTimeout(300) }
  ok(!(await x9b.$('.ca-rolesw')), 'no role switch on the main screen');
  await toProf(x9b); await x9b.waitForSelector('.ca-rolesw', { timeout: 3000 }).catch(() => {});
  if(!(await x9b.$('.ca-rolesw'))) console.log('DBG9', JSON.stringify(await h9b.A()).slice(0,400), await x9b.evaluate(()=>document.body.innerText.slice(0,400)));
  ok(!!(await x9b.$('.ca-rolesw')) && (await x9b.$eval('.ca-rolesw .on', e => e.textContent)) === 'Я клиент', 'role switch in the profile, «Я клиент» selected');
  await x9b.$eval('.ca-rolesw', e => e.scrollIntoView()); await x9b.screenshot({ path: SHOT + 'p20-5-roleswitch.png' });
  await h9b.act('role-sw', '[data-v="coach"]'); await x9b.waitForTimeout(400);
  ok((await h9b.A()).cur === 'kSW00000000000000000', 'switched to coach cabinet in one tap');
  await toProf(x9b); await h9b.act('role-sw', '[data-v="client"]'); await x9b.waitForTimeout(400);
  ok((await h9b.A()).cur === 'cSW00000000000000000', 'and back to client'); }

  // 10. start screen: sign-in first, demo on request; password eye
  const ctxW = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctxW.addInitScript(() => localStorage.setItem('coachapp-welcome-test', '1'));
  const xw = await open('', ctxW); const hw = H(xw);
  t = await hw.txt(); ok(t.includes('Вход') && !!(await xw.$('.ca-welcome #sh-email')) && !(await xw.$('.ca-tabbar')), 'new device opens the sign-in screen, not the demo');
  ok(t.includes('Я коуч') && t.includes('Я психолог') && t.includes('Я клиент') && !t.includes('Посмотреть демо') && !(await xw.$('[data-act="w-demo"]')), 'start screen: create cabinet, client hint, no demo');
  await xw.fill('#sh-pw', 'secret9'); await hw.act('pw-eye', '[data-v="sh-pw"]');
  ok(await xw.$eval('#sh-pw', e => e.type) === 'text' && await xw.$eval('[data-act="pw-eye"]', e => e.getAttribute('aria-pressed')) === 'true', 'eye shows the password');
  await hw.act('pw-eye', '[data-v="sh-pw"]'); ok(await xw.$eval('#sh-pw', e => e.type) === 'password', 'eye hides it again');
  await xw.screenshot({ path: SHOT + 'p20-6-welcome.png' });
  await xw.fill('#sh-email', 'anna@test.ru'); await xw.fill('#sh-pw', 'newpw22'); await hw.act('w-login'); await xw.waitForTimeout(700);
  A = await hw.A(); ok(A.cur === ccode && !(await xw.$('.ca-welcome')), 'sign-in from the start screen opens the cabinet');
  { const xw2 = await open('', await seeded({ 'coachapp-welcome-test': '1', 'coachapp-accounts-v1': JSON.stringify({ list: [{ id: 'demo', mode: 'demo' }], cur: 'demo', demoRole: 'coach', demoOk: true }) }));
    ok(!!(await xw2.$('.ca-welcome')), 'earlier «demo» choice no longer skips the start screen') }

  // 11. e-mail confirmation on: coach signs up, confirms by the link, the cabinet is created then
  CONFIRM = true;
  const xc = await open(); const hc = H(xc);
  await hc.prof(); await hc.act('new-space'); await xc.fill('#sh-name', 'Новый Коуч'); await xc.fill('#sh-email', 'new@test.ru'); await xc.fill('#sh-pw', 'newpw33'); await hc.ok_(); await xc.waitForTimeout(500);
  sh = await hc.sheet(); ok(sh.includes('Подтвердите почту') && sh.includes('new@test.ru') && sh.includes('кабинет будет создан'), 'sign-up shows «Подтвердите почту»');
  ok(/index\.html$/.test(users['new@test.ru'].redirect || ''), 'confirmation link returns to the app');
  ok(!Object.values(spaces).some(x => x.owner === users['new@test.ru'].id), 'no cabinet before confirmation');
  await xc.screenshot({ path: SHOT + 'p20-7-confirm.png' });
  await hc.act('pw-other'); await xc.fill('#sh-email', 'new@test.ru'); await xc.fill('#sh-pw', 'newpw33'); await hc.ok_(); await xc.waitForTimeout(400);
  ok((await hc.sheet()).includes('ещё не подтверждена'), 'sign-in before confirming explains it');
  users['new@test.ru'].unconfirmed = false; const cs = sess(users['new@test.ru'].id);
  const xc2 = await open('#access_token=' + cs.access_token + '&expires_in=3600&refresh_token=' + cs.refresh_token + '&token_type=bearer&type=signup', await seeded(await dumpLS(xc))); await xc2.waitForFunction(() => /кабинет создан/.test(document.body.textContent), null, { timeout: 5000 }).catch(() => {});
  const nsp = Object.keys(spaces).find(k => spaces[k].owner === users['new@test.ru'].id);
  if (!(nsp && (await H(xc2).A()).cur === nsp)) console.log('DBGC', nsp, JSON.stringify(await H(xc2).A()).slice(0,300), await xc2.evaluate(() => localStorage.getItem('coachapp-pending')), (await H(xc2).txt()).slice(0,200));
  ok(!!nsp && (await H(xc2).A()).cur === nsp, 'after the link the cabinet is created, claimed and opened');
  // 12. the link from the letter opens in another browser (mail app): the cabinet is still created from the account data
  const xo = await open(); const ho = H(xo);
  await ho.prof(); await ho.act('new-space'); await xo.fill('#sh-name', 'Женя Коуч'); await xo.fill('#sh-email', 'zh@test.ru'); await xo.fill('#sh-pw', 'zhpw444'); await ho.ok_(); await xo.waitForTimeout(500);
  users['zh@test.ru'].unconfirmed = false; const zs = sess(users['zh@test.ru'].id);
  const xo2 = await open('#access_token=' + zs.access_token + '&expires_in=3600&refresh_token=' + zs.refresh_token + '&token_type=bearer&type=signup'); await xo2.waitForFunction(() => /кабинет создан/.test(document.body.textContent), null, { timeout: 5000 }).catch(() => {});
  const zsp = Object.keys(spaces).filter(k => spaces[k].owner === users['zh@test.ru'].id);
  ok(zsp.length === 1 && (await H(xo2).A()).cur === zsp[0], 'link in another browser: cabinet created there, not the demo');
  // back on the first device, sign-in does not make a second cabinet
  await ho.act('pw-other').catch(() => {}); if (!(await xo.$('#sh-pw'))) { await ho.prof(); await ho.act('login') }
  await xo.fill('#sh-email', 'zh@test.ru'); await xo.fill('#sh-pw', 'zhpw444'); await ho.ok_(); await xo.waitForTimeout(800);
  ok(Object.keys(spaces).filter(k => spaces[k].owner === users['zh@test.ru'].id).length === 1, 'sign-in on the first device makes no second cabinet'); ok((await ho.A()).cur === zsp[0], 'and opens the same cabinet');
  // an account without any cabinet is asked to create one instead of seeing the demo
  CONFIRM = false; users['empty@test.ru'] = { id: 'u' + (nid++), pw: 'empty55', meta: {} };
  const xe = await open(); const he = H(xe); await he.prof(); await he.act('login'); await xe.fill('#sh-email', 'empty@test.ru'); await xe.fill('#sh-pw', 'empty55'); await he.ok_(); await xe.waitForTimeout(600);
  ok((await he.sheet()).includes('пустой аккаунт') && !!(await xe.$('#sh-name')), 'sign-in without a cabinet offers to create one');

  // 13. no demo without an account; a signed-in user can look at the demo and leave it; sign-out leads to the start screen
  { const cw = await seeded({ 'coachapp-welcome-test': '1' }); const xd = await open('', cw); const hd = H(xd);
    await xd.fill('#sh-email', 'anna@test.ru'); await xd.fill('#sh-pw', 'newpw22'); await hd.act('w-login'); await xd.waitForFunction(() => !document.querySelector('.ca-welcome'), null, { timeout: 4000 }).catch(() => {});
    const own = (await hd.A()).cur; ok(!(await xd.$('.ca-welcome')) && !(await xd.$('.ca-demox')), 'signed in: own cabinet, no demo button');
    await hd.prof(); ok(!(await hd.txt()).includes('Перейти в демо-режим'), 'profile has no demo button');
    await xd.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'me'; document.querySelector('#ca-app').appendChild(b); b.click() }); await xd.waitForTimeout(300); ok((await hd.sheet()).includes('Кто в приложении'), 'account list opens');
    ok(!(await hd.sheet()).includes('Демо-режим'), 'account list has no demo'); await xd.click('.ca-ov [data-act="close"]').catch(() => {}); await xd.waitForTimeout(200);
    await xd.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'switch'; b.dataset.v = 'demo'; document.querySelector('#ca-app').appendChild(b); b.click() }); await xd.waitForSelector('.ca-demox', { timeout: 3000 }).catch(() => {});
    t = await hd.txt(); ok(!!(await xd.$('.ca-demox')) && !t.includes('Владимир Шатров'), 'demo shows «Выйти из демо», demo coach renamed');
    await hd.act('demo-exit'); await xd.waitForFunction(o => (JSON.parse(localStorage.getItem('coachapp-accounts-v1') || '{}') || {}).cur === o, own, { timeout: 3000 }).catch(() => {});
    ok((await hd.A()).cur === own, '«Выйти из демо» returns to own cabinet');
    await hd.prof(); await hd.act('signout'); await hd.act('confirm-signout'); await xd.waitForTimeout(400);
    ok(!!(await xd.$('.ca-welcome')) && !(await xd.$('[data-act="w-demo"]')), 'sign-out leads to the start screen, no demo'); await xd.screenshot({ path: SHOT + 'p20-8-after-signout.png' }) }

  // 14. from the start screen the sheets read their own fields (the start screen has #sh-email too): reset and registration
  { const xs = await open('', await seeded({ 'coachapp-welcome-test': '1' })); const hs = H(xs);
    await hs.act('w-forgot'); await xs.fill('.ca-ov #sh-email', 'anna@test.ru'); await xs.screenshot({ path: SHOT + 'p20-9-ask.png' }); ok(!(await xs.$('.ca-sheetbar [data-act="sheet-ok"]')), 'reset sheet: no duplicate «Отправить» in the header'); const n0 = recovers.length; await hs.ok_(); await xs.waitForTimeout(500);
    ok(recovers.length === n0 + 1 && recovers[recovers.length - 1][0] === 'anna@test.ru' && (await hs.sheet()).includes('Проверьте почту'), 'reset from the start screen sends the letter');
    await xs.click('.ca-ov [data-act="close"]').catch(() => {}); await xs.waitForTimeout(300);
    await hs.act('new-space'); await xs.fill('.ca-ov #sh-name', 'С экрана входа'); await xs.fill('.ca-ov #sh-email', 'start@test.ru'); await xs.fill('.ca-ov #sh-pw', 'startpw1');
    await xs.click('.ca-ov [data-act="pw-eye"]'); ok(await xs.$eval('.ca-ov #sh-pw', e => e.type) === 'text', 'eye works in the sheet over the start screen');
    await hs.ok_(); await xs.waitForTimeout(600);
    ok(!!users['start@test.ru'], 'registration from the start screen reads the sheet fields') }

  // 15. «Убрать из списка»: an extra client cabinet of the account is hidden on all devices, the coach's data stays
  { spaces.kOLDZH000000000000000 = { owner: null }; items.kOLDZH000000000000000 = { profile: { id: 'profile', kind: 'profile', data: { coachName: 'Евгений Б' } }, vo: { id: 'vo', kind: 'client', data: { name: 'Вова старый' } } };
    spaces.kNEWZH000000000000000 = { owner: null }; items.kNEWZH000000000000000 = { profile: { id: 'profile', kind: 'profile', data: { coachName: 'Евгений Бобров' } }, vn: { id: 'vn', kind: 'client', data: { name: 'Вова новый' } } };
    users['vova@test.ru'] = { id: 'u' + (nid++), pw: 'vovapw1', meta: {} }; const vid = users['vova@test.ru'].id;
    links.cOLDV000000000000000 = { space: 'kOLDZH000000000000000', cid: 'vo', owner: vid }; links.cNEWV000000000000000 = { space: 'kNEWZH000000000000000', cid: 'vn', owner: vid };
    const xv = await open('', await seeded({ 'coachapp-welcome-test': '1' })); const hv = H(xv);
    await xv.fill('#sh-email', 'vova@test.ru'); await xv.fill('#sh-pw', 'vovapw1'); await hv.act('w-login'); await xv.waitForTimeout(800);
    A = await hv.A(); ok(A.list.filter(x => x.mode === 'client').length === 2, 'two client cabinets after sign-in');
    if ((await hv.A()).cur === 'cOLDV000000000000000') { await xv.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'switch'; b.dataset.v = 'cNEWV000000000000000'; document.querySelector('#ca-app').appendChild(b); b.click() }); await xv.waitForTimeout(500) }
    await xv.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'hide-list'; document.querySelector('#ca-app').appendChild(b); b.click() }); await xv.waitForTimeout(300);
    sh = await hv.sheet(); ok(sh.includes('Убрать из списка') && sh.includes('Евгений Б') && !sh.includes('Вова новый'), 'hide list shows the other cabinet with the full coach name');
    await xv.screenshot({ path: SHOT + 'p20-10-hide.png' });
    await hv.act('acc-hide', '[data-v="cOLDV000000000000000"]'); await hv.act('confirm-hide'); await xv.waitForTimeout(500);
    A = await hv.A(); ok(!A.list.some(x => x.id === 'cOLDV000000000000000') && (users['vova@test.ru'].meta.ca_hidden || []).includes('cOLDV000000000000000') && !!items.kOLDZH000000000000000.vo, 'hidden: gone from the list, saved in the account, coach data kept');
    const xv2 = await open('', await seeded({ 'coachapp-welcome-test': '1' })); const hv2 = H(xv2);
    await xv2.fill('#sh-email', 'vova@test.ru'); await xv2.fill('#sh-pw', 'vovapw1'); await hv2.act('w-login'); await xv2.waitForTimeout(800);
    ok(!(await hv2.A()).list.some(x => x.id === 'cOLDV000000000000000'), 'another device does not show the hidden cabinet');
    await hv2.prof(); ok((await hv2.txt()).includes('Вернуть скрытые кабинеты (1)'), 'profile offers to return hidden cabinets');
    await hv2.act('unhide'); await xv2.waitForTimeout(600); ok((await hv2.A()).list.some(x => x.id === 'cOLDV000000000000000'), 'returned') }

  // 16. the demo opens only by its own link #demo, also without an account
  { const xl = await open('#demo', await seeded({ 'coachapp-welcome-test': '1' })); ok(!(await xl.$('.ca-welcome')) && !!(await xl.$('.ca-demox')) && (await H(xl).txt()).includes('Ирина Лебедева'), 'link #demo opens the demo without an account');
    await H(xl).act('demo-exit'); ok(!!(await xl.$('.ca-welcome')), '«Выйти из демо» leads to the start screen') }

  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close();
})();
