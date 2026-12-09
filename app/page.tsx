"use client";

import { useState } from "react";
import {
  Copy,
  Check,
  Download,
  AlertCircle,
  Gauge,
  Printer,
} from "lucide-react";
import { AuditForm } from "@/components/AuditForm";
import { ScoreCard } from "@/components/ScoreCard";
import { CheckList } from "@/components/CheckList";
import { SiteCrawlTable } from "@/components/SiteCrawlTable";
import { SeoInsightsPanel } from "@/components/SeoInsightsPanel";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  AnimatedLocalSeoRadarSVG,
  AnimatedCodeLabSVG,
  AnimatedRocketSpeedSVG,
  AnimatedCyberShieldSVG,
} from "@/components/AnimatedSvgIcons";
import type { AuditMode, AuditReport, CheckCategory } from "@/lib/audit/types";

const CATEGORY_ORDER: CheckCategory[] = [
  "meta",
  "headings",
  "images",
  "links",
  "technical",
  "social",
];

function buildPlainTextSummary(report: AuditReport): string {
  const lines: string[] = [
    `Mahadevweb SEO Audit Report`,
    `URL: ${report.finalUrl}`,
    `Score: ${report.score}/100`,
    `Audited: ${new Date(report.fetchedAt).toLocaleString()}`,
    ``,
    `Category Scores:`,
  ];

  for (const key of CATEGORY_ORDER) {
    const cat = report.categories[key];
    lines.push(
      `- ${cat.label}: ${cat.score}/100 (${cat.passed} pass, ${cat.warnings} warning, ${cat.failed} fail)`
    );
  }

  const issues = report.checks.filter((c) => c.status !== "pass");
  lines.push(``);
  if (issues.length === 0) {
    lines.push(`All checks passed!`);
  } else {
    lines.push(`Issues & Warnings (${issues.length}):`);
    for (const item of issues) {
      lines.push(`[${item.status.toUpperCase()}] ${item.title}: ${item.value}`);
      lines.push(`  Fix: ${item.fix}`);
    }
  }

  return lines.join("\n");
}

