# Schema v21 (COACH-205, 206): the client adds a goal and edits goals and tasks; the newer edit wins.
# Local Postgres on port 5499 (socket /tmp) with schemas up to v21 and an auth.uid() stub.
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
K = 'kEDITEDITEDITEDIT21'; CK = 'cEDITEDITEDITEDITED21'; CK2 = 'cEDITEDITEDITEDITED22'
def coach(i, kind, d): return q(f"select ca_put('{K}','{i}','{kind}',{j(d)})")[1]
def client(i, kind, d, k=CK): return q(f"select ca_client_put('{k}','{i}','{kind}',{j(d)})")[1]
def it(i): return json.loads(q(f"select data from ca_items where space_code='{K}' and id='{i}'")[0] or 'null')
def ts(n): return f'2026-12-22T10:{n:02d}:00.000Z'
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
q(f"select ca_create_space('{K}'); select ca_put('{K}','c1','client',{j({'name':'Один'})}); select ca_put('{K}','c2','client',{j({'name':'Два'})}); select ca_invite('{K}','c1','{CK}'); select ca_invite('{K}','c2','{CK2}');")

# the client adds a goal
e = client('g1', 'goal', {'cid': 'c2', 'title': ' Своя цель ', 'deadline': '2027-02-01', 'ord': 5, 'by': 'coach', 'status': 'done', 'marks': []})
d = it('g1'); chk('client adds a goal', e == '' and d['title'] == 'Своя цель' and d['deadline'] == '2027-02-01' and d['cid'] == 'c1' and d['by'] == 'client' and d['status'] == 'active' and d['ord'] == 5)
chk('empty title refused', 'empty title' in client('g0', 'goal', {'title': '  '}) and it('g0') is None)
chk('bad deadline dropped', client('g2', 'goal', {'title': 'Х', 'deadline': 'завтра'}) == '' and it('g2')['deadline'] is None)
chk('client gets its goal', q(f"select count(*) from ca_client_get('{CK}') where id='g1' and data->>'by'='client'")[0] == '1')
chk('another client cannot touch it', client('g1', 'goal', {'title': 'Чужое', 'editAt': ts(59)}, CK2) != '' and it('g1')['title'] == 'Своя цель')
client('g1', 'goal', {'title': 'Своя цель', 'marks': [{'at': ts(1), 'v': 4}], 'marksAt': ts(1), 'status': 'active'}); chk('marks still work', it('g1')['marks'][0]['v'] == 4)
coach('g1', 'goal', {'cid': 'c1', 'title': 'Своя цель', 'status': 'active', 'by': 'coach'}); chk('coach cannot take the authorship', it('g1')['by'] == 'client')

# the client edits the coach's goal
coach('g3', 'goal', {'cid': 'c1', 'title': 'От коуча', 'status': 'active', 'marks': [], 'by': 'client', 'editBy': 'client'}); d = it('g3')
chk('goal of the coach', d['by'] == 'coach' and 'editBy' not in d)
client('g3', 'goal', {'title': 'Без метки', 'deadline': '2027-01-01'}); chk('old client app changes nothing', it('g3')['title'] == 'От коуча' and it('g3').get('deadline') is None)
client('g3', 'goal', {'title': 'Правка 1', 'deadline': '2027-01-01', 'editAt': ts(2)}); d = it('g3')
chk('client edits text and deadline', d['title'] == 'Правка 1' and d['deadline'] == '2027-01-01' and d['editBy'] == 'client' and d['prevT'] == 'От коуча' and d['by'] == 'coach')
client('g3', 'goal', {'title': 'Правка 2', 'deadline': None, 'editAt': ts(3)}); d = it('g3')
chk('prevT keeps the words of the coach', d['title'] == 'Правка 2' and d['deadline'] is None and d['prevT'] == 'От коуча')
coach('g3', 'goal', {'cid': 'c1', 'title': 'От коуча', 'deadline': None, 'editAt': ts(1), 'marks': [{'at': ts(4), 'v': 7}], 'marksAt': ts(4)}); d = it('g3')
chk('stale coach write keeps the edit, takes the mark', d['title'] == 'Правка 2' and d['editBy'] == 'client' and d['marks'][0]['v'] == 7)
coach('g3', 'goal', {'cid': 'c1', 'title': 'Правка 2', 'editAt': ts(3), 'editBy': 'coach', 'prevT': 'Х'}); chk('same stamp: marks of the edit stay', it('g3')['editBy'] == 'client' and it('g3')['prevT'] == 'От коуча')
coach('g3', 'goal', {'cid': 'c1', 'title': 'Коуч ответил', 'editAt': ts(5)}); d = it('g3')
chk('newer coach edit wins', d['title'] == 'Коуч ответил' and d['editBy'] == 'coach' and d['prevT'] is None)
client('g3', 'goal', {'title': 'Старое', 'editAt': ts(4), 'status': 'paused', 'statusAt': ts(6)}); d = it('g3')
chk('stale client edit ignored, status taken', d['title'] == 'Коуч ответил' and d['status'] == 'paused' and d['statusBy'] == 'client')
client('g3', 'goal', {'title': '  ', 'editAt': ts(7)}); chk('empty title keeps the old one', it('g3')['title'] == 'Коуч ответил')

