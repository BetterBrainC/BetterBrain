/** Name formatting shared by the calendars and assign board. */

/**
 * Given-name label for calendar chips and day lists (space is tight there).
 *
 * Splits on whitespace RUNS: two staff records were typed with a double space
 * ("กบ.จิรวดี··โพธิ"), and the old `split(" ")[1]` returned the empty string
 * between them, so their cases showed up as "ยังไม่ระบุพนักงาน"
 * (client 4 ส.ค. 2569). Falls back to the whole name for single-word records.
 */
export function shortEmployeeName(fullName: string | null | undefined): string {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "—";
  // Client 20 ส.ค. 2569: show the given name, not the surname. Thai staff records
  // carry a professional prefix glued to it ("กบ.ธัญญพัทธ์ เดคำกาศ" → "ธัญญพัทธ์").
  return parts[0]!.replace(/^[^\s.]{1,10}\./, "") || parts[0]!;
}
