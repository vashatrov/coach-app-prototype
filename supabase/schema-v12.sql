-- v12 (package 15 "Отзывы"):
-- 1. A review ('fb', id 'rv-'+cid) is a review of the coach as a specialist, not of a session.
--    The client can write it only after the coach asked: the coach puts rq (time of the request, or null) in the
--    'client' record with ca_put; the client cannot set rq (ca_client_put on 'client' keeps the coach's fields).
--    An existing review can always be changed; ca_client_del deletes it as before. While the request stands
--    (the coach did not cancel it) the client can write a review again.
--    Stars 1..5 are required. New field pub: the client allows the coach to publish the review in social media.
-- 2. Ratings of single sessions ('fb-'+sid) are no longer accepted. Old ones stay in the table; the app ignores them.
-- Changed function: ca_client_put. No data migration. App v18 keeps working, except that sending a session
-- rating now fails (v19 has no session ratings).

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

    if p_data->>'visit' is not null and cur.data->>'status' = 'confirmed' and coalesce(p_data->>'status', 'confirmed') = 'confirmed'
       and p_data->>'date' is not distinct from cur.data->>'date' and (cur.data->>'date')::timestamptz > t then
      update ca_items set data = cur.data || jsonb_build_object('visit', coalesce(cur.data->'visit', to_jsonb(t))), updated_at = t
        where space_code = l.space_code and id = p_id;
      return t;
    end if;

    late := cur.data->>'status' = 'confirmed' and (cur.data->>'date')::timestamptz - t < interval '24 hours';
    if p_data->>'status' = 'cancelled' then
      update ca_items set data = cur.data || jsonb_build_object('status', 'cancelled', 'late', late, 'was', cur.data->>'status', 'changedAt', t), updated_at = t
        where space_code = l.space_code and id = p_id;
    elsif p_data->>'date' is distinct from cur.data->>'date' or p_data->>'dur' is distinct from cur.data->>'dur' then
      update ca_items set data = cur.data || jsonb_build_object('date', p_data->'date', 'dur', p_data->'dur', 'status', 'pending',
        'wait', 'coach', 'late', late, 'movedFrom', cur.data->'date', 'changedAt', t, 'comment', cmt, 'visit', null), updated_at = t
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
        || jsonb_strip_nulls(jsonb_build_object('score', p_data->'score', 'history', p_data->'history')), updated_at = t
      where space_code = l.space_code and id = p_id;
  else
    raise exception 'not allowed';
  end if;
  return t;
end $$;
