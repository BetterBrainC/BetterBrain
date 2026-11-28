import { AssignBoard } from "@/components/staff/assign-board";
import { getCalendarMonth, getSessionMonths, getPatients, getEmployees, getUpcomingSessions } from "@/lib/data/queries";
import { bangkokMonthNow } from "@/lib/date/buddhist";

export default async function AssignPage() {
  // Only this month renders on the server; the calendar loads other months on
  // demand, and the export reads its month when the button is pressed.
  const month = bangkokMonthNow();
  const [sessions, months, patients, employees, upcoming] = await Promise.all([
    getCalendarMonth(month),
    getSessionMonths(),
    getPatients(),
    getEmployees(),
    getUpcomingSessions(),
  ]);

  const empOpts = employees.map((e) => ({ id: e.id, name: e.full_name, code: e.employee_code }));

  return (
    <AssignBoard
      sessions={sessions}
      month={month}
      exportMonths={months}
      patients={patients.map((p) => ({ id: p.id, name: p.name }))}
      employees={empOpts}
      upcoming={upcoming}
    />
  );
}
