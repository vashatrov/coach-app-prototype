-- Schema v20 (пакет 22, COACH-176): отзыв о приложении из настроек.
-- Отзыв сохраняется в ca_app_feedback и сразу уходит карточкой на доску Notion «Задачи»
-- в колонку «Отзывы пользователей» (pg_net, токен Notion в Supabase Vault под именем 'notion_token').
-- Ничего существующего не меняет: ни таблиц ca_*, ни функций ca_*_v14 / ca_gate_*.
-- Если токена ещё нет, отзыв просто сохраняется в таблице (notion_status = 'no token'),
-- его можно отправить позже: select ca_app_feedback_resend();

create extension if not exists pg_net with schema extensions;

create table if not exists public.ca_app_feedback (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  role text not null,
  name text not null default '',
  body text not null,
  version text not null default '',
  platform text not null default '',
  uid uuid,
  notion_req bigint,
  notion_status text
);
alter table public.ca_app_feedback enable row level security;
revoke all on public.ca_app_feedback from anon, authenticated;
revoke all on sequence public.ca_app_feedback_id_seq from anon, authenticated;

-- Отправка одной строки в Notion. Внутренняя, снаружи не вызывается.
create or replace function public.ca_app_feedback_push(p_id bigint) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare f record; tok text; title text; req bigint; meta text;
begin
  select * into f from ca_app_feedback where id = p_id;
  if not found then return 'not found'; end if;
  begin
    select decrypted_secret into tok from vault.decrypted_secrets where name = 'notion_token' limit 1;
  exception when others then tok := null; end;
  if tok is null or tok = '' then
    update ca_app_feedback set notion_status = 'no token' where id = p_id; return 'no token';
  end if;
  title := left(regexp_replace(f.body, '\s+', ' ', 'g'), 80);
  if length(f.body) > 80 then title := title || '…'; end if;
  meta := (case f.role when 'coach' then 'Коуч' when 'client' then 'Клиент' when 'psy' then 'Психолог' else f.role end) || ' · ' || coalesce(nullif(f.name, ''), 'без имени') || ' · ' ||
          to_char(f.created_at at time zone 'Europe/Moscow', 'DD.MM.YYYY HH24:MI') || ' МСК · ' || f.version || ' · ' || f.platform;
  select net.http_post(
    url := 'https://api.notion.com/v1/pages',
    headers := jsonb_build_object('Authorization', 'Bearer ' || tok, 'Notion-Version', '2022-06-28', 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'parent', jsonb_build_object('database_id', '42731b6855a58182ac39f3769cdc7ac5'),
      'properties', jsonb_build_object(
        'Задача', jsonb_build_object('title', jsonb_build_array(jsonb_build_object('text', jsonb_build_object('content', 'Отзыв: ' || title)))),
        'Статус', jsonb_build_object('status', jsonb_build_object('name', 'Отзывы пользователей')),
        'Область', jsonb_build_object('multi_select', jsonb_build_array(jsonb_build_object('name', 'Продукт')))),
      'children', jsonb_build_array(
        jsonb_build_object('object', 'block', 'type', 'paragraph', 'paragraph', jsonb_build_object('rich_text', jsonb_build_array(jsonb_build_object('text', jsonb_build_object('content', meta))))),
        jsonb_build_object('object', 'block', 'type', 'quote', 'quote', jsonb_build_object('rich_text', jsonb_build_array(jsonb_build_object('text', jsonb_build_object('content', left(f.body, 1990)))))),
        jsonb_build_object('object', 'block', 'type', 'paragraph', 'paragraph', jsonb_build_object('rich_text', jsonb_build_array(jsonb_build_object('text', jsonb_build_object('content', 'Из приложения, запись №' || f.id || ' в ca_app_feedback.'))))))
    )) into req;
  update ca_app_feedback set notion_req = req, notion_status = 'sent' where id = p_id;
  return 'sent';
exception when others then
  update ca_app_feedback set notion_status = 'error: ' || left(sqlerrm, 200) where id = p_id;
  return 'error';
end $$;
revoke all on function public.ca_app_feedback_push(bigint) from public, anon, authenticated;

-- Вызывается приложением. Можно без входа (приглашённый клиент до регистрации), с ограничением частоты.
create or replace function public.ca_app_feedback(p_role text, p_name text, p_body text, p_version text, p_platform text)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_id bigint; v_uid uuid; b text := btrim(coalesce(p_body, ''));
begin
  if length(b) < 2 then raise exception 'empty'; end if;
  if length(b) > 4000 then raise exception 'too long'; end if;
  begin v_uid := auth.uid(); exception when others then v_uid := null; end;
  if v_uid is not null and (select count(*) from ca_app_feedback where uid = v_uid and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'rate limit'; end if;
  if (select count(*) from ca_app_feedback where created_at > now() - interval '1 hour') >= 100 then raise exception 'rate limit'; end if;
  insert into ca_app_feedback(role, name, body, version, platform, uid)
  values (case when p_role in ('coach', 'client', 'psy') then p_role else 'другое' end, left(coalesce(p_name, ''), 120), b,
          left(coalesce(p_version, ''), 60), left(coalesce(p_platform, ''), 120), v_uid)
  returning id into v_id;
  perform ca_app_feedback_push(v_id);
  return v_id;
end $$;
revoke all on function public.ca_app_feedback(text, text, text, text, text) from public;
grant execute on function public.ca_app_feedback(text, text, text, text, text) to anon, authenticated;

-- Повторная отправка неотправленных (после того, как токен добавлен). Только из SQL-редактора.
create or replace function public.ca_app_feedback_resend() returns int
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  for r in select id from ca_app_feedback where notion_status is distinct from 'sent' order by id loop
    if ca_app_feedback_push(r.id) = 'sent' then n := n + 1; end if;
  end loop;
  return n;
end $$;
revoke all on function public.ca_app_feedback_resend() from public, anon, authenticated;
