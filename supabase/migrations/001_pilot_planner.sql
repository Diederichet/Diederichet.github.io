begin;

create table public.pilot_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('Study block','Lesson','Topic','Milestone','Flight journal','Savings','Spending','Question','Practice note','Next step')),
  title text not null check (length(trim(title)) between 1 and 200),
  notes text not null default '',
  day date not null,
  course text check (course in ('Private Pilot Made Easy','Radio Communications Made Easy','Checkride Made Easy')),
  done boolean not null default false,
  minutes integer check (minutes between 1 and 1440),
  cents integer check (cents > 0),
  revision integer not null default 1,
  starter_slot text,
  unique(owner_id, starter_slot),
  check ((kind in ('Savings','Spending')) = (cents is not null)),
  check ((kind in ('Study block','Lesson','Topic')) = (course is not null))
);
create index pilot_records_calendar on public.pilot_records(owner_id, day, id);
alter table public.pilot_records enable row level security;
revoke all on public.pilot_records from public, anon, authenticated;
grant select, insert, update, delete on public.pilot_records to authenticated;
-- app_metadata is administrator-controlled, unlike user_metadata.
create policy planner_owner on public.pilot_records for all to authenticated
using (owner_id = (select auth.uid()) and (select auth.jwt()) -> 'app_metadata' ->> 'planner_owner' = 'true')
with check (owner_id = (select auth.uid()) and (select auth.jwt()) -> 'app_metadata' ->> 'planner_owner' = 'true');

commit;
