-- Schema v20 (пакет 22, COACH-176): отзыв о приложении из настроек.
-- Отзыв сохраняется в ca_app_feedback. На доску Notion «Задачи» (статус «Отзывы пользователей») его переносит
-- Claude раз в день (решение Вовы 19.12: без ключа Notion на сервере). После переноса notion_page = адрес карточки.
-- Ничего существующего не меняет: ни таблиц ca_*, ни функций ca_*_v14 / ca_gate_*.

create table if not exists public.ca_app_feedback (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  role text not null,
  name text not null default '',
  body text not null,
  version text not null default '',
  platform text not null default '',
  uid uuid,
  notion_page text,
  moved_at timestamptz
);
alter table public.ca_app_feedback enable row level security;
revoke all on public.ca_app_feedback from anon, authenticated;
revoke all on sequence public.ca_app_feedback_id_seq from anon, authenticated;

-- Вызывается приложением. Можно без входа, с ограничением частоты.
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
  return v_id;
end $$;
revoke all on function public.ca_app_feedback(text, text, text, text, text) from public;
grant execute on function public.ca_app_feedback(text, text, text, text, text) to anon, authenticated;

-- Для переноса (только из SQL-редактора):
--   select id, created_at, role, name, body, version, platform from ca_app_feedback where notion_page is null order by id;
--   update ca_app_feedback set notion_page = '<адрес карточки>', moved_at = now() where id = <id>;
