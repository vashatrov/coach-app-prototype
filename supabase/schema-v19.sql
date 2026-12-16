-- v19 (коуч удаляет задания клиента):
-- Коуч может убрать в «Недавно удалённые» и задание, которое клиент поставил себе сам (by = 'client').
-- Такое задание получает deleted (время сервера) и delBy = 'coach'. Клиент его больше не видит и изменить не может.
-- Коуч может вернуть его (deleted = null) в течение 30 дней, потом приложение коуча удаляет его насовсем (ca_del).
-- Удаление, сделанное самим клиентом (delBy пусто), коуч не отменяет, как и раньше.
-- Меняются только обёртки ca_put, ca_client_get, ca_client_put, ca_client_del (из v17); ветки 'doc' и 'obs' сохранены,
-- тела *_v14 не трогаем. Совместима с приложением v63 и старше (они delBy не пишут).

create or replace function public.ca_put(p_code text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare t timestamptz := now(); ck text; cd jsonb; r timestamptz;
begin perform ca_gate_space(p_code);
  select i.kind, i.data into ck, cd from ca_items i where i.space_code = p_code and i.id = p_id;
  if p_kind = 'obs' or ck = 'obs' then raise exception 'not allowed'; end if;
  if p_kind <> 'doc' and coalesce(ck, '') <> 'doc' then
    r := ca_put_v14(p_code, p_id, p_kind, p_data);
    -- v19: the coach deletes / restores a task the client set for themself
    if p_kind = 'task' and ck = 'task' and cd->>'by' = 'client' then
      if coalesce(p_data->>'deleted', '') <> '' and coalesce(cd->>'deleted', '') = '' then
        update ca_items set data = data || jsonb_build_object('deleted', to_jsonb(t), 'delBy', 'coach')
          where space_code = p_code and id = p_id;
      elsif coalesce(p_data->>'deleted', '') = '' and cd->>'delBy' = 'coach' then
        update ca_items set data = (data - 'delBy') || '{"deleted": null}'::jsonb
          where space_code = p_code and id = p_id;
      end if;
    end if;
    return r;
  end if;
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
  return query select g.* from ca_client_get_v14(p_ccode) g
    where not (g.kind = 'task' and coalesce(g.data->>'delBy', '') = 'coach')
  union all
  select i.id, i.kind, i.data - 'data', i.updated_at from ca_items i join ca_links l on i.space_code = l.space_code
    where l.ccode = p_ccode and i.kind = 'doc' and coalesce(i.data->>'share', '') = 'true'
  union all
  select i.id, i.kind, i.data, i.updated_at from ca_items i join ca_links l on i.space_code = l.space_code
    where l.ccode = p_ccode and i.kind = 'obs' and i.data->>'cid' = l.client_id;
end $$;

create or replace function public.ca_client_put(p_ccode text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare l record; ck text; ccid text; cdb text; t timestamptz := now(); dday text; fe int;
begin perform ca_gate_link(p_ccode);
  select space_code, client_id into l from ca_links where ccode = p_ccode;
  if l is null then raise exception 'no such invite'; end if;
  select i.kind, i.data->>'cid', i.data->>'delBy' into ck, ccid, cdb from ca_items i where i.space_code = l.space_code and i.id = p_id;
  -- v19: a task the coach deleted is out of the client's reach; the write is ignored quietly (an old tab may still send it)
  if ck = 'task' and cdb = 'coach' then return t; end if;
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
  -- v19: a task the coach deleted stays in the coach's «Недавно удалённые»
  if l is not null and exists (select 1 from ca_items i where i.space_code = l.space_code and i.id = p_id
      and i.kind = 'task' and i.data->>'delBy' = 'coach') then return false; end if;
  return ca_client_del_v14(p_ccode, p_id);
end $$;

grant execute on function public.ca_put(text, text, text, jsonb), public.ca_client_get(text),
  public.ca_client_put(text, text, text, jsonb), public.ca_client_del(text, text) to anon, authenticated;
