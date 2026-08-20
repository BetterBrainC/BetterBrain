import type { Database } from "@/lib/supabase/types";

type SessionRow = Database["public"]["Tables"]["schedule_sessions"]["Row"];

/**
 * Columns `deleteSession` reads before it removes a queue slot.
 *
 * Kept as a typed tuple, not a bare string: a PostgREST select is only a string,
 * so a typo passes tsc, the whole query 400s, and the caller sees "no row" rather
 * than "no such column". That is exactly how `session_date` / `slot` shipped on
 * 20 ส.ค. 2569 — neither column exists (they are `scheduled_date` /
 * `scheduled_start`), so every delete failed with "ไม่พบคิวนัดนี้".
 */
export const SESSION_DELETE_COLUMNS = [
  "id",
  "status",
  "patient_id",
  "employee_id",
  "scheduled_date",
  "scheduled_start",
] as const satisfies readonly (keyof SessionRow)[];

/** The same list as the PostgREST select string, so the two cannot drift. */
export const SESSION_DELETE_SELECT = SESSION_DELETE_COLUMNS.join(", ");

export type SessionDeleteRow = Pick<SessionRow, (typeof SESSION_DELETE_COLUMNS)[number]>;
