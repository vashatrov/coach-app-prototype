# Schema v14 (package 17): session format fmt, client's reason of cancel / move, coach corrects a past session.
# Local Postgres on port 5499 (socket /tmp) with ca_spaces / ca_items / ca_links and schemas up to v14.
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
K = 'kccccccccccccccccccccc14'
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
q(f"insert into ca_spaces values('{K}')")
q(f"select ca_put('{K}','c1','client',{j({'name':'Анна'})})")
C = 'cv14xxxxxxxxxxxxxxx1'
q(f"insert into ca_links values('{C}','{K}','c1')")
F1 = '2030-01-10T10:00:00Z'; F2 = '2030-01-12T10:00:00Z'
# client books in person
o, e = q(f"select ca_client_put('{C}','s1','session',{j({'date':F1,'dur':60,'fmt':'offline','comment':'привет'})})")
d = data('s1'); chk('client books offline', not e and d['fmt'] == 'offline' and d['status'] == 'pending')
o, e = q(f"select ca_client_put('{C}','s2','session',{j({'date':F1,'dur':60,'fmt':'zzz'})})")
chk('unknown format becomes online', data('s2')['fmt'] == 'online')
o, e = q(f"select ca_client_put('{C}','s3','session',{j({'date':F1,'dur':60})})")
chk('no format = online', data('s3')['fmt'] == 'online')
# coach confirms with a v20 app (no fmt in data): format kept
S = data('s1'); S.pop('fmt')
o, e = q(f"select ca_put('{K}','s1','session',{j(dict(S, status='confirmed'))})")
d = data('s1'); chk('coach write without fmt keeps it', not e and d['fmt'] == 'offline' and d['status'] == 'confirmed')
o, e = q(f"select ca_put('{K}','s1','session',{j(dict(S, status='confirmed', fmt='online'))})")
chk('coach can change format', data('s1')['fmt'] == 'online')
q(f"select ca_put('{K}','s1','session',{j(dict(S, status='confirmed', fmt='offline'))})")
# client moves with a reason and a new format
o, e = q(f"select ca_client_put('{C}','s1','session',{j({'date':F2,'dur':60,'fmt':'online','reason':'Заболел','comment':''})})")
d = data('s1'); chk('client moves with reason', not e and d['date'] == F2 and d['movedFrom'] == F1 and d['reason'] == 'Заболел' and d['reasonAt'] and d['fmt'] == 'online' and d['status'] == 'pending')
# coach confirms with a stale copy without reason: reason stays
S = data('s1'); S2 = dict(S); S2.pop('reason'); S2.pop('reasonAt')
o, e = q(f"select ca_put('{K}','s1','session',{j(dict(S2, status='confirmed'))})")
d = data('s1'); chk('coach write keeps reason', d['reason'] == 'Заболел' and d['status'] == 'confirmed')
o, e = q(f"select ca_put('{K}','s1','session',{j(dict(S, status='confirmed', reason='от коуча'))})")
chk('coach cannot write reason', data('s1')['reason'] == 'Заболел')
# client cancels with a reason (capped at 300)
o, e = q(f"select ca_client_put('{C}','s1','session',{j({'date':F2,'dur':60,'status':'cancelled','reason':'я'*400})})")
d = data('s1'); chk('client cancels with reason', not e and d['status'] == 'cancelled' and len(d['reason']) == 300 and d['was'] == 'confirmed')
# cancel without reason clears an old one
o, e = q(f"select ca_client_put('{C}','s3','session',{j({'date':F1,'dur':60,'status':'cancelled'})})")
chk('cancel without reason', data('s3')['reason'] == '')
# COACH-158: coach corrects a past session, visit is kept
P1 = '2026-11-01T10:00:00Z'; P2 = '2026-11-02T12:00:00Z'
q(f"select ca_put('{K}','p1','session',{j({'cid':'c1','date':P1,'dur':60,'status':'confirmed','by':'coach','wait':'coach'})})")
q(f"update ca_items set data = data || '{{\"visit\":\"2026-10-31T10:00:00Z\"}}'::jsonb where space_code='{K}' and id='p1'")
o, e = q(f"select ca_put('{K}','p1','session',{j({'cid':'c1','date':P2,'dur':90,'status':'confirmed','by':'coach','wait':'coach','edited':{'from':P1,'at':'2026-12-09T05:00:00Z'}})})")
d = data('p1'); chk('coach corrects past session', not e and d['date'] == P2 and d['dur'] == 90 and d['edited']['from'] == P1)
chk('visit kept after correcting a past session', bool(d.get('visit')))
# future session: a date change by the coach still drops the visit
q(f"select ca_put('{K}','f1','session',{j({'cid':'c1','date':F1,'dur':60,'status':'confirmed','by':'coach','wait':'coach'})})")
q(f"update ca_items set data = data || '{{\"visit\":\"2026-12-09T10:00:00Z\"}}'::jsonb where space_code='{K}' and id='f1'")
q(f"select ca_put('{K}','f1','session',{j({'cid':'c1','date':F2,'dur':60,'status':'confirmed','by':'coach','wait':'coach'})})")
chk('future date change drops visit', not data('f1').get('visit'))
# client reads the new fields
o, e = q(f"select ca_client_get('{C}')")
chk('client gets fmt / reason', not e and '"fmt"' in o and '"reason"' in o)
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
print(f'{ok} ok, {bad} failed'); exit(1 if bad else 0)
