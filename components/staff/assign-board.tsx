"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { AssignModal } from "@/components/staff/assign-modal";
import { SubstituteModal } from "@/components/staff/substitute-modal";
import { SchedulingCalendar } from "@/components/staff/scheduling-calendar";
import { ExportButton } from "@/components/staff/export-button";
import { SESSION_STATUS_LABEL } from "@/lib/i18n/th";
import { formatThaiDate } from "@/lib/date/buddhist";
import type { CalendarSession } from "@/lib/data/queries";

type Opt = { id: string; name: string };
type EmpOpt = { id: string; name: string; code: string | null };
type SessionOpt = { id: string; label: string };

/**
 * Client shell for the มอบหมายงาน page: owns the assign-sheet state so the
 * header button AND clicking an empty calendar day both open the same
 * AssignModal (the day click prefills that date).
 */
export function AssignBoard({
  sessions,
  patients,
  employees,
  upcoming,
}: {
  sessions: CalendarSession[];
  patients: Opt[];
  employees: EmpOpt[];
  upcoming: SessionOpt[];
}) {
  const [assignOpen, setAssignOpen] = React.useState(false);
  const [assignDate, setAssignDate] = React.useState<string | undefined>(undefined);

  // Client 20 ส.ค. 2569: the month on screen, exported as-is.
  const exportRows = React.useMemo(
    () =>
      sessions.map((s) => [
        formatThaiDate(s.dateISO),
        s.timeLabel,
        s.patientFull,
        s.employeeFull,
        s.program ?? "",
        s.kind === "assessment" ? "ประเมิน" : "ฝึก",
        SESSION_STATUS_LABEL[s.status] ?? s.status,
        s.isSpecial ? "ใช่" : "",
        s.isSpecial && s.specialAmount ? s.specialAmount : "",
        s.address ?? "",
      ]),
    [sessions],
  );

  function openCreate(iso?: string) {
    setAssignDate(iso);
    setAssignOpen(true);
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">มอบหมายงาน</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <ExportButton
            filename={`มอบหมายงาน-${sessions[0]?.dateISO?.slice(0, 7) ?? "ทั้งหมด"}`}
            headers={["วันที่", "เวลา", "ผู้รับบริการ", "พนักงาน", "โปรแกรม", "ประเภท", "สถานะ", "เคสพิเศษ", "ค่าเคสพิเศษ", "ที่อยู่"]}
            rows={exportRows}
          />
          <SubstituteModal employees={employees} sessions={upcoming} />
          <Button onClick={() => openCreate()}>+ มอบหมายงาน</Button>
        </div>
      </header>

      <SchedulingCalendar sessions={sessions} employees={employees} onCreateForDate={openCreate} />

      <AssignModal
        patients={patients}
        employees={employees}
        open={assignOpen}
        onOpenChange={setAssignOpen}
        initialDate={assignDate}
      />
    </div>
  );
}
