-- Schema v24: отзывы о приложении сами попадают на Google Диск Вовы.
-- Забирает их скрипт в его Google (google/otzyvy.gs) раз в 5 минут. Публичного адреса приёма нет: скрипт сам приходит сюда с ключом.
-- Только добавляет: два столбца, закрытую таблицу с отпечатком ключа и четыре функции.
-- Отзывы остаются в базе, функции v20 и v22 и перенос в Notion (notion_page, moved_at) не меняются.

alter table public.ca_app_feedback add column if not exists drive_url text;
alter table public.ca_app_feedback add column if not exists drive_at timestamptz;
-- проверочная запись от 19.12, не отзыв
update public.ca_app_feedback set drive_at = now() where notion_page = 'test (not moved)' and drive_at is null;

-- Сам ключ в базе не лежит, только его sha256. Задать или сменить (из SQL-редактора):
--   delete from ca_fb_key; insert into ca_fb_key(hash) values ('<sha256 ключа, hex>');
create table if not exists public.ca_fb_key (hash text primary key check (hash ~ '^[0-9a-f]{64}$'));
alter table public.ca_fb_key enable row level security;
revoke all on public.ca_fb_key from public, anon, authenticated;

create or replace function public.ca_fb_gate(p_key text)
returns void language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from ca_fb_key where hash = encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex')) then
    raise exception 'no access'; end if;
end $$;

-- Что ещё не на Диске, старые первыми. Звук отдельно: он большой.
create or replace function public.ca_fb_new(p_key text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform ca_fb_gate(p_key);
  return (select coalesce(jsonb_agg(to_jsonb(t) order by t.id), '[]'::jsonb) from (
    select id, created_at, role, name, body, version, platform, sec, audio is not null as voice
    from ca_app_feedback where drive_at is null order by id limit 30) t);
end $$;

create or replace function public.ca_fb_sound(p_key text, p_id bigint)
returns text language plpgsql stable security definer set search_path = public as $$
begin
  perform ca_fb_gate(p_key);
  return (select audio from ca_app_feedback where id = p_id);
end $$;

-- Скрипт сохранил отзыв: больше его не отдаём.
create or replace function public.ca_fb_done(p_key text, p_id bigint, p_url text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform ca_fb_gate(p_key);
  update ca_app_feedback set drive_at = now(), drive_url = nullif(left(coalesce(p_url, ''), 500), '') where id = p_id and drive_at is null;
end $$;

revoke all on function public.ca_fb_gate(text), public.ca_fb_new(text), public.ca_fb_sound(text, bigint), public.ca_fb_done(text, bigint, text) from public, anon, authenticated;
grant execute on function public.ca_fb_new(text), public.ca_fb_sound(text, bigint), public.ca_fb_done(text, bigint, text) to anon;
