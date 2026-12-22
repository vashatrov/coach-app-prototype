-- v23 (COACH-100, 181): необязательные заголовки у заметок к сессии и у записи дневника.
-- 'csnote' и 'snote': title (заголовок отправленной заметки) и draftT (заголовок черновика; другой стороне не отдаётся, как и draft).
-- 'diary': title. Приложение v73 и старше заголовков не присылает: у дневника и csnote сохранённый заголовок остаётся.
-- Личным заметкам ('note', 'pnote') схема не нужна: их title сервер уже хранит.
-- Старые тела ca_get, ca_client_get, ca_client_put (из v17, v19, v21) получают имена *_v22 и закрываются, сверху новые обёртки.
-- Данные не переписываем. Повторный запуск безопасен.

do $$
declare f text; r text; n text;
begin
  foreach f in array array['ca_get(text)','ca_client_get(text)','ca_client_put(text,text,text,jsonb)'] loop
    n := split_part(f, '(', 1) || '_v22';
    if to_regprocedure('public.' || replace(f, '(', '_v22(')) is null then
      execute format('alter function public.%s rename to %I', f, n);
    end if;
    execute format('revoke execute on function public.%s from public', replace(f, '(', '_v22('));
    foreach r in array array['anon','authenticated'] loop
      if exists (select 1 from pg_roles where rolname = r) then
        execute format('revoke execute on function public.%s from %I', replace(f, '(', '_v22('), r); end if;
    end loop;
  end loop;
end $$;

create or replace function public.ca_get(p_code text)
returns table(id text, kind text, data jsonb, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  return query select g.id, g.kind, case when g.kind = 'csnote' then g.data - 'draftT' else g.data end, g.updated_at
    from ca_get_v22(p_code) g;
end $$;

create or replace function public.ca_client_get(p_ccode text)
returns table(id text, kind text, data jsonb, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  return query select g.id, g.kind, case when g.kind = 'snote' then g.data - 'draftT' else g.data end, g.updated_at
    from ca_client_get_v22(p_ccode) g;
end $$;

-- the old body checks the access and the owner of the item and raises on anything not allowed; only then the title is added
create or replace function public.ca_client_put(p_ccode text, p_id text, p_kind text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare sp text; cd jsonb; r timestamptz; ti text := left(coalesce(p_data->>'title', ''), 200);
begin
  if p_kind not in ('diary', 'csnote') then return ca_client_put_v22(p_ccode, p_id, p_kind, p_data); end if;
  select space_code into sp from ca_links where ccode = p_ccode;
  select i.data into cd from ca_items i where i.space_code = sp and i.id = p_id for update;
  r := ca_client_put_v22(p_ccode, p_id, p_kind, p_data);
  if p_kind = 'diary' then
    if not (p_data ? 'title') then ti := left(coalesce(cd->>'title', ''), 200); end if;
    update ca_items set data = data || jsonb_build_object('title', ti) where space_code = sp and id = p_id;
    return r;
  end if;
  if not (p_data ? 'title') then ti := coalesce(cd->>'title', ''); end if;
  update ca_items set data = data || jsonb_build_object(
      'draftT', case when p_data ? 'draftT' then left(coalesce(p_data->>'draftT', ''), 200) else coalesce(cd->>'draftT', '') end,
      'title', case when data->>'sentAt' is null then '' else ti end)
    -- a new title alone is also a change the coach should notice
    || case when data->>'sentAt' is not null and ti is distinct from coalesce(cd->>'title', '') then jsonb_build_object('sentAt', to_jsonb(r)) else '{}'::jsonb end
    where space_code = sp and id = p_id;
  return r;
end $$;

grant execute on function public.ca_get(text), public.ca_client_get(text), public.ca_client_put(text, text, text, jsonb) to anon, authenticated;
