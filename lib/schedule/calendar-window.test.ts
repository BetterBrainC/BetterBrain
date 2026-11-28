import { describe, expect, it } from "vitest";
import { calendarMonthWindow, isMonthKey, monthKeyOf, monthRange, monthsBetween } from "./calendar-window";

describe("calendar windows", () => {
  it("covers the month plus a week each side, across a year boundary", () => {
    expect(calendarMonthWindow("2026-01")).toEqual({ from: "2025-12-25", to: "2026-02-07" });
    expect(calendarMonthWindow("2026-12")).toEqual({ from: "2026-11-24", to: "2027-01-07" });
  });

  it("knows February's length in leap and normal years", () => {
    expect(monthRange("2028-02")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
    expect(monthRange("2026-02")).toEqual({ from: "2026-02-01", to: "2026-02-28" });
  });

  it("keys a local date by its month", () => {
    expect(monthKeyOf(new Date(2026, 10, 28, 12))).toBe("2026-11");
  });

  it("validates month keys", () => {
    expect(isMonthKey("2026-11")).toBe(true);
    expect(isMonthKey("2026-13")).toBe(false);
    expect(isMonthKey("2026-1")).toBe(false);
    expect(isMonthKey("all")).toBe(false);
  });

  it("lists months newest first, across years", () => {
    expect(monthsBetween("2025-11", "2026-02")).toEqual(["2026-02", "2026-01", "2025-12", "2025-11"]);
    expect(monthsBetween("2026-05", "2026-05")).toEqual(["2026-05"]);
    expect(monthsBetween("2026-06", "2026-05")).toEqual([]);
  });
});
