"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="mw-glass-card rounded-[28px] p-8 sm:p-10 max-w-md w-full text-center space-y-4">
        <span className="inline-block rounded-full bg-red-500/10 px-3.5 py-1 text-xs font-bold text-red-700 dark:text-red-300">
          Something went wrong
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Unable to load this page
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          An unexpected error occurred. Please try again.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="mw-shine inline-flex items-center justify-center rounded-full bg-sky-700 hover:bg-sky-800 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-sky-700/25 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    </main>
  );
}
