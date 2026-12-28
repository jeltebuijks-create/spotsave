-- Apply after privacy.sql. No records are deleted or backdated.
begin;
alter table public.privacy_requests add column if not exists closed_at timestamptz;
alter table public.safety_reports add column if not exists closed_at timestamptz;

create or replace function public.spotsave_track_closure() returns trigger
language plpgsql set search_path='' as $$
begin
  if new.status not in ('closed','resolved','dismissed') then
    new.closed_at := null;
  elsif tg_op='INSERT' then
    new.closed_at := now();
  elsif old.status not in ('closed','resolved','dismissed') then
    new.closed_at := now();
  end if;
  return new;
end $$;
revoke all on function public.spotsave_track_closure() from public,anon,authenticated;
drop trigger if exists track_closure on public.privacy_requests;
create trigger track_closure before insert or update of status on public.privacy_requests
 for each row execute function public.spotsave_track_closure();
drop trigger if exists track_closure on public.safety_reports;
create trigger track_closure before insert or update of status on public.safety_reports
 for each row execute function public.spotsave_track_closure();

-- Only administrators should run this review query. Unknown historical closure dates sort first.
create or replace view public.spotsave_retention_review with (security_invoker=true) as
select 'privacy_requests' as source,id,closed_at,closed_at+interval '30 days' as erase_by
from public.privacy_requests where status='closed'
union all
select 'safety_reports',id,closed_at,closed_at+interval '30 days'
from public.safety_reports where status in ('resolved','dismissed');
revoke all on public.spotsave_retention_review from public,anon,authenticated;
grant select on public.spotsave_retention_review to service_role;
commit;
select * from public.spotsave_retention_review order by erase_by nulls first;
