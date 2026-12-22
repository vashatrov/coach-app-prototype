-- v21 (COACH-205, 206): клиент сам добавляет большую цель (запрос) и правит цели и задания, в том числе от коуча.
-- Новые поля goal и task: editAt (когда последний раз меняли текст, дедлайн или цель задания; побеждает новее),
-- editBy ('client' / 'coach'), prevT (как было написано у коуча до правки клиента). У goal ещё by ('client' / 'coach'), ставит сервер.
-- Клиент меняет: title, deadline; у задания ещё goal (только своя цель). Сессию задания по-прежнему меняет коуч.
-- Записи без editAt (приложение v69 и старше, iOS) работают как раньше: клиент чужое не меняет, запись коуча принимается.
-- Меняются только обёртки ca_put и ca_client_put (из v19), новые закрытые функции ca_day, ca_edit_coach, ca_edit_client.
-- Тела *_v14 не трогаем, данные не переписываем.

create or replace function public.ca_day(v jsonb) returns jsonb
language sql immutable as $$
  select case when v #>> '{}' ~ '^\d{4}-\d{2}-\d{2}$' then v else 'null'::jsonb end $$;

-- what the coach sends (n) over what is stored (o, null for a new item)
create or replace function public.ca_edit_coach(p_kind text, n jsonb, o jsonb) returns jsonb
language plpgsql stable set search_path = public as $$
declare keep jsonb;
begin
  if p_kind = 'goal' then n := n || jsonb_build_object('by', case when o->>'by' = 'client' then 'client' else 'coach' end); end if;
  if o is null then return n - 'editBy' - 'prevT'; end if;
  keep := jsonb_build_object('editAt', o->'editAt', 'editBy', o->'editBy', 'prevT', o->'prevT');
  if n ? 'editAt' and ca_ts(n->'editAt') < ca_ts(o->'editAt') then
    return n || keep || jsonb_build_object('title', o->'title', 'deadline', o->'deadline')
      || case when p_kind = 'task' then jsonb_build_object('goal', o->'goal') else '{}'::jsonb end;
  end if;
  if ca_ts(n->'editAt') > ca_ts(o->'editAt') then return n || '{"editBy": "coach", "prevT": null}'::jsonb; end if;
  -- no newer stamp; an old app may still have changed the text
  if not (n ? 'editAt') and n->>'title' is distinct from o->>'title' and o->>'editBy' = 'client' and not (p_kind = 'task' and o->>'by' = 'client') then
    return n || keep || '{"editBy": "coach", "prevT": null}'::jsonb; end if;
  return n || keep;
end $$;

-- fields a newer edit of the client (n) changes in the stored item (o)
create or replace function public.ca_edit_client(p_kind text, n jsonb, o jsonb) returns jsonb
language plpgsql stable set search_path = public as $$
declare ti text := left(btrim(coalesce(n->>'title', '')), case when p_kind = 'goal' then 200 else 300 end); own boolean := coalesce(o->>'by', '') = 'client';
begin
  if ti = '' then ti := o->>'title'; end if;
  return jsonb_build_object('title', ti, 'editAt', n->'editAt', 'editBy', 'client',
      'prevT', case when own then null
                    when o->>'editBy' = 'client' and coalesce(o->>'prevT', '') <> '' then nullif(o->>'prevT', ti)
                    when ti is distinct from o->>'title' then o->>'title' end)
    || case when n ? 'deadline' then jsonb_build_object('deadline', ca_day(n->'deadline')) else '{}'::jsonb end
    || case when p_kind = 'task' and n ? 'goal' then jsonb_build_object('goal', n->'goal') else '{}'::jsonb end;
end $$;

create or replace function public.ca_put(p_code text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare t timestamptz := now(); ck text; cd jsonb; r timestamptz;
begin perform ca_gate_space(p_code);
  select i.kind, i.data into ck, cd from ca_items i where i.space_code = p_code and i.id = p_id for update;
  if p_kind = 'obs' or ck = 'obs' then raise exception 'not allowed'; end if;
  if p_kind <> 'doc' and coalesce(ck, '') <> 'doc' then
    if p_kind in ('goal', 'task') then p_data := ca_edit_coach(p_kind, p_data, case when ck = p_kind then cd end); end if; -- v21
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

create or replace function public.ca_client_put(p_ccode text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare l record; ck text; ccid text; cdb text; cd jsonb; r timestamptz; t timestamptz := now(); dday text; fe int;
begin perform ca_gate_link(p_ccode);
  select space_code, client_id into l from ca_links where ccode = p_ccode;
  if l is null then raise exception 'no such invite'; end if;
  select i.kind, i.data->>'cid', i.data->>'delBy', i.data into ck, ccid, cdb, cd from ca_items i
    where i.space_code = l.space_code and i.id = p_id for update;
  -- v19: a task the coach deleted is out of the client's reach; the write is ignored quietly (an old tab may still send it)
  if ck = 'task' and cdb = 'coach' then return t; end if;
  if p_kind in ('goal', 'task') and (ck is null or (ck = p_kind and ccid = l.client_id)) then
    -- v21: the client adds a goal; everything else about it (marks, status, archive) goes through ca_client_put_v14 below
    if p_kind = 'goal' and ck is null then
      if btrim(coalesce(p_data->>'title', '')) = '' then raise exception 'empty title'; end if;
      insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'goal',
        jsonb_build_object('cid', l.client_id, 'title', left(btrim(p_data->>'title'), 200), 'status', 'active',
          'deadline', ca_day(p_data->'deadline'), 'marks', '[]'::jsonb, 'by', 'client', 'editAt', coalesce(p_data->'editAt', 'null'::jsonb),
          'ord', case when jsonb_typeof(p_data->'ord') = 'number' then p_data->'ord' else '0'::jsonb end), t)
      on conflict (space_code, id) do nothing;
    end if;
    -- an edit older than the stored one: keep the stored text, deadline and goal, take the rest (tick, comment, steps)
    if cd is not null and p_data ? 'editAt' and ca_ts(p_data->'editAt') < ca_ts(cd->'editAt') then
      p_data := (p_data - 'deadline' - 'goal') || jsonb_build_object('title', cd->'title', 'goal', cd->'goal', 'deadline', cd->'deadline');
    end if;
    r := ca_client_put_v14(p_ccode, p_id, p_kind, p_data);
    if cd is not null and ca_ts(p_data->'editAt') > ca_ts(cd->'editAt') then
      update ca_items set data = data || ca_edit_client(p_kind, p_data, cd) where space_code = l.space_code and id = p_id;
    end if;
    return r;
  end if;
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

do $$
declare f text; r text;
begin
  foreach f in array array['ca_day(jsonb)','ca_edit_coach(text,jsonb,jsonb)','ca_edit_client(text,jsonb,jsonb)'] loop
    execute format('revoke execute on function public.%s from public', f);
    foreach r in array array['anon','authenticated'] loop
      if exists (select 1 from pg_roles where rolname = r) then execute format('revoke execute on function public.%s from %I', f, r); end if;
    end loop;
  end loop;
end $$;

grant execute on function public.ca_put(text, text, text, jsonb), public.ca_client_put(text, text, text, jsonb) to anon, authenticated;
