-- v18 (П-6 «Приватность и общее расписание», COACH-200):
-- 1. Кабинет психолога (код начинается на 'p') открывается только владельцу: без закрепления за аккаунтом его не открыть.
-- 2. Приглашение клиента психолога открывается только после закрепления за аккаунтом клиента (ca_claim_link).
--    Пока не закреплено, ca_client_* отвечают 'login required (new)', и приложение просит войти или создать аккаунт.
--    Приглашения коуча работают как раньше.
-- 3. Общее расписание: ca_busy (для кабинета) и ca_client_busy (для клиента) отдают время будущих сессий
--    в других кабинетах того же владельца: только date и dur, без имён и заметок.
-- Меняются только проверки ca_gate_space / ca_gate_link (обёртки из v15 их вызывают), новые функции ca_busy,
-- ca_client_busy. Совместима с приложением v62 и старше (там нет ca_busy; клиент психолога без входа увидит окно входа).

create or replace function public.ca_gate_space(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  select owner into o from ca_spaces where code = p_code;
  if p_code like 'p%' and (o is null or o is distinct from auth.uid()) then raise exception 'login required'; end if;
  if o is not null and o is distinct from auth.uid() then raise exception 'login required'; end if;
end $$;

create or replace function public.ca_gate_link(p_ccode text) returns void
language plpgsql security definer set search_path = public as $$
declare o uuid; sc text;
begin
  select owner, space_code into o, sc from ca_links where ccode = p_ccode;
  if sc like 'p%' and o is null then raise exception 'login required (new)'; end if;
  if o is not null and o is distinct from auth.uid() then raise exception 'login required'; end if;
end $$;

create or replace function public.ca_busy(p_code text)
returns table(date text, dur int)
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin perform ca_gate_space(p_code);
  select owner into o from ca_spaces where code = p_code;
  if o is null then return; end if;
  return query select i.data->>'date', coalesce((i.data->>'dur')::int, 60)
    from ca_items i join ca_spaces s on s.code = i.space_code
    where s.owner = o and s.code <> p_code and i.kind = 'session'
      and i.data->>'status' in ('pending', 'confirmed')
      and (i.data->>'date')::timestamptz > now() - interval '1 day';
end $$;

create or replace function public.ca_client_busy(p_ccode text)
returns table(date text, dur int)
language plpgsql security definer set search_path = public as $$
declare o uuid; sc text;
begin perform ca_gate_link(p_ccode);
  select s.owner, s.code into o, sc from ca_links l join ca_spaces s on s.code = l.space_code where l.ccode = p_ccode;
  if o is null then return; end if;
  return query select i.data->>'date', coalesce((i.data->>'dur')::int, 60)
    from ca_items i join ca_spaces s on s.code = i.space_code
    where s.owner = o and s.code <> sc and i.kind = 'session'
      and i.data->>'status' in ('pending', 'confirmed')
      and (i.data->>'date')::timestamptz > now() - interval '1 day';
end $$;

revoke all on function public.ca_busy(text), public.ca_client_busy(text) from public;
grant execute on function public.ca_busy(text), public.ca_client_busy(text) to anon, authenticated;
