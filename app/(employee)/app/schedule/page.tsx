import { EmployeeCalendar } from "@/components/employee/employee-calendar";
import { getCalendarMonth } from "@/lib/data/queries";
import { bangkokMonthNow } from "@/lib/date/buddhist";

export default async function SchedulePage() {
  // RLS scopes schedule_sessions to the employee's own cases. Only this month
  // renders on the server; other months load when the employee moves to them.
  const month = bangkokMonthNow();
  const sessions = await getCalendarMonth(month);
  return (
    <div className="space-y-4 px-[var(--gutter-page)] pt-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-navy">ปฏิทินนัดหมาย</h1>
      </header>
      <EmployeeCalendar initialSessions={sessions} initialMonth={month} />
    </div>
  );
}
