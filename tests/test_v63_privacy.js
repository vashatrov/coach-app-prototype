// v63 (P-6, COACH-200): a psychologist's invitation opens only after sign-in (schema v18 'login required (new)'),
// busy times of the other cabinet of the same person block booking and warn the coach. Mock Supabase with v18 rules.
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
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const errs = [];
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
    ok_: async () => { await p.click('.ca-sheetbar [data-act="sheet-ok"]'); await p.waitForTimeout(700) },
    txt: async () => (await p.evaluate(() => document.getElementById('ca-app').textContent)).replace(/ /g, ' '),
    sheet: async () => (await p.evaluate(() => (document.querySelector('.ca-ov') || {}).textContent || '')).replace(/ /g, ' '),
    A: async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-accounts-v1')) || { list: [], cur: 'demo' }),
    AU: async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-auth-v1'))),
    prof: async () => { await p.click('[data-act="tab"][data-v="settings"]'); await p.waitForTimeout(400) },
  });
  const noCoach = s => !/[Кк]оуч/.test(s);

  // 1. coach with a psychologist cabinet invites a client
  const c1 = await open(); const h1 = H(c1);
  await h1.prof(); await h1.act('new-space');
  await c1.fill('#sh-name', 'Ольга Тест'); await c1.fill('#sh-email', 'olga@test.ru'); await c1.fill('#sh-pw', 'secret1'); await h1.ok_(); await c1.waitForTimeout(500);
  const kcode = Object.keys(spaces).find(c => c[0] === 'k');
  await h1.prof(); await h1.act('new-psy'); await c1.waitForTimeout(800);
  const pcode = Object.keys(spaces).find(c => c[0] === 'p');
  ok(pcode && spaces[pcode].owner, 'psychologist cabinet claimed');
  await c1.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'add-client'; document.querySelector('#ca-app main').appendChild(b); b.click() }); await c1.waitForTimeout(400);
  await c1.fill('#sh-name', 'Ира Клиент'); await h1.ok_(); await c1.waitForTimeout(400);
  let link = await c1.evaluate(() => (document.getElementById('sh-link') || {}).value || '');
  if (!link) { const cid = Object.values(items[pcode]).find(r => r.kind === 'client').id; await c1.evaluate(cid => { const b = document.createElement('button'); b.dataset.act = 'invite'; b.dataset.c = cid; document.querySelector('#ca-app main').appendChild(b); b.click() }, cid); await c1.waitForTimeout(500); link = await c1.evaluate(() => (document.getElementById('sh-link') || {}).value || '') }
  const ccode = (link.match(/join=(\w+)/) || [])[1]; ok(!!ccode, 'invite created');

  // 2. the client opens the invitation: sign-up first, nothing readable before
  const k1 = await open('#join=' + ccode); const hk = H(k1); await k1.waitForTimeout(600);
  let sh = await hk.sheet();
  ok(/Психолог пригласил вас/.test(sh) && /Регистрация/.test(sh), 'invitation asks to create an account first');
  ok(!(await hk.A()).list.some(x => x.ccode === ccode), 'nothing opened before sign-up');
  await k1.fill('#sh-email', 'ira@test.ru'); await k1.fill('#sh-pw', 'irapw11'); await hk.ok_(); await k1.waitForTimeout(900);
  ok(links[ccode].owner === users['ira@test.ru'].id, 'invitation pinned to the client account');
  let t = await hk.txt(); ok(t.includes('Ира'), 'client in the cabinet after sign-up');
  await k1.screenshot({ path: SHOT + 'v63-1-client-in.png' });
  const k2 = await open('#join=' + ccode); await k2.waitForTimeout(600);
  ok(/Кабинет защищён паролем/.test(await H(k2).sheet()), 'another device without the account sees «Вход»');

  // 3. shared schedule: a session in the coach cabinet blocks the same hour for the psychologist's client
  const d = new Date(); d.setDate(d.getDate() + 2); d.setHours(12, 0, 0, 0); const day = d.toISOString();
  items[kcode] = items[kcode] || {}; items[kcode]['c-x'] = { id: 'c-x', kind: 'client', data: { name: 'Коуч-клиент' } };
  items[kcode]['s-x'] = { id: 's-x', kind: 'session', data: { cid: 'c-x', date: day, dur: 60, status: 'confirmed' } };
  const busy = await k1.evaluate(async (cc) => { const r = await fetch('https://x.supabase.co/rest/v1/rpc/ca_client_busy', { method: 'POST', body: JSON.stringify({ p_ccode: cc }), headers: { authorization: 'Bearer none' } }); return r.status }, ccode);
  ok(busy === 400, 'ca_client_busy needs the account (status ' + busy + ')');
  await k1.reload(); await k1.waitForTimeout(900);
  const k = await k1.evaluate(day => { const d = new Date(day); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }, day);
  const act = (pg, a, ds) => pg.evaluate(([a, ds]) => { const b = document.createElement('button'); b.dataset.act = a; Object.assign(b.dataset, ds || {}); document.querySelector('#ca-app').appendChild(b); b.click() }, [a, ds]);
  await act(k1, 'tab', { v: 'booking' }); await k1.waitForTimeout(400); await act(k1, 'pick-day', { k }); await k1.waitForTimeout(400);
  const times = await k1.$$eval(`[data-act="book"][data-k="${k}"]`, l => l.map(x => x.dataset.t));
  ok(times.length > 0 && !times.includes('720') && !times.includes('690'), 'client of the psychologist cannot book over the coach session at 12:00: ' + times.slice(0, 12).join(','));
  await k1.screenshot({ path: SHOT + 'v63-2-booking.png' });

  // The home screen opens the base URL without the #join fragment, in fresh storage.
  const official = 'https://shatrovphoto.ru/coach-app-demo';
  const fs = require('node:fs'); const path = require('node:path');
  async function installed(hash) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
    await pg.route(/supabase\.co/, handle);
    await pg.route('https://shatrovphoto.ru/**', r => {
      const url = new URL(r.request().url()), filename = { '/coach-app-demo':'index.html','/app.js':'app.js','/app.css':'app.css' }[url.pathname];
      if (!filename) return r.abort();
      return r.fulfill({ path: path.join(__dirname,'..',filename) });
    });
    await pg.route(/jsdelivr|unpkg/, r => r.abort());
    await pg.goto(official + (hash || '')); return pg;
  }
  async function paste(pg, link) {
    await pg.locator('#sh-invite-url:visible').fill(link);
    await pg.locator('[data-act="join-pasted"]:visible').click();
  }
  const mcode = 'cpastedinvite0001';
  items[kcode]['c-new'] = { id:'c-new', kind:'client', data:{ name:'Новый клиент Тест' } };
  links[mcode] = { space:kcode, cid:'c-new', owner:null };
  const home = await installed(); const hh = H(home);
  await paste(home, 'https://bad.example/coach-app-demo#join=' + mcode);
  ok((await hh.txt()).includes('Вставьте полную ссылку'), 'unrelated URL rejected before login');
  await paste(home, official + '#coach=' + kcode);
  ok(!(await hh.sheet()).includes('Регистрация'), 'coach cabinet link rejected in client field');
  await paste(home, official + '#join=' + mcode);
  ok(/Регистрация/.test(await hh.sheet()) && !links[mcode].owner && !await hh.AU(), 'home screen paste opens signup without claiming');
  CONFIRM = true;
  await home.fill('.ca-ov #sh-email','pasted@test.ru'); await home.fill('.ca-ov #sh-pw','pastedpass1'); await hh.ok_();
  ok((await hh.sheet()).includes('Подтвердите почту') && !links[mcode].owner, 'no client data before email confirmation');
  const pu=users['pasted@test.ru'];
  ok(pu.meta.ca_pend.claim.code === mcode, 'retains invitation across email confirmation in a different browser');
  pu.unconfirmed=false; const ts=sess(pu.id);
  const external=await installed('#access_token='+ts.access_token+'&refresh_token='+ts.refresh_token+'&expires_in=3600&type=signup');
  await external.waitForFunction(() => document.getElementById('ca-app').textContent.includes('Новый'));
  ok(links[mcode].owner === pu.id, 'client cabinet opens in a separate browser after confirmation');
  await home.reload();
  await home.fill('#sh-email','pasted@test.ru'); await home.fill('#sh-pw','pastedpass1'); await hh.act('w-login');
  await home.waitForFunction(() => document.getElementById('ca-app').textContent.includes('Новый'));
  ok((await hh.A()).cur===mcode, 'same account opens client cabinet when signing in from the icon again');
  const second=await installed(); const hs=H(second);
  users['returning@test.ru']={id:'returning-user',pw:'returnpass1',meta:{}};
  await second.fill('#sh-email','returning@test.ru'); await second.fill('#sh-pw','returnpass1'); await hs.act('w-login');
  await paste(second, official+'#join='+mcode);
  await second.waitForFunction(() => document.getElementById('ca-app').textContent.includes('закреплено за другим аккаунтом'));
  ok(links[mcode].owner === pu.id, 'wrong existing account cannot take over an accepted invitation');
  await paste(second,official+'#join=nonexistent-code');
  await second.waitForFunction(() => document.getElementById('ca-app').textContent.includes('Приглашение не действует'));
  ok(true, 'invalid invite has a clear recovery message');
  const rcode='cpastedreturning01';
  items[kcode]['c-ret']={id:'c-ret',kind:'client',data:{name:'Клиент Повторный'}};
  links[rcode]={space:kcode,cid:'c-ret',owner:null};
  await paste(second,official+'#join='+rcode);
  await second.waitForFunction(() => document.getElementById('ca-app').textContent.includes('Повторный'));
  ok(links[rcode].owner==='returning-user', 'existing account without cabinet can enter by pasting invite');

  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await b.close();
})();
