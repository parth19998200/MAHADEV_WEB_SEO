"use client";

import { useState } from "react";
import {
  Search,
  Share2,
  Hash,
  Sparkles,
  CheckCircle2,
  XCircle,
  BookOpen,
  Code2,
  Copy,
  Check,
} from "lucide-react";
import type { AuditReport } from "@/lib/audit/types";

interface SeoInsightsPanelProps {
  report: AuditReport;
}

export function SeoInsightsPanel({ report }: SeoInsightsPanelProps) {
  const { serpPreview, keywords, structuredDataTypes, contentMetrics } = report;
  const [copiedTags, setCopiedTags] = useState(false);

  const quickWins = report.checks
    .filter((c) => c.status === "fail" || (c.status === "warning" && c.weight >= 5))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "fail" ? -1 : 1;
      return b.weight - a.weight;
    })
    .slice(0, 4);

  const displayHost = (() => {
    try {
      return new URL(report.finalUrl).hostname;
    } catch {
      return report.finalUrl;
    }
  })();

  return (
    <div className="space-y-6">
      {/* Priority Quick Wins */}
      {quickWins.length > 0 && (
        <section
          aria-label="Top Priority Fixes"
          className="mw-glass-card rounded-[28px] p-5 sm:p-6 space-y-3.5"
        >
          <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Priority Action Plan (Fix These First)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {quickWins.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-sky-100 bg-white/85 p-4 dark:border-sky-900/50 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      item.status === "fail"
                        ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{item.fix}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SERP Preview + Social Preview */}
      {serpPreview && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Google SERP Preview */}
          <section
            aria-label="Google Search Result Preview"
            className="mw-glass-card rounded-[28px] p-5 sm:p-6 space-y-3"
          >
            <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 text-xs font-bold uppercase tracking-wider">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Google SERP Preview</span>
            </div>
            <div className="rounded-2xl border border-sky-100 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                {displayHost}
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-400 truncate mt-0.5">
                {serpPreview.url}
              </div>
              <h3 className="mt-1 text-lg font-semibold text-blue-700 dark:text-sky-400 leading-snug line-clamp-1">
                {serpPreview.title || "No page title set"}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                {serpPreview.description ||
                  "No meta description found. Google will auto-generate a snippet from page text."}
              </p>
            </div>
            {structuredDataTypes && structuredDataTypes.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  JSON-LD Schema detected:
                </span>{" "}
                {structuredDataTypes.join(", ")}
              </p>
            )}
          </section>

          {/* Social Share Preview */}
          <section
            aria-label="Social Share Card Preview"
            className="mw-glass-card rounded-[28px] p-5 sm:p-6 space-y-3"
          >
            <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 text-xs font-bold uppercase tracking-wider">
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>Social Media Share Preview</span>
            </div>
            <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white dark:border-slate-800 dark:bg-slate-950">
              <div className="p-4 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {serpPreview.siteName || displayHost}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                  {serpPreview.ogTitle || serpPreview.title || "Missing og:title"}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {serpPreview.ogDescription ||
                    serpPreview.description ||
                    "Missing og:description"}
                </div>
                <div className="pt-1 text-[11px] text-sky-700 dark:text-sky-400 truncate">
                  {serpPreview.ogImage ? `og:image: ${serpPreview.ogImage}` : "No og:image set"}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Readability, Text-to-HTML Ratio & URL Structure */}
      {contentMetrics && (
        <section
          aria-label="Content Readability and URL Metrics"
          className="mw-glass-card rounded-[28px] p-5 sm:p-6 space-y-3.5"
        >
          <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 text-xs font-bold uppercase tracking-wider">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Readability, Text-to-HTML Ratio &amp; URL Health</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-sky-100 bg-white/85 p-4 dark:border-sky-900/50 dark:bg-slate-950/60">
              <div className="text-2xl font-extrabold text-sky-700 dark:text-sky-400">
                {contentMetrics.fleschScore}/100
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                Flesch Readability
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{contentMetrics.readingLevel}</div>
            </div>

            <div className="rounded-2xl border border-sky-100 bg-white/85 p-4 dark:border-sky-900/50 dark:bg-slate-950/60">
              <div className="text-2xl font-extrabold text-sky-700 dark:text-sky-400">
                {contentMetrics.avgWordsPerSentence}
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                Words / Sentence
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {contentMetrics.sentenceCount} sentences
              </div>
            </div>

            <div className="rounded-2xl border border-sky-100 bg-white/85 p-4 dark:border-sky-900/50 dark:bg-slate-950/60">
              <div className="text-2xl font-extrabold text-sky-700 dark:text-sky-400">
                {contentMetrics.textToHtmlRatio}%
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                Text-to-HTML Ratio
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {contentMetrics.textToHtmlRatio >= 15 ? "Healthy content ratio" : "Low text vs code"}
              </div>
            </div>

            <div className="rounded-2xl border border-sky-100 bg-white/85 p-4 dark:border-sky-900/50 dark:bg-slate-950/60">
              <div
                className={`text-sm font-extrabold ${
                  contentMetrics.urlFriendly
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                }`}
              >
                {contentMetrics.urlFriendly ? "SEO-Friendly URL" : "URL Needs Cleanup"}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                {contentMetrics.urlNotes}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Copy-Ready Meta Tag Fix Generator */}
      {serpPreview && (
        <section
          aria-label="Copy-Ready SEO Meta Tags"
          className="mw-glass-card rounded-[28px] p-5 sm:p-6 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 text-xs font-bold uppercase tracking-wider">
              <Code2 className="h-4 w-4" aria-hidden="true" />
              <span>Copy-Ready SEO &amp; Open Graph HTML Tags</span>
            </div>
            <button
              type="button"
              onClick={async () => {
                const snippet = [
                  `<title>${serpPreview.title || `${displayHost} — Official Website`}</title>`,
                  `<meta name="description" content="${serpPreview.description || `Explore ${displayHost} for fast, reliable products and services.`}" />`,
                  `<link rel="canonical" href="${report.finalUrl}" />`,
                  `<meta property="og:title" content="${serpPreview.ogTitle || serpPreview.title || displayHost}" />`,
                  `<meta property="og:description" content="${serpPreview.ogDescription || serpPreview.description || `Visit ${displayHost}`}" />`,
                  `<meta property="og:image" content="${serpPreview.ogImage || `${new URL(report.finalUrl).origin}/og-image.jpg`}" />`,
                  `<meta name="twitter:card" content="summary_large_image" />`,
                ].join("\n");
                try {
                  await navigator.clipboard.writeText(snippet);
                  setCopiedTags(true);
                  setTimeout(() => setCopiedTags(false), 2000);
                } catch {}
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-700 hover:bg-sky-800 px-3.5 py-1.5 text-xs font-bold text-white transition dark:bg-sky-600"
            >
              {copiedTags ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied HTML!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy HTML Tags</span>
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-2xl border border-sky-100 bg-slate-950 p-4 text-[11px] leading-relaxed text-sky-200 dark:border-sky-900/50">
            <code>
              {[
                `<title>${serpPreview.title || `${displayHost} — Official Website`}</title>`,
                `<meta name="description" content="${serpPreview.description || `Explore ${displayHost} for fast, reliable products and services.`}" />`,
                `<link rel="canonical" href="${report.finalUrl}" />`,
                `<meta property="og:title" content="${serpPreview.ogTitle || serpPreview.title || displayHost}" />`,
                `<meta property="og:description" content="${serpPreview.ogDescription || serpPreview.description || `Visit ${displayHost}`}" />`,
                `<meta property="og:image" content="${serpPreview.ogImage || `${new URL(report.finalUrl).origin}/og-image.jpg`}" />`,
                `<meta name="twitter:card" content="summary_large_image" />`,
              ].join("\n")}
            </code>
          </pre>
        </section>
      )}

      {/* Top Keywords & Density */}
      {keywords && keywords.length > 0 && (
        <section
          aria-label="Top Keywords and Density"
          className="mw-glass-card rounded-[28px] p-5 sm:p-6 space-y-3.5"
        >
          <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 text-xs font-bold uppercase tracking-wider">
            <Hash className="h-4 w-4" aria-hidden="true" />
            <span>Top Keywords &amp; On-Page Placement</span>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-sky-100 bg-white/85 dark:border-sky-900/50 dark:bg-slate-950/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-sky-100 bg-sky-50/80 text-slate-700 dark:border-sky-900/50 dark:bg-slate-900/80 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-2.5 font-bold">Keyword</th>
                  <th className="px-4 py-2.5 font-bold text-right">Count</th>
                  <th className="px-4 py-2.5 font-bold text-right">Density</th>
                  <th className="px-4 py-2.5 font-bold text-center">In Title</th>
                  <th className="px-4 py-2.5 font-bold text-center">In H1</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100/70 dark:divide-sky-900/40">
                {keywords.map((kw) => (
                  <tr key={kw.term}>
                    <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                      {kw.term}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">
                      {kw.count}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">
                      {kw.density}%
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {kw.inTitle ? (
                        <CheckCircle2 className="inline h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="inline h-4 w-4 text-slate-300 dark:text-slate-600" />
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {kw.inH1 ? (
                        <CheckCircle2 className="inline h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="inline h-4 w-4 text-slate-300 dark:text-slate-600" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
