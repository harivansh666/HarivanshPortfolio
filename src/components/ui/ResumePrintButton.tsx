"use client";
import { Printer } from "lucide-react";

export default function ResumePrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-primary text-xs flex items-center gap-1.5">
      <Printer size={13} /> Print
    </button>
  );
}
