-- PR7: complaint/moderation feature, protected by record-level policies.
create table public.session_reports (
 id uuid primary key default gen_random_uuid(),
 session_id uuid not null references public.sessions(id) on delete cascade,
 reporter_id uuid not null references public.profiles(id) on delete restrict,
 reason text not null check(length(trim(reason)) between 1 and 500),
 status text not null default 'open' check(status in ('open','resolved')),
 created_at timestamptz not null default now()
);
create index session_reports_session on public.session_reports(session_id);
alter table public.session_reports enable row level security;
revoke all on public.session_reports from anon,authenticated;
grant select,insert on public.session_reports to authenticated;
grant update(status) on public.session_reports to authenticated;
create policy reports_read on public.session_reports for select to authenticated using (
 exists(select 1 from public.sessions s where s.id=session_id and public.pr5_can_read(s.campaign_id)
 and (reporter_id=public.pr5_profile_id() or public.pr5_is_master(s.campaign_id)))
);
create policy reports_insert on public.session_reports for insert to authenticated with check (
 reporter_id=public.pr5_profile_id() and status='open' and
 exists(select 1 from public.sessions s where s.id=session_id and public.pr5_can_read(s.campaign_id))
);
create policy reports_resolve on public.session_reports for update to authenticated using (
 status='open' and exists(select 1 from public.sessions s where s.id=session_id and public.pr5_is_master(s.campaign_id))
) with check(status='resolved' and exists(select 1 from public.sessions s where s.id=session_id and public.pr5_is_master(s.campaign_id)));
