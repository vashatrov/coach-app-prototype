\set ON_ERROR_STOP 0
grant usage on schema public, auth to anon; grant execute on function auth.uid() to anon;
select ca_create_space('kAAAAAAAAAAAAAAAAAAAA');
select ca_put('kAAAAAAAAAAAAAAAAAAAA','p1','profile','{"coachName":"Коуч Т"}');
select ca_put('kAAAAAAAAAAAAAAAAAAAA','c1','client','{"name":"Клиент Т"}');
select ca_invite('kAAAAAAAAAAAAAAAAAAAA','c1','cBBBBBBBBBBBBBBBBBBBB');
select 'unbound client get', count(*) from ca_client_get('cBBBBBBBBBBBBBBBBBBBB');
-- anon cannot claim
select ca_claim_space('kAAAAAAAAAAAAAAAAAAAA');
-- coach logs in
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select 'claim space', ca_claim_space('kAAAAAAAAAAAAAAAAAAAA');
select 'coach claims own client link (expect own client)'; select ca_claim_link('cBBBBBBBBBBBBBBBBBBBB');
select 'coach me', * from ca_me();
-- client logs in
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select 'client get coach space (expect login required)'; select count(*) from ca_get('kAAAAAAAAAAAAAAAAAAAA');
select 'claim link', ca_claim_link('cBBBBBBBBBBBBBBBBBBBB');
select 'client me', * from ca_me();
select 'client get', count(*) from ca_client_get('cBBBBBBBBBBBBBBBBBBBB');
select 'client put', ca_client_put('cBBBBBBBBBBBBBBBBBBBB','d1','diary','{"cid":"c1","key":"2026-12-14","text":"x"}') is not null;
-- coach again: cannot open client link
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select 'coach get own space', count(*) from ca_get('kAAAAAAAAAAAAAAAAAAAA');
select 'coach client_get (expect login required)'; select count(*) from ca_client_get('cBBBBBBBBBBBBBBBBBBBB');
select 'coach claim link (expect taken)'; select ca_claim_link('cBBBBBBBBBBBBBBBBBBBB');
-- anonymous
select set_config('request.jwt.claim.sub','',false);
select 'anon get (expect login required)'; select count(*) from ca_get('kAAAAAAAAAAAAAAAAAAAA');
select 'anon client put (expect login required)'; select ca_client_put('cBBBBBBBBBBBBBBBBBBBB','d2','diary','{}');
select 'anon me', count(*) from ca_me();
set role anon;
select 'anon direct _v14 (expect permission denied)'; select count(*) from ca_get_v14('kAAAAAAAAAAAAAAAAAAAA');
select 'anon gate (expect permission denied)'; select ca_gate_space('x');
select 'anon wrapper (expect login required)'; select count(*) from ca_get('kAAAAAAAAAAAAAAAAAAAA');
reset role;
