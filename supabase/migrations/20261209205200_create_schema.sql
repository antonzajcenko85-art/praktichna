-- ПР 4: модель від екранів.
create table public.profiles (
 id uuid primary key default gen_random_uuid(),
 full_name text not null check (length(trim(full_name)) > 0)
);
create table public.campaigns (
 id uuid primary key default gen_random_uuid(),
 name text not null check (length(trim(name)) > 0),
 master_id uuid not null references public.profiles(id) on delete restrict
);
create table public.campaign_members (
 id uuid primary key default gen_random_uuid(),
 campaign_id uuid not null references public.campaigns(id) on delete cascade,
 profile_id uuid not null references public.profiles(id) on delete cascade,
 unique(campaign_id, profile_id)
);
create table public.characters (
 id uuid primary key default gen_random_uuid(),
 campaign_id uuid not null references public.campaigns(id) on delete cascade,
 name text not null check (length(trim(name)) > 0),
 owner_id uuid not null references public.profiles(id) on delete restrict
);
create table public.sessions (
 id uuid primary key default gen_random_uuid(),
 campaign_id uuid not null references public.campaigns(id) on delete cascade,
 title text not null check (length(trim(title)) > 0),
 notes text not null default ''
);
-- ТИМЧАСОВО, замінюється в ПР 5; лише ізольована навчальна база без особистих даних.
alter table public.profiles enable row level security;
create policy pr4_temp_all on public.profiles for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on public.profiles to anon, authenticated;
alter table public.campaigns enable row level security;
create policy pr4_temp_all on public.campaigns for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on public.campaigns to anon, authenticated;
alter table public.campaign_members enable row level security;
create policy pr4_temp_all on public.campaign_members for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on public.campaign_members to anon, authenticated;
alter table public.characters enable row level security;
create policy pr4_temp_all on public.characters for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on public.characters to anon, authenticated;
alter table public.sessions enable row level security;
create policy pr4_temp_all on public.sessions for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on public.sessions to anon, authenticated;
