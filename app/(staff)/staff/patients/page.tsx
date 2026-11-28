import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PatientsTable } from "@/components/staff/patients-table";
import { PatientCharts } from "@/components/staff/patient-charts";
import { getPatients, getPatientStats, getRecipientCounts, bangkokToday } from "@/lib/data/queries";

export default async function PatientsPage() {
  // The chart opens on this year; other years load when the user picks a date in them.
  const year = Number(bangkokToday().slice(0, 4));
  const [patients, stats, counts] = await Promise.all([
    getPatients(),
    getPatientStats(),
    getRecipientCounts(year),
  ]);
  return (
    <div className="space-y-5">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">ผู้รับบริการ</h1>
        </div>
        <Link href="/staff/patients/new">
          <Button>+ เพิ่มผู้รับบริการ</Button>
        </Link>
      </header>
      <PatientCharts stats={stats} counts={counts} countsYear={year} />
      <PatientsTable patients={patients} />
    </div>
  );
}
