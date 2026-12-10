# Package 18 (v22): no new schema. Checks that schema v14 keeps payment fields: session paid/paidAt/nopkg (coach), client pkgs (coach).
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
K = 'kccccccccccccccccccccc18'
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
q(f"insert into ca_spaces values('{K}')")
PK = [{'id':'pk-1','n':5,'dur':90,'price':22000,'at':'2026-12-01','paid':True,'name':''}]
q(f"select ca_put('{K}','c1','client',{j({'name':'Анна','pkgs':PK})})")
C = 'cv18xxxxxxxxxxxxxxx1'
q(f"insert into ca_links values('{C}','{K}','c1')")
chk('coach saves packages', data('c1')['pkgs'] == PK)
o, e = q(f"select ca_client_put('{C}','c1','client',{j({'name':'Аня','contact':'@a','pkgs':[]})})")
d = data('c1'); chk('client profile write keeps packages', not e and d['pkgs'] == PK and d['name'] == 'Аня')
o, e = q(f"select data from ca_client_get('{C}') where id='c1'")
chk('client receives packages', json.loads(o)['pkgs'] == PK)
F1 = '2030-01-10T10:00:00Z'; F2 = '2030-01-12T10:00:00Z'
q(f"select ca_put('{K}','s1','session',{j({'cid':'c1','date':F1,'dur':60,'status':'confirmed','by':'coach','wait':'coach','paid':True,'paidAt':'2026-12-10T01:00:00Z'})})")
chk('coach saves paid', data('s1')['paid'] is True)
o, e = q(f"select ca_client_put('{C}','s1','session',{j({'date':F2,'dur':60,'comment':'','paid':False})})")
d = data('s1'); chk('client move keeps paid and cannot change it', not e and d['paid'] is True and d['date'] == F2)
q(f"select ca_put('{K}','s1','session',{j({'cid':'c1','date':F2,'dur':60,'status':'confirmed','by':'coach','wait':'coach','paid':'free','nopkg':True})})")
d = data('s1'); chk('coach sets free and nopkg', d['paid'] == 'free' and d['nopkg'] is True)
o, e = q(f"select data from ca_client_get('{C}') where id='s1'")
chk('client receives payment mark', json.loads(o)['paid'] == 'free')
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
print(ok, 'ok,', bad, 'failed')
