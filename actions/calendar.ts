"use server";

import { getCurrentUser } from "@/lib/auth";
import {
  getCalendarMonth,
  getCalendarSessions,
  getRecipientCounts,
  type CalendarSession,
} from "@/lib/data/queries";
import { isMonthKey, monthRange } from "@/lib/schedule/calendar-window";

/**
 * One month of the calendar (the month ± one week), loaded when the user moves
 * to it. Any signed-in user may ask. RLS on schedule_sessions limits an
 * employee to their own cases, the same as the page's first render.
 */
export async function loadCalendarMonth(month: string): Promise<CalendarSession[]> {
  const u = await getCurrentUser();
  if (!u || u.profile?.is_enabled === false || !isMonthKey(month)) return [];
  return getCalendarMonth(month);
}

/** Staff export of มอบหมายงาน: one exact month, or "all" for the whole history. */
export async function loadSessionsForExport(month: string): Promise<CalendarSession[]> {
  const u = await getCurrentUser();
  const role = u?.profile?.role;
  if ((role !== "admin" && role !== "director") || u?.profile?.is_enabled === false) return [];
  if (month === "all") return getCalendarSessions();
  if (!isMonthKey(month)) return [];
  return getCalendarSessions(monthRange(month));
}

/** Distinct-recipient counts for one year (patients-page chart). Staff only. */
export async function loadRecipientCounts(year: number): Promise<Record<string, number>> {
  const u = await getCurrentUser();
  const role = u?.profile?.role;
  if ((role !== "admin" && role !== "director") || u?.profile?.is_enabled === false) return {};
  return getRecipientCounts(year);
}
