"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Search, Sparkles, Download, Loader2, BarChart3, Layers, Copy, Check, TrendingUp } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemeSelect } from "@/components/ThemeSelect";
import type {
  KeywordIntent,
  KeywordResearchItem,
  KeywordResearchResponse,
} from "@/app/api/keywords/route";

function intentBadgeClass(intent: KeywordIntent): string {
  switch (intent) {
    case "transactional":
      return "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300";
    case "commercial":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
    case "navigational":
      return "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300";
    default:
      return "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300";
  }
}

function downloadKeywordsCsv(query: string, items: KeywordResearchItem[]) {
  const esc = (v: string | number) => {
    const s = String(v);
    return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = ["Keyword", "Sources", "Intent", "Demand Score", "Competition"].join(",");
  const rows = items.map((r) =>
    [esc(r.keyword), esc(r.sources.join(", ")), esc(r.intent), esc(r.demandScore), esc(r.competition)].join(",")
  );
  const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `keywords-${query.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function KeywordResearchPage() {
  const [query, setQuery] = useState("dwarka hotel booking");
  const [country, setCountry] = useState("in");
  const [useAi, setUseAi] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<KeywordResearchResponse | null>(null);
  const [intentFilter, setIntentFilter] = useState<"all" | KeywordIntent>("all");
  const [highScoreOnly, setHighScoreOnly] = useState(false);
  const [tableSearch, setTableSearch] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [copiedHigh, setCopiedHigh] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/keywords?q=${encodeURIComponent(q)}&country=${encodeURIComponent(country)}`
        );
        if (!res.ok) return;
        const json = (await res.json()) as { suggestions?: string[] };
        setSuggestions(json.suggestions ?? []);
      } catch {
        // Ignore live suggest errors
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, country]);

  async function runResearch(targetQuery?: string) {
    const q = (targetQuery ?? query).trim();
    if (!q) return;
    setShowSuggestions(false);
    setLoading(true);
    setError(null);
    setIntentFilter("all");
    setHighScoreOnly(false);
    setTableSearch("");

    try {
      const res = await fetch("/api/keywords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, country, useAi }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to fetch keywords.");
        return;
      }
      setData(json as KeywordResearchResponse);
    } catch {
      setError("Network error while running keyword research.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runResearch();
  }

  const topTen = useMemo(() => (data ? data.results.slice(0, 10) : []), [data]);

  const highScoreSuggestions = useMemo(
    () => (data ? data.results.filter((r) => r.demandScore >= 75) : []),
    [data]
  );

  const filteredResults = useMemo(() => {
    if (!data) return [];
    const s = tableSearch.trim().toLowerCase();
    return data.results.filter((item) => {
      if (highScoreOnly && item.demandScore < 75) return false;
      if (intentFilter !== "all" && item.intent !== intentFilter) return false;
      if (s && !item.keyword.toLowerCase().includes(s)) return false;
      return true;
    });
  }, [data, highScoreOnly, intentFilter, tableSearch]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 md:px-10 pt-28 pb-14 space-y-8">
        {/* Hero */}
        <section className="relative text-center space-y-4 py-2">
          <div
            aria-hidden="true"
            className="mw-dot-grid absolute -inset-x-6 inset-y-0 opacity-50 pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]"
          />
          <div className="relative z-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
              <span>Real Google, Bing, YouTube &amp; AI Keyword Finder</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Real <span className="mw-text-gradient">Keyword Research</span> &amp; AI Generator
            </h1>
            <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Discover real search keywords directly from Google, Bing, YouTube, and AI with demand
              scores, search intent, and competition levels.
            </p>
          </div>
        </section>

        {/* RUN A QUERY Card */}
        <section className="mw-glass-card rounded-[28px] p-5 sm:p-7 space-y-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Run a Query
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sky-600 dark:text-sky-400" />
              <input
                type="text"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Enter a seed keyword (e.g. dwarka hotel booking)"
                className="w-full rounded-full border border-sky-200 bg-white/95 pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-sky-800 dark:bg-slate-950/70 dark:text-slate-100"
              />
              {showSuggestions && suggestions.length > 0 && (
                <ul className="absolute left-0 right-0 top-full mt-2 z-30 rounded-2xl border border-sky-200 bg-white/95 backdrop-blur-md shadow-xl overflow-hidden dark:border-sky-800 dark:bg-slate-900">
                  {suggestions.map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setQuery(s);
                          setShowSuggestions(false);
                          runResearch(s);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-sky-50 flex items-center gap-2 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Search className="h-3 w-3 text-sky-500" />
                        <span>{s}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <ThemeSelect
              ariaLabel="Target country"
              value={country}
              onChange={setCountry}
              className="lg:w-44"
              options={[
                { value: "in", label: "India" },
                { value: "us", label: "United States" },
                { value: "gb", label: "United Kingdom" },
                { value: "ca", label: "Canada" },
                { value: "au", label: "Australia" },
                { value: "ae", label: "UAE" },
              ]}
            />

            <label className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/85 px-4 py-3 text-xs font-bold text-slate-700 dark:border-sky-800 dark:bg-slate-950/70 dark:text-slate-200">
              <input
                type="checkbox"
                checked={useAi}
                onChange={(e) => setUseAi(e.target.checked)}
                className="accent-sky-600"
              />
              <Sparkles className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span>AI Finder</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mw-shine inline-flex items-center justify-center gap-2 rounded-full bg-sky-700 hover:bg-sky-800 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-sky-700/25 transition disabled:opacity-60 dark:bg-sky-600"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>{loading ? "Searching..." : "Run research"}</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Examples:</span>
              {["dwarka hotel booking", "web development bhavnagar", "nextjs seo agency"].map((ex) => (
                <button
                  key={ex}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setQuery(ex);
                    runResearch(ex);
                  }}
                  className="rounded-full border border-sky-200 bg-white/80 px-3 py-1 font-semibold text-sky-700 hover:bg-white transition dark:border-sky-800 dark:bg-slate-900 dark:text-sky-300"
                >
                  {ex}
                </button>
              ))}
            </div>

            {data && (
              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {data.totalFound} keywords found for &ldquo;{data.query}&rdquo; ({data.country}).
                </span>
                <button
                  type="button"
                  onClick={() => downloadKeywordsCsv(data.query, data.results)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3.5 py-1.5 font-bold text-sky-700 hover:bg-sky-50 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm font-bold text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </section>

        {/* High-Score Related Keyword Suggestions (Score 75–99) */}
        {data && highScoreSuggestions.length > 0 && (
          <section className="mw-glass-card rounded-[28px] p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <TrendingUp className="h-4 w-4" />
                <span>
                  High-Score Related Suggestions (Score 75–100 • {highScoreSuggestions.length} found)
                </span>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      highScoreSuggestions.map((h) => h.keyword).join("\n")
                    );
                    setCopiedHigh(true);
                    setTimeout(() => setCopiedHigh(false), 1800);
                  } catch {}
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white transition"
              >
                {copiedHigh ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedHigh ? "Copied!" : "Copy High-Score Keywords"}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {highScoreSuggestions.map((item) => (
                <button
                  key={item.keyword}
                  type="button"
                  onClick={() => {
                    setQuery(item.keyword);
                    runResearch(item.keyword);
                  }}
                  title="Click to run research on this keyword"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:border-sky-400 hover:bg-sky-50 transition dark:border-emerald-900/60 dark:bg-slate-900 dark:text-slate-100"
                >
                  <span>{item.keyword}</span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                    {item.demandScore}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Demand Score Horizontal Bar Chart (like screenshot) */}
        {data && topTen.length > 0 && (
          <section className="mw-glass-card rounded-[28px] p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                <BarChart3 className="h-4 w-4" />
                <span>Demand score (0–100, relative proxy — not search volume)</span>
              </div>
              {data.aiNote && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{data.aiNote}</span>
              )}
            </div>

            <div className="rounded-2xl border border-sky-100 bg-white/90 p-5 space-y-2.5 dark:border-sky-900/50 dark:bg-slate-950/60">
              {topTen.map((item) => (
                <div key={item.keyword} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <div className="col-span-5 sm:col-span-4 truncate text-right font-semibold text-slate-700 dark:text-slate-300">
                    {item.keyword}
                  </div>
                  <div className="col-span-6 sm:col-span-7 h-6 rounded-md bg-sky-50 dark:bg-slate-900 overflow-hidden">
                    <div
                      className="h-full rounded-md bg-gradient-to-r from-sky-600 to-cyan-500 transition-all duration-500"
                      style={{ width: `${item.demandScore}%` }}
                    />
                  </div>
                  <div className="col-span-1 text-right font-extrabold text-slate-800 dark:text-slate-200">
                    {item.demandScore}
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-12 pt-1 text-[10px] font-bold text-slate-400">
                <div className="col-span-5 sm:col-span-4" />
                <div className="col-span-6 sm:col-span-7 flex justify-between">
                  <span>0</span>
                  <span>20</span>
                  <span>40</span>
                  <span>60</span>
                  <span>80</span>
                  <span>100</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* AI Topic Clusters */}
        {data && data.aiClusters.length > 0 && (
          <section className="mw-glass-card rounded-[28px] p-5 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              <Layers className="h-4 w-4" />
              <span>{data.aiEnabled ? "Gemini AI Topic Clusters" : "Smart Intent Topic Clusters"}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.aiClusters.map((cluster) => (
                <div
                  key={cluster.topic}
                  className="rounded-2xl border border-sky-100 bg-white/85 p-4 space-y-2 dark:border-sky-900/50 dark:bg-slate-950/60"
                >
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {cluster.topic}
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {cluster.keywords.map((kw) => (
                      <li key={kw} className="truncate">
                        • {kw}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* RESULTS Table (matching screenshot) */}
        {data && (
          <section className="mw-glass-card rounded-[28px] p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                Results ({filteredResults.length})
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Filter keywords..."
                  className="rounded-full border border-sky-200 bg-white/90 px-3.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-sky-800 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setHighScoreOnly((v) => !v)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    highScoreOnly
                      ? "bg-emerald-600 text-white"
                      : "border border-emerald-200 bg-emerald-50/80 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                  }`}
                >
                  Score 75+ ({highScoreSuggestions.length})
                </button>
                {(["all", "transactional", "commercial", "informational", "navigational"] as const).map(
                  (intent) => (
                    <button
                      key={intent}
                      type="button"
                      onClick={() => setIntentFilter(intent)}
                      className={`rounded-full px-3 py-1 text-xs font-bold capitalize transition ${
                        intentFilter === intent
                          ? "bg-sky-700 text-white dark:bg-sky-600"
                          : "border border-sky-200 bg-white/80 text-slate-700 dark:border-sky-800 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      {intent}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-sky-100 bg-white/90 dark:border-sky-900/50 dark:bg-slate-950/60">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-white dark:bg-slate-900">
                  <tr>
                    <th className="px-4 py-3 font-extrabold uppercase tracking-wider">Keyword</th>
                    <th className="px-4 py-3 font-extrabold uppercase tracking-wider">Sources</th>
                    <th className="px-4 py-3 font-extrabold uppercase tracking-wider">Intent</th>
                    <th className="px-4 py-3 font-extrabold uppercase tracking-wider">Demand Score</th>
                    <th className="px-4 py-3 font-extrabold uppercase tracking-wider">Competition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100/80 dark:divide-sky-900/40">
                  {filteredResults.map((row) => (
                    <tr key={row.keyword} className="hover:bg-sky-50/70 dark:hover:bg-slate-900/60">
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                        {row.keyword}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {row.sources.join(", ")}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-md px-2.5 py-0.5 text-[11px] font-bold ${intentBadgeClass(
                            row.intent
                          )}`}
                        >
                          {row.intent}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 font-extrabold text-slate-900 dark:text-slate-100">
                            {row.demandScore}
                          </span>
                          <div className="w-20 h-2 rounded-full bg-sky-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-sky-600 dark:bg-sky-400"
                              style={{ width: `${row.demandScore}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                        {row.competition}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      <SiteFooter showAuditCta />
    </div>
  );
}
