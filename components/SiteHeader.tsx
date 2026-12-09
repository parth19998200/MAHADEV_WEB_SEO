"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun, Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const NAV_ITEMS = [
  { href: "/", label: "SEO Audit" },
  { href: "/keywords", label: "Keyword Research" },
  { href: "/tools", label: "24 SEO Tools" },
];

const EXTERNAL_LINKS = [
  { href: "https://mahadevweb.co.in/services", label: "Services" },
  { href: "https://mahadevweb.co.in/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [darkMode, setDarkMode] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("mw-theme");
    const isDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, window.scrollY / max));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function toggleDarkMode() {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("mw-theme", next ? "dark" : "light");
      return next;
    });
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 border-b transition-all duration-300 print:hidden ${
        scrollProgress > 0.01
          ? "bg-[#f0f7fa]/92 backdrop-blur-lg border-sky-200/80 py-2.5 shadow-lg shadow-sky-900/5 dark:bg-slate-950/90 dark:border-sky-900/60"
          : "bg-[#f0f7fa]/85 backdrop-blur-md border-sky-100/80 py-3.5 dark:bg-slate-950/80 dark:border-sky-900/40"
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-gradient-to-r from-sky-400 via-sky-500 to-cyan-500 transition-transform duration-75"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between gap-4">
        <Logo />

        {/* Desktop Nav */}
        <nav aria-label="Main" className="hidden lg:flex items-center gap-1.5">
          {NAV_ITEMS.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "bg-sky-500/15 text-sky-800 font-bold dark:bg-sky-500/25 dark:text-sky-300"
                    : "text-gray-800 hover:text-sky-600 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-slate-900"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          {EXTERNAL_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-full text-sm font-semibold text-gray-800 hover:text-sky-600 hover:bg-white/70 transition-all duration-200 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="https://mahadevweb.co.in/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold shadow-md shadow-sky-700/20 transition-colors"
          >
            Start Project
          </a>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sky-200 bg-white/85 text-slate-700 hover:bg-white hover:text-sky-700 shadow-xs focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-sky-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-sky-200 bg-white/85 text-slate-700 dark:border-sky-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {menuOpen && (
        <div className="lg:hidden border-t border-sky-200/70 bg-[#f0f7fa]/95 backdrop-blur-lg px-6 py-4 space-y-2 dark:border-sky-900/50 dark:bg-slate-950/95">
          {NAV_ITEMS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className={`block rounded-xl px-4 py-2.5 text-sm font-bold ${
                isActive(l.href)
                  ? "bg-sky-500/15 text-sky-800 dark:text-sky-300"
                  : "text-slate-700 dark:text-slate-200"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {EXTERNAL_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200"
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
