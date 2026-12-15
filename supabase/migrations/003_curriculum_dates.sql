-- Keep the original entry date. Older completed items have no known completion date.
alter table public.pilot_records add column completed_on date;
