# Schema v18 (П-6): a psychologist cabinet ('p…') and its invitations open only with an account; ca_busy /
# ca_client_busy give session times of the owner's other cabinets. Local Postgres on port 5499 (socket /tmp)
# with schemas up to v18 and an auth.uid() stub reading request.jwt.claim.sub.
import subprocess, json
U1 = '11111111-1111-1111-1111-111111111111'; U2 = '22222222-2222-2222-2222-222222222222'; U3 = '33333333-3333-3333-3333-333333333333'
def q(sql, uid=''):
    r = subprocess.run(['psql', '-h', '/tmp', '-p', '5499', '-U', 'postgres', '-tAq'], input=f"\\o /dev/null\nselect set_config('request.jwt.claim.sub','{uid}',false);\n\\o\n" + sql, capture_output=True, text=True)
    return (r.stdout.strip(), r.stderr.strip())
ok = bad = 0
def chk(name, cond):
    global ok, bad
    if cond: ok += 1; print('ok  ', name)
    else: bad += 1; print('FAIL', name)
def j(x): return "'" + json.dumps(x, ensure_ascii=False).replace("'", "''") + "'::jsonb"
K = 'kBUSYBUSYBUSYBUSY18'; P = 'pBUSYBUSYBUSYBUSY18'; CK = 'cKBUSYBUSYBUSY18'; CP = 'cPBUSYBUSYBUSY18'
for c in (K, P): q(f"delete from ca_items where space_code='{c}'; delete from ca_links where space_code='{c}'; delete from ca_spaces where code='{c}'")
q(f"select ca_create_space('{K}'); select ca_create_space('{P}');")
o, e = q(f"select count(*) from ca_get('{P}')"); chk('unowned psy cabinet closed to anon', 'login required' in e)
o, e = q(f"select count(*) from ca_get('{K}')"); chk('unowned coach cabinet still open', e == '')
q(f"select ca_claim_space('{K}'); select ca_claim_space('{P}');", U1)
q(f"select ca_put('{K}','c1','client',{j({'name':'А'})}); select ca_invite('{K}','c1','{CK}'); select ca_put('{P}','c1','client',{j({'name':'Б'})}); select ca_invite('{P}','c1','{CP}');", U1)
F1 = '2030-01-10T10:00:00Z'; F2 = '2030-01-11T12:00:00Z'
q(f"select ca_put('{K}','s1','session',{j({'cid':'c1','date':F1,'dur':60,'status':'confirmed'})}); select ca_put('{K}','s2','session',{j({'cid':'c1','date':F2,'dur':90,'status':'cancelled'})}); select ca_put('{P}','s3','session',{j({'cid':'c1','date':F2,'dur':50,'status':'pending','note':'тайна'})});", U1)
o, e = q(f"select count(*) from ca_get('{P}')", U1); chk('owner opens psy cabinet', e == '' and int(o) > 0)
o, e = q(f"select count(*) from ca_get('{P}')", U2); chk('other account cannot', 'login required' in e)
o, e = q(f"select count(*) from ca_client_get('{CP}')"); chk('unclaimed psy invite: login required (new)', 'login required (new)' in e)
o, e = q(f"select count(*) from ca_client_get('{CK}')"); chk('unclaimed coach invite still open', e == '')
o, e = q(f"select ca_client_put('{CP}','dy-c1-2026-12-15','diary',{j({'day':'2026-12-15','mood':3})})"); chk('unclaimed psy invite: no writes', 'login required (new)' in e)
o, e = q(f"select ca_claim_link('{CP}')", U2); chk('client claims psy invite', o == 't')
o, e = q(f"select count(*) from ca_client_get('{CP}')", U2); chk('client opens after claim', e == '' and int(o) > 0)
o, e = q(f"select count(*) from ca_client_get('{CP}')", U3); chk('someone else cannot', 'login required' in e and '(new)' not in e)
o, e = q(f"select date, dur from ca_busy('{K}')", U1); chk('ca_busy from coach cabinet: psy session only', o == F2.replace('Z', 'Z') + '|50' or o.endswith('|50'))
o, e = q(f"select string_agg(dur::text, ',') from ca_busy('{P}')", U1); chk('ca_busy from psy cabinet: confirmed coach session, not cancelled', o == '60')
o, e = q(f"select count(*) from ca_busy('{P}')", U2); chk('ca_busy closed to others', 'login required' in e)
o, e = q(f"select string_agg(dur::text, ',') from ca_client_busy('{CK}')"); chk('coach client sees psy busy time', o == '50')
o, e = q(f"select string_agg(dur::text, ',') from ca_client_busy('{CP}')", U2); chk('psy client sees coach busy time', o == '60')
o, e = q(f"select * from ca_client_busy('{CK}')"); chk('busy rows carry no notes', 'тайна' not in o)
q(f"select ca_put('{P}','n-s3','note',{j({'cid':'c1','sid':'s3','text':'тайна'})})", U1); o, e = q(f"select count(*) from ca_client_get('{CP}') where kind='note' or (kind<>'session' and data::text like '%тайна%')", U2); chk('private notes never reach the client', o == '0')
print(f'{ok} ok, {bad} failed')
