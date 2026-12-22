-- Schema v22 (пакет 24, COACH-165): отзыв о приложении голосом.
-- Запись (до 3 минут) хранится в той же таблице ca_app_feedback, рядом с текстом. Расшифровки нет.
-- На доску Notion попадает карточка со ссылкой «Прослушать»: в ссылке случайный ключ token, без него запись не получить.
-- Только добавляет: три столбца и две функции. Таблицы ca_*, функция ca_app_feedback() из v20 и сохранённые отзывы не меняются.

alter table public.ca_app_feedback add column if not exists audio text;
alter table public.ca_app_feedback add column if not exists sec int;
alter table public.ca_app_feedback add column if not exists token uuid;
create unique index if not exists ca_app_feedback_token on public.ca_app_feedback(token) where token is not null;

-- Отправка из приложения. Только после входа в аккаунт (запись занимает место), с ограничением частоты и общего объёма.
create or replace function public.ca_app_feedback_voice(p_role text, p_name text, p_body text, p_version text, p_platform text, p_audio text, p_sec int)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_id bigint; v_uid uuid := auth.uid(); b text := btrim(coalesce(p_body, ''));
begin
  if v_uid is null then raise exception 'sign in first'; end if;
  if length(b) > 4000 then raise exception 'too long'; end if;
  if octet_length(coalesce(p_audio, '')) > 4000000 then raise exception 'audio too large'; end if;
  if coalesce(p_audio, '') !~ '^data:audio/(mp4|webm|ogg|mpeg|aac|wav);base64,[A-Za-z0-9+/]{100}' then raise exception 'bad audio'; end if;
  if p_sec is null or p_sec < 1 or p_sec > 185 then raise exception 'bad length'; end if;
  if (select count(*) from ca_app_feedback where uid = v_uid and created_at > now() - interval '10 minutes') >= 5 then raise exception 'rate limit'; end if;
  if (select count(*) from ca_app_feedback where audio is not null and created_at > now() - interval '1 hour') >= 20 then raise exception 'rate limit'; end if;
  if (select coalesce(sum(octet_length(audio)), 0) from ca_app_feedback) > 100000000 then raise exception 'storage full'; end if;
  insert into ca_app_feedback(role, name, body, version, platform, uid, audio, sec, token)
  values (case when p_role in ('coach', 'client', 'psy') then p_role else 'другое' end, left(coalesce(p_name, ''), 120), b,
          left(coalesce(p_version, ''), 60), left(coalesce(p_platform, ''), 120), v_uid, p_audio, p_sec, gen_random_uuid())
  returning id into v_id;
  return v_id;
end $$;
revoke all on function public.ca_app_feedback_voice(text, text, text, text, text, text, int) from public;
do $$ begin execute 'revoke all on function public.ca_app_feedback_voice(text, text, text, text, text, text, int) from anon'; exception when undefined_object then null; end $$;
grant execute on function public.ca_app_feedback_voice(text, text, text, text, text, text, int) to authenticated;

-- Прослушать по ссылке из карточки Notion. Имени автора не отдаёт: оно есть в самой карточке.
create or replace function public.ca_app_feedback_audio(p_token uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', id, 'at', created_at, 'role', role, 'sec', sec, 'body', body, 'audio', audio)
  from ca_app_feedback where p_token is not null and token = p_token and audio is not null $$;
revoke all on function public.ca_app_feedback_audio(uuid) from public;
grant execute on function public.ca_app_feedback_audio(uuid) to anon, authenticated;

-- Удалить только звук, оставив отзыв (из SQL-редактора): update ca_app_feedback set audio = null, token = null where id = <id>;
