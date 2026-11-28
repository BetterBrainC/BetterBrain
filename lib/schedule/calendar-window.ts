/**
 * Date windows for the month-at-a-time calendars.
 *
 * The calendars used to load every session ever booked and switch months on the
 * client, so the page got slower as the clinic's history grew. Now they load one
 * month at a time. A window is that month plus a week on each side, so a week view
 * that crosses into the next or previous month still has every visit it shows.
 */

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Days of padding on each side of a month window (one full week view). */
export const WINDOW_PAD_DAYS = 7;

export function isMonthKey(v: string): boolean {
  return MONTH_RE.test(v);
}

/** "YYYY-MM" for a local Date (the calendars keep their cursor as a local noon Date). */
export function monthKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function shiftISO(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Inclusive [from, to] dates of one calendar month. */
export function monthRange(month: string): { from: string; to: string } {
  const [y, m] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y!, m!, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, "0")}` };
}

/** Inclusive [from, to] dates the calendar loads for a month: the month ± one week. */
export function calendarMonthWindow(month: string): { from: string; to: string } {
  const { from, to } = monthRange(month);
  return { from: shiftISO(from, -WINDOW_PAD_DAYS), to: shiftISO(to, WINDOW_PAD_DAYS) };
}

/** Every "YYYY-MM" from `first` to `last` inclusive, newest first. */
export function monthsBetween(first: string, last: string): string[] {
  if (!isMonthKey(first) || !isMonthKey(last) || first > last) return [];
  const out: string[] = [];
  let [y, m] = first.split("-").map(Number) as [number, number];
  for (;;) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    out.push(key);
    if (key >= last) break;
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out.reverse();
}
