-- v16 (документы коуча: сертификаты и дипломы):
-- Новый вид записи 'doc' в ca_items: name, mime, size, at, share (true = видят все клиенты), th (маленькое превью),
-- data (сам файл: data:image/... или data:application/pdf, до ~2 МБ файла).
-- Списки (ca_get / ca_client_get) отдают документы без 'data', сам файл приходит из ca_doc / ca_client_doc.
-- Клиент видит только документы с share = true. Пишет и удаляет документы только коуч.
-- Меняются только обёртки из v15 (ca_get, ca_put, ca_client_get); тела *_v14 не трогаем.
-- Новые функции: ca_doc, ca_client_doc. Совместима с приложением v58 и старше (там документов нет).

create or replace function public.ca_get(p_code text)
returns table(id text, kind text, data jsonb, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_space(p_code);
  return query select g.id, g.kind, case when g.kind = 'doc' then g.data - 'data' else g.data end, g.updated_at
    from ca_get_v14(p_code) g;
end $$;

create or replace function public.ca_put(p_code text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare t timestamptz := now(); ck text; cd jsonb;
begin perform ca_gate_space(p_code);
  select i.kind, i.data into ck, cd from ca_items i where i.space_code = p_code and i.id = p_id;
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

create or replace function public.ca_doc(p_code text, p_id text) returns text
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_space(p_code);
  return (select i.data->>'data' from ca_items i
    where i.space_code = p_code and length(p_code) >= 16 and i.id = p_id and i.kind = 'doc');
end $$;

create or replace function public.ca_client_get(p_ccode text)
returns table(id text, kind text, data jsonb, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_link(p_ccode);
  return query select * from ca_client_get_v14(p_ccode)
  union all
  select i.id, i.kind, i.data - 'data', i.updated_at from ca_items i join ca_links l on i.space_code = l.space_code
    where l.ccode = p_ccode and i.kind = 'doc' and coalesce(i.data->>'share', '') = 'true';
end $$;

create or replace function public.ca_client_doc(p_ccode text, p_id text) returns text
language plpgsql security definer set search_path = public as $$
begin perform ca_gate_link(p_ccode);
  return (select i.data->>'data' from ca_items i join ca_links l on i.space_code = l.space_code
    where l.ccode = p_ccode and i.id = p_id and i.kind = 'doc' and coalesce(i.data->>'share', '') = 'true');
end $$;

revoke all on function public.ca_doc(text, text), public.ca_client_doc(text, text) from public;
grant execute on function public.ca_get(text), public.ca_put(text, text, text, jsonb), public.ca_doc(text, text),
  public.ca_client_get(text), public.ca_client_doc(text, text) to anon, authenticated;
