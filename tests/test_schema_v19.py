# Schema v19: the coach deletes / restores a task the client set for themself (delBy = 'coach').
# Local Postgres on port 5499 (socket /tmp) with schemas up to v19 and an auth.uid() stub.
import subprocess, json
def q(sql):
    r = subprocess.run(['psql', '-h', '/tmp', '-p', '5499', '-U', 'postgres', '-tAq'], input=sql, capture_output=True, text=True)
    return (r.stdout.strip(), r.stderr.strip())
ok = bad = 0
def chk(name, cond):
    global ok, bad
    if cond: ok += 1; print('ok  ', name)
    else: bad += 1; print('FAIL', name)
def j(x): return "'" + json.dumps(x, ensure_ascii=False).replace("'", "''") + "'::jsonb"
K = 'kDELTASKDELTASK19'; CK = 'cDELTASKDELTASKDELTA19'
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
q(f"select ca_create_space('{K}'); select ca_put('{K}','c1','client',{j({'name':'Тест'})}); select ca_invite('{K}','c1','{CK}');")
q(f"select ca_client_put('{CK}','t1','task',{j({'title':'Своё','sid':None})}); select ca_client_put('{CK}','t2','task',{j({'title':'Своё 2','sid':None})}); select ca_put('{K}','t3','task',{j({'cid':'c1','title':'От коуча','by':'coach'})});")
def task(i): return json.loads(q(f"select data from ca_items where space_code='{K}' and id='{i}'")[0] or 'null')
def cget(): return q(f"select string_agg(id, ',' order by id) from ca_client_get('{CK}') where kind='task'")[0]
chk('client sees its tasks', cget() == 't1,t2,t3')
o, e = q(f"select ca_put('{K}','t1','task',{j({'cid':'c1','title':'Своё','by':'client','deleted':'2026-12-16T00:00:00Z'})})")
d = task('t1'); chk('coach deletes client task', e == '' and d['deleted'] and d.get('delBy') == 'coach' and d['by'] == 'client' and d['title'] == 'Своё')
chk('client no longer sees it', cget() == 't2,t3')
o, e = q(f"select ca_client_put('{CK}','t1','task',{j({'title':'Взлом','deleted':None})})"); d = task('t1')
chk('client write to coach-deleted task ignored', e == '' and d['title'] == 'Своё' and d['deleted'] and d['delBy'] == 'coach')
o, e = q(f"select ca_client_del('{CK}','t1')"); chk('client cannot hard-delete coach-deleted task', task('t1') is not None)
q(f"select ca_put('{K}','t1','task',{j({'cid':'c1','title':'Своё','by':'client','deleted':'2026-12-16T00:00:00Z'})})")
# restore
o, e = q(f"select ca_put('{K}','t2','task',{j({'cid':'c1','title':'Своё 2','by':'client','deleted':'2026-12-16T00:00:00Z'})})")
o, e = q(f"select ca_put('{K}','t2','task',{j({'cid':'c1','title':'Своё 2','by':'client','deleted':None})})"); d = task('t2')
chk('coach restores it', e == '' and d['deleted'] is None and 'delBy' not in d)
chk('client sees restored task', 't2' in cget())
# client's own deletion: coach cannot undo
q(f"select ca_client_put('{CK}','t2','task',{j({'title':'Своё 2','deleted':'2026-12-16T00:00:00Z'})})")
q(f"select ca_put('{K}','t2','task',{j({'cid':'c1','title':'Своё 2','by':'client','deleted':None})})"); d = task('t2')
chk('client deletion stays (coach cannot undo it)', d['deleted'] and 'delBy' not in d)
chk('client still sees own deleted task in its trash', 't2' in cget())
# coach task deletion as before
q(f"select ca_put('{K}','t3','task',{j({'cid':'c1','title':'От коуча','by':'coach','deleted':'2026-12-16T00:00:00Z'})})")
chk('coach task deleted hides from client as before', 't3' not in cget())
o, e = q(f"select ca_del('{K}','t1')"); chk('coach purges client task after trash', o == 't' and task('t1') is None)
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
print(f'{ok} ok, {bad} failed')
