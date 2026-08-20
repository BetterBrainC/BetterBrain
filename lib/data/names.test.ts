import { describe, expect, test } from "vitest";
import { shortEmployeeName } from "./names";

describe("shortEmployeeName", () => {
  // Client 20 ส.ค. 2569 asked for the given name; the day list used to show surnames.
  test("returns the given name, not the surname", () => {
    expect(shortEmployeeName("กบ.ธัญญพัทธ์ เดคำกาศ")).toBe("ธัญญพัทธ์");
    expect(shortEmployeeName("สมชาย ทัพชัย")).toBe("สมชาย");
  });

  test("strips the professional prefix glued to the given name", () => {
    expect(shortEmployeeName("พญ.ศิริพร วงศ์ทอง")).toBe("ศิริพร");
    expect(shortEmployeeName("นก.อรุณ ขาวสอาด")).toBe("อรุณ");
  });

  // Regression: two records carry a double space (client 4 ส.ค. 2569) and used to
  // resolve to "" → the case rendered as "ยังไม่ระบุพนักงาน".
  test("survives whitespace runs between name parts", () => {
    expect(shortEmployeeName("กบ.จิรวดี  โพธิ")).toBe("จิรวดี");
  });

  test("falls back to the whole name for single-word records", () => {
    expect(shortEmployeeName("ธนายุ")).toBe("ธนายุ");
  });

  test("a bare prefix is kept rather than emptied", () => {
    expect(shortEmployeeName("กบ.")).toBe("กบ.");
  });

  test("missing names render as an em dash", () => {
    expect(shortEmployeeName(null)).toBe("—");
    expect(shortEmployeeName(undefined)).toBe("—");
    expect(shortEmployeeName("   ")).toBe("—");
  });
});
