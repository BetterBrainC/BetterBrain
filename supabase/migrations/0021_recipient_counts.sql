-- ════════════════════════════════════════════════════════════════════════
-- 0021_recipient_counts.sql
--
-- The "จำนวนผู้รับบริการ" chart on the ผู้รับบริการ page counts distinct
-- recipients per day / month / year. It used to download every
-- (scheduled_date, patient_id) pair ever booked and count them in the browser,
-- so the page got slower as history grew. This function counts in the
-- database for one year and returns at most 1 + 12 + 366 rows:
--
--   bucket 'YYYY'        distinct recipients in the year
--   bucket 'YYYY-MM'     distinct recipients in each month
--   bucket 'YYYY-MM-DD'  distinct recipients on each day
--
-- Same rule as before: any session with a recipient counts, whatever its status.
--
-- SECURITY INVOKER: schedule_sessions RLS still decides which rows the caller
-- sees (staff see all; an employee would see only their own cases).
--
-- Also adds an index on scheduled_date alone. The staff calendar now loads one
-- month at a time with a date-only filter, and the existing indexes all lead
-- with employee_id or patient_id, so they cannot serve it.
-- ════════════════════════════════════════════════════════════════════════

create index if not exists idx_sessions_date on public.schedule_sessions(scheduled_date);

create or replace function public.recipient_counts(p_year int)
returns table (bucket text, recipients bigint)
language sql stable security invoker set search_path = public as $$
  with s as (
    select scheduled_date, patient_id
      from public.schedule_sessions
     where patient_id is not null
       and scheduled_date >= make_date(p_year, 1, 1)
       and scheduled_date <  make_date(p_year + 1, 1, 1)
  )
  select to_char(scheduled_date, 'YYYY'), count(distinct patient_id) from s group by 1
  union all
  select to_char(scheduled_date, 'YYYY-MM'), count(distinct patient_id) from s group by 1
  union all
  select to_char(scheduled_date, 'YYYY-MM-DD'), count(distinct patient_id) from s group by 1;
$$;

revoke all on function public.recipient_counts(int) from public, anon;
grant execute on function public.recipient_counts(int) to authenticated;
