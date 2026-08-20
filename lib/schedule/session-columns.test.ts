import { describe, expect, test } from "vitest";
import { SESSION_DELETE_COLUMNS, SESSION_DELETE_SELECT } from "./session-columns";

describe("SESSION_DELETE_COLUMNS", () => {
  // Regression, client 21 ส.ค. 2569: the select asked for session_date / slot.
  // Neither exists, so PostgREST rejected the query and every delete reported
  // "ไม่พบคิวนัดนี้" while the queue stayed on screen.
  test("never asks for the columns that broke delete", () => {
    expect(SESSION_DELETE_COLUMNS).not.toContain("session_date");
    expect(SESSION_DELETE_COLUMNS).not.toContain("slot");
  });

  test("asks for the real date columns", () => {
    expect(SESSION_DELETE_COLUMNS).toContain("scheduled_date");
    expect(SESSION_DELETE_COLUMNS).toContain("scheduled_start");
  });

  test("the select string is the column list", () => {
    expect(SESSION_DELETE_SELECT).toBe("id, status, patient_id, employee_id, scheduled_date, scheduled_start");
  });
});
