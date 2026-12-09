create table public.ai_calls (
 id bigint generated always as identity primary key,
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 called_at timestamptz not null default now(),
 cached boolean not null default false
);
create index ai_calls_owner_time on public.ai_calls(owner,called_at);
create index ai_calls_time on public.ai_calls(called_at);
create table public.ai_cache (
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 cache_key text not null check(length(cache_key)=64),
 response jsonb not null,
 expires_at timestamptz not null,
 primary key(owner,cache_key)
);
alter table public.ai_calls enable row level security;
alter table public.ai_cache enable row level security;
revoke all on public.ai_calls,public.ai_cache from anon,authenticated;
grant select on public.ai_calls to authenticated;
grant select,insert,update,delete on public.ai_cache to authenticated;
create policy ai_calls_read on public.ai_calls for select to authenticated using(owner=auth.uid());
create policy ai_cache_read on public.ai_cache for select to authenticated using(owner=auth.uid());
create policy ai_cache_insert on public.ai_cache for insert to authenticated with check(owner=auth.uid() and expires_at<=now()+interval '24 hours');
create policy ai_cache_update on public.ai_cache for update to authenticated using(owner=auth.uid()) with check(owner=auth.uid() and expires_at<=now()+interval '24 hours');
create policy ai_cache_delete on public.ai_cache for delete to authenticated using(owner=auth.uid());
-- Serialize reservations across concurrent requests, no client-supplied timestamp or owner.
create function public.ai_reserve_call(user_limit integer,app_limit integer) returns boolean
language plpgsql security definer set search_path=public,pg_catalog as $fn$
declare uid uuid:=auth.uid();
begin
 if uid is null then return false; end if;
 perform pg_advisory_xact_lock(602024);
 if (select count(*) from public.ai_calls where owner=uid and not cached and called_at>=now()-interval '1 hour')>=least(10,greatest(0,user_limit))
 or (select count(*) from public.ai_calls where not cached and called_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC')>=least(100,greatest(0,app_limit)) then return false; end if;
 insert into public.ai_calls(owner,cached) values(uid,false);return true;
end $fn$;
create function public.ai_cache_hit() returns void language plpgsql security definer set search_path=public,pg_catalog as $fn$
begin if auth.uid() is null then raise exception 'not authenticated'; end if;insert into public.ai_calls(owner,cached) values(auth.uid(),true);end $fn$;
create function public.ai_app_calls_today() returns bigint language sql stable security definer set search_path=public,pg_catalog as $fn$
 select count(*) from public.ai_calls where not cached and called_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC'
$fn$;
revoke all on function public.ai_reserve_call(integer,integer),public.ai_cache_hit(),public.ai_app_calls_today() from public,anon;
grant execute on function public.ai_reserve_call(integer,integer),public.ai_cache_hit(),public.ai_app_calls_today() to authenticated;
