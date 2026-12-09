"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface ThemeSelectOption {
  value: string;
  label: string;
}

interface ThemeSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: ThemeSelectOption[];
  ariaLabel?: string;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

export function ThemeSelect({
  value,
  onChange,
  options,
  ariaLabel,
  disabled = false,
  compact = false,
  className = "",
}: ThemeSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full inline-flex items-center justify-between gap-2 rounded-full border border-sky-200/90 bg-white/90 text-slate-800 shadow-xs transition hover:border-sky-400 hover:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/40 disabled:opacity-60 dark:border-sky-800 dark:bg-slate-900/90 dark:text-slate-100 dark:hover:border-sky-600 ${
          compact ? "px-3 py-1 text-xs font-bold" : "px-4 py-3 text-sm font-semibold"
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`shrink-0 text-sky-600 dark:text-sky-400 transition-transform duration-200 ${
            compact ? "h-3.5 w-3.5" : "h-4 w-4"
          } ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 min-w-[160px] top-full mt-2 z-40 rounded-2xl border border-sky-200/90 bg-white/95 backdrop-blur-xl p-1.5 shadow-xl shadow-sky-900/10 dark:border-sky-800 dark:bg-slate-900/95"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                    isSelected
                      ? "bg-sky-700 text-white shadow-xs dark:bg-sky-600"
                      : "text-slate-700 hover:bg-sky-50 hover:text-sky-800 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
