"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import { decideCourseOutcome, deleteCourse } from "@/actions/courses";

/**
 * Course progress + lifecycle (P7). At 0 remaining → "ครบคอร์ส" → Continue
 * (opens a new course) or No service (→ Summary + การวัดผล Score). The choice is
 * persisted to courses.outcome + status via decideCourseOutcome.
 */
export function CourseCard({
  used,
  booked = 0,
  total,
  bonus,
  patientId,
  courseId,
  label,
  takesNextBooking = false,
}: {
  used: number;
  /** Sessions already on the calendar for this course (may exceed `used`). */
  booked?: number;
  total: number;
  bonus: number;
  patientId: string;
  courseId: string;
  /** Set when the recipient holds more than one live course. */
  label?: string;
  /** This is the course a newly assigned session will land in. */
  takesNextBooking?: boolean;
}) {
  const router = useRouter();
  const base = total - bonus;
  const remaining = Math.max(total - used, 0);
  const pct = Math.min(100, Math.round((used / total) * 100));
  const complete = remaining === 0;
  const nearEnd = !complete && used >= base - 1; // session-9 style alert
  const courseType = base >= 30 ? "pkg_30" : "pkg_10_plus_1";
  const [decision, setDecision] = React.useState<null | "continue" | "no_service">(null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);

  async function remove() {
    if (!window.confirm("ลบคอร์สนี้? ใช้เมื่อลงข้อมูลผิดเท่านั้น")) return;
    setBusy(true);
    setErr(null);
    const res = await deleteCourse({ courseId, patientId });
    setBusy(false);
    if (res.error) return setErr(res.error);
    router.refresh();
  }

  async function decide(d: "continue" | "no_service") {
    // Client 20 ส.ค. 2569: both outcomes are hard to walk back, so confirm the tap.
    const ask =
      d === "continue"
        ? "ยืนยัน “ต่อคอร์ส”? ระบบจะเปิดคอร์สใหม่ให้ผู้รับบริการรายนี้"
        : "ยืนยัน “ไม่ต่อ”? ผู้รับบริการจะเป็นสถานะ No service และต้องทำ Summary report + การวัดผล";
    if (!window.confirm(ask)) return;
    setBusy(true);
    setErr(null);
    const res = await decideCourseOutcome({ patientId, courseId, decision: d, courseType });
    setBusy(false);
    if (res.error) return setErr(res.error);
    setDecision(d);
    router.refresh();
  }

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <CardTitle className="text-base">
          คอร์สการฟื้นฟู
          {label && <span className="ml-2 text-xs font-normal text-muted">{label}</span>}
        </CardTitle>
        <div className="flex items-center gap-1.5">
          {complete ? (
            <Badge tone="late">ครบคอร์ส</Badge>
          ) : nearEnd ? (
            <Badge tone="late">ใกล้ครบคอร์ส</Badge>
          ) : (
            <Badge tone="completed">กำลังดำเนินการ</Badge>
          )}
          {/* Escape hatch for a mistyped course — blocked server-side once the
              course has any session or report attached. */}
          {used === 0 && booked === 0 && (
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              aria-label="ลบคอร์สนี้"
              title="ลบคอร์ส (กรณีลงข้อมูลผิด)"
              className="rounded-md p-1.5 text-muted hover:bg-[var(--danger-bg)] hover:text-[var(--danger-fg)] disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span className="text-muted">
            ใช้ไป {used}/{total} ครั้ง{bonus ? ` (รวมแถม ${bonus})` : ""}
          </span>
          <span className="font-semibold text-navy tabular-nums">เหลือ {remaining}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-surface-sunken">
          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
        {booked > used && (
          <p className="text-xs text-muted">
            ลงคิวไว้แล้ว {booked}/{total} ครั้ง{booked >= total ? " — คอร์สนี้เต็มแล้ว" : ""}
          </p>
        )}
        {takesNextBooking && <p className="text-xs text-primary-700">คิวที่ลงใหม่จะเข้าคอร์สนี้</p>}
      </div>

      {complete && !decision && (
        <div className="space-y-2 rounded-md bg-surface-tint p-3">
          <p className="text-sm font-medium text-navy">ครบคอร์สแล้ว</p>
          <div className="flex gap-2">
            <Button size="sm" className="flex-1" disabled={busy} onClick={() => decide("continue")}>
              ต่อคอร์ส (Continue)
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="flex-1"
              disabled={busy}
              onClick={() => decide("no_service")}
            >
              ไม่ต่อ (No service)
            </Button>
          </div>
          {err && <p className="text-sm text-[var(--danger-fg)]">{err}</p>}
        </div>
      )}

      {decision === "no_service" && (
        <p className="rounded-md bg-[var(--surface-sunken)] px-3 py-2 text-sm text-muted">
          ตั้งสถานะ No service แล้ว — ทำ Summary report + ประเมิน Score (การวัดผล)
        </p>
      )}
      {/* Delete errors land here — the ครบคอร์ส block above may not be rendered. */}
      {err && !complete && <p className="text-sm text-[var(--danger-fg)]">{err}</p>}
    </Card>
  );
}
