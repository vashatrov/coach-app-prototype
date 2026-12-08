# Schema v13 (package 16): goal summary «что помогло, что мешало» (refl) and goal archive (arch).
# Local Postgres on port 5499 (socket /tmp) with ca_spaces / ca_items / ca_links and schemas up to v13.
import subprocess, json
def q(sql):
    r = subprocess.run(['psql', '-h', '/tmp', '-p', '5499', '-U', 'postgres', '-tAq'], input=sql, capture_output=True, text=True)
    return (r.stdout.strip(), r.stderr.strip())
ok = 0; bad = 0
def chk(name, cond):
    global ok, bad
    if cond: ok += 1; print('ok  ', name)
    else: bad += 1; print('FAIL', name)
def j(x): return "'" + json.dumps(x, ensure_ascii=False).replace("'", "''") + "'::jsonb"
def data(i): return json.loads(q(f"select data from ca_items where space_code='{K}' and id='{i}'")[0] or 'null')
K = 'kccccccccccccccccccccc13'
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
q(f"insert into ca_spaces values('{K}')")
q(f"select ca_put('{K}','c1','client',{j({'name':'Анна'})})")
q(f"select ca_put('{K}','c2','client',{j({'name':'Игорь'})})")
C = 'cv13xxxxxxxxxxxxxxx1'; C2 = 'cv13xxxxxxxxxxxxxxx2'
q(f"insert into ca_links values('{C}','{K}','c1'),('{C2}','{K}','c2')")
G = {'cid':'c1','title':'Цель','status':'active','marks':[],'marksAt':None,'statusAt':None,'ord':1}
o, e = q(f"select ca_put('{K}','g1','goal',{j(dict(G, refl='от коуча', reflAt='2030-01-01T00:00:00Z', arch='2026-12-01T00:00:00Z', archAt='2026-12-01T00:00:00Z'))})")
chk('coach creates goal', not e)
d = data('g1'); chk('new goal: no refl / arch from the coach', not d.get('refl') and not d.get('arch') and 'archAt' not in d)
# client: summary
o, e = q(f"select ca_client_put('{C}','g1','goal',{j({'status':'done','statusAt':'2026-12-08T10:00:00Z','refl':'Помогло: режим. Мешало: усталость','reflAt':'2026-12-08T10:00:01Z'})})")
d = data('g1'); chk('client writes refl', not e and d['refl'].startswith('Помогло') and d['status'] == 'done' and d['statusBy'] == 'client')
o, e = q(f"select ca_client_put('{C}','g1','goal',{j({'refl':'старое','reflAt':'2026-12-08T09:00:00Z'})})")
chk('older refl ignored', data('g1')['refl'].startswith('Помогло'))
o, e = q(f"select ca_client_put('{C}','g1','goal',{j({'refl':'x'*3000,'reflAt':'2026-12-08T11:00:00Z'})})")
chk('refl capped at 2000', len(data('g1')['refl']) == 2000)
o, e = q(f"select ca_client_put('{C}','g1','goal',{j({'refl':'Итог','reflAt':'2026-12-08T12:00:00Z'})})")
# coach writes the goal with a stale copy: refl stays
o, e = q(f"select ca_put('{K}','g1','goal',{j(dict(G, title='Цель 2', status='done', statusAt='2026-12-08T10:00:00Z', refl='', reflAt=None))})")
d = data('g1'); chk('coach write keeps refl', not e and d['refl'] == 'Итог' and d['reflAt'] == '2026-12-08T12:00:00Z' and d['title'] == 'Цель 2')
o, e = q(f"select ca_put('{K}','g1','goal',{j(dict(G, title='Цель 2', status='done', statusAt='2026-12-08T10:00:00Z', refl='коуч', reflAt='2031-01-01T00:00:00Z'))})")
chk('coach cannot write refl', data('g1')['refl'] == 'Итог')
# archive by the client
o, e = q(f"select ca_client_put('{C}','g1','goal',{j({'arch':'2026-12-08T13:00:00Z','archAt':'2026-12-08T13:00:00Z'})})")
d = data('g1'); chk('client archives', not e and d.get('arch') and d['archBy'] == 'client' and d['archAt'] == '2026-12-08T13:00:00Z')
# a coach write without archive fields (v19 app) keeps it
o, e = q(f"select ca_put('{K}','g1','goal',{j(dict(G, title='Цель 3', status='done', statusAt='2026-12-08T10:00:00Z'))})")
d = data('g1'); chk('coach write without arch keeps archive', d.get('arch') and d['archBy'] == 'client' and d['title'] == 'Цель 3')
o, e = q(f"select ca_put('{K}','g1','goal',{j(dict(G, status='done', statusAt='2026-12-08T10:00:00Z', arch=None, archAt='2026-12-08T12:30:00Z'))})")
chk('coach stale restore ignored', data('g1').get('arch'))
# the coach restores
o, e = q(f"select ca_put('{K}','g1','goal',{j(dict(G, status='done', statusAt='2026-12-08T10:00:00Z', arch=None, archAt='2026-12-08T14:00:00Z'))})")
d = data('g1'); chk('coach restores', not d.get('arch') and d['archBy'] == 'coach' and d['refl'] == 'Итог')
# the client archives again and restores
q(f"select ca_client_put('{C}','g1','goal',{j({'arch':'2026-12-08T15:00:00Z','archAt':'2026-12-08T15:00:00Z'})})")
o, e = q(f"select ca_client_put('{C}','g1','goal',{j({'arch':None,'archAt':'2026-12-08T16:00:00Z'})})")
d = data('g1'); chk('client restores', not e and not d.get('arch') and d['archBy'] == 'client')
o, e = q(f"select ca_client_put('{C}','g1','goal',{j({'arch':'2026-12-08T15:30:00Z','archAt':'2026-12-08T15:30:00Z'})})")
chk('older client archive ignored', not data('g1').get('arch'))
# client cannot change the title, deadline, or another client's goal
o, e = q(f"select ca_client_put('{C}','g1','goal',{j({'title':'Взлом','deadline':'2027-01-01','cid':'c2'})})")
d = data('g1'); chk('client cannot change title / deadline / cid', d['title'] == 'Цель' and d['cid'] == 'c1' and not d.get('deadline'))
o, e = q(f"select ca_client_put('{C2}','g1','goal',{j({'arch':'2026-12-09T00:00:00Z','archAt':'2026-12-09T00:00:00Z'})})")
chk('other client cannot archive', 'not allowed' in e and not data('g1').get('arch'))
# client reads its goal with the new fields
o, e = q(f"select data from ca_client_get('{C}') where id='g1'")
chk('client gets refl', 'Итог' in o)
# coach can still delete
o, e = q(f"select ca_del('{K}','g1')"); chk('coach deletes goal', o == 't')
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
print(ok, 'ok,', bad, 'failed')
