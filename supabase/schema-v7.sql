-- v7 (package 4 "Шлифовка"):
-- 1. Deleted tasks go to "Recently deleted" instead of disappearing: task.deleted = time of deletion (null = active).
--    The client sets it on own tasks; the coach on coach tasks. A coach write never touches 'deleted' of a client's own task.
--    The client does not receive coach tasks the coach deleted.
-- 2. Client's free notes have a title: pnote.title (coach notes are stored as sent, so no change is needed for them).
-- Changed functions: ca_put, ca_client_get, ca_client_put. Compatible with app v7.

create or replace function public.ca_put(p_code text, p_id text, p_kind text, p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare t timestamptz := now(); ck text; cd jsonb;
begin
  if not exists (select 1 from ca_spaces where code = p_code) then raise exception 'no such space'; end if;
  if octet_length(p_data::text) > 20000 then raise exception 'item too large'; end if;
  select i.kind, i.data into ck, cd from ca_items i where i.space_code = p_code and i.id = p_id;

  if p_kind = 'pnote' or ck = 'pnote' then raise exception 'not allowed'; end if;
  if p_kind = 'csnote' or ck = 'csnote' then
    if ck is distinct from 'csnote' or p_kind <> 'csnote' or cd->>'sentAt' is null then raise exception 'not allowed'; end if;
    update ca_items set data = cd || jsonb_build_object('rx',
        case when jsonb_typeof(p_data->'rx') = 'array' then p_data->'rx' else '[]'::jsonb end), updated_at = t
      where space_code = p_code and id = p_id;
    return t;
  end if;

  insert into ca_items(space_code, id, kind, data, updated_at)
    values (p_code, p_id, p_kind, case when p_kind = 'snote' then p_data || '{"rx":[]}'::jsonb else p_data end, t)
  on conflict (space_code, id) do update set kind = excluded.kind, updated_at = t, data =
    case
      when excluded.kind = 'session' and ca_items.kind = 'session' then
        excluded.data || jsonb_strip_nulls(jsonb_build_object('comment', ca_items.data->'comment'))
      when excluded.kind = 'task' and ca_items.kind = 'task' then
        excluded.data || jsonb_strip_nulls(jsonb_build_object('comment', ca_items.data->'comment', 'done', ca_items.data->'done'))
          || case when ca_items.data->>'by' = 'client'
               then jsonb_strip_nulls(jsonb_build_object('title', ca_items.data->'title', 'by', 'client'))
                 || jsonb_build_object('deleted', coalesce(ca_items.data->'deleted', 'null'::jsonb))
               else '{}'::jsonb end
      when excluded.kind = 'snote' and ca_items.kind = 'snote' then
        excluded.data || jsonb_build_object('rx',
          case when excluded.data->>'sentAt' is null then '[]'::jsonb else coalesce(ca_items.data->'rx', '[]'::jsonb) end)
      else excluded.data
    end;
  return t;
end $$;

create or replace function public.ca_client_get(p_ccode text)
returns table(id text, kind text, data jsonb, updated_at timestamptz)
language sql security definer set search_path = public as $$
  with l as (select space_code, client_id from ca_links where ccode = p_ccode)
  select i.id, i.kind,
    case when i.kind = 'session' and i.data->>'cid' is distinct from l.client_id
           then jsonb_build_object('date', i.data->'date', 'dur', i.data->'dur', 'status', i.data->'status')
         when i.kind = 'snote' then i.data - 'draft'
         else i.data end,
    i.updated_at
  from ca_items i join l on i.space_code = l.space_code
  where i.kind in ('profile', 'day')
     or (i.kind = 'client' and i.id = l.client_id)
     or (i.kind in ('goal', 'intake', 'pnote', 'csnote') and i.data->>'cid' = l.client_id)
     or (i.kind = 'task' and i.data->>'cid' = l.client_id and (i.data->>'by' = 'client' or i.data->>'deleted' is null))
     or (i.kind = 'snote' and i.data->>'cid' = l.client_id and i.data->>'sentAt' is not null)
     or (i.kind = 'session')
  order by i.updated_at;
$$;

create or replace function public.ca_client_put(p_ccode text, p_id text, p_kind text, p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare l record; cur record; t timestamptz := now(); late boolean; cmt jsonb; sid text; sent boolean; rx jsonb;
begin
  select space_code, client_id into l from ca_links where ccode = p_ccode;
  if l is null then raise exception 'no such invite'; end if;
  if octet_length(p_data::text) > 20000 then raise exception 'item too large'; end if;
  select kind, data into cur from ca_items where space_code = l.space_code and id = p_id;
  cmt := to_jsonb(left(coalesce(p_data->>'comment', ''), 500));
  rx := case when jsonb_typeof(p_data->'rx') = 'array' then p_data->'rx' else '[]'::jsonb end;

  if p_kind = 'session' then
    if cur is null then
      insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'session',
        jsonb_build_object('cid', l.client_id, 'date', p_data->'date', 'dur', p_data->'dur', 'status', 'pending',
          'wait', 'coach', 'by', 'client', 'comment', cmt), t);
      return t;
    end if;
    if cur.kind <> 'session' or cur.data->>'cid' is distinct from l.client_id then raise exception 'not allowed'; end if;
    if cur.data->>'status' not in ('pending', 'confirmed') then raise exception 'session is closed'; end if;

    if cur.data->>'status' = 'pending' and cur.data->>'wait' = 'client'
       and p_data->>'status' in ('confirmed', 'declined') and p_data->>'date' is not distinct from cur.data->>'date' then
      update ca_items set data = cur.data || jsonb_build_object('status', p_data->>'status', 'answeredAt', t)
        || case when p_data->>'status' = 'declined' then jsonb_build_object('declinedBy', 'client') else '{}'::jsonb end,
        updated_at = t
        where space_code = l.space_code and id = p_id;
      return t;
    end if;

    late := cur.data->>'status' = 'confirmed' and (cur.data->>'date')::timestamptz - t < interval '24 hours';
    if p_data->>'status' = 'cancelled' then
      update ca_items set data = cur.data || jsonb_build_object('status', 'cancelled', 'late', late, 'was', cur.data->>'status', 'changedAt', t), updated_at = t
        where space_code = l.space_code and id = p_id;
    elsif p_data->>'date' is distinct from cur.data->>'date' or p_data->>'dur' is distinct from cur.data->>'dur' then
      update ca_items set data = cur.data || jsonb_build_object('date', p_data->'date', 'dur', p_data->'dur', 'status', 'pending',
        'wait', 'coach', 'late', late, 'movedFrom', cur.data->'date', 'changedAt', t, 'comment', cmt), updated_at = t
        where space_code = l.space_code and id = p_id;
    elsif cur.data->>'status' = 'pending' and coalesce(cur.data->>'wait', 'coach') = 'coach' then
      update ca_items set data = cur.data || jsonb_build_object('comment', cmt), updated_at = t
        where space_code = l.space_code and id = p_id;
    end if;
    return t;
  end if;

  if p_kind = 'intake' then
    if p_id <> 'in-' || l.client_id then raise exception 'not allowed'; end if;
    insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'intake',
      jsonb_build_object('cid', l.client_id, 'answers', p_data->'answers', 'sent', p_data->'sent'), t)
    on conflict (space_code, id) do update set data = excluded.data, updated_at = t;
    return t;
  end if;

  if p_kind = 'task' then
    if cur is null then
      insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'task',
        jsonb_build_object('cid', l.client_id, 'title', left(coalesce(p_data->>'title', ''), 300),
          'done', coalesce(p_data->'done', 'false'::jsonb), 'comment', coalesce(p_data->'comment', '""'::jsonb),
          'ord', coalesce(p_data->'ord', '0'::jsonb), 'by', 'client'), t);
      return t;
    end if;
    if cur.kind <> 'task' or cur.data->>'cid' is distinct from l.client_id then raise exception 'not allowed'; end if;
    if cur.data->>'by' = 'client' then
      update ca_items set data = cur.data || jsonb_build_object('title', left(coalesce(p_data->>'title', cur.data->>'title'), 300),
        'done', p_data->'done', 'comment', p_data->'comment', 'deleted', coalesce(p_data->'deleted', 'null'::jsonb)), updated_at = t
        where space_code = l.space_code and id = p_id;
    else
      update ca_items set data = cur.data || jsonb_build_object('done', p_data->'done', 'comment', p_data->'comment'), updated_at = t
        where space_code = l.space_code and id = p_id;
    end if;
    return t;
  end if;

  if p_kind = 'pnote' then
    sid := p_data->>'sid';
    if sid is not null and not exists (select 1 from ca_items s where s.space_code = l.space_code and s.id = sid
        and s.kind = 'session' and s.data->>'cid' = l.client_id) then raise exception 'not allowed'; end if;
    if cur is null then
      insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'pnote',
        jsonb_build_object('cid', l.client_id, 'sid', sid, 'title', left(coalesce(p_data->>'title', ''), 200), 'text', coalesce(p_data->>'text', ''), 'at', t), t);
      return t;
    end if;
    if cur.kind <> 'pnote' or cur.data->>'cid' is distinct from l.client_id then raise exception 'not allowed'; end if;
    update ca_items set data = cur.data || jsonb_build_object('sid', sid, 'title', left(coalesce(p_data->>'title', ''), 200), 'text', coalesce(p_data->>'text', ''), 'at', t), updated_at = t
      where space_code = l.space_code and id = p_id;
    return t;
  end if;

  if p_kind = 'csnote' then
    sid := p_data->>'sid';
    if sid is null or p_id <> 'cs-' || sid or not exists (select 1 from ca_items s where s.space_code = l.space_code
        and s.id = sid and s.kind = 'session' and s.data->>'cid' = l.client_id) then raise exception 'not allowed'; end if;
    sent := p_data->>'sentAt' is not null;
    if cur is null then
      insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'csnote',
        jsonb_build_object('cid', l.client_id, 'sid', sid, 'draft', coalesce(p_data->>'draft', ''),
          'text', case when sent then coalesce(p_data->>'text', '') else '' end,
          'sentAt', case when sent then to_jsonb(t) else 'null'::jsonb end, 'rx', '[]'::jsonb), t);
      return t;
    end if;
    if cur.kind <> 'csnote' or cur.data->>'cid' is distinct from l.client_id then raise exception 'not allowed'; end if;
    update ca_items set data = cur.data || jsonb_build_object('draft', coalesce(p_data->>'draft', ''),
        'text', case when sent then coalesce(p_data->>'text', '') else '' end,
        'sentAt', case when not sent then 'null'::jsonb
                       when cur.data->>'sentAt' is not null and cur.data->>'text' is not distinct from p_data->>'text' then cur.data->'sentAt'
                       else to_jsonb(t) end,
        'rx', case when sent then coalesce(cur.data->'rx', '[]'::jsonb) else '[]'::jsonb end), updated_at = t
      where space_code = l.space_code and id = p_id;
    return t;
  end if;

  if p_kind = 'snote' then
    if cur is null or cur.kind <> 'snote' or cur.data->>'cid' is distinct from l.client_id or cur.data->>'sentAt' is null then
      raise exception 'not allowed'; end if;
    update ca_items set data = cur.data || jsonb_build_object('rx', rx), updated_at = t
      where space_code = l.space_code and id = p_id;
    return t;
  end if;

  if cur is null or cur.kind <> p_kind then raise exception 'not allowed'; end if;
  if p_kind = 'client' and p_id = l.client_id then
    update ca_items set data = cur.data || jsonb_build_object('name', p_data->'name'), updated_at = t
      where space_code = l.space_code and id = p_id;
  elsif p_kind = 'goal' and cur.data->>'cid' = l.client_id then
    update ca_items set data = cur.data || jsonb_build_object('score', p_data->'score', 'history', p_data->'history'), updated_at = t
      where space_code = l.space_code and id = p_id;
  else
    raise exception 'not allowed';
  end if;
  return t;
end $$;
