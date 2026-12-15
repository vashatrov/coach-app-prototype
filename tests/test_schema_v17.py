# Schema v17 (П-4): kind 'obs' (self-observation) is written and deleted only by the client; the specialist sees
# only shared entries and cannot write them. Local Postgres on port 5499 (socket /tmp) with schemas up to v17
# and an auth.uid() stub reading request.jwt.claim.sub.
import subprocess, json
U1 = '11111111-1111-1111-1111-111111111111'; U2 = '22222222-2222-2222-2222-222222222222'
def q(sql, uid=''):
    r = subprocess.run(['psql', '-h', '/tmp', '-p', '5499', '-U', 'postgres', '-tAq'], input=f"\\o /dev/null\nselect set_config('request.jwt.claim.sub','{uid}',false);\n\\o\n" + sql, capture_output=True, text=True)
    return (r.stdout.strip(), r.stderr.strip())
ok = bad = 0
def chk(name, cond):
    global ok, bad
    if cond: ok += 1; print('ok  ', name)
    else: bad += 1; print('FAIL', name)
def j(x): return "'" + json.dumps(x, ensure_ascii=False).replace("'", "''") + "'::jsonb"
K = 'kOBSOBSOBSOBSOBSOBS17'; C = 'cOBSOBSOBSOBSOBSOBS17'
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
q(f"select ca_create_space('{K}'); select ca_put('{K}','c1','client',{j({'name':'Анна'})}); select ca_invite('{K}','c1','{C}');")
q(f"select ca_claim_space('{K}')", U1); q(f"select ca_claim_link('{C}')", U2)
E1 = {'day': '2026-12-15', 'sit': 'Начальник', 'th': 'Не гожусь', 'feel': 'стыд', 'fe': 7, 'body': 'ком в горле', 'act': 'промолчала', 'shared': False, 'evil': 'x'}
o, e = q(f"select ca_client_put('{C}','ob-c1-abc123','obs',{j(E1)}) is not null", U2); chk('client writes obs', o == 't')
d = json.loads(q(f"select data from ca_items where space_code='{K}' and id='ob-c1-abc123'")[0])
chk('fields kept, extra dropped', d['fe'] == 7 and d['sit'] == 'Начальник' and 'evil' not in d and d['shared'] is False and d['cid'] == 'c1')
o, e = q(f"select count(*) from ca_get('{K}') where kind='obs'", U1); chk('coach does not see unshared', o == '0')
o, e = q(f"select count(*) from ca_client_get('{C}') where kind='obs'", U2); chk('client sees own', o == '1')
q(f"select ca_client_put('{C}','ob-c1-abc123','obs',{j(dict(E1, shared=True, fe=11))})", U2)
o, e = q(f"select data->>'fe' is null, data->>'shared' from ca_get('{K}') where kind='obs'", U1); chk('coach sees shared; fe 11 rejected', o == 't|true')
o, e = q(f"select ca_put('{K}','ob-c1-abc123','obs',{j(E1)})", U1); chk('coach cannot edit obs', 'not allowed' in e)
o, e = q(f"select ca_put('{K}','ob-c1-new999','obs',{j(E1)})", U1); chk('coach cannot create obs', 'not allowed' in e)
o, e = q(f"select ca_client_put('{C}','ob-c2-abc123','obs',{j(E1)})", U2); chk('wrong client id rejected', 'not allowed' in e)
o, e = q(f"select ca_client_put('{C}','ob-c1-a','obs',{j(E1)})", U2); chk('bad suffix rejected', 'not allowed' in e)
o, e = q(f"select ca_client_put('{C}','ob-c1-abc123','diary',{j(E1)})", U2); chk('kind switch rejected', 'not allowed' in e)
o, e = q(f"select ca_client_put('{C}','ob-c1-zzz999','obs',{j(dict(E1, day='yesterday'))})", U2); chk('bad day rejected', 'bad day' in e)
o, e = q(f"select ca_client_put('{C}','dy-c1-2026-12-15','diary',{j({'day':'2026-12-15','mood':3,'text':'ok'})}) is not null", U2); chk('diary still works', o == 't')
o, e = q(f"select ca_client_put('{C}','ob-c1-abc123','obs',{j(E1)})", ''); chk('anon blocked', 'login required' in e)
o, e = q(f"select ca_client_del('{C}','ob-c1-abc123')", U2); chk('client deletes obs', o == 't')
o, e = q(f"select count(*) from ca_items where space_code='{K}' and kind='obs'"); chk('gone', o == '0')
print(f'{ok} ok, {bad} failed')
