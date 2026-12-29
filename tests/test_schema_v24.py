# Schema v24: app feedback collected by Google Apps Script. Local Postgres on port 5499 (socket /tmp), v20 and v22 applied first.
import subprocess, os, hashlib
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
drop table if exists public.ca_app_feedback, public.ca_fb_key cascade; truncate auth.cur;
-- as on Supabase: new tables and functions are open to anon and authenticated
alter default privileges in schema public grant execute on functions to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
""")
q(schema(20)); q(schema(22))
q("""insert into ca_app_feedback(role, name, body, notion_page) values ('coach', 't', 'проба', 'test (not moved)');
insert into ca_app_feedback(role, name, body, notion_page) values ('coach', 'Ирина', 'Уже в Notion', 'https://notion/x');
insert into ca_app_feedback(role, name, body, audio, sec, token) values ('client', 'Анна', '', 'data:audio/mp4;base64,AAAA', 42, gen_random_uuid());""")
for w in ('applies', 'applies twice'):
    o, e = q(schema(24)); chk('schema ' + w + ' ' + e[:200], 'ERROR' not in e)
K = 'k' * 64
o, e = q(f"select ca_fb_new('{K}')", 'anon'); chk('no key set: closed', 'no access' in e)
q(f"insert into ca_fb_key values ('{hashlib.sha256(K.encode()).hexdigest()}')")
for bad_key in ("'x'", 'null', "''", f"'{hashlib.sha256(K.encode()).hexdigest()}'"):
    o, e = q(f"select ca_fb_new({bad_key})", 'anon'); chk('wrong key refused ' + bad_key[:8], 'no access' in e and o == '')
chk('sound needs the key', 'no access' in q("select ca_fb_sound('x', 3)", 'anon')[1])
chk('done needs the key', 'no access' in q("select ca_fb_done('x', 3, '')", 'anon')[1])
for t in ('ca_fb_key', 'ca_app_feedback'):
    chk(t + ' is closed', 'permission denied' in q(f"select * from {t}", 'anon')[1] and 'permission denied' in q(f"select * from {t}", 'authenticated')[1])
chk('gate is closed', 'permission denied' in q(f"select ca_fb_gate('{K}')", 'anon')[1])
o, e = q(f"select string_agg(x->>'id', ',') from jsonb_array_elements(ca_fb_new('{K}')) x", 'anon'); chk('gives old and new, not the test row', o == '2,3')
o, e = q(f"select ca_fb_new('{K}')->1 ? 'audio', ca_fb_new('{K}')->1->>'voice', ca_fb_sound('{K}', 3)", 'anon'); chk('sound is separate', o == 'f|true|data:audio/mp4;base64,AAAA')
q(f"select ca_fb_done('{K}', 3, 'https://drive/f')", 'anon'); q(f"select ca_fb_done('{K}', 3, 'https://other')", 'anon')
o, _ = q("select drive_url, drive_at is not null, audio is not null, notion_page is null from ca_app_feedback where id = 3"); chk('done once, the row and Notion mark stay', o == 'https://drive/f|t|t|t')
o, _ = q("select ca_app_feedback('coach','x','Новый','v74','веб')", 'anon'); chk('sending works as before', o.isdigit())
o, e = q(f"select jsonb_array_length(ca_fb_new('{K}'))", 'anon'); chk('new one is waiting', o == '2')
q("drop table if exists public.ca_app_feedback, public.ca_fb_key cascade; truncate auth.cur;")
print(f'{ok} ok, {bad} failed')
