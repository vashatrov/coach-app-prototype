-- v8 (package 6 "Цели и задания"):
-- 1. Goal: status (active/done/paused), deadline, marks [{at, v 1..10, sid, by}] instead of the 5/10 score.
--    The client writes only marks (self-rating); a write wins only if its marksAt is not older than the stored one.
-- 2. Task: sid (the conducted session it follows), goal, deadline, steps [{id, t, done}].
--    The coach may now mark tasks done too. done/doneAt/doneBy are taken from a write only if its doneAt is newer,
--    so a stale copy on another device does not undo a fresh tick; doneBy is set by the server.
--    Steps follow the same rule with stepsAt.
-- 3. Migration: old goals get status 'active' and marks from history (weekly dates back from the last change);
--    old tasks get sid = the last conducted session before the task was created (or the last one at all).
-- Changed functions: ca_put, ca_client_put. New helpers: ca_ts, ca_task_done, ca_task_steps.
-- Compatible with app v10 (and the old v9 app keeps working).

create or replace function public.ca_ts(v jsonb) returns timestamptz
language plpgsql immutable as $$
begin
  return coalesce((v #>> '{}')::timestamptz, '-infinity'::timestamptz);
exception when others then
  return '-infinity'::timestamptz;
end $$;

create or replace function public.ca_task_done(n jsonb, o jsonb, w text, legacy_ok boolean) returns jsonb
language sql stable as $$
  select case
    when ca_ts(n->'doneAt') > ca_ts(o->'doneAt')
      or (legacy_ok and n->'doneAt' is null and n ? 'done'
          and coalesce((n->>'done')::boolean, false) is distinct from coalesce((o->>'done')::boolean, false))
    then jsonb_build_object('done', coalesce((n->>'done')::boolean, false),
      'doneAt', coalesce(n->'doneAt', to_jsonb(now())),
      'doneBy', case when coalesce((n->>'done')::boolean, false) then to_jsonb(w) else 'null'::jsonb end)
    else jsonb_build_object('done', coalesce((o->>'done')::boolean, false),
      'doneAt', coalesce(o->'doneAt', 'null'::jsonb), 'doneBy', coalesce(o->'doneBy', 'null'::jsonb))
  end $$;

create or replace function public.ca_task_steps(n jsonb, o jsonb) returns jsonb
language sql immutable as $$
  select case when n ? 'steps' and ca_ts(n->'stepsAt') >= ca_ts(o->'stepsAt')
    then jsonb_build_object('steps', case when jsonb_typeof(n->'steps') = 'array' then n->'steps' else '[]'::jsonb end,
      'stepsAt', coalesce(n->'stepsAt', 'null'::jsonb))
    else jsonb_build_object('steps', coalesce(o->'steps', '[]'::jsonb), 'stepsAt', coalesce(o->'stepsAt', 'null'::jsonb))
  end $$;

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
        ca_items.data || excluded.data || jsonb_strip_nulls(jsonb_build_object('comment', ca_items.data->'comment'))
          || ca_task_done(excluded.data, ca_items.data, 'coach', false)
          || ca_task_steps(excluded.data, ca_items.data)
          || case when ca_items.data->>'by' = 'client'
               then jsonb_strip_nulls(jsonb_build_object('title', ca_items.data->'title', 'by', 'client'))
                 || jsonb_build_object('deleted', coalesce(ca_items.data->'deleted', 'null'::jsonb))
               else '{}'::jsonb end
      when excluded.kind = 'goal' and ca_items.kind = 'goal' then
        ca_items.data || excluded.data
          || case when excluded.data ? 'marks' and ca_ts(excluded.data->'marksAt') >= ca_ts(ca_items.data->'marksAt') then '{}'::jsonb
               else jsonb_build_object('marks', coalesce(ca_items.data->'marks', '[]'::jsonb), 'marksAt', coalesce(ca_items.data->'marksAt', 'null'::jsonb)) end
      when excluded.kind = 'snote' and ca_items.kind = 'snote' then
        excluded.data || jsonb_build_object('rx',
          case when excluded.data->>'sentAt' is null then '[]'::jsonb else coalesce(ca_items.data->'rx', '[]'::jsonb) end)
      else excluded.data
    end;
  return t;
end $$;

create or replace function public.ca_client_put(p_ccode text, p_id text, p_kind text, p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare l record; cur record; t timestamptz := now(); late boolean; cmt jsonb; sid text; sent boolean; rx jsonb; gid text; dl jsonb;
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
    if cur is not null and (cur.kind <> 'task' or cur.data->>'cid' is distinct from l.client_id) then raise exception 'not allowed'; end if;
    sid := p_data->>'sid';
    if cur is null and not (p_data ? 'sid') then
      select s.id into sid from ca_items s where s.space_code = l.space_code and s.kind = 'session' and s.data->>'cid' = l.client_id
        and s.data->>'status' = 'confirmed' and (s.data->>'date')::timestamptz + make_interval(mins => coalesce((s.data->>'dur')::int, 60)) <= t
        order by (s.data->>'date')::timestamptz desc limit 1;
    end if;
    if sid is not null and not exists (select 1 from ca_items s where s.space_code = l.space_code and s.id = sid
        and s.kind = 'session' and s.data->>'cid' = l.client_id) then raise exception 'not allowed'; end if;
    gid := p_data->>'goal';
    if gid is not null and not exists (select 1 from ca_items g where g.space_code = l.space_code and g.id = gid
        and g.kind = 'goal' and g.data->>'cid' = l.client_id) then raise exception 'not allowed'; end if;
    dl := case when p_data->>'deadline' ~ '^\d{4}-\d{2}-\d{2}$' then to_jsonb(p_data->>'deadline') else 'null'::jsonb end;
    if cur is null then
      insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'task',
        jsonb_build_object('cid', l.client_id, 'title', left(coalesce(p_data->>'title', ''), 300),
          'comment', coalesce(p_data->'comment', '""'::jsonb), 'ord', coalesce(p_data->'ord', '0'::jsonb), 'by', 'client',
          'sid', to_jsonb(sid), 'goal', to_jsonb(gid), 'deadline', dl)
          || ca_task_done(p_data, '{}'::jsonb, 'client', true) || ca_task_steps(p_data, '{}'::jsonb), t);
      return t;
    end if;
    if cur.data->>'by' = 'client' then
      update ca_items set data = cur.data || jsonb_build_object('title', left(coalesce(p_data->>'title', cur.data->>'title'), 300),
          'comment', p_data->'comment', 'deleted', coalesce(p_data->'deleted', 'null'::jsonb))
        || case when p_data ? 'sid' then jsonb_build_object('sid', to_jsonb(sid)) else '{}'::jsonb end
        || case when p_data ? 'goal' then jsonb_build_object('goal', to_jsonb(gid)) else '{}'::jsonb end
        || case when p_data ? 'deadline' then jsonb_build_object('deadline', dl) else '{}'::jsonb end
        || ca_task_done(p_data, cur.data, 'client', true) || ca_task_steps(p_data, cur.data), updated_at = t
        where space_code = l.space_code and id = p_id;
    else
      update ca_items set data = cur.data || jsonb_build_object('comment', p_data->'comment')
        || ca_task_done(p_data, cur.data, 'client', true) || ca_task_steps(p_data, cur.data), updated_at = t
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
    update ca_items set data = cur.data
        || case when jsonb_typeof(p_data->'marks') = 'array' and ca_ts(p_data->'marksAt') >= ca_ts(cur.data->'marksAt')
             then jsonb_build_object('marks', p_data->'marks', 'marksAt', coalesce(p_data->'marksAt', 'null'::jsonb)) else '{}'::jsonb end
        || jsonb_strip_nulls(jsonb_build_object('score', p_data->'score', 'history', p_data->'history')), updated_at = t
      where space_code = l.space_code and id = p_id;
  else
    raise exception 'not allowed';
  end if;
  return t;
end $$;


-- migration of existing data (safe to run more than once)
update ca_items g set data = g.data || jsonb_build_object('status', 'active', 'deadline', null, 'marksAt', null,
    'marks', (select coalesce(jsonb_agg(jsonb_build_object('at', to_jsonb(g.updated_at - make_interval(days => 7 * (n.cnt - h.i)::int)),
        'v', greatest(1, least(10, round(h.v::numeric)::int)), 'by', 'client') order by h.i), '[]'::jsonb)
      from jsonb_array_elements_text(case when jsonb_typeof(g.data->'history') = 'array' then g.data->'history' else '[]'::jsonb end) with ordinality h(v, i),
           (select jsonb_array_length(case when jsonb_typeof(g.data->'history') = 'array' then g.data->'history' else '[]'::jsonb end) cnt) n))
  where g.kind = 'goal' and not (g.data ? 'status');

update ca_items t set data = t.data || jsonb_build_object('sid', coalesce(
    (select s.id from ca_items s where s.space_code = t.space_code and s.kind = 'session' and s.data->>'cid' = t.data->>'cid'
       and s.data->>'status' = 'confirmed'
       and (s.data->>'date')::timestamptz + make_interval(mins => coalesce((s.data->>'dur')::int, 60))
           <= least(now(), case when jsonb_typeof(t.data->'ord') = 'number' and (t.data->>'ord')::numeric > 1e12
                                then to_timestamp((t.data->>'ord')::numeric / 1000) else now() end)
     order by (s.data->>'date')::timestamptz desc limit 1),
    (select s.id from ca_items s where s.space_code = t.space_code and s.kind = 'session' and s.data->>'cid' = t.data->>'cid'
       and s.data->>'status' = 'confirmed'
       and (s.data->>'date')::timestamptz + make_interval(mins => coalesce((s.data->>'dur')::int, 60)) <= now()
     order by (s.data->>'date')::timestamptz desc limit 1)))
  where t.kind = 'task' and not (t.data ? 'sid');
