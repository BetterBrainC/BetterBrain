"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { AssignModal } from "@/components/staff/assign-modal";
import { SubstituteModal } from "@/components/staff/substitute-modal";
import { SchedulingCalendar } from "@/components/staff/scheduling-calendar";
import { ExportButton } from "@/components/staff/export-button";
import { SESSION_STATUS_LABEL } from "@/lib/i18n/th";
import { formatThaiDate, formatThaiMonth, bangkokMonthNow } from "@/lib/date/buddhist";
import { Select } from "@/components/ui/field";
import { loadSessionsForExport } from "@/actions/calendar";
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
  month,
  exportMonths,
  patients,
  employees,
  upcoming,
}: {
  /** Server-rendered calendar window for `month`. */
  sessions: CalendarSession[];
  month: string;
  /** Months from the first to the last booked session, newest first. */
  exportMonths: string[];
  patients: Opt[];
  employees: EmpOpt[];
  upcoming: SessionOpt[];
}) {
  const [assignOpen, setAssignOpen] = React.useState(false);
  const [assignDate, setAssignDate] = React.useState<string | undefined>(undefined);

  // Export one month by default; "ทุกเดือน" is the whole history (client 21 ส.ค. 2569).
  // The rows are read only when the button is pressed, so the page never loads
  // the full schedule up front.
  const [exportMonth, setExportMonth] = React.useState(() => {
    const here = bangkokMonthNow();
    return exportMonths.includes(here) ? here : (exportMonths[0] ?? here);
  });

  const getExportRows = React.useCallback(
    async () =>
      (await loadSessionsForExport(exportMonth)).map((s) => [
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
    [exportMonth],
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
          <Select
            value={exportMonth}
            onChange={(e) => setExportMonth(e.target.value)}
            aria-label="เดือนที่จะ Export"
            className="w-auto"
          >
            {exportMonths.map((m) => (
              <option key={m} value={m}>{formatThaiMonth(m)}</option>
            ))}
            <option value="all">ทุกเดือน</option>
          </Select>
          <ExportButton
            filename={`มอบหมายงาน-${exportMonth === "all" ? "ทุกเดือน" : formatThaiMonth(exportMonth).replace(" ", "-")}`}
            headers={["วันที่", "เวลา", "ผู้รับบริการ", "พนักงาน", "โปรแกรม", "ประเภท", "สถานะ", "เคสพิเศษ", "ค่าเคสพิเศษ", "ที่อยู่"]}
            getRows={getExportRows}
          />
          <SubstituteModal employees={employees} sessions={upcoming} />
          <Button onClick={() => openCreate()}>+ มอบหมายงาน</Button>
        </div>
      </header>

      <SchedulingCalendar initialSessions={sessions} initialMonth={month} employees={employees} onCreateForDate={openCreate} />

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
