"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Wrench } from "lucide-react";

interface IssueFixProps {
  explanation: string;
  fix: string;
  defaultOpen?: boolean;
}

export function IssueFix({ explanation, fix, defaultOpen = false }: IssueFixProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-700 transition hover:bg-sky-500/15 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/25"
      >
        <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{open ? "Hide how to fix" : "How to fix"}</span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="mt-2.5 rounded-2xl border border-sky-100 bg-white/80 p-4 text-sm text-slate-700 dark:border-sky-900/50 dark:bg-slate-950/60 dark:text-slate-300 space-y-1.5">
          <p>
            <span className="font-bold text-slate-900 dark:text-slate-100">Why it matters: </span>
            {explanation}
          </p>
          <p>
            <span className="font-bold text-slate-900 dark:text-slate-100">Recommended fix: </span>
            {fix}
          </p>
        </div>
      )}
    </div>
  );
}
