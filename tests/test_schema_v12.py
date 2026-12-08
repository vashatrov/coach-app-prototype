# Schema v12 (package 15): review of the coach only on request, pub flag, no session ratings.
# Local Postgres on port 5499 (socket /tmp) with ca_spaces / ca_items / ca_links and schemas up to v12.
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
K = 'kbbbbbbbbbbbbbbbbbbbbb12'
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
q(f"insert into ca_spaces values('{K}')")
q(f"select ca_put('{K}','c1','client',{j({'name':'Анна'})})")
q(f"select ca_put('{K}','c2','client',{j({'name':'Игорь'})})")
C = 'cv12xxxxxxxxxxxxxxx1'; C2 = 'cv12xxxxxxxxxxxxxxx2'
q(f"insert into ca_links values('{C}','{K}','c1'),('{C2}','{K}','c2')")
q(f"select ca_put('{K}','s1','session',{j({'cid':'c1','date':'2026-11-01T10:00:00Z','dur':60,'status':'confirmed'})})")

o, e = q(f"select ca_client_put('{C}','rv-c1','fb',{j({'stars':5,'text':'Спасибо'})})"); chk('review without request rejected', 'not allowed' in e)
o, e = q(f"select ca_client_put('{C}','fb-s1','fb',{j({'sid':'s1','stars':5})})"); chk('session rating rejected', 'not allowed' in e)
# the coach asks
o, e = q(f"select ca_put('{K}','c1','client',{j({'name':'Анна','rq':'2026-12-08T10:00:00Z'})})"); chk('coach sets rq', not e)
o, e = q(f"select ca_client_put('{C}','c1','client',{j({'name':'Аня','rq':None})})"); chk('client renames', not e)
chk('client cannot clear rq', data('c1').get('rq') == '2026-12-08T10:00:00Z' and data('c1')['name'] == 'Аня')
o, e = q(f"select ca_client_put('{C2}','c2','client',{j({'name':'Игорь','rq':'2026-12-08T10:00:00Z'})})")
chk('client cannot set rq', not data('c2').get('rq'))
o, e = q(f"select ca_client_put('{C}','rv-c1','fb',{j({'text':'без звёзд'})})"); chk('stars required', 'not allowed' in e)
o, e = q(f"select ca_client_put('{C}','rv-c1','fb',{j({'stars':5,'text':'Спасибо','pub':True})})"); chk('review after request', not e)
d = data('rv-c1'); chk('review stored with pub', d['stars'] == 5 and d['pub'] is True and d['cid'] == 'c1' and d['sid'] is None)
o, e = q(f"select ca_client_put('{C}','rv-c1','fb',{j({'stars':4,'text':'Изменила','pub':False,'sid':None})})"); chk('client edits', not e)
d = data('rv-c1'); chk('edit stored', d['stars'] == 4 and d['pub'] is False and d['text'] == 'Изменила')
o, e = q(f"select ca_client_put('{C}','rv-c1','fb',{j({'stars':4,'sid':'s1'})})"); chk('sid in review rejected', 'not allowed' in e)
o, e = q(f"select ca_client_put('{C2}','rv-c1','fb',{j({'stars':1})})"); chk('other client rejected', 'not allowed' in e)
o, e = q(f"select ca_client_put('{C2}','rv-c2','fb',{j({'stars':1})})"); chk('client without request rejected', 'not allowed' in e)
rows = q(f"select count(*) from ca_get('{K}') where kind='fb' and data->>'pub'='false'")[0]; chk('coach reads review with pub', rows == '1')
rows = q(f"select count(*) from ca_client_get('{C}') where kind='client' and data->>'rq' is not null")[0]; chk('client gets rq', rows == '1')
o, e = q(f"select ca_put('{K}','rv-c1','fb',{j({'cid':'c1','stars':1})})"); chk('coach cannot write review', 'not allowed' in e)
# coach re-saves the client (e.g. archive): rq stays if the app sends it, review untouched
q(f"select ca_put('{K}','c1','client',{j({'name':'Анна','archived':None,'rq':'2026-12-08T10:00:00Z'})})")
chk('review intact after coach writes client', data('rv-c1')['stars'] == 4)
# delete, then write again while the request stands
o, e = q(f"select ca_client_del('{C}','rv-c1')"); chk('client deletes', o == 't')
o, e = q(f"select ca_client_put('{C}','rv-c1','fb',{j({'stars':3})})"); chk('new review while request stands', not e)
q(f"select ca_client_del('{C}','rv-c1')")
q(f"select ca_put('{K}','c1','client',{j({'name':'Анна','rq':None})})")
o, e = q(f"select ca_client_put('{C}','rv-c1','fb',{j({'stars':3})})"); chk('request cancelled: rejected', 'not allowed' in e)
# other kinds still work
o, e = q(f"select ca_client_put('{C}','dy-c1-2026-12-01','diary',{j({'day':'2026-12-01','mood':4})})"); chk('diary still ok', not e)
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
print(ok, 'ok,', bad, 'failed')
