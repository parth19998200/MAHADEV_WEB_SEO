import type { AuditReport } from "@/lib/audit/types";
import { CheckCircle2, AlertTriangle, XCircle, ExternalLink, Clock, Zap } from "lucide-react";

interface ScoreCardProps {
  report: AuditReport;
}

function getScoreTheme(score: number) {
  if (score >= 80) {
    return {
      stroke: "stroke-emerald-500 dark:stroke-emerald-400",
      text: "text-emerald-600 dark:text-emerald-400",
      badgeBg:
        "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
      label: "Good SEO Health",
    };
  }
  if (score >= 50) {
    return {
      stroke: "stroke-amber-500 dark:stroke-amber-400",
      text: "text-amber-600 dark:text-amber-400",
      badgeBg:
        "bg-amber-500/10 text-amber-700 border-amber-500/25 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
      label: "Needs Improvement",
    };
  }
  return {
    stroke: "stroke-red-500 dark:stroke-red-400",
    text: "text-red-600 dark:text-red-400",
    badgeBg:
      "bg-red-500/10 text-red-700 border-red-500/25 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
    label: "Critical Issues Found",
  };
}

export function ScoreCard({ report }: ScoreCardProps) {
  const theme = getScoreTheme(report.score);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (report.score / 100) * circumference;

  const passedCount = report.checks.filter((c) => c.status === "pass").length;
  const warningCount = report.checks.filter((c) => c.status === "warning").length;
  const failedCount = report.checks.filter((c) => c.status === "fail").length;

  return (
    <section
      aria-label="Overall SEO Score"
      className="mw-glass-card mw-page-in relative overflow-hidden rounded-[28px] p-6 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="mw-dot-grid absolute inset-0 opacity-30 pointer-events-none"
      />
      <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-8">
        {/* Radial Score Gauge */}
        <div className="relative flex items-center justify-center shrink-0 rounded-full bg-white/80 dark:bg-slate-900/70 p-2 shadow-sm border border-sky-100 dark:border-sky-900/50">
          <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              strokeWidth="10"
              className="stroke-sky-100 dark:stroke-slate-800"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className={`${theme.stroke} transition-all duration-700 ease-out`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-extrabold tracking-tight ${theme.text}`}>
              {report.score}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              out of 100
            </span>
          </div>
        </div>

        {/* Summary Details */}
        <div className="flex-1 text-center md:text-left min-w-0 w-full">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-2.5">
            <span
              className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-bold ${theme.badgeBg}`}
            >
              {theme.label}
            </span>
            {report.cached && (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-white/85 px-3 py-1 text-xs font-semibold text-sky-700 dark:border-sky-800 dark:bg-slate-900/80 dark:text-sky-300">
                <Zap className="h-3 w-3" aria-hidden="true" />
                Cached result
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 truncate">
            <a
              href={report.finalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-sky-700 dark:hover:text-sky-400 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 rounded"
            >
              <span className="truncate">{report.finalUrl}</span>
              <ExternalLink className="h-4 w-4 shrink-0 text-sky-500" aria-hidden="true" />
            </a>
          </h2>

          <p className="mt-1 flex items-center justify-center md:justify-start gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
            <span>
              Audited in {(report.durationMs / 1000).toFixed(2)}s • {report.checks.length} checks run
            </span>
          </p>

          {/* Status Counts */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-emerald-200/80 bg-white/85 px-3.5 py-3 shadow-xs dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center justify-center md:justify-start gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-lg font-extrabold">{passedCount}</span>
              </div>
              <p className="text-xs font-semibold text-slate-600 dark:text-emerald-300/80">
                Passed
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200/80 bg-white/85 px-3.5 py-3 shadow-xs dark:border-amber-900/60 dark:bg-amber-950/30">
              <div className="flex items-center justify-center md:justify-start gap-1.5 text-amber-700 dark:text-amber-400">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-lg font-extrabold">{warningCount}</span>
              </div>
              <p className="text-xs font-semibold text-slate-600 dark:text-amber-300/80">
                Warnings
              </p>
            </div>

            <div className="rounded-2xl border border-red-200/80 bg-white/85 px-3.5 py-3 shadow-xs dark:border-red-900/60 dark:bg-red-950/30">
              <div className="flex items-center justify-center md:justify-start gap-1.5 text-red-700 dark:text-red-400">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-lg font-extrabold">{failedCount}</span>
              </div>
              <p className="text-xs font-semibold text-slate-600 dark:text-red-300/80">
                Failed
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
