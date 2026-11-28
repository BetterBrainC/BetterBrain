"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

type Rows = (string | number)[][];

function csvCell(v: string | number): string {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function downloadCsv(filename: string, headers: string[], rows: Rows) {
  const matrix = [headers, ...rows];
  const csv = matrix.map((cols) => cols.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Client-side CSV export (UTF-8 BOM so Thai opens correctly in Excel).
 *
 * Pass `rows` when the data is already on the page. Pass `getRows` to read it
 * only when the button is pressed, so the page doesn't have to load a whole
 * history just in case someone exports it.
 */
export function ExportButton({
  filename,
  headers,
  rows,
  getRows,
  label = "Export Excel/CSV",
}: {
  filename: string;
  headers: string[];
  rows?: Rows;
  getRows?: () => Promise<Rows>;
  label?: string;
}) {
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  async function download() {
    setMessage(null);
    if (!getRows) {
      downloadCsv(filename, headers, rows ?? []);
      return;
    }
    setBusy(true);
    try {
      const fetched = await getRows();
      if (fetched.length === 0) setMessage("ไม่มีข้อมูลในช่วงที่เลือก");
      else downloadCsv(filename, headers, fetched);
    } catch {
      setMessage("ส่งออกข้อมูลไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <Button variant="secondary" onClick={download} disabled={busy || (!getRows && (rows ?? []).length === 0)}>
        <Download className="h-4 w-4" /> {busy ? "กำลังเตรียมไฟล์…" : label}
      </Button>
      {message && <span className="text-2xs text-muted" role="status">{message}</span>}
    </span>
  );
}
