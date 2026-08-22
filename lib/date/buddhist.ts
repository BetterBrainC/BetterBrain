/**
 * Buddhist-era (พ.ศ.) presentation helpers. Storage is ALWAYS UTC `timestamptz`;
 * พ.ศ. and Asia/Bangkok are presentation-only. Never store BE years.
 */
export const APP_TZ = "Asia/Bangkok";

type DateInput = Date | string | number;

function toDate(input: DateInput): Date {
  return input instanceof Date ? input : new Date(input);
}

/**
 * Canonical app-wide date format: "14 มิ.ย. 2569" (day · short month · พ.ศ. year).
 * Used everywhere a date is shown — keep ONE format across the whole system.
 * Pass opts to override only for special cases (e.g. weekday-only greetings).
 */
export function formatThaiDate(
  input: DateInput,
  opts: Intl.DateTimeFormatOptions = {},
): string {
  return new Intl.DateTimeFormat("th-TH-u-ca-buddhist", {
    timeZone: APP_TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  }).format(toDate(input));
}

/** Canonical Thai month names. One list for the whole app. */
export const THAI_MONTHS_FULL = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
] as const;

/** "2026-08" → "สิงหาคม 2569". Input is a Bangkok-local year-month. */
export function formatThaiMonth(yearMonth: string): string {
  const [y, m] = yearMonth.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return yearMonth;
  return `${THAI_MONTHS_FULL[m - 1]} ${y + 543}`;
}

/** Today's year-month in Asia/Bangkok, as "YYYY-MM". */
export function bangkokMonthNow(now: DateInput = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TZ,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(toDate(now));
  const y = parts.find((p) => p.type === "year")?.value ?? "";
  const m = parts.find((p) => p.type === "month")?.value ?? "";
  return `${y}-${m}`;
}

/** e.g. "14 มิ.ย. 2569 13.10 น." */
export function formatThaiDateTime(input: DateInput): string {
  const date = formatThaiDate(input, { month: "short" });
  return `${date} ${formatThaiTime(input)}`;
}

/**
 * Bare 24-hour clock in Bangkok time, Thai dot style, e.g. "13.10" (no "น.").
 * Use for building time ranges; for a standalone time use formatThaiTime.
 */
export function formatThaiClock(input: DateInput): string {
  return new Intl.DateTimeFormat("th-TH", {
    timeZone: APP_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(toDate(input))
    .replace(":", ".");
}

/** Standalone Thai time, e.g. "13.10 น." (dot separator + น. suffix). */
export function formatThaiTime(input: DateInput): string {
  return `${formatThaiClock(input)} น.`;
}

/** Buddhist-era year for the given instant in Bangkok time, e.g. 2569. */
export function buddhistYear(input: DateInput): number {
  const y = new Intl.DateTimeFormat("th-TH-u-ca-buddhist", {
    timeZone: APP_TZ,
    year: "numeric",
  }).format(toDate(input));
  return Number(y.replace(/\D/g, ""));
}
