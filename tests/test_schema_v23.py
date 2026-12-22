# Schema v23 (COACH-100, 181): titles of session notes and diary entries. Local Postgres on port 5499 (socket /tmp)
# with schemas up to v23 and an auth.uid() stub reading request.jwt.claim.sub.
import subprocess, json
U1 = '11111111-1111-1111-1111-111111111111'; U2 = '22222222-2222-2222-2222-222222222222'
def q(sql, uid='', role=None):
    pre = f"\\o /dev/null\nselect set_config('request.jwt.claim.sub','{uid}',false);\n\\o\n" + (f'set role {role};\n' if role else '')
    r = subprocess.run(['psql', '-h', '/tmp', '-p', '5499', '-U', 'postgres', '-tAq'], input=pre + sql, capture_output=True, text=True)
    return (r.stdout.strip(), r.stderr.strip())
ok = bad = 0
def chk(name, cond):
    global ok, bad
    if cond: ok += 1; print('ok  ', name)
    else: bad += 1; print('FAIL', name)
def j(x): return "'" + json.dumps(x, ensure_ascii=False).replace("'", "''") + "'::jsonb"
K = 'kTITLETITLETITLETIT23'; C = 'cTITLETITLETITLETIT23'; C2 = 'cTITLETITLETITLETIT24'
def coach(i, kind, d): return q(f"select ca_put('{K}','{i}','{kind}',{j(d)})", U1, 'authenticated')[1]
def client(i, kind, d, c=C, u=U2): return q(f"select ca_client_put('{c}','{i}','{kind}',{j(d)})", u, 'authenticated')[1]
def raw(i): return json.loads(q(f"select data from ca_items where space_code='{K}' and id='{i}'")[0] or 'null')
def cget(i): return json.loads(q(f"select data from ca_client_get('{C}') where id='{i}'", U2, 'authenticated')[0] or 'null')
def kget(i): return json.loads(q(f"select data from ca_get('{K}') where id='{i}'", U1, 'authenticated')[0] or 'null')
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
q(f"select ca_create_space('{K}'); select ca_put('{K}','c1','client',{j({'name':'Анна'})}); select ca_put('{K}','c2','client',{j({'name':'Два'})}); select ca_put('{K}','s1','session',{j({'cid':'c1','date':'2026-12-20T10:00:00Z','dur':60,'status':'confirmed'})}); select ca_invite('{K}','c1','{C}'); select ca_invite('{K}','c2','{C2}');")
q(f"select ca_claim_space('{K}')", U1); q(f"select ca_claim_link('{C}')", U2)

# note of the client for the coach
chk('draft saved', client('cs-s1', 'csnote', {'sid': 's1', 'draft': 'текст', 'draftT': 'Черновой', 'title': 'Рано', 'sentAt': None}) == '')
d = raw('cs-s1'); chk('draft title kept, nothing published', d['draftT'] == 'Черновой' and d['title'] == '')
chk('coach gets nothing before it is shared', kget('cs-s1') is None and cget('cs-s1')['draftT'] == 'Черновой')
client('cs-s1', 'csnote', {'sid': 's1', 'draft': 'текст', 'text': 'текст', 'draftT': 'Итог', 'title': 'Итог', 'sentAt': 'x'}); d = kget('cs-s1'); at = d['sentAt']
chk('shared with its title', d['title'] == 'Итог' and d['text'] == 'текст' and at)
client('cs-s1', 'csnote', {'sid': 's1', 'draft': 'текст', 'text': 'текст', 'draftT': 'СЕКРЕТ', 'title': 'Итог', 'sentAt': 'x'}); d = kget('cs-s1')
chk('coach never sees the draft title', 'draftT' not in d and 'draft' not in d and d['title'] == 'Итог' and d['sentAt'] == at)
coach('cs-s1', 'csnote', {'rx': ['👍']}); chk('reaction keeps titles', raw('cs-s1')['draftT'] == 'СЕКРЕТ' and kget('cs-s1')['title'] == 'Итог' and kget('cs-s1')['rx'] == ['👍'])
client('cs-s1', 'csnote', {'sid': 's1', 'draft': 'т2', 'text': 'т2', 'sentAt': 'x'}); chk('old app keeps the title', kget('cs-s1')['title'] == 'Итог' and raw('cs-s1')['draftT'] == 'СЕКРЕТ')
a = kget('cs-s1')['sentAt']; client('cs-s1', 'csnote', {'sid': 's1', 'draft': 'т2', 'text': 'т2', 'draftT': 'Новый', 'title': 'Новый', 'sentAt': 'x'}); d = kget('cs-s1')
chk('a new title alone counts as a change', d['title'] == 'Новый' and d['sentAt'] > a)
client('cs-s1', 'csnote', {'sid': 's1', 'draft': 'т2', 'draftT': 'Новый', 'title': 'Новый', 'sentAt': None}); chk('revoked: published title gone', kget('cs-s1') is None and raw('cs-s1')['title'] == '')
client('cs-s1', 'csnote', {'sid': 's1', 'draft': 'x', 'draftT': 'я' * 300, 'sentAt': None}); chk('200 letters at most', len(raw('cs-s1')['draftT']) == 200)
chk('another client refused', client('cs-s1', 'csnote', {'sid': 's1', 'draft': 'взлом', 'title': 'взлом', 'draftT': 'взлом', 'sentAt': None}, C2, '') != '' and raw('cs-s1')['draft'] == 'x')

