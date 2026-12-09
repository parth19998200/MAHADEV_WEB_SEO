"use client";

import { useState, type FormEvent } from "react";
import { Globe, Search, Loader2, Layers, FileText } from "lucide-react";
import type { AuditMode } from "@/lib/audit/types";
import { ThemeSelect } from "./ThemeSelect";

interface AuditFormProps {
  onSubmit: (url: string, mode: AuditMode, maxPages: number) => void;
  isLoading: boolean;
  initialUrl?: string;
}

function normalizeClientUrl(raw: string): { valid: boolean; normalized: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, normalized: "", error: "Please enter a website URL." };
  }

  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return { valid: false, normalized: "", error: "Only http:// and https:// URLs are supported." };
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(withScheme);
    if (!parsed.hostname || (!parsed.hostname.includes(".") && parsed.hostname !== "localhost")) {
      return {
        valid: false,
        normalized: "",
        error: "Please enter a valid domain name (for example: example.com).",
      };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalized: "",
      error: "Please enter a valid website URL (for example: https://example.com).",
    };
  }
}

export function AuditForm({ onSubmit, isLoading, initialUrl = "" }: AuditFormProps) {
  const [input, setInput] = useState(initialUrl);
  const [mode, setMode] = useState<AuditMode>("crawl");
  const [maxPages, setMaxPages] = useState<number>(25);
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = normalizeClientUrl(input);
    if (!result.valid) {
      setValidationError(result.error ?? "Invalid URL.");
      return;
    }

    setValidationError(null);
    setInput(result.normalized);
    onSubmit(result.normalized, mode, maxPages);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-2xl mx-auto space-y-3.5">
      {/* Mode & Crawl Depth Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div
          role="group"
          aria-label="Audit mode"
          className="inline-flex rounded-full border border-sky-200/80 bg-white/80 p-1 shadow-xs dark:border-sky-900/60 dark:bg-slate-900/80"
        >
          <button
            type="button"
            onClick={() => setMode("crawl")}
            disabled={isLoading}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              mode === "crawl"
                ? "bg-sky-700 text-white shadow-xs dark:bg-sky-600"
                : "text-slate-600 hover:text-sky-700 dark:text-slate-300"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Full Site Crawl</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("single")}
            disabled={isLoading}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              mode === "single"
                ? "bg-sky-700 text-white shadow-xs dark:bg-sky-600"
                : "text-slate-600 hover:text-sky-700 dark:text-slate-300"
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Single Page</span>
          </button>
        </div>

        {mode === "crawl" && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span className="text-slate-500 dark:text-slate-400">Max pages:</span>
            <ThemeSelect
              ariaLabel="Max pages to crawl"
              compact
              disabled={isLoading}
              value={String(maxPages)}
              onChange={(val) => setMaxPages(Number(val))}
              options={[
                { value: "25", label: "25 pages" },
                { value: "50", label: "50 pages" },
                { value: "100", label: "100 pages" },
              ]}
            />
          </div>
        )}
      </div>

      {/* URL Input Bar */}
      <div>
        <label htmlFor="audit-url-input" className="sr-only">
          Website URL to audit
        </label>
        <div className="mw-glass-card rounded-full p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 transition-shadow focus-within:ring-2 focus-within:ring-sky-500/40">
          <div className="relative flex-1 flex items-center">
            <Globe
              className="pointer-events-none absolute left-4 h-5 w-5 text-sky-600 dark:text-sky-400"
              aria-hidden="true"
            />
            <input
              id="audit-url-input"
              name="url"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="Enter a website URL (e.g. example.com)"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (validationError) setValidationError(null);
              }}
              disabled={isLoading}
              aria-invalid={Boolean(validationError)}
              aria-describedby={validationError ? "audit-url-error" : undefined}
              className="w-full rounded-full bg-transparent pl-12 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-500 focus:outline-none disabled:opacity-60 dark:text-slate-100 dark:placeholder:text-slate-400"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mw-shine inline-flex items-center justify-center gap-2 rounded-full bg-sky-700 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-700/25 transition hover:bg-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-sky-600 dark:hover:bg-sky-500 dark:focus:ring-offset-slate-950"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{mode === "crawl" ? "Crawling..." : "Auditing..."}</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Run Audit</span>
              </>
            )}
          </button>
        </div>

        {validationError && (
          <p
            id="audit-url-error"
            role="alert"
            className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400"
          >
            {validationError}
          </p>
        )}
      </div>

      {/* 1-Click Sample Domains */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium">Try:</span>
        {["https://mahadevweb.space", "https://nextjs.org", "https://example.com"].map((sample) => (
          <button
            key={sample}
            type="button"
            disabled={isLoading}
            onClick={() => {
              setValidationError(null);
              setInput(sample);
              onSubmit(sample, mode, maxPages);
            }}
            className="rounded-full border border-sky-200/80 bg-white/75 px-3 py-1 font-semibold text-sky-700 hover:bg-white hover:border-sky-300 transition disabled:opacity-50 dark:border-sky-900/60 dark:bg-slate-900/70 dark:text-sky-300"
          >
            {sample.replace("https://", "")}
          </button>
        ))}
      </div>
    </form>
  );
}
