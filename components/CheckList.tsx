"use client";

import type { AuditCheck, CheckStatus } from "@/lib/audit/types";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { IssueFix } from "./IssueFix";

interface CheckListProps {
  checks: AuditCheck[];
}

function StatusBadge({ status }: { status: CheckStatus }) {
  if (status === "pass") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Pass
      </span>
    );
  }
  if (status === "warning") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/90 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        Warning
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100/90 px-2.5 py-0.5 text-xs font-bold text-red-800 dark:bg-red-950 dark:text-red-300">
      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
      Fail
    </span>
  );
}

export function CheckList({ checks }: CheckListProps) {
  if (checks.length === 0) {
    return (
      <div className="mw-glass-card rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        No checks in this category.
      </div>
    );
  }

  return (
    <ul className="space-y-3.5" role="list">
      {checks.map((check) => (
        <li
          key={check.id}
          className="mw-glass-card rounded-2xl p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={check.status} />
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {check.title}
                </h3>
              </div>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 break-words">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Found: </span>
                {check.value}
              </p>
            </div>
          </div>

          <IssueFix
            explanation={check.explanation}
            fix={check.fix}
            defaultOpen={check.status === "fail"}
          />
        </li>
      ))}
    </ul>
  );
}
