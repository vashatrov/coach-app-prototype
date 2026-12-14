-- v15 (package 20 «Вход и доступ», COACH-175):
-- Вход по почте и паролю через Supabase Auth. Кабинет коуча и приглашение клиента можно «закрепить»
-- за аккаунтом (owner = auth.uid()). После этого код кабинета или ссылка-приглашение сами по себе
-- ничего не открывают: нужен вход в этот аккаунт. Незакреплённые коды работают как раньше.
-- Коуч не может закрепить за собой приглашение своего клиента, поэтому не может войти как клиент.
-- Устройство: прежние функции переименованы в *_v14 (закрыты для вызова снаружи), под старыми
-- именами стоят обёртки с проверкой. Следующие схемы меняют тело в *_v14 или пишут новые обёртки.
-- Новые функции: ca_claim_space, ca_claim_link, ca_me. Совместима с приложением v24 (незакреплённые коды).

alter table ca_spaces add column if not exists owner uuid;
alter table ca_links add column if not exists owner uuid;
create index if not exists ca_spaces_owner on ca_spaces(owner);
create index if not exists ca_links_owner on ca_links(owner);

do $$
declare f text;
begin
  foreach f in array array['ca_get(text)','ca_put(text,text,text,jsonb)','ca_del(text,text)','ca_img(text,text)',
    'ca_invite(text,text,text)','ca_links_list(text)','ca_client_get(text)','ca_client_put(text,text,text,jsonb)',
    'ca_client_del(text,text)','ca_client_img(text,text)'] loop
    if to_regprocedure('public.'||replace(f,'(','_v14(')) is null then
      execute format('alter function public.%s rename to %s', f, split_part(f,'(',1)||'_v14');
    end if;
    execute format('revoke execute on function public.%s from public', replace(f,'(','_v14('));
    if exists (select 1 from pg_roles where rolname='anon') then
      execute format('revoke execute on function public.%s from anon', replace(f,'(','_v14('));
    end if;
    if exists (select 1 from pg_roles where rolname='authenticated') then
      execute format('revoke execute on function public.%s from authenticated', replace(f,'(','_v14('));
    end if;
  end loop;
end $$;

create or replace function public.ca_gate_space(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  select owner into o from ca_spaces where code = p_code;
  if o is not null and o is distinct from auth.uid() then raise exception 'login required'; end if;
end $$;

create or replace function public.ca_gate_link(p_ccode text) returns void
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  select owner into o from ca_links where ccode = p_ccode;
  if o is not null and o is distinct from auth.uid() then raise exception 'login required'; end if;
end $$;

-- coach side
create or replace function public.ca_get(p_code text)
returns table(id text, kind text, data jsonb, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_space(p_code); return query select * from ca_get_v14(p_code); end $$;

create or replace function public.ca_put(p_code text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_space(p_code); return ca_put_v14(p_code, p_id, p_kind, p_data); end $$;

create or replace function public.ca_del(p_code text, p_id text) returns boolean
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_space(p_code); return ca_del_v14(p_code, p_id); end $$;

create or replace function public.ca_img(p_code text, p_id text) returns text
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_space(p_code); return ca_img_v14(p_code, p_id); end $$;

create or replace function public.ca_invite(p_code text, p_client_id text, p_new text) returns text
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_space(p_code); return ca_invite_v14(p_code, p_client_id, p_new); end $$;

-- ccode stays visible to the coach (realtime channel name), but a claimed link opens only for its owner
create or replace function public.ca_links_list(p_code text)
returns table(client_id text, ccode text)
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_space(p_code); return query select * from ca_links_list_v14(p_code); end $$;

-- client side
create or replace function public.ca_client_get(p_ccode text)
returns table(id text, kind text, data jsonb, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_link(p_ccode); return query select * from ca_client_get_v14(p_ccode); end $$;

create or replace function public.ca_client_put(p_ccode text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_link(p_ccode); return ca_client_put_v14(p_ccode, p_id, p_kind, p_data); end $$;

create or replace function public.ca_client_del(p_ccode text, p_id text) returns boolean
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_link(p_ccode); return ca_client_del_v14(p_ccode, p_id); end $$;

create or replace function public.ca_client_img(p_ccode text, p_id text) returns text
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_link(p_ccode); return ca_client_img_v14(p_ccode, p_id); end $$;

-- claim: bind a cabinet / an invite to the signed-in account (idempotent for the same owner)
create or replace function public.ca_claim_space(p_code text) returns boolean
language plpgsql security definer set search_path = public as $$
declare o uuid; u uuid := auth.uid();
begin
  if u is null then raise exception 'login required'; end if;
  select owner into o from ca_spaces where code = p_code;
  if not found then raise exception 'no such space'; end if;
  if o is not null and o <> u then raise exception 'taken'; end if;
  if exists (select 1 from ca_links where space_code = p_code and owner = u) then raise exception 'own client'; end if;
  update ca_spaces set owner = u where code = p_code;
  return true;
end $$;

create or replace function public.ca_claim_link(p_ccode text) returns boolean
language plpgsql security definer set search_path = public as $$
declare l record; u uuid := auth.uid();
begin
  if u is null then raise exception 'login required'; end if;
  select s.owner as sowner, k.owner as lowner into l from ca_links k join ca_spaces s on s.code = k.space_code where k.ccode = p_ccode;
  if not found then raise exception 'no such link'; end if;
  if l.lowner is not null and l.lowner <> u then raise exception 'taken'; end if;
  if l.sowner = u then raise exception 'own client'; end if;
  update ca_links set owner = u where ccode = p_ccode;
  return true;
end $$;

-- what the signed-in account may open (for sign-in on a new device)
create or replace function public.ca_me()
returns table(role text, code text, cid text, name text, coach_name text)
language sql security definer set search_path = public as $$
  select 'coach', s.code, null::text,
    (select i.data->>'coachName' from ca_items i where i.space_code = s.code and i.kind = 'profile' limit 1), null::text
  from ca_spaces s where auth.uid() is not null and s.owner = auth.uid()
  union all
  select 'client', l.ccode, l.client_id,
    (select i.data->>'name' from ca_items i where i.space_code = l.space_code and i.kind = 'client' and i.id = l.client_id),
    (select i.data->>'coachName' from ca_items i where i.space_code = l.space_code and i.kind = 'profile' limit 1)
  from ca_links l where auth.uid() is not null and l.owner = auth.uid()
$$;

revoke execute on function public.ca_gate_space(text) from public;
revoke execute on function public.ca_gate_link(text) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname='anon') then
    revoke execute on function public.ca_gate_space(text) from anon;
    revoke execute on function public.ca_gate_link(text) from anon;
  end if;
  if exists (select 1 from pg_roles where rolname='authenticated') then
    revoke execute on function public.ca_gate_space(text) from authenticated;
    revoke execute on function public.ca_gate_link(text) from authenticated;
  end if;
end $$;