# note of the coach for the client
coach('sn-s1', 'snote', {'cid': 'c1', 'sid': 's1', 'draft': 'a', 'draftT': 'Черновик коуча', 'text': '', 'title': '', 'sentAt': None}); chk('unsent note hidden', cget('sn-s1') is None)
coach('sn-s1', 'snote', {'cid': 'c1', 'sid': 's1', 'draft': 'a', 'draftT': 'СЕКРЕТ', 'text': 'a', 'title': 'Итоги', 'sentAt': '2026-12-22T10:00:00Z'}); d = cget('sn-s1')
chk('client gets the title, not the draft one', d['title'] == 'Итоги' and 'draftT' not in d and 'draft' not in d and kget('sn-s1')['draftT'] == 'СЕКРЕТ')
client('sn-s1', 'snote', {'rx': ['❤️']}); chk('reaction of the client', raw('sn-s1')['rx'] == ['❤️'] and raw('sn-s1')['title'] == 'Итоги')

# diary
E = {'day': '2026-12-22', 'mood': 4, 'title': 'Смелый день', 'text': 'т', 'shared': False}
chk('diary with a title', client('dy-c1-2026-12-22', 'diary', E) == '' and cget('dy-c1-2026-12-22')['title'] == 'Смелый день')
chk('private entry stays private', kget('dy-c1-2026-12-22') is None)
E2 = {k: v for k, v in E.items() if k != 'title'}; E2['shared'] = True; client('dy-c1-2026-12-22', 'diary', E2); chk('old app keeps the title', kget('dy-c1-2026-12-22')['title'] == 'Смелый день')
E['title'] = ''; client('dy-c1-2026-12-22', 'diary', E); chk('title can be cleared', raw('dy-c1-2026-12-22')['title'] == '')
chk('foreign day refused', client('dy-c2-2026-12-22', 'diary', E) != '' and raw('dy-c2-2026-12-22') is None)

# private notes need no schema; the coach's templates never reach a client
client('pn-s1', 'pnote', {'sid': 's1', 'title': 'Личный', 'text': 'п'}); chk('private note of the client: title kept, coach sees nothing', cget('pn-s1')['title'] == 'Личный' and kget('pn-s1') is None)
coach('tk-tpl', 'note', {'tpls': [{'id': 'u1', 't': 'Шаблон'}]}); coach('n-s1', 'note', {'cid': 'c1', 'sid': 's1', 'title': 'Т', 'text': 'x'})
chk('templates and own notes of the coach: not for the client', kget('tk-tpl')['tpls'][0]['t'] == 'Шаблон' and kget('n-s1')['title'] == 'Т' and cget('tk-tpl') is None and cget('n-s1') is None)
# the gate and closed functions
chk('no sign-in, no access', q(f"select ca_get('{K}')", '', 'anon')[1] != '' and q(f"select ca_client_get('{C}')", '', 'anon')[1] != '' and client('dy-c1-2026-12-22', 'diary', E, C, U1) != '')
chk('old bodies are closed', all('permission denied' in q(s, U1, 'authenticated')[1] for s in [f"select ca_get_v22('{K}')", f"select ca_client_get_v22('{C}')", f"select ca_client_put_v22('{C}','x','diary','{{}}')"]))
chk('client still writes a task', client('t9', 'task', {'title': 'Своё', 'comment': ''}) == '' and raw('t9')['by'] == 'client')
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
print(ok, 'ok,', bad, 'fail'); raise SystemExit(bad > 0)
