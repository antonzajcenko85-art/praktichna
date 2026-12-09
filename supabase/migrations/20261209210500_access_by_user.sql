-- Existing legacy profiles remain unclaimed; no guessed account association.
alter table public.profiles add column user_id uuid unique references auth.users(id) on delete set null;
create index on public.campaign_members(profile_id,campaign_id);
create index on public.characters(campaign_id);
create index on public.sessions(campaign_id);
create or replace function public.pr5_profile_id() returns uuid language sql stable security definer set search_path=public,pg_catalog as $$
 select id from public.profiles where user_id=auth.uid()
$$;
create or replace function public.pr5_is_master(cid uuid) returns boolean language sql stable security definer set search_path=public,pg_catalog as $$
 select exists(select 1 from public.campaigns where id=cid and master_id=public.pr5_profile_id())
$$;
create or replace function public.pr5_can_read(cid uuid) returns boolean language sql stable security definer set search_path=public,pg_catalog as $$
 select public.pr5_is_master(cid) or exists(select 1 from public.campaign_members where campaign_id=cid and profile_id=public.pr5_profile_id())
$$;
create or replace function public.pr5_can_see_profile(pid uuid) returns boolean language sql stable security definer set search_path=public,pg_catalog as $$
 select pid=public.pr5_profile_id() or exists(select 1 from public.campaigns c where public.pr5_can_read(c.id) and (c.master_id=pid or exists(select 1 from public.campaign_members m where m.campaign_id=c.id and m.profile_id=pid)))
$$;
revoke all on function public.pr5_profile_id(), public.pr5_is_master(uuid),public.pr5_can_read(uuid),public.pr5_can_see_profile(uuid) from public;
grant execute on function public.pr5_profile_id(),public.pr5_is_master(uuid),public.pr5_can_read(uuid),public.pr5_can_see_profile(uuid) to authenticated;
do $$ declare t text; begin foreach t in array array['profiles','campaigns','campaign_members','characters','sessions'] loop
 execute format('drop policy if exists pr4_temp_all on public.%I',t);
 execute format('revoke all on public.%I from anon',t);
 end loop; end $$;
create policy profiles_read on public.profiles for select to authenticated using (user_id=auth.uid() or public.pr5_can_see_profile(id));
create policy profiles_insert on public.profiles for insert to authenticated with check(user_id=auth.uid());
create policy profiles_update on public.profiles for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy campaigns_read on public.campaigns for select to authenticated using(master_id=public.pr5_profile_id() or public.pr5_can_read(id));
create policy campaigns_insert on public.campaigns for insert to authenticated with check(master_id=public.pr5_profile_id());
create policy campaigns_update on public.campaigns for update to authenticated using(public.pr5_is_master(id)) with check(master_id=public.pr5_profile_id());
create policy campaigns_delete on public.campaigns for delete to authenticated using(public.pr5_is_master(id));
create policy members_read on public.campaign_members for select to authenticated using(public.pr5_can_read(campaign_id));
create policy members_insert on public.campaign_members for insert to authenticated with check(public.pr5_is_master(campaign_id));
create policy members_delete on public.campaign_members for delete to authenticated using(public.pr5_is_master(campaign_id));
create policy characters_read on public.characters for select to authenticated using(public.pr5_can_read(campaign_id));
create policy characters_insert on public.characters for insert to authenticated with check(public.pr5_can_read(campaign_id) and owner_id=public.pr5_profile_id());
create policy characters_update on public.characters for update to authenticated using(public.pr5_can_read(campaign_id) and owner_id=public.pr5_profile_id()) with check(public.pr5_can_read(campaign_id) and owner_id=public.pr5_profile_id());
create policy characters_delete on public.characters for delete to authenticated using(public.pr5_can_read(campaign_id) and (owner_id=public.pr5_profile_id() or public.pr5_is_master(campaign_id)));
create policy sessions_read on public.sessions for select to authenticated using(public.pr5_can_read(campaign_id));
create policy sessions_insert on public.sessions for insert to authenticated with check(public.pr5_is_master(campaign_id));
create policy sessions_update on public.sessions for update to authenticated using(public.pr5_is_master(campaign_id)) with check(public.pr5_is_master(campaign_id));
create policy sessions_delete on public.sessions for delete to authenticated using(public.pr5_is_master(campaign_id));
