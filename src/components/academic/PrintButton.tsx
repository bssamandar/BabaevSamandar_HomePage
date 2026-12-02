"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="border-line text-accent hover:bg-accent-bg inline-flex items-center gap-1.5 rounded border px-3 py-2 text-sm"
    >
      <Printer size={15} aria-hidden /> {label}
    </button>
  );
}
