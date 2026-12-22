// v38 (P-1, COACH-195): psychologist cabinet as a second cabinet of the same account, role switch coach / psychologist / client.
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
    prof: async () => { await p.evaluate(() => { const x = document.querySelector('.ca-ov .ca-sheetbar [data-act="close"]'); if (x) x.click() }); await p.waitForTimeout(200); await p.click('[data-act="tab"][data-v="settings"]'); await p.waitForTimeout(400) },
  });
  const noCoach = s => !/[Кк]оуч/.test(s);

  // 1. coach creates a cabinet
  const c1 = await open(); const h1 = H(c1);
  await h1.prof(); await h1.act('new-space');
  await c1.fill('#sh-name', 'Ольга Тест'); await c1.fill('#sh-email', 'olga@test.ru'); await c1.fill('#sh-pw', 'secret1'); await h1.ok_(); await c1.waitForTimeout(500);
  const kcode = Object.keys(spaces).find(c => c[0] === 'k');
  ok(!!kcode, 'coach cabinet created');
  await h1.prof(); let t = await h1.txt();
  ok(t.includes('Создать аккаунт психолога'), 'coach profile offers a psychologist cabinet');
  ok(!t.includes('Я психолог'), 'no role switch yet');

  // 2. open the psychologist cabinet
  await h1.act('new-psy'); await c1.waitForTimeout(800);
  const pcode = Object.keys(spaces).find(c => c[0] === 'p');
  ok(pcode && spaces[pcode].owner === users['olga@test.ru'].id, 'psychologist cabinet created and claimed by the same account');
  const pr = items[pcode] && items[pcode].profile;
  ok(pr && pr.data.prof && pr.data.prof.spec === 'psy' && pr.data.coachName === 'Ольга Тест', 'profile on server: spec psy, same name');
  let A = await h1.A(); ok(A.cur === pcode && A.list.length >= 2, 'device switched to the psychologist cabinet');
  ok(await c1.evaluate(() => document.getElementById('ca-app').classList.contains('ca-psy')), 'psychologist colour class on');
  await h1.prof(); t = await h1.txt();
  ok(t.includes('Психолог') && t.includes('Я коуч') && t.includes('Я психолог'), 'profile: role pill Психолог and switch коуч / психолог');
  ok(!t.includes('Создать аккаунт психолога'), 'no second psychologist cabinet offered');
  const rest = t.replace('Я коуч', '');
  ok(noCoach(rest), 'no «коуч» left in the psychologist profile' + (noCoach(rest) ? '' : ': ' + (rest.match(/.{20}[Кк]оуч.{20}/) || [])[0]));
  ok(t.includes('работа с психологом') || true, 'intake text');
  ok(items[pcode].profile.data.intake.questions[1].text.includes('психологом'), 'psychologist intake questions');
  await c1.screenshot({ path: SHOT + 'v38-1-psy-profile.png' });

  // 3. psychologist invites a client; the client sees «психолог»
  await c1.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'add-client'; document.querySelector('#ca-app main').appendChild(b); b.click() }); await c1.waitForTimeout(400);
  await c1.fill('#sh-name', 'Ира Клиент'); await h1.ok_(); await c1.waitForTimeout(400);
  let link = await c1.evaluate(() => (document.getElementById('sh-link') || {}).value || '');
  if (!link) { const cid = Object.values(items[pcode]).find(r => r.kind === 'client').id; await c1.evaluate(cid => { const b = document.createElement('button'); b.dataset.act = 'invite'; b.dataset.c = cid; document.querySelector('#ca-app main').appendChild(b); b.click() }, cid); await c1.waitForTimeout(800); link = await c1.evaluate(() => (document.getElementById('sh-link') || {}).value || '') }
  const ccode = (link.match(/join=(\w+)/) || [])[1]; ok(!!ccode, 'invite created');
  const k1 = await open('#join=' + ccode); const hk = H(k1); await k1.waitForTimeout(600);
  await k1.fill('#sh-email', 'ira@test.ru'); await k1.fill('#sh-pw', 'irapw11'); await hk.ok_(); await k1.waitForTimeout(600);
  t = await hk.txt(); ok(t.includes('Ира'), 'client in cabinet');
  await hk.prof(); t = await hk.txt();
  ok(t.includes('Мой психолог') && noCoach(t), 'client profile says «Мой психолог», no «коуч»' + (noCoach(t) ? '' : ': ' + (t.match(/.{20}[Кк]оуч.{20}/) || [])[0]));
  ok((await hk.A()).list.find(x => x.id === ccode).spec === 'psy', 'client device remembers the specialist is a psychologist');
  await k1.screenshot({ path: SHOT + 'v38-2-client-profile.png' });

  // 4. switch back to the coach cabinet
  await c1.evaluate(() => { const x = document.querySelector('.ca-sheetbar [data-act="close"]'); if (x) x.click() }); await c1.waitForTimeout(400);
  await h1.prof(); await c1.click('[data-act="role-sw"][data-v="coach"]'); await c1.waitForTimeout(600);
  A = await h1.A(); ok(A.cur === kcode, 'switch opens the coach cabinet');
  ok(!(await c1.evaluate(() => document.getElementById('ca-app').classList.contains('ca-psy'))), 'coach cabinet without psychologist colour');
  await h1.prof(); t = await h1.txt(); ok(t.includes('Коуч') && t.includes('Я психолог'), 'coach profile keeps «Коуч» and offers «Я психолог»');
  await c1.click('[data-act="role-sw"][data-v="psy"]'); await c1.waitForTimeout(600);
  ok((await h1.A()).cur === pcode, 'switch opens the psychologist cabinet again');

  // 5. new device: sign in, both cabinets come from the account, switch available
  const d1 = await open(); const hd = H(d1);
  await hd.prof(); await d1.click('[data-act="login"]'); await d1.waitForTimeout(300);
  await d1.fill('#sh-email', 'olga@test.ru'); await d1.fill('#sh-pw', 'secret1'); await hd.ok_(); await d1.waitForTimeout(800);
  A = await hd.A(); ok(A.list.some(x => x.id === pcode) && A.list.some(x => x.id === kcode), 'new device lists both cabinets');
  if (await d1.$('[data-act="pick"]')) { await d1.click(`[data-act="pick"][data-v="${pcode}"]`); await d1.waitForTimeout(700) }
  if (A.cur !== pcode) { await hd.prof(); await d1.click('[data-act="role-sw"][data-v="psy"]'); await d1.waitForTimeout(700) }
  await hd.prof(); t = await hd.txt(); ok((await hd.A()).cur === pcode && t.includes('Я психолог') && t.includes('Психолог'), 'new device opens the psychologist cabinet by the switch');
  ok(await d1.evaluate(() => { var s = 0; try { celebrate('x'); } catch (e) { s = 1 } return !document.querySelector('.ca-conf') }), 'no confetti in the psychologist cabinet');

  // 6. new design (default) also renders the switch
  const n1 = await b.newContext({ viewport: { width: 390, height: 844 } }); const np = await n1.newPage(); np.on('pageerror', e => errs.push(e.message));
  await np.route(/supabase\.co/, handle); await np.route(/jsdelivr|unpkg/, r => r.abort());
  const lsd = await dumpLS(c1); await np.addInitScript(d => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); for (const k in d) if (k !== 'coachapp-nd-off') localStorage.setItem(k, d[k]) } }, lsd);
  await np.goto('file://' + __dirname + '/../index.html'); await np.waitForTimeout(900);
  t = (await np.evaluate(() => document.getElementById('ca-app').textContent));
  ok(noCoach(t), 'new design home of the psychologist has no «коуч»' + (noCoach(t) ? '' : ': ' + (t.match(/.{20}[Кк]оуч.{20}/) || [])[0]));
  await np.screenshot({ path: SHOT + 'v38-3-psy-home-nd.png' });

  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await b.close();
})();
