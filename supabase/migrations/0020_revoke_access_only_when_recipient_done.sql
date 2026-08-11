-- ════════════════════════════════════════════════════════════════════════
-- 0020_revoke_access_only_when_recipient_done.sql
--
-- Filing a Summary report ends employee + relative access ("Access auto-revoke",
-- CLAUDE.md §7). That was written when a recipient had one course at a time.
-- Since recipients may now run a course while the previous one is finishing, the
-- revoke fired on the finished course and deleted EVERY patient_assignments row
-- for the recipient — including the therapist booked on the LIVE course.
--
-- The employee kept seeing the visit (schedule_sessions is keyed on employee_id)
-- but lost the recipient row behind it, so their case page showed "—" for the
-- name, no address, no map link and "ไม่มีพิกัดบ้าน" even though the coordinates
-- were on file (client 11 ส.ค. 2569).
--
-- Access now ends only when the RECIPIENT has nothing left running.
-- ════════════════════════════════════════════════════════════════════════

create or replace function public.revoke_access_on_summary()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_remaining int;
  v_status public.course_status;
begin
  if new.report_type <> 'summary' or new.status <> 'completed' or new.course_id is null then
    return new;
  end if;

  select remaining_sessions into v_remaining
    from public.course_progress where course_id = new.course_id;
  select status into v_status from public.courses where id = new.course_id;

  -- Only end access once the course is actually finished.
  if coalesce(v_remaining, 1) > 0 and v_status is distinct from 'course_complete' then
    return new;
  end if;

  update public.courses
     set status = 'course_complete', completed_on = coalesce(completed_on, current_date)
   where id = new.course_id and status <> 'course_complete';

  -- Another course still running for this recipient → the therapist and the
  -- relatives must keep their access. Closing one course is not discharge.
  if exists (
    select 1 from public.courses c
     where c.patient_id = new.patient_id
       and c.id <> new.course_id
       and c.status in ('on_process', 'hold')
  ) then
    return new;
  end if;

  update public.relative_access
     set revoked = true
   where patient_id = new.patient_id and revoked = false;

  insert into public.audit_logs(actor_id, action, entity, entity_id, after, context)
  values (auth.uid(), 'access_revoke', 'patient', new.patient_id::text,
          jsonb_build_object('reason', 'summary_completed', 'course_id', new.course_id),
          jsonb_build_object('report_id', new.id));

  delete from public.patient_assignments where patient_id = new.patient_id;
  return new;
end $$;
revoke execute on function public.revoke_access_on_summary() from public, anon, authenticated;
