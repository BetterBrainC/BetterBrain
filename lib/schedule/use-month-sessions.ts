"use client";

import * as React from "react";
import { loadCalendarMonth } from "@/actions/calendar";
import type { CalendarSession } from "@/lib/data/queries";
import { monthKeyOf } from "@/lib/schedule/calendar-window";

/**
 * Sessions for the month the calendar cursor is on. The month is loaded the
 * first time the user moves to it, then cached.
 *
 * `initial` is the server-rendered window for `initialMonth`. When the page is
 * refreshed after an edit (router.refresh), it arrives as a new array. The
 * cache is then dropped, so no month keeps showing data from before the edit.
 */
export function useMonthSessions(
  initial: CalendarSession[],
  initialMonth: string,
  cursor: Date,
): { sessions: CalendarSession[]; loading: boolean; failed: boolean } {
  const month = monthKeyOf(cursor);
  const [cache, setCache] = React.useState<Record<string, CalendarSession[]>>(() => ({ [initialMonth]: initial }));
  const [failed, setFailed] = React.useState<string | null>(null);

  React.useEffect(() => {
    setCache({ [initialMonth]: initial });
    setFailed(null);
  }, [initial, initialMonth]);

  const have = cache[month];
  React.useEffect(() => {
    if (have) return;
    let alive = true;
    loadCalendarMonth(month)
      .then((list) => {
        if (alive) setCache((c) => ({ ...c, [month]: list }));
      })
      .catch(() => {
        if (alive) setFailed(month);
      });
    return () => {
      alive = false;
    };
  }, [month, have]);

  return { sessions: have ?? [], loading: !have && failed !== month, failed: failed === month };
}
