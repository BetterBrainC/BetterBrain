import { describe, expect, test } from "vitest";
import { formatThaiMonth, bangkokMonthNow } from "./buddhist";

describe("formatThaiMonth", () => {
  test("renders a Bangkok year-month in Thai with the พ.ศ. year", () => {
    expect(formatThaiMonth("2026-08")).toBe("สิงหาคม 2569");
    expect(formatThaiMonth("2025-01")).toBe("มกราคม 2568");
    expect(formatThaiMonth("2026-12")).toBe("ธันวาคม 2569");
  });

  test("hands back anything it cannot parse rather than printing NaN", () => {
    expect(formatThaiMonth("2026-13")).toBe("2026-13");
    expect(formatThaiMonth("")).toBe("");
  });
});

describe("bangkokMonthNow", () => {
  // 2026-08-31 19:00 UTC is already 1 ก.ย. in Bangkok (UTC+7) — the month must roll.
  test("uses Bangkok's calendar, not UTC's", () => {
    expect(bangkokMonthNow(new Date("2026-08-31T19:00:00Z"))).toBe("2026-09");
    expect(bangkokMonthNow(new Date("2026-08-31T16:00:00Z"))).toBe("2026-08");
  });
});
