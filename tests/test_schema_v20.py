# Schema v20: app feedback (COACH-176). Local Postgres on port 5499 (socket /tmp) with stubs for
# auth.uid(), vault.decrypted_secrets and net.http_post (pg_net), so the Notion call is recorded, not sent.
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
q("""
do $$ begin create role anon; exception when others then null; end $$;
do $$ begin create role authenticated; exception when others then null; end $$;
create schema if not exists auth; create schema if not exists vault; create schema if not exists net; create schema if not exists extensions;
create table if not exists auth.cur(u uuid);
create or replace function auth.uid() returns uuid language sql stable as 'select u from auth.cur limit 1';
grant usage on schema auth to anon, authenticated; grant select on auth.cur to anon, authenticated;
create table if not exists vault.secrets_t(name text, decrypted_secret text);
create or replace view vault.decrypted_secrets as select * from vault.secrets_t;
create table if not exists net.calls(id bigserial, url text, headers jsonb, body jsonb);
create or replace function net.http_post(url text, headers jsonb, body jsonb) returns bigint language sql as
  'insert into net.calls(url, headers, body) values (url, headers, body) returning id';
grant usage on schema public to anon, authenticated;
drop table if exists public.ca_app_feedback cascade; truncate net.calls; truncate vault.secrets_t; truncate auth.cur;
""")
sql = open(os.path.join(os.path.dirname(__file__), '..', 'supabase', 'schema-v20.sql')).read().replace('create extension if not exists pg_net with schema extensions;', '')
o, e = q(sql); chk('schema applies ' + e[:200], 'ERROR' not in e)
o, e = q("select ca_app_feedback('coach','Ирина','Нет кнопки отпуска','v66 · 19 декабря','веб, iPhone')", 'anon')
chk('anon can send', e == '' and o.isdigit())
o, _ = q("select notion_status from ca_app_feedback order by id desc limit 1"); chk('without token: saved, status no token', o == 'no token')
o, e = q("select count(*) from ca_app_feedback", 'anon'); chk('anon cannot read the table', 'permission denied' in e)
o, e = q("select ca_app_feedback_resend()", 'anon'); chk('anon cannot call resend', 'permission denied' in e)
o, e = q("select ca_app_feedback_push(1)", 'authenticated'); chk('push is internal', 'permission denied' in e)
q("insert into vault.secrets_t values ('notion_token','secret_test')")
o, e = q("select ca_app_feedback_resend()"); chk('resend after token sends the old one', o == '1')
o, e = q("select ca_app_feedback('client','Анна','Очень удобно отмечать шаги, но хочется тёмную тему','v66','веб')", 'authenticated')
o, _ = q("select notion_status from ca_app_feedback order by id desc limit 1"); chk('with token: sent', o == 'sent')
o, _ = q("select body->'properties'->'Статус'->'status'->>'name', headers->>'Authorization', body->'parent'->>'database_id', body->'properties'->'Задача'->'title'->0->'text'->>'content', body->'children'->0->'paragraph'->'rich_text'->0->'text'->>'content' from net.calls order by id desc limit 1")
f = o.split('|')
chk('Notion card in «Отзывы пользователей»', f[0] == 'Отзывы пользователей')
chk('token in header', f[1] == 'Bearer secret_test')
chk('board «Задачи»', f[2] == '42731b6855a58182ac39f3769cdc7ac5')
chk('title starts with «Отзыв:»', f[3].startswith('Отзыв: Очень удобно'))
chk('meta has role, name, version, platform', f[4].startswith('Клиент · Анна · ') and 'v66' in f[4] and 'веб' in f[4])
o, e = q("select ca_app_feedback('coach','x',' ','v','w')", 'anon'); chk('empty text refused', 'empty' in e)
o, e = q("select ca_app_feedback('coach','x',repeat('a',4001),'v','w')", 'anon'); chk('too long refused', 'too long' in e)
o, e = q("select ca_app_feedback('hacker','x','текст','v','w')", 'anon'); o2, _ = q("select role from ca_app_feedback order by id desc limit 1")
chk('unknown role stored as «другое»', o2 == 'другое')
q("insert into auth.cur values ('11111111-1111-1111-1111-111111111111')")
errs = [q("select ca_app_feedback('coach','x','спам " + str(i) + "','v','w')", 'authenticated')[1] for i in range(6)]
chk('per-account limit: 5 in 10 minutes', all(x == '' for x in errs[:5]) and 'rate limit' in errs[5])
q("drop table if exists public.ca_app_feedback cascade; truncate auth.cur;")
print(f'{ok} ok, {bad} failed')