# tasks
coach('t1', 'task', {'cid': 'c1', 'title': 'Задание', 'done': False, 'by': 'coach', 'sid': None, 'coachComment': 'к'})
client('t1', 'task', {'title': 'Х', 'goal': 'g1', 'deadline': '2027-01-05', 'comment': 'мой'}); d = it('t1')
chk('old client app: only the comment', d['title'] == 'Задание' and d.get('goal') is None and d['comment'] == 'мой')
e = client('t1', 'task', {'title': 'Задание 2', 'goal': 'g1', 'deadline': '2027-01-05', 'comment': 'мой', 'editAt': ts(2), 'done': True, 'doneAt': ts(2), 'sid': None}); d = it('t1')
chk('client edits the task of the coach', e == '' and d['title'] == 'Задание 2' and d['goal'] == 'g1' and d['deadline'] == '2027-01-05' and d['prevT'] == 'Задание' and d['done'] and d['by'] == 'coach' and d['coachComment'] == 'к')
coach('g9', 'goal', {'cid': 'c2', 'title': 'Чужая'}); chk('goal of another client refused', client('t1', 'task', {'title': 'Задание 2', 'goal': 'g9', 'comment': '', 'editAt': ts(3)}) != '' and it('t1')['goal'] == 'g1')
coach('t1', 'task', {'cid': 'c1', 'title': 'Задание', 'by': 'coach', 'goal': None, 'editAt': None, 'coachComment': 'новый'}); d = it('t1')
chk('stale coach write keeps text and goal', d['title'] == 'Задание 2' and d['goal'] == 'g1' and d['coachComment'] == 'новый')
coach('t1', 'task', {'cid': 'c1', 'title': 'iOS', 'by': 'coach', 'goal': 'g1'}); d = it('t1'); chk('app without editAt still edits', d['title'] == 'iOS' and d['editBy'] == 'coach' and d['prevT'] is None)
client('t2', 'task', {'title': 'Своё', 'comment': '', 'sid': None}); client('t2', 'task', {'title': 'Своё 2', 'comment': '', 'editAt': ts(2)}); d = it('t2')
chk('own task: no prevT', d['title'] == 'Своё 2' and d['by'] == 'client' and d['prevT'] is None)
coach('t2', 'task', {'cid': 'c1', 'title': 'Х', 'by': 'client', 'goal': 'g1', 'editAt': ts(3)}); d = it('t2'); chk('coach links the own task of the client, text stays', d['title'] == 'Своё 2' and d['goal'] == 'g1')
client('t2', 'task', {'title': 'Своё 2', 'goal': None, 'comment': 'к', 'editAt': ts(2)}); d = it('t2'); chk('stale client write keeps the link', d['goal'] == 'g1' and d['comment'] == 'к')
chk('helpers are closed', all(q(f"set role anon; select {f}")[1] for f in ["ca_day('1')", "ca_edit_coach('goal','{}','{}')", "ca_edit_client('goal','{}','{}')"]))
chk('anon can call the wrappers', q(f"set role anon; select ca_client_put('{CK}','t2','task',{j({'title': 'Своё 2', 'comment': 'а'})})")[1] == '')
q(f"delete from ca_items where space_code='{K}'; delete from ca_links where space_code='{K}'; delete from ca_spaces where code='{K}'")
print(ok, 'ok,', bad, 'failed'); raise SystemExit(bad > 0)
