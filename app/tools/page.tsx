"use client";

import { SeoToolsSuite } from "@/components/SeoToolsSuite";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function ToolsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 md:px-10 pt-28 pb-14 space-y-10">
        <section className="relative text-center space-y-5 py-3">
          <div
            aria-hidden="true"
            className="mw-dot-grid absolute -inset-x-6 inset-y-0 opacity-50 pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]"
          />
          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
              <span>Mahadevweb Official SEO Toolkit</span>
            </span>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
              24 Free Official{" "}
              <span className="relative inline-block mw-text-gradient">
                SEO Tools
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 14"
                  fill="none"
                  className="absolute left-0 -bottom-2 w-full h-3 text-sky-400"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M3 10C48 2 102 2 148 8C178 12 200 7 217 4"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mx-auto max-w-xl text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Generate XML Sitemaps, Robots.txt, JSON-LD Schema, Meta Tags, Hreflang, 301
              Redirects, and more in seconds.
            </p>
          </div>
        </section>

        <SeoToolsSuite />
      </main>

      <SiteFooter showAuditCta />
    </div>
  );
}
