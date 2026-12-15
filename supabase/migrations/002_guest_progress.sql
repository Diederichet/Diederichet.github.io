begin;

-- The only intentional anonymous read: no parameters, row IDs, dates or text.
create function public.pilot_guest_progress()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'flight_minutes', coalesce(sum(r.minutes) filter (where r.kind = 'Flight journal'), 0),
    'lessons_completed', count(*) filter (where r.kind = 'Lesson' and r.done),
    'milestones_completed', count(*) filter (where r.kind = 'Milestone' and r.done)
  )
  from public.pilot_records r
  join auth.users u on u.id = r.owner_id
  where u.raw_app_meta_data -> 'planner_owner' = 'true'::jsonb;
$$;

revoke all on function public.pilot_guest_progress() from public;
grant execute on function public.pilot_guest_progress() to anon, authenticated;

commit;
