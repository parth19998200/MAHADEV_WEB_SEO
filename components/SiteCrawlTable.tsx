"use client";

import { useMemo, useState } from "react";
import {
  Download,
  Search,
  Layers,
  CopyCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";
import type { CrawledPageData, DuplicateGroup, SiteCrawlSummary } from "@/lib/audit/types";

interface SiteCrawlTableProps {
  crawl: SiteCrawlSummary;
}

type SfTab =
  | "issues"
  | "internal"
  | "titles_meta"
  | "headings_content"
  | "directives"
  | "response_codes";

type PageFilter =
  | "all"
  | "issues"
  | "broken"
  | "redirects"
  | "missing_title"
  | "long_title"
  | "missing_desc"
  | "missing_h1"
  | "thin"
  | "noindex"
  | "missing_canonical"
  | "non_self_canonical"
  | "missing_alt"
  | "missing_schema";

function escapeCsv(val: string | number | boolean): string {
  const str = String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCrawlCsv(pages: CrawledPageData[]) {
  const headers = [
    "URL",
    "Requested URL",
    "Status Code",
    "Redirects",
    "Depth",
    "Title",
    "Title Length",
    "Meta Description",
    "Meta Desc Length",
    "H1",
    "H1 Count",
    "H2 Count",
    "Word Count",
    "Canonical",
    "Self Canonical",
    "Noindex",
    "Nofollow",
    "Images",
    "Images Missing Alt",
    "Hreflang Count",
    "JSON-LD Schema",
    "Response Time (ms)",
    "Issues",
  ];

  const rows = pages.map((p) =>
    [
      escapeCsv(p.finalUrl),
      escapeCsv(p.url),
      escapeCsv(p.statusCode),
      escapeCsv(p.redirectCount),
      escapeCsv(p.depth),
      escapeCsv(p.title),
      escapeCsv(p.titleLength),
      escapeCsv(p.metaDescription),
      escapeCsv(p.metaDescriptionLength),
      escapeCsv(p.h1),
      escapeCsv(p.h1Count),
      escapeCsv(p.h2Count),
      escapeCsv(p.wordCount),
      escapeCsv(p.canonical),
      escapeCsv(p.canonicalIsSelf),
      escapeCsv(p.hasNoindex),
      escapeCsv(p.hasNofollow),
      escapeCsv(p.imagesCount),
      escapeCsv(p.imagesMissingAlt),
      escapeCsv(p.hreflangCount),
      escapeCsv(p.structuredDataTypes.join(" | ")),
      escapeCsv(p.responseTimeMs),
      escapeCsv(p.issues.join(" ; ")),
    ].join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "mahadevweb-screaming-frog-crawl.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function statusPillClass(code: number): string {
  if (code >= 200 && code < 300) {
    return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
  }
  if (code >= 300 && code < 400) {
    return "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300";
  }
  return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
}

function DuplicateSection({
  title,
  groups,
}: {
  title: string;
  groups: DuplicateGroup[];
}) {
  const [open, setOpen] = useState(false);
  if (groups.length === 0) return null;

  return (
    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-left text-sm font-bold text-amber-900 dark:text-amber-300"
      >
        <span className="inline-flex items-center gap-2">
          <CopyCheck className="h-4 w-4" aria-hidden="true" />
          <span>
            {title}: {groups.length} duplicate group(s)
          </span>
        </span>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {open && (
        <ul className="mt-3 space-y-2.5 text-xs">
          {groups.slice(0, 10).map((g, idx) => (
            <li
              key={idx}
              className="rounded-xl border border-amber-200/70 bg-white/85 p-3 dark:border-amber-900/40 dark:bg-slate-900/70"
            >
              <p className="font-bold text-slate-900 dark:text-slate-100 break-words">
                &ldquo;{g.value}&rdquo;
              </p>
              <ul className="mt-1.5 list-disc list-inside text-slate-600 dark:text-slate-400 space-y-0.5">
                {g.urls.map((u) => (
                  <li key={u} className="truncate">
                    {u}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SiteCrawlTable({ crawl }: SiteCrawlTableProps) {
  const [sfTab, setSfTab] = useState<SfTab>("issues");
  const [filter, setFilter] = useState<PageFilter>("all");
  const [search, setSearch] = useState("");
  const [expandedUrl, setExpandedUrl] = useState<string | null>(null);

  const totalPages = Math.max(1, crawl.pages.length);
  const htmlPages = useMemo(() => crawl.pages.filter((p) => p.statusCode < 400), [crawl.pages]);

  const issueRows = useMemo(
    () => [
      {
        label: "Broken Pages (4xx / 5xx)",
        count: crawl.statusCodes.clientError4xx + crawl.statusCodes.serverError5xx,
        priority: "High" as const,
        filter: "broken" as PageFilter,
      },
      {
        label: "Missing Page Titles",
        count: htmlPages.filter((p) => !p.title).length,
        priority: "High" as const,
        filter: "missing_title" as PageFilter,
      },
      {
        label: "Page Titles Over 60 Characters",
        count: htmlPages.filter((p) => p.titleLength > 60).length,
        priority: "Medium" as const,
        filter: "long_title" as PageFilter,
      },
      {
        label: "Missing Meta Descriptions",
        count: htmlPages.filter((p) => !p.metaDescription).length,
        priority: "High" as const,
        filter: "missing_desc" as PageFilter,
      },
      {
        label: "Missing H1 Headings",
        count: htmlPages.filter((p) => p.h1Count === 0).length,
        priority: "High" as const,
        filter: "missing_h1" as PageFilter,
      },
      {
        label: "Thin Content (<300 Words)",
        count: htmlPages.filter((p) => p.wordCount < 300).length,
        priority: "Medium" as const,
        filter: "thin" as PageFilter,
      },
      {
        label: "Missing Canonical Tags",
        count: htmlPages.filter((p) => !p.canonical).length,
        priority: "Medium" as const,
        filter: "missing_canonical" as PageFilter,
      },
      {
        label: "Non-Self-Referencing Canonicals",
        count: htmlPages.filter((p) => p.canonical && !p.canonicalIsSelf).length,
        priority: "Low" as const,
        filter: "non_self_canonical" as PageFilter,
      },
      {
        label: "Pages with Noindex",
        count: crawl.pages.filter((p) => p.hasNoindex).length,
        priority: "Medium" as const,
        filter: "noindex" as PageFilter,
      },
      {
        label: "Pages with Missing Image Alt Text",
        count: htmlPages.filter((p) => p.imagesMissingAlt > 0).length,
        priority: "Medium" as const,
        filter: "missing_alt" as PageFilter,
      },
      {
        label: "Pages Missing JSON-LD Schema",
        count: htmlPages.filter((p) => p.structuredDataTypes.length === 0).length,
        priority: "Low" as const,
        filter: "missing_schema" as PageFilter,
      },
      {
        label: "Redirected URLs (3xx)",
        count: crawl.pages.filter((p) => p.redirectCount > 0).length,
        priority: "Low" as const,
        filter: "redirects" as PageFilter,
      },
    ],
    [crawl.pages, crawl.statusCodes, htmlPages]
  );

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crawl.pages.filter((p) => {
      if (q && !p.finalUrl.toLowerCase().includes(q) && !p.title.toLowerCase().includes(q)) {
        return false;
      }
      switch (filter) {
        case "issues":
          return p.issues.length > 0;
        case "broken":
          return p.statusCode >= 400;
        case "redirects":
          return p.redirectCount > 0;
        case "missing_title":
          return p.statusCode < 400 && !p.title;
        case "long_title":
          return p.statusCode < 400 && p.titleLength > 60;
        case "missing_desc":
          return p.statusCode < 400 && !p.metaDescription;
        case "missing_h1":
          return p.statusCode < 400 && p.h1Count === 0;
        case "thin":
          return p.statusCode < 400 && p.wordCount < 300;
        case "noindex":
          return p.hasNoindex;
        case "missing_canonical":
          return p.statusCode < 400 && !p.canonical;
        case "non_self_canonical":
          return p.statusCode < 400 && Boolean(p.canonical) && !p.canonicalIsSelf;
        case "missing_alt":
          return p.statusCode < 400 && p.imagesMissingAlt > 0;
        case "missing_schema":
          return p.statusCode < 400 && p.structuredDataTypes.length === 0;
        default:
          return true;
      }
    });
  }, [crawl.pages, filter, search]);

  const sfTabs: Array<{ key: SfTab; label: string }> = [
    { key: "issues", label: "Issues Overview" },
    { key: "internal", label: `Internal (${crawl.pages.length})` },
    { key: "titles_meta", label: "Titles & Meta" },
    { key: "headings_content", label: "H1 & Content" },
    { key: "directives", label: "Directives & Schema" },
    { key: "response_codes", label: "Response Codes" },
  ];

  return (
    <section
      aria-label="Screaming Frog Style Site Crawl Report"
      className="mw-glass-card rounded-[28px] p-5 sm:p-7 space-y-5"
    >
      {/* Header + CSV Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-sky-700 dark:text-sky-400 text-xs font-bold uppercase tracking-wider">
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>Full Site Crawl Report (Screaming Frog Style)</span>
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            {crawl.pagesCrawled} Pages Crawled (of {crawl.urlsDiscovered} discovered)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Sitemap URLs: {crawl.sitemapUrlsFound} • 2xx: {crawl.statusCodes.ok2xx} • Redirects:{" "}
            {crawl.statusCodes.redirect3xx} • 4xx: {crawl.statusCodes.clientError4xx} • 5xx:{" "}
            {crawl.statusCodes.serverError5xx}
          </p>
        </div>

        <button
          type="button"
          onClick={() => downloadCrawlCsv(crawl.pages)}
          className="mw-shine inline-flex items-center gap-2 rounded-full bg-sky-700 hover:bg-sky-800 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-700/20 transition dark:bg-sky-600 print:hidden"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export Crawl CSV</span>
        </button>
      </div>

      {/* Screaming Frog Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-sky-200/70 pb-3 dark:border-sky-900/50 print:hidden">
        {sfTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSfTab(tab.key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              sfTab === tab.key
                ? "bg-sky-700 text-white shadow-xs dark:bg-sky-600"
                : "border border-sky-200/80 bg-white/80 text-slate-700 hover:bg-white dark:border-sky-900/60 dark:bg-slate-900/70 dark:text-slate-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Duplicate Content Groups */}
      {(crawl.duplicateTitles.length > 0 ||
        crawl.duplicateDescriptions.length > 0 ||
        crawl.duplicateH1s.length > 0) && (
        <div className="space-y-2.5">
          <DuplicateSection title="Duplicate Titles" groups={crawl.duplicateTitles} />
          <DuplicateSection title="Duplicate Meta Descriptions" groups={crawl.duplicateDescriptions} />
          <DuplicateSection title="Duplicate H1 Headings" groups={crawl.duplicateH1s} />
        </div>
      )}

      {/* Issues Overview Tab */}
      {sfTab === "issues" ? (
        <div className="overflow-x-auto rounded-2xl border border-sky-100 bg-white/85 dark:border-sky-900/50 dark:bg-slate-950/60">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-sky-100 bg-sky-50/80 text-slate-700 dark:border-sky-900/50 dark:bg-slate-900/80 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-bold">Issue Name</th>
                <th className="px-4 py-3 font-bold">Priority</th>
                <th className="px-4 py-3 font-bold text-right">URLs</th>
                <th className="px-4 py-3 font-bold text-right">% of Site</th>
                <th className="px-4 py-3 font-bold text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100/70 dark:divide-sky-900/40">
              {issueRows.map((row) => {
                const pct = Math.round((row.count / totalPages) * 100);
                return (
                  <tr key={row.label} className="hover:bg-sky-50/60 dark:hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      {row.count > 0 && (
                        <AlertTriangle
                          className={`h-3.5 w-3.5 shrink-0 ${
                            row.priority === "High"
                              ? "text-red-500"
                              : row.priority === "Medium"
                                ? "text-amber-500"
                                : "text-sky-500"
                          }`}
                        />
                      )}
                      <span>{row.label}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          row.priority === "High"
                            ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                            : row.priority === "Medium"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                              : "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                        }`}
                      >
                        {row.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-slate-900 dark:text-slate-100">
                      {row.count}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-400">
                      {pct}%
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.count > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setFilter(row.filter);
                            setSfTab("internal");
                          }}
                          className="rounded-full bg-sky-500/10 px-3 py-1 font-bold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"
                        >
                          View URLs
                        </button>
                      ) : (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          Clean
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          {/* Search + Active Filter Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter crawled pages by URL or title..."
                className="w-full rounded-full border border-sky-200 bg-white/90 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-sky-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            {filter !== "all" && (
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="rounded-full border border-sky-200 bg-white px-3.5 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-50 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-300"
              >
                Clear filter ({filter.replace(/_/g, " ")}) ✕
              </button>
            )}
          </div>

          {/* Detailed Crawl Table */}
          <div className="overflow-x-auto rounded-2xl border border-sky-100 bg-white/85 dark:border-sky-900/50 dark:bg-slate-950/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-sky-100 bg-sky-50/80 text-slate-700 dark:border-sky-900/50 dark:bg-slate-900/80 dark:text-slate-300">
                <tr>
                  <th className="px-3.5 py-3 font-bold">Status</th>
                  <th className="px-3.5 py-3 font-bold">URL</th>
                  {sfTab === "titles_meta" && (
                    <>
                      <th className="px-3.5 py-3 font-bold">Title (Chars)</th>
                      <th className="px-3.5 py-3 font-bold">Meta Description (Chars)</th>
                    </>
                  )}
                  {sfTab === "headings_content" && (
                    <>
                      <th className="px-3.5 py-3 font-bold">H1</th>
                      <th className="px-3.5 py-3 font-bold text-right">H2s</th>
                      <th className="px-3.5 py-3 font-bold text-right">Words</th>
                      <th className="px-3.5 py-3 font-bold text-right">Missing Alt</th>
                    </>
                  )}
                  {sfTab === "directives" && (
                    <>
                      <th className="px-3.5 py-3 font-bold">Canonical</th>
                      <th className="px-3.5 py-3 font-bold">Index</th>
                      <th className="px-3.5 py-3 font-bold">JSON-LD</th>
                      <th className="px-3.5 py-3 font-bold text-right">Hreflang</th>
                    </>
                  )}
                  {sfTab === "response_codes" && (
                    <>
                      <th className="px-3.5 py-3 font-bold text-right">Redirects</th>
                      <th className="px-3.5 py-3 font-bold text-right">Time (ms)</th>
                      <th className="px-3.5 py-3 font-bold text-right">Size (KB)</th>
                    </>
                  )}
                  {sfTab === "internal" && (
                    <>
                      <th className="px-3.5 py-3 font-bold">Title</th>
                      <th className="px-3.5 py-3 font-bold text-right">Words</th>
                      <th className="px-3.5 py-3 font-bold">Schema</th>
                      <th className="px-3.5 py-3 font-bold text-right">Issues</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100/70 dark:divide-sky-900/40">
                {filteredPages.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      No crawled pages match this filter.
                    </td>
                  </tr>
                ) : (
                  filteredPages.map((p) => {
                    const isExpanded = expandedUrl === p.finalUrl;
                    return (
                      <tr
                        key={p.finalUrl}
                        onClick={() => setExpandedUrl(isExpanded ? null : p.finalUrl)}
                        className="cursor-pointer hover:bg-sky-50/70 dark:hover:bg-slate-900/60 transition-colors"
                      >
                        <td className="px-3.5 py-3 align-top">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 font-bold ${statusPillClass(
                              p.statusCode
                            )}`}
                          >
                            {p.statusCode}
                          </span>
                        </td>
                        <td className="px-3.5 py-3 align-top max-w-[240px]">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {p.finalUrl}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Depth {p.depth} • {p.responseTimeMs}ms
                          </div>
                          {isExpanded && (
                            <div className="mt-2.5 space-y-1.5 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-[11px] text-slate-700 dark:border-sky-900/40 dark:bg-slate-900 dark:text-slate-300">
                              <div>
                                <strong>Meta Desc ({p.metaDescriptionLength}c):</strong>{" "}
                                {p.metaDescription || "Missing"}
                              </div>
                              <div>
                                <strong>H1 ({p.h1Count}):</strong> {p.h1 || "Missing"}
                              </div>
                              <div>
                                <strong>Canonical:</strong> {p.canonical || "Missing"}
                              </div>
                              <div>
                                <strong>Images:</strong> {p.imagesCount} total ({p.imagesMissingAlt}{" "}
                                missing alt)
                              </div>
                              {p.issues.length > 0 && (
                                <div className="text-red-700 dark:text-red-400 font-semibold">
                                  Issues: {p.issues.join(", ")}
                                </div>
                              )}
                              <a
                                href={p.finalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline dark:text-sky-400"
                              >
                                Open page <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          )}
                        </td>

                        {sfTab === "titles_meta" && (
                          <>
                            <td className="px-3.5 py-3 align-top max-w-[220px]">
                              <div className="truncate">{p.title || "Missing"}</div>
                              <span className="text-[11px] text-slate-500">{p.titleLength} chars</span>
                            </td>
                            <td className="px-3.5 py-3 align-top max-w-[260px]">
                              <div className="truncate">{p.metaDescription || "Missing"}</div>
                              <span className="text-[11px] text-slate-500">
                                {p.metaDescriptionLength} chars
                              </span>
                            </td>
                          </>
                        )}

                        {sfTab === "headings_content" && (
                          <>
                            <td className="px-3.5 py-3 align-top max-w-[220px] truncate">
                              {p.h1 || <span className="text-red-600 font-semibold">Missing</span>}
                            </td>
                            <td className="px-3.5 py-3 align-top text-right">{p.h2Count}</td>
                            <td className="px-3.5 py-3 align-top text-right">{p.wordCount}</td>
                            <td className="px-3.5 py-3 align-top text-right">
                              {p.imagesMissingAlt}
                            </td>
                          </>
                        )}

                        {sfTab === "directives" && (
                          <>
                            <td className="px-3.5 py-3 align-top max-w-[200px] truncate">
                              {p.canonical ? (
                                <span>
                                  {p.canonicalIsSelf ? "Self" : "External"} ({p.canonical})
                                </span>
                              ) : (
                                <span className="text-amber-600 font-semibold">Missing</span>
                              )}
                            </td>
                            <td className="px-3.5 py-3 align-top">
                              {p.hasNoindex ? (
                                <span className="text-red-600 font-bold">noindex</span>
                              ) : (
                                <span className="text-emerald-600 font-semibold">index</span>
                              )}
                            </td>
                            <td className="px-3.5 py-3 align-top">
                              {p.structuredDataTypes.join(", ") || "—"}
                            </td>
                            <td className="px-3.5 py-3 align-top text-right">{p.hreflangCount}</td>
                          </>
                        )}

                        {sfTab === "response_codes" && (
                          <>
                            <td className="px-3.5 py-3 align-top text-right">{p.redirectCount}</td>
                            <td className="px-3.5 py-3 align-top text-right">{p.responseTimeMs}</td>
                            <td className="px-3.5 py-3 align-top text-right">
                              {(p.byteLength / 1024).toFixed(1)}
                            </td>
                          </>
                        )}

                        {sfTab === "internal" && (
                          <>
                            <td className="px-3.5 py-3 align-top max-w-[220px]">
                              <div className="truncate text-slate-800 dark:text-slate-200">
                                {p.title || (
                                  <span className="text-red-600 font-semibold">Missing</span>
                                )}
                              </div>
                              {p.title && (
                                <span className="text-[11px] text-slate-500">
                                  {p.titleLength} chars
                                </span>
                              )}
                            </td>
                            <td className="px-3.5 py-3 align-top text-right font-medium text-slate-700 dark:text-slate-300">
                              {p.wordCount}
                            </td>
                            <td className="px-3.5 py-3 align-top text-slate-600 dark:text-slate-400">
                              {p.structuredDataTypes.length > 0
                                ? p.structuredDataTypes.slice(0, 2).join(", ")
                                : "—"}
                            </td>
                            <td className="px-3.5 py-3 align-top text-right">
                              <span
                                className={`inline-block rounded-full px-2 py-0.5 font-bold ${
                                  p.issues.length === 0
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                }`}
                              >
                                {p.issues.length}
                              </span>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
