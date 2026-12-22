# Schema v22: voice app feedback (COACH-165). Local Postgres on port 5499 (socket /tmp), auth.uid() stub, v20 applied first.
import subprocess, os
def q(sql, role=None):
    pre = f"set role {role};" if role else ''
    r = subprocess.run(['psql', '-h', '/tmp', '-p', '5499', '-U', 'postgres', '-tAq', '-v', 'ON_ERROR_STOP=0'], input=pre + sql, capture_output=True, text=True)
    return (r.stdout.strip(), r.stderr.strip())
ok = bad = 0
def chk(name, cond):
    global ok, bad
    if cond: ok += 1; print('ok  ', name)
    else: bad += 1; print('FAIL', name)
def schema(n): return open(os.path.join(os.path.dirname(__file__), '..', 'supabase', f'schema-v{n}.sql')).read()
q("""
do $$ begin create role anon; exception when others then null; end $$;
do $$ begin create role authenticated; exception when others then null; end $$;
create schema if not exists auth; create table if not exists auth.cur(u uuid);
create or replace function auth.uid() returns uuid language sql stable as 'select u from auth.cur limit 1';
grant usage on schema auth, public to anon, authenticated; grant select on auth.cur to anon, authenticated;
drop table if exists public.ca_app_feedback cascade; truncate auth.cur;
-- as on Supabase: new functions are open to anon and authenticated
alter default privileges in schema public grant execute on functions to anon, authenticated;
""")
q(schema(20)); q("select ca_app_feedback('coach','Ирина','Старый отзыв','v70','веб')", 'anon')
o, e = q(schema(22)); chk('schema applies ' + e[:200], 'ERROR' not in e)
o, e = q(schema(22)); chk('and applies twice', 'ERROR' not in e)
o, _ = q("select body, audio is null, token is null from ca_app_feedback"); chk('old rows untouched', o == 'Старый отзыв|t|t')
A = "'data:audio/mp4;base64,' || repeat('A', 400)"
def send(a=A, sec='42', body="''", role='authenticated'): return q(f"select ca_app_feedback_voice('client','Анна',{body},'v72','веб, iPhone',{a},{sec})", role)
o, e = send(role='anon'); chk('without an account refused', 'permission denied' in e)
o, e = send(); chk('without uid refused', 'sign in first' in e)
q("insert into auth.cur values ('11111111-1111-1111-1111-111111111111')")
o, e = send(); chk('voice without text is saved', e == '' and o.isdigit())
t, _ = q("select token from ca_app_feedback where audio is not null")
o, e = q(f"select ca_app_feedback_audio('{t}')->>'sec', ca_app_feedback_audio('{t}')->>'audio' like 'data:audio/mp4%', ca_app_feedback_audio('{t}') ? 'name'", 'anon')
chk('opens by the link key, without the name', o == '42|t|f')
o, _ = q("select ca_app_feedback_audio('22222222-2222-2222-2222-222222222222') is null, ca_app_feedback_audio(null) is null", 'anon'); chk('wrong or empty key gives nothing', o == 't|t')
o, e = q("select audio from ca_app_feedback", 'authenticated'); chk('table is closed', 'permission denied' in e)
chk('not an audio refused', 'bad audio' in send("'data:text/html;base64,' || repeat('A', 400)")[1])
chk('empty refused', 'bad audio' in send("null")[1])
chk('too large refused', 'too large' in send("'data:audio/mp4;base64,' || repeat('A', 4000001)")[1])
chk('too long refused', 'bad length' in send(sec='900')[1])
r = [send()[1] for _ in range(5)]; chk('limit: 5 in 10 minutes per account', all(x == '' for x in r[:4]) and 'rate limit' in r[4])
o, e = q("select ca_app_feedback('coach','x','Текст','v72','веб')", 'anon'); chk('text feedback works as before (same account limit)', 'rate limit' in e)
q("truncate auth.cur"); o, e = q("select ca_app_feedback('coach','x','Текст','v72','веб')", 'anon'); chk('text feedback without an account works', o.isdigit())
q("drop table if exists public.ca_app_feedback cascade; truncate auth.cur;")
print(f'{ok} ok, {bad} failed')