function scoreColorClass(score: number): string {
  if (score >= 80) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

export default function HomePage() {
  const [report, setReport] = useState<AuditReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | CheckCategory>("all");
  const [copied, setCopied] = useState(false);

  async function handleRunAudit(url: string, mode: AuditMode, maxPages: number) {
    setIsLoading(true);
    setError(null);
    setReport(null);
    setActiveTab("all");

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, mode, maxPages }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not complete the SEO audit. Please try again.");
        return;
      }

      setReport(data as AuditReport);
    } catch {
      setError("Network error while connecting to the audit service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCopySummary() {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(buildPlainTextSummary(report));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be blocked in some contexts
    }
  }

  function handleDownloadJson() {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const host = (() => {
      try {
        return new URL(report.finalUrl).hostname.replace(/[^a-z0-9.-]/gi, "_");
      } catch {
        return "site";
      }
    })();
    a.href = url;
    a.download = `seo-audit-${host}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filteredChecks =
    report === null
      ? []
      : activeTab === "all"
        ? report.checks
        : report.checks.filter((c) => c.category === activeTab);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 md:px-10 pt-28 pb-12 space-y-10">
        {/* Hero & Form */}
        <section className="relative text-center space-y-6 py-4">
          <div
            aria-hidden="true"
            className="mw-dot-grid absolute -inset-x-6 inset-y-0 opacity-50 pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]"
          />

          <div className="relative z-10 space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
              <span>Instant Technical &amp; On-Page SEO Check</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
              Free SEO Tool &amp; Audit by{" "}
              <span className="relative inline-block mw-text-gradient">
                Mahadevweb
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
              Enter any website URL to get a 0–100 SEO score, spot issues fast, and read simple,
              plain-English steps to fix them.
            </p>

            <div className="pt-2">
              <AuditForm onSubmit={handleRunAudit} isLoading={isLoading} />
            </div>
          </div>
        </section>

        {/* Loading State */}
        {isLoading && (
          <section
            aria-live="polite"
            className="mw-glass-card space-y-6 rounded-[28px] p-6 sm:p-8"
          >
            <div className="flex flex-col items-center justify-center gap-3 text-sky-700 dark:text-sky-400">
              <AnimatedLocalSeoRadarSVG className="w-24 h-24" />
              <p className="text-base font-bold">Analysing your site...</p>
            </div>
            <div className="space-y-3 animate-pulse">
              <div className="h-24 rounded-2xl bg-sky-100/80 dark:bg-slate-800/80" />
              <div className="h-14 rounded-2xl bg-sky-100/70 dark:bg-slate-800/70" />
              <div className="h-14 rounded-2xl bg-sky-100/70 dark:bg-slate-800/70" />
            </div>
          </section>
        )}

        {/* Feature Highlights with Animated SVGs (shown before first audit) */}
        {!report && !isLoading && !error && (
          <section aria-label="SEO Audit Capabilities" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                svg: <AnimatedLocalSeoRadarSVG className="w-20 h-20" />,
                title: "Full-Site Crawl",
                desc: "Scans internal links, XML sitemaps, broken 4xx/5xx URLs & duplicate content.",
              },
              {
                svg: <AnimatedCodeLabSVG className="w-20 h-20" />,
                title: "On-Page & Schema",
                desc: "Audits titles, meta tags, H1 hierarchy, keywords, SERP preview & JSON-LD.",
              },
              {
                svg: <AnimatedRocketSpeedSVG className="w-20 h-20" />,
                title: "Speed & Vitals",
                desc: "Checks server response time, redirect chains, images & PageSpeed scores.",
              },
              {
                svg: <AnimatedCyberShieldSVG className="w-20 h-20" />,
                title: "HTTPS & Security",
                desc: "Verifies SSL, HSTS, nosniff headers, robots.txt & search indexability.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="mw-glass-card rounded-[28px] p-6 flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="mb-3">{card.svg}</div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {card.desc}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Error Message */}
        {error && !isLoading && (
          <div
            role="alert"
            className="mw-glass-card flex items-start gap-3 rounded-2xl border-red-200/80 bg-red-50/85 p-5 text-red-800 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-300"
          >
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">Audit could not be completed</h2>
              <p className="mt-0.5 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Report Display */}
        {report && !isLoading && (
          <div className="space-y-6">
            <ScoreCard report={report} />

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-5 py-2.5 text-sm font-bold text-slate-700 shadow-xs transition hover:bg-white hover:text-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-sky-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                      <span>Copy summary</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-5 py-2.5 text-sm font-bold text-slate-700 shadow-xs transition hover:bg-white hover:text-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-sky-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span>Download JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-5 py-2.5 text-sm font-bold text-slate-700 shadow-xs transition hover:bg-white hover:text-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-sky-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 print:hidden"
                >
                  <Printer className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span>Print / Save PDF</span>
                </button>
              </div>
            </div>

            {/* Optional Google PageSpeed Insights */}
            {report.pagespeed ? (
              <section
                aria-label="Google PageSpeed Insights Mobile Scores"
                className="mw-glass-card rounded-[28px] p-5 sm:p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Gauge className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                    Google PageSpeed Insights (Mobile)
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Performance", val: report.pagespeed.performance },
                    { label: "SEO", val: report.pagespeed.seo },
                    { label: "Accessibility", val: report.pagespeed.accessibility },
                    { label: "Best Practices", val: report.pagespeed.bestPractices },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-sky-100 bg-white/85 p-4 text-center shadow-xs dark:border-sky-900/50 dark:bg-slate-950/60"
                    >
                      <div className={`text-2xl font-extrabold ${scoreColorClass(item.val)}`}>
                        {item.val}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              report.pagespeedNote && (
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 px-2">
                  {report.pagespeedNote}
                </p>
              )
            )}

            {/* SERP Preview, Priority Quick Wins & Keywords */}
            <SeoInsightsPanel report={report} />

            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="SEO check categories"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "all"}
                onClick={() => setActiveTab("all")}
                className={`rounded-full px-4 py-2 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  activeTab === "all"
                    ? "bg-sky-700 text-white shadow-md shadow-sky-700/20 dark:bg-sky-600"
                    : "border border-sky-200/80 bg-white/85 text-slate-700 hover:bg-white hover:text-sky-700 dark:border-sky-900/60 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                All ({report.checks.length})
              </button>

              {CATEGORY_ORDER.map((catKey) => {
                const cat = report.categories[catKey];
                const isSelected = activeTab === catKey;
                return (
                  <button
                    key={catKey}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(catKey)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                      isSelected
                        ? "bg-sky-700 text-white shadow-md shadow-sky-700/20 dark:bg-sky-600"
                        : "border border-sky-200/80 bg-white/85 text-slate-700 hover:bg-white hover:text-sky-700 dark:border-sky-900/60 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-sky-500/10 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
                      }`}
                    >
                      {cat.score}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Checks List */}
            <CheckList checks={filteredChecks} />

            {/* Full-Site Crawl Explorer (Screaming Frog-style) */}
            {report.crawl && <SiteCrawlTable crawl={report.crawl} />}
          </div>
        )}

        {/* SEO Guide & FAQ Section (targets "free seo tool" & ensures 300+ helpful words) */}
        <section
          aria-label="About Mahadevweb Free SEO Tool"
          className="mw-glass-card rounded-[28px] p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Complete Free SEO Tool for Website Audits &amp; Technical SEO
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Our <strong>free SEO tool</strong> by Mahadevweb helps website owners, developers, and
              marketers check on-page and technical SEO health in seconds. Instead of paying for
              expensive desktop crawlers, you can run a full-site crawl up to 100 pages directly in
              your browser, inspect HTTP status codes, detect duplicate page titles and meta
              descriptions, verify canonical tags, and export everything to CSV or PDF.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <div className="rounded-2xl border border-sky-100 bg-white/80 p-4 dark:border-sky-900/50 dark:bg-slate-950/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                What Does This Free SEO Tool Check?
              </h3>
              <p>
                Every audit evaluates title tag length, meta descriptions, mobile viewport, HTML
                language, H1–H6 heading hierarchy, image alt attributes, broken internal links,
                HTTPS encryption, robots.txt, XML sitemaps, JSON-LD structured data, security
                headers, and Flesch readability.
              </p>
            </div>

            <div className="rounded-2xl border border-sky-100 bg-white/80 p-4 dark:border-sky-900/50 dark:bg-slate-950/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                Real Keyword Research &amp; 24 Free SEO Tools
              </h3>
              <p>
                Beyond website auditing, Mahadevweb includes a real-time Keyword Research tool
                powered by Google, Bing, and YouTube suggestions plus 24 free SEO utilities including
                an official XML Sitemap generator, llms.txt generator, broken link scanner, and
                schema builder.
              </p>
            </div>

            <div className="rounded-2xl border border-sky-100 bg-white/80 p-4 dark:border-sky-900/50 dark:bg-slate-950/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                Built for Fast Core Web Vitals
              </h3>
              <p>
                Crafted by Mahadev Web in Bhavnagar, Gujarat using Next.js App Router and TypeScript.
                Every report gives plain-English fixes so you can improve search rankings, click-through
                rates, and page speed without guesswork.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
