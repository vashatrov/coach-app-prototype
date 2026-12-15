// v40 (P-2, COACH-196): «Кто ты сегодня?» after sign-in and on opening after 3 hours, only with 2+ roles.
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
    if (req.method() === 'PUT') { if (body.password.length < 6) return json(422, { error_code: 'weak_password', msg: 'weak' }); users[em].pw = body.password } return json(200, { id: uid, email: em, user_metadata: users[em].meta || {} }) }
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
    ok_: async () => { await p.click('.ca-sheetbar [data-act="sheet-ok"]'); await p.waitForTimeout(700) },
    txt: async () => (await p.evaluate(() => document.getElementById('ca-app').textContent)).replace(/ /g, ' '),
    sheet: async () => (await p.evaluate(() => (document.querySelector('.ca-ov') || {}).textContent || '')).replace(/ /g, ' '),
    A: async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-accounts-v1')) || { list: [], cur: 'demo' }),
    AU: async () => p.evaluate(() => JSON.parse(localStorage.getItem('coachapp-auth-v1'))),
    prof: async () => { await p.click('[data-act="tab"][data-v="settings"]'); await p.waitForTimeout(400) },
  });
  const noCoach = s => !/[Кк]оуч/.test(s);


  const login = async (p, h, em, pw) => { await h.prof(); await p.click('[data-act="login"]'); await p.waitForTimeout(300); await p.fill('#sh-email', em); await p.fill('#sh-pw', pw); await h.ok_(); await p.waitForTimeout(900) };
  // the app writes the time it was left on pagehide; pretend the reload happens 4 hours later
  const ago = async p => { if (!p._ago) { p._ago = 1; await p.addInitScript(() => { if (window.name === 'later') { window.name = ''; localStorage.setItem('coachapp-pick-at', JSON.stringify(Date.now() - 4 * 3600 * 1000)) } }) } await p.evaluate(() => { window.name = 'later' }) };
  // 1. coach with a psychologist cabinet
  const c1 = await open(); const h1 = H(c1);
  await h1.prof(); await h1.act('new-space');
  await c1.fill('#sh-name', 'Ольга Тест'); await c1.fill('#sh-email', 'olga@test.ru'); await c1.fill('#sh-pw', 'secret1'); await h1.ok_(); await c1.waitForTimeout(500);
  await h1.prof(); await h1.act('new-psy'); await c1.waitForTimeout(800);
  const kcode = Object.keys(spaces).find(c => c[0] === 'k'), pcode = Object.keys(spaces).find(c => c[0] === 'p');
  ok(kcode && pcode, 'coach and psychologist cabinets');
  ok(!(await c1.$('[data-act="pick"]')), 'no picker right after creating the cabinet');

  // 2. new device: sign in → «Кто ты сегодня?»
  const d1 = await open(); const hd = H(d1);
  await login(d1, hd, 'olga@test.ru', 'secret1');
  let t = await hd.txt();
  ok(t.includes('Кто ты сегодня?') && t.includes('Коуч') && t.includes('Психолог'), 'picker after sign-in with both roles');
  ok(!(await d1.$('.ca-tabbar')), 'picker is a full screen');
  await d1.screenshot({ path: SHOT + 'v40-1-pick.png' });
  await d1.click(`[data-act="pick"][data-v="${kcode}"]`); await d1.waitForTimeout(700);
  ok((await hd.A()).cur === kcode && !!(await d1.$('.ca-tabbar')), 'pick coach opens the coach cabinet');

  // 3. reopening within 3 hours does not ask
  await d1.reload(); await d1.waitForTimeout(1000);
  ok(!(await d1.$('[data-act="pick"]')), 'no picker on reopening soon');

  // 4. after 3 hours it asks again
  await ago(d1);
  await d1.reload(); await d1.waitForTimeout(1000);
  ok(!!(await d1.$('[data-act="pick"]')), 'picker again after 3 hours');
  await d1.click(`[data-act="pick"][data-v="${pcode}"]`); await d1.waitForTimeout(800);
  ok((await hd.A()).cur === pcode && await d1.evaluate(() => document.getElementById('ca-app').classList.contains('ca-psy')), 'pick psychologist opens the psychologist cabinet');
  await d1.reload(); await d1.waitForTimeout(1000);
  ok(!(await d1.$('[data-act="pick"]')) && (await hd.A()).cur === pcode, 'reopening soon keeps the last cabinet');

  // 5. one role only: never asked
  const e1 = await open(); const he = H(e1);
  await he.prof(); await he.act('new-space');
  await e1.fill('#sh-name', 'Коуч Один'); await e1.fill('#sh-email', 'one@test.ru'); await e1.fill('#sh-pw', 'secret1'); await he.ok_(); await e1.waitForTimeout(500);
  const f1 = await open(); const hf = H(f1);
  await login(f1, hf, 'one@test.ru', 'secret1');
  ok(!(await f1.$('[data-act="pick"]')) && !!(await f1.$('.ca-tabbar')), 'coach-only account goes straight to the cabinet');
  await ago(f1);
  await f1.reload(); await f1.waitForTimeout(1000);
  ok(!(await f1.$('[data-act="pick"]')), 'coach-only account not asked after 3 hours either');

  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await b.close();
})();
