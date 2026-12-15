-- v17 (П-4 «Дневник самонаблюдения», COACH-198):
-- Новый вид записи 'obs' в ca_items: запись самонаблюдения клиента психолога. id = 'ob-<client_id>-<буквы/цифры>',
-- поля cid, day (ГГГГ-ММ-ДД), sit, th, feel, body, act (текст до 2000), fe (0–10 или null), shared, at.
-- Пишет и удаляет только сам клиент (ca_client_put / ca_client_del). Специалист через ca_get видит только записи
-- с shared = true и менять их не может.
-- Меняются только обёртки (ca_get, ca_put из v16, ca_client_get из v16, ca_client_put, ca_client_del из v15);
-- ветки 'doc' из v16 сохранены, тела *_v14 не трогаем. Совместима с приложением v60 и старше (там 'obs' нет).

create or replace function public.ca_get(p_code text)
returns table(id text, kind text, data jsonb, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_space(p_code);
  return query select g.id, g.kind, case when g.kind = 'doc' then g.data - 'data' else g.data end, g.updated_at
    from ca_get_v14(p_code) g
    where g.kind <> 'obs' or coalesce(g.data->>'shared', '') = 'true';
end $$;

create or replace function public.ca_put(p_code text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare t timestamptz := now(); ck text; cd jsonb;
begin perform ca_gate_space(p_code);
  select i.kind, i.data into ck, cd from ca_items i where i.space_code = p_code and i.id = p_id;
  if p_kind = 'obs' or ck = 'obs' then raise exception 'not allowed'; end if;
  if p_kind <> 'doc' and coalesce(ck, '') <> 'doc' then return ca_put_v14(p_code, p_id, p_kind, p_data); end if;
  if p_kind <> 'doc' or (ck is not null and ck <> 'doc') then raise exception 'not allowed'; end if;
  if not exists (select 1 from ca_spaces where code = p_code) then raise exception 'no such space'; end if;
  if octet_length(p_data::text) > 3000000 then raise exception 'item too large'; end if;
  if p_data ? 'data' then
    if coalesce(p_data->>'data', '') !~ '^data:(image/(jpeg|png|webp|gif)|application/pdf);base64,' then raise exception 'bad file'; end if;
  elsif cd is null or not (cd ? 'data') then raise exception 'no file';
  else p_data := p_data || jsonb_build_object('data', cd->'data');
  end if;
  insert into ca_items(space_code, id, kind, data, updated_at) values (p_code, p_id, 'doc', p_data, t)
  on conflict (space_code, id) do update set data = excluded.data, updated_at = t;
  return t;
end $$;

create or replace function public.ca_client_get(p_ccode text)
returns table(id text, kind text, data jsonb, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_link(p_ccode);
  return query select * from ca_client_get_v14(p_ccode)
  union all
  select i.id, i.kind, i.data - 'data', i.updated_at from ca_items i join ca_links l on i.space_code = l.space_code
    where l.ccode = p_ccode and i.kind = 'doc' and coalesce(i.data->>'share', '') = 'true'
  union all
  select i.id, i.kind, i.data, i.updated_at from ca_items i join ca_links l on i.space_code = l.space_code
    where l.ccode = p_ccode and i.kind = 'obs' and i.data->>'cid' = l.client_id;
end $$;

create or replace function public.ca_client_put(p_ccode text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare l record; ck text; ccid text; t timestamptz := now(); dday text; fe int;
begin perform ca_gate_link(p_ccode);
  select space_code, client_id into l from ca_links where ccode = p_ccode;
  if l is null then raise exception 'no such invite'; end if;
  select i.kind, i.data->>'cid' into ck, ccid from ca_items i where i.space_code = l.space_code and i.id = p_id;
  if p_kind <> 'obs' and coalesce(ck, '') <> 'obs' then return ca_client_put_v14(p_ccode, p_id, p_kind, p_data); end if;
  if p_kind <> 'obs' or (ck is not null and (ck <> 'obs' or ccid is distinct from l.client_id)) then raise exception 'not allowed'; end if;
  if left(p_id, length(l.client_id) + 4) <> 'ob-' || l.client_id || '-'
     or substr(p_id, length(l.client_id) + 5) !~ '^[A-Za-z0-9]{4,40}$' then raise exception 'not allowed'; end if;
  if octet_length(p_data::text) > 20000 then raise exception 'item too large'; end if;
  dday := p_data->>'day';
  if dday !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'bad day'; end if;
  fe := case when p_data->>'fe' ~ '^(10|[0-9])$' then (p_data->>'fe')::int end;
  insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'obs',
    jsonb_build_object('cid', l.client_id, 'day', dday,
      'sit', left(coalesce(p_data->>'sit', ''), 2000), 'th', left(coalesce(p_data->>'th', ''), 2000),
      'feel', left(coalesce(p_data->>'feel', ''), 2000), 'body', left(coalesce(p_data->>'body', ''), 2000),
      'act', left(coalesce(p_data->>'act', ''), 2000), 'fe', fe,
      'shared', coalesce(p_data->>'shared', 'false') = 'true', 'at', t), t)
  on conflict (space_code, id) do update set data = excluded.data, updated_at = t;
  return t;
end $$;

create or replace function public.ca_client_del(p_ccode text, p_id text) returns boolean
language plpgsql security definer set search_path = public as $$
declare l record;
begin perform ca_gate_link(p_ccode);
  select space_code, client_id into l from ca_links where ccode = p_ccode;
  if l is not null and p_id like 'ob-%' then
    delete from ca_items where space_code = l.space_code and id = p_id and kind = 'obs' and data->>'cid' = l.client_id;
    return found;
  end if;
  return ca_client_del_v14(p_ccode, p_id);
end $$;

grant execute on function public.ca_get(text), public.ca_put(text, text, text, jsonb), public.ca_client_get(text),
  public.ca_client_put(text, text, text, jsonb), public.ca_client_del(text, text) to anon, authenticated;
