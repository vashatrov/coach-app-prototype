-- v14 (package 17 "Запись, отмена и перенос"):
-- 1. A session gets a format fmt: 'online' (default) or 'offline' (COACH-155). The client sets it when booking and
--    when moving a session (ca_client_put); a coach write without fmt keeps the stored one.
-- 2. The client can give a reason when cancelling or moving a session (COACH-156, 157): reason (up to 300), reasonAt.
--    Only the client writes it; a coach write keeps the stored reason / reasonAt.
-- 3. The coach can correct date and time of a past session (COACH-158, field edited {from, at}); the client's
--    visit confirmation is kept when the stored session is already in the past.
-- Changed functions: ca_put, ca_client_put. No data migration. App v20 keeps working (it ignores the new fields).

create or replace function public.ca_put(p_code text, p_id text, p_kind text, p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare t timestamptz := now(); ck text; cd jsonb;
begin
  if not exists (select 1 from ca_spaces where code = p_code) then raise exception 'no such space'; end if;
  if octet_length(p_data::text) > (case when p_kind = 'img' then 700000 when p_kind = 'profile' then 60000 else 20000 end) then
    raise exception 'item too large'; end if;
  select i.kind, i.data into ck, cd from ca_items i where i.space_code = p_code and i.id = p_id;

  -- client's own items: feedback and diary are read-only for the coach
  if p_kind in ('fb', 'diary') or ck in ('fb', 'diary') then raise exception 'not allowed'; end if;
  -- photo: new only, the coach's own, for a task of this space
  if p_kind = 'img' or ck = 'img' then
    if ck is not null or p_kind <> 'img' or coalesce(p_data->>'data', '') !~ '^data:image/' or not exists (select 1 from ca_items k
        where k.space_code = p_code and k.id = p_data->>'tid' and k.kind = 'task' and k.data->>'cid' = p_data->>'cid') then
      raise exception 'not allowed'; end if;
    insert into ca_items(space_code, id, kind, data, updated_at) values (p_code, p_id, 'img',
      jsonb_build_object('cid', p_data->'cid', 'tid', p_data->'tid', 'by', 'coach', 'at', t,
        'w', p_data->'w', 'h', p_data->'h', 'th', p_data->'th', 'data', p_data->'data'), t);
    return t;
  end if;

  -- client's note from «Заметки»: the coach may only set reactions, and only while it is shared
  if p_kind = 'pnote' or ck = 'pnote' then
    if ck is distinct from 'pnote' or p_kind <> 'pnote' or cd->>'sentAt' is null then raise exception 'not allowed'; end if;
    update ca_items set data = cd || jsonb_build_object('rx',
        case when jsonb_typeof(p_data->'rx') = 'array' then p_data->'rx' else '[]'::jsonb end), updated_at = t
      where space_code = p_code and id = p_id;
    return t;
  end if;
  if p_kind = 'csnote' or ck = 'csnote' then
    if ck is distinct from 'csnote' or p_kind <> 'csnote' or cd->>'sentAt' is null then raise exception 'not allowed'; end if;
    update ca_items set data = cd || jsonb_build_object('rx',
        case when jsonb_typeof(p_data->'rx') = 'array' then p_data->'rx' else '[]'::jsonb end), updated_at = t
      where space_code = p_code and id = p_id;
    return t;
  end if;

  -- v13: a new goal from the coach comes without the client's summary and without archive fields
  if p_kind = 'goal' and ck is null then p_data := p_data - 'refl' - 'reflAt' - 'arch' - 'archAt' - 'archBy'; end if;

  insert into ca_items(space_code, id, kind, data, updated_at)
    values (p_code, p_id, p_kind, case when p_kind = 'snote' then p_data || '{"rx":[]}'::jsonb else p_data end, t)
  on conflict (space_code, id) do update set kind = excluded.kind, updated_at = t, data =
    case
      when excluded.kind = 'client' and ca_items.kind = 'client' then
        (excluded.data - 'ava' - 'contact' - 'tz')
          || jsonb_strip_nulls(jsonb_build_object('ava', ca_items.data->'ava', 'contact', ca_items.data->'contact', 'tz', ca_items.data->'tz'))
      when excluded.kind = 'session' and ca_items.kind = 'session' then
        (excluded.data - 'visit' - 'reason' - 'reasonAt') || jsonb_strip_nulls(jsonb_build_object('comment', ca_items.data->'comment',
          'reason', ca_items.data->'reason', 'reasonAt', ca_items.data->'reasonAt',
          'fmt', case when excluded.data ? 'fmt' then null else ca_items.data->'fmt' end,
          'visit', case when (excluded.data->>'date' is not distinct from ca_items.data->>'date'
                              or (ca_items.data->>'date')::timestamptz < t)
                         and excluded.data->>'status' = 'confirmed' then ca_items.data->'visit' end))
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
          || case when ca_items.data->>'statusAt' is null or ca_ts(excluded.data->'statusAt') > ca_ts(ca_items.data->'statusAt')
               then jsonb_build_object('statusBy', case when ca_ts(excluded.data->'statusAt') > ca_ts(ca_items.data->'statusAt') then to_jsonb('coach'::text)
                                                         else coalesce(excluded.data->'statusBy', 'null'::jsonb) end)
               else jsonb_build_object('status', ca_items.data->'status', 'doneAt', coalesce(ca_items.data->'doneAt', 'null'::jsonb),
                 'statusAt', ca_items.data->'statusAt', 'statusBy', coalesce(ca_items.data->'statusBy', 'null'::jsonb)) end
          || case when excluded.data ? 'marks' and ca_ts(excluded.data->'marksAt') >= ca_ts(ca_items.data->'marksAt') then '{}'::jsonb
               else jsonb_build_object('marks', coalesce(ca_items.data->'marks', '[]'::jsonb), 'marksAt', coalesce(ca_items.data->'marksAt', 'null'::jsonb)) end
          -- v13: the client's summary is the client's only; archive: the newer archAt wins
          || jsonb_build_object('refl', coalesce(ca_items.data->'refl', to_jsonb(''::text)), 'reflAt', coalesce(ca_items.data->'reflAt', 'null'::jsonb))
          || case when ca_ts(excluded.data->'archAt') > ca_ts(ca_items.data->'archAt')
               then jsonb_build_object('arch', case when coalesce(excluded.data->>'arch', '') = '' then 'null'::jsonb else to_jsonb(t) end,
                 'archAt', excluded.data->'archAt', 'archBy', 'coach')
               else jsonb_build_object('arch', coalesce(ca_items.data->'arch', 'null'::jsonb), 'archAt', coalesce(ca_items.data->'archAt', 'null'::jsonb),
                 'archBy', coalesce(ca_items.data->'archBy', 'null'::jsonb)) end
      when excluded.kind = 'snote' and ca_items.kind = 'snote' then
        excluded.data || jsonb_build_object('rx',
          case when excluded.data->>'sentAt' is null then '[]'::jsonb else coalesce(ca_items.data->'rx', '[]'::jsonb) end)
      else excluded.data
    end;
  return t;
end $$;

create or replace function public.ca_client_put(p_ccode text, p_id text, p_kind text, p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare l record; cur record; t timestamptz := now(); late boolean; cmt jsonb; sid text; sent boolean; rx jsonb; gid text; dl jsonb; sh jsonb;
  st int; mood int; dday text;
begin
  select space_code, client_id into l from ca_links where ccode = p_ccode;
  if l is null then raise exception 'no such invite'; end if;
  if octet_length(p_data::text) > (case when p_kind = 'img' then 700000 else 20000 end) then raise exception 'item too large'; end if;
  select kind, data into cur from ca_items where space_code = l.space_code and id = p_id;
  cmt := to_jsonb(left(coalesce(p_data->>'comment', ''), 500));
  rx := case when jsonb_typeof(p_data->'rx') = 'array' then p_data->'rx' else '[]'::jsonb end;

  -- photo for one's own task: new only
  if p_kind = 'img' then
    if cur is not null or coalesce(p_data->>'data', '') !~ '^data:image/' or not exists (select 1 from ca_items k
        where k.space_code = l.space_code and k.id = p_data->>'tid' and k.kind = 'task' and k.data->>'cid' = l.client_id) then
      raise exception 'not allowed'; end if;
    insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'img',
      jsonb_build_object('cid', l.client_id, 'tid', p_data->'tid', 'by', 'client', 'at', t,
        'w', p_data->'w', 'h', p_data->'h', 'th', p_data->'th', 'data', p_data->'data'), t);
    return t;
  end if;

  -- review of the coach (v12): one per client, id 'rv-'+cid, only after the coach asked (rq in the client record)
  -- or to change one's existing review; ratings of single sessions are no longer accepted
  if p_kind = 'fb' then
    if cur is not null and (cur.kind <> 'fb' or cur.data->>'cid' is distinct from l.client_id) then raise exception 'not allowed'; end if;
    if p_id <> 'rv-' || l.client_id or p_data->>'sid' is not null then raise exception 'not allowed'; end if;
    if cur is null and not exists (select 1 from ca_items c where c.space_code = l.space_code and c.id = l.client_id
        and c.kind = 'client' and coalesce(c.data->>'rq', '') <> '') then raise exception 'not allowed'; end if;
    st := case when p_data->>'stars' ~ '^[1-5]$' then (p_data->>'stars')::int end;
    if st is null then raise exception 'not allowed'; end if;
    insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'fb',
      jsonb_build_object('cid', l.client_id, 'sid', null, 'stars', st, 'text', left(coalesce(p_data->>'text', ''), 1000),
        'pub', coalesce(p_data->>'pub', 'false') = 'true', 'at', t), t)
    on conflict (space_code, id) do update set data = excluded.data, updated_at = t;
    return t;
  end if;

  -- diary: one entry per day
  if p_kind = 'diary' then
    dday := p_data->>'day';
    if dday !~ '^\d{4}-\d{2}-\d{2}$' or p_id <> 'dy-' || l.client_id || '-' || dday then raise exception 'not allowed'; end if;
    if cur is not null and (cur.kind <> 'diary' or cur.data->>'cid' is distinct from l.client_id) then raise exception 'not allowed'; end if;
    mood := case when p_data->>'mood' ~ '^[1-5]$' then (p_data->>'mood')::int end;
    insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'diary',
      jsonb_build_object('cid', l.client_id, 'day', dday, 'mood', mood, 'text', left(coalesce(p_data->>'text', ''), 5000),
        'shared', coalesce(p_data->>'shared', 'false') = 'true', 'at', t), t)
    on conflict (space_code, id) do update set data = excluded.data, updated_at = t;
    return t;
  end if;

  if p_kind = 'session' then
    if cur is null then
      insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'session',
        jsonb_build_object('cid', l.client_id, 'date', p_data->'date', 'dur', p_data->'dur', 'status', 'pending',
          'wait', 'coach', 'by', 'client', 'comment', cmt,
          'fmt', case when p_data->>'fmt' = 'offline' then 'offline' else 'online' end), t);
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

    if p_data->>'visit' is not null and cur.data->>'status' = 'confirmed' and coalesce(p_data->>'status', 'confirmed') = 'confirmed'
       and p_data->>'date' is not distinct from cur.data->>'date' and (cur.data->>'date')::timestamptz > t then
      update ca_items set data = cur.data || jsonb_build_object('visit', coalesce(cur.data->'visit', to_jsonb(t))), updated_at = t
        where space_code = l.space_code and id = p_id;
      return t;
    end if;

    late := cur.data->>'status' = 'confirmed' and (cur.data->>'date')::timestamptz - t < interval '24 hours';
    if p_data->>'status' = 'cancelled' then
      update ca_items set data = cur.data || jsonb_build_object('status', 'cancelled', 'late', late, 'was', cur.data->>'status', 'changedAt', t,
        'reason', left(coalesce(p_data->>'reason', ''), 300), 'reasonAt', t), updated_at = t
        where space_code = l.space_code and id = p_id;
    elsif p_data->>'date' is distinct from cur.data->>'date' or p_data->>'dur' is distinct from cur.data->>'dur' then
      update ca_items set data = cur.data || jsonb_build_object('date', p_data->'date', 'dur', p_data->'dur', 'status', 'pending',
        'wait', 'coach', 'late', late, 'movedFrom', cur.data->'date', 'changedAt', t, 'comment', cmt, 'visit', null,
        'fmt', case when p_data->>'fmt' = 'offline' then 'offline' else 'online' end,
        'reason', left(coalesce(p_data->>'reason', ''), 300), 'reasonAt', t), updated_at = t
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
    if cur is not null and (cur.kind <> 'pnote' or cur.data->>'cid' is distinct from l.client_id) then raise exception 'not allowed'; end if;
    if p_data ? 'sentAt' then sent := p_data->>'sentAt' is not null and sid is not null;
    else sent := sid is not null and cur is not null and cur.data->>'sentAt' is not null; end if;
    if p_data ? 'sentAt' then
      sh := jsonb_build_object('shTitle', case when sent then left(coalesce(p_data->>'shTitle', ''), 200) else '' end,
        'shText', case when sent then coalesce(p_data->>'shText', '') else '' end);
    elsif sent then sh := jsonb_build_object('shTitle', cur.data->'shTitle', 'shText', cur.data->'shText');
    else sh := jsonb_build_object('shTitle', '', 'shText', ''); end if;
    sh := sh || jsonb_build_object(
      'sentAt', case when not sent then 'null'::jsonb
                     when cur is not null and cur.data->>'sentAt' is not null and cur.data->>'shTitle' is not distinct from sh->>'shTitle'
                          and cur.data->>'shText' is not distinct from sh->>'shText' then cur.data->'sentAt'
                     else to_jsonb(t) end,
      'rx', case when sent and cur is not null then coalesce(cur.data->'rx', '[]'::jsonb) else '[]'::jsonb end);
    if cur is null then
      insert into ca_items(space_code, id, kind, data, updated_at) values (l.space_code, p_id, 'pnote',
        jsonb_build_object('cid', l.client_id, 'sid', sid, 'title', left(coalesce(p_data->>'title', ''), 200), 'text', coalesce(p_data->>'text', ''), 'at', t) || sh, t);
      return t;
    end if;
    update ca_items set data = cur.data || jsonb_build_object('sid', sid, 'title', left(coalesce(p_data->>'title', ''), 200), 'text', coalesce(p_data->>'text', ''), 'at', t) || sh, updated_at = t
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
    if p_data ? 'ava' and coalesce(p_data->>'ava', '') <> '' and p_data->>'ava' !~ '^data:image/' then raise exception 'not allowed'; end if;
    update ca_items set data = cur.data || jsonb_build_object('name', p_data->'name')
        || case when p_data ? 'ava' then jsonb_build_object('ava', coalesce(p_data->>'ava', '')) else '{}'::jsonb end
        || case when p_data ? 'contact' then jsonb_build_object('contact', left(coalesce(p_data->>'contact', ''), 200)) else '{}'::jsonb end
        || case when p_data ? 'tz' then jsonb_build_object('tz', left(coalesce(p_data->>'tz', ''), 60)) else '{}'::jsonb end,
      updated_at = t
      where space_code = l.space_code and id = p_id;
  elsif p_kind = 'goal' and cur.data->>'cid' = l.client_id then
    update ca_items set data = cur.data
        || case when jsonb_typeof(p_data->'marks') = 'array' and ca_ts(p_data->'marksAt') >= ca_ts(cur.data->'marksAt')
             then jsonb_build_object('marks', p_data->'marks', 'marksAt', coalesce(p_data->'marksAt', 'null'::jsonb)) else '{}'::jsonb end
        || case when p_data->>'status' in ('active', 'done', 'paused') and ca_ts(p_data->'statusAt') > ca_ts(cur.data->'statusAt')
             then jsonb_build_object('status', p_data->>'status', 'statusAt', p_data->'statusAt', 'statusBy', 'client',
               'doneAt', case when p_data->>'status' = 'done' then coalesce(cur.data->'doneAt', to_jsonb(t)) else 'null'::jsonb end)
             else '{}'::jsonb end
        -- v13: «что помогло, что мешало» and the archive
        || case when ca_ts(p_data->'reflAt') > ca_ts(cur.data->'reflAt')
             then jsonb_build_object('refl', to_jsonb(left(coalesce(p_data->>'refl', ''), 2000)), 'reflAt', p_data->'reflAt') else '{}'::jsonb end
        || case when ca_ts(p_data->'archAt') > ca_ts(cur.data->'archAt')
             then jsonb_build_object('arch', case when coalesce(p_data->>'arch', '') = '' then 'null'::jsonb else to_jsonb(t) end,
               'archAt', p_data->'archAt', 'archBy', 'client') else '{}'::jsonb end
        || jsonb_strip_nulls(jsonb_build_object('score', p_data->'score', 'history', p_data->'history')), updated_at = t
      where space_code = l.space_code and id = p_id;
  else
    raise exception 'not allowed';
  end if;
  return t;
end $$;
