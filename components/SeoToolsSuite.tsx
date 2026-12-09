"use client";

import { useMemo, useState } from "react";
import {
  FileCode2,
  Bot,
  Tags,
  Braces,
  Search,
  Hash,
  Link2,
  Globe,
  Languages,
  Megaphone,
  ArrowRightLeft,
  ShieldCheck,
  Copy,
  Check,
  Download,
  Loader2,
  Sparkles,
  FileText,
  Unlink,
  Server,
  Share2,
  ListTree,
  Image as ImageIcon,
} from "lucide-react";
import { ThemeSelect } from "./ThemeSelect";

type ToolId =
  | "sitemap"
  | "llms"
  | "robots"
  | "meta"
  | "schema"
  | "serp"
  | "keywords"
  | "slug"
  | "canonical"
  | "hreflang"
  | "utm"
  | "redirect"
  | "headers"
  | "inspect_links"
  | "inspect_headers"
  | "inspect_social"
  | "inspect_headings"
  | "inspect_images"
  | "ai_meta"
  | "ai_brief"
  | "ai_faq"
  | "ai_optimizer"
  | "ai_links"
  | "ai_local";

const TOOLS: Array<{
  id: ToolId;
  name: string;
  desc: string;
  icon: React.ReactNode;
  isAi?: boolean;
}> = [
    { id: "sitemap", name: "XML Sitemap Generator", desc: "Auto-crawl live site or build XML", icon: <FileCode2 className="h-4 w-4" /> },
    { id: "llms", name: "llms.txt Generator", desc: "AI-ready Markdown for ChatGPT/LLMs", icon: <FileText className="h-4 w-4" />, isAi: true },
    { id: "robots", name: "Robots.txt Generator", desc: "Rules for Google & AI bots", icon: <Bot className="h-4 w-4" /> },
    { id: "meta", name: "Meta & OG Tag Generator", desc: "SEO, Open Graph & Twitter tags", icon: <Tags className="h-4 w-4" /> },
    { id: "schema", name: "JSON-LD Schema Builder", desc: "Organization, LocalBusiness, FAQ", icon: <Braces className="h-4 w-4" /> },
    { id: "serp", name: "Google SERP Simulator", desc: "Live search snippet preview", icon: <Search className="h-4 w-4" /> },
    { id: "keywords", name: "Keyword Density & Counter", desc: "Words, reading time & top terms", icon: <Hash className="h-4 w-4" /> },
    { id: "slug", name: "SEO Slug Cleaner", desc: "Convert titles to clean URLs", icon: <Link2 className="h-4 w-4" /> },
    { id: "canonical", name: "Canonical URL Cleaner", desc: "Strip UTM/tracking & build tag", icon: <Globe className="h-4 w-4" /> },
    { id: "hreflang", name: "Hreflang Tag Generator", desc: "Multi-language & region tags", icon: <Languages className="h-4 w-4" /> },
    { id: "utm", name: "UTM Campaign Builder", desc: "Trackable marketing URLs", icon: <Megaphone className="h-4 w-4" /> },
    { id: "redirect", name: "301 Redirect Rules", desc: "Vercel, .htaccess & Nginx", icon: <ArrowRightLeft className="h-4 w-4" /> },
    { id: "headers", name: "Security Headers Config", desc: "HSTS, nosniff & frame headers", icon: <ShieldCheck className="h-4 w-4" /> },
    { id: "inspect_links", name: "Broken Link Checker", desc: "Live 200 / 404 / 5xx link scan", icon: <Unlink className="h-4 w-4" /> },
    { id: "inspect_headers", name: "HTTP & SSL Inspector", desc: "Live status, HSTS & X-Robots-Tag", icon: <Server className="h-4 w-4" /> },
    { id: "inspect_social", name: "Open Graph Debugger", desc: "Inspect real OG & Twitter cards", icon: <Share2 className="h-4 w-4" /> },
    { id: "inspect_headings", name: "Heading H1–H6 Tree", desc: "Visualize live heading hierarchy", icon: <ListTree className="h-4 w-4" /> },
    { id: "inspect_images", name: "Image Alt & Lazy Audit", desc: "Find missing alt & dimensions", icon: <ImageIcon className="h-4 w-4" /> },
    { id: "ai_meta", name: "AI Title & Meta Writer", desc: "5 high-CTR titles & descriptions", icon: <Sparkles className="h-4 w-4" />, isAi: true },
    { id: "ai_brief", name: "AI Blog Content Brief", desc: "H1/H2 outline & LSI keywords", icon: <Sparkles className="h-4 w-4" />, isAi: true },
    { id: "ai_faq", name: "AI FAQ & Schema Builder", desc: "Real FAQs + FAQPage JSON-LD", icon: <Sparkles className="h-4 w-4" />, isAi: true },
    { id: "ai_optimizer", name: "AI Content Optimizer", desc: "Rewrite draft for target keyword", icon: <Sparkles className="h-4 w-4" />, isAi: true },
    { id: "ai_links", name: "AI Internal Link Finder", desc: "Live URL anchor text suggestions", icon: <Sparkles className="h-4 w-4" />, isAi: true },
    { id: "ai_local", name: "AI Local SEO & GBP Kit", desc: "Google Business Profile + Schema", icon: <Sparkles className="h-4 w-4" />, isAi: true },
  ];

function CopyDownloadBar({
  text,
  filename,
}: {
  text: string;
  filename?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { }
  }

  function handleDownload() {
    if (!filename) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-full bg-sky-700 hover:bg-sky-800 px-4 py-2 text-xs font-bold text-white shadow-sm transition dark:bg-sky-600"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? "Copied!" : "Copy Output"}</span>
      </button>
      {filename && (
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-sky-50 transition dark:border-sky-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <Download className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
          <span>Download {filename}</span>
        </button>
      )}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-sky-200 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-sky-800 dark:bg-slate-950/70 dark:text-slate-100";

export function SeoToolsSuite() {
  const [active, setActive] = useState<ToolId>("sitemap");

  // 1. Sitemap Generator state
  const [smMode, setSmMode] = useState<"crawl" | "manual">("crawl");
  const [smUrl, setSmUrl] = useState("https://mahadevweb.space");
  const [smFreq, setSmFreq] = useState("weekly");
  const [smPriority, setSmPriority] = useState("0.8");
  const [smManualUrls, setSmManualUrls] = useState(
    "https://mahadevweb.space/\nhttps://mahadevweb.space/tools"
  );
  const [smCrawledXml, setSmCrawledXml] = useState("");
  const [smLoading, setSmLoading] = useState(false);
  const [smError, setSmError] = useState<string | null>(null);
  const [smCount, setSmCount] = useState<number | null>(null);

  // llms.txt Generator state
  const [llmsUrl, setLlmsUrl] = useState("https://mahadevweb.co.in");
  const [llmsUseAi, setLlmsUseAi] = useState(true);
  const [llmsLoading, setLlmsLoading] = useState(false);
  const [llmsError, setLlmsError] = useState<string | null>(null);
  const [llmsOutput, setLlmsOutput] = useState("");
  const [llmsMeta, setLlmsMeta] = useState<{ pages: number; ai: boolean } | null>(null);

  async function handleGenerateLlms() {
    setLlmsLoading(true);
    setLlmsError(null);
    try {
      const res = await fetch("/api/llms-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: llmsUrl, useAi: llmsUseAi, maxPages: 20 }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLlmsError(json.error || "Failed to generate llms.txt.");
      } else {
        setLlmsOutput(json.llmsTxt);
        setLlmsMeta({ pages: json.pagesIncluded, ai: Boolean(json.aiEnhanced) });
      }
    } catch {
      setLlmsError("Network error while generating llms.txt.");
    } finally {
      setLlmsLoading(false);
    }
  }

  const manualSitemapXml = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const lines = smManualUrls
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const items = lines
      .map(
        (u, i) =>
          `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${smFreq}</changefreq>\n    <priority>${i === 0 ? "1.0" : smPriority}</priority>\n  </url>`
      )
      .join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
  }, [smManualUrls, smFreq, smPriority]);

  async function handleGenerateLiveSitemap() {
    setSmLoading(true);
    setSmError(null);
    try {
      const res = await fetch("/api/sitemap-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: smUrl, maxPages: 30, changefreq: smFreq, priority: smPriority }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSmError(data.error || "Failed to generate sitemap.");
      } else {
        setSmCrawledXml(data.xml);
        setSmCount(data.urlCount);
      }
    } catch {
      setSmError("Network error while generating sitemap.");
    } finally {
      setSmLoading(false);
    }
  }

  // 2. Robots.txt state
  const [rbSitemap, setRbSitemap] = useState("https://mahadevweb.space/sitemap.xml");
  const [rbDisallow, setRbDisallow] = useState("/api/\n/admin/");
  const [rbBlockAi, setRbBlockAi] = useState(false);
  const robotsOutput = useMemo(() => {
    const disallows = rbDisallow
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((p) => `Disallow: ${p}`)
      .join("\n");
    const aiBlock = rbBlockAi
      ? `\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /`
      : "";
    return `User-agent: *\nAllow: /\n${disallows}${aiBlock}\n\nSitemap: ${rbSitemap.trim()}`;
  }, [rbDisallow, rbSitemap, rbBlockAi]);

  // 3. Meta & OG state
  const [metaTitle, setMetaTitle] = useState("Mahadevweb — Fast Next.js Websites & SEO");
  const [metaDesc, setMetaDesc] = useState(
    "We build 100/100 speed Next.js websites, e-commerce stores, and Local SEO solutions."
  );
  const [metaUrl, setMetaUrl] = useState("https://mahadevweb.space");
  const [metaImg, setMetaImg] = useState("https://mahadevweb.space/og-image.jpg");
  const metaOutput = useMemo(
    () =>
      [
        `<title>${metaTitle}</title>`,
        `<meta name="description" content="${metaDesc}" />`,
        `<meta name="robots" content="index, follow" />`,
        `<link rel="canonical" href="${metaUrl}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:title" content="${metaTitle}" />`,
        `<meta property="og:description" content="${metaDesc}" />`,
        `<meta property="og:url" content="${metaUrl}" />`,
        `<meta property="og:image" content="${metaImg}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
      ].join("\n"),
    [metaTitle, metaDesc, metaUrl, metaImg]
  );

  // 4. Schema state
  const [schemaType, setSchemaType] = useState<"Organization" | "LocalBusiness" | "WebSite">("LocalBusiness");
  const [schemaName, setSchemaName] = useState("Mahadev Web");
  const [schemaUrl, setSchemaUrl] = useState("https://mahadevweb.space");
  const [schemaCity, setSchemaCity] = useState("Bhavnagar, Gujarat");
  const schemaOutput = useMemo(() => {
    const obj: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": schemaType,
      name: schemaName,
      url: schemaUrl,
    };
    if (schemaType === "LocalBusiness") {
      obj.address = { "@type": "PostalAddress", addressLocality: schemaCity, addressCountry: "IN" };
    }
    if (schemaType === "WebSite") {
      obj.potentialAction = {
        "@type": "SearchAction",
        target: `${schemaUrl}/?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      };
    }
    return `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;
  }, [schemaType, schemaName, schemaUrl, schemaCity]);

  // 5. SERP Simulator state
  const [serpTitle, setSerpTitle] = useState("Mahadevweb SEO Audit — Free Website SEO Checker");
  const [serpUrl, setSerpUrl] = useState("https://mahadevweb.space");
  const [serpDesc, setSerpDesc] = useState(
    "Audit your entire website in seconds. Get a 0-100 score, find broken links, duplicate titles, and plain-English fixes."
  );

  // 6. Keyword Density state
  const [kwText, setKwText] = useState(
    "Mahadevweb builds fast Next.js websites and technical SEO tools. Good SEO starts with clean HTML, fast speed, and clear headings."
  );
  const kwStats = useMemo(() => {
    const words = kwText.toLowerCase().match(/[a-z0-9'-]+/g) ?? [];
    const total = words.length;
    const stop = new Set(["the", "and", "with", "for", "that", "this", "are", "from", "your"]);
    const map = new Map<string, number>();
    for (const w of words) {
      if (w.length < 3 || stop.has(w)) continue;
      map.set(w, (map.get(w) ?? 0) + 1);
    }
    const top = Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    return { total, chars: kwText.length, readMin: Math.max(1, Math.ceil(total / 200)), top };
  }, [kwText]);

  // 7. Slug Cleaner state
  const [slugInput, setSlugInput] = useState("10 Best SEO Tips for Next.js Websites in 2026!");
  const cleanedSlug = useMemo(
    () =>
      slugInput
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-"),
    [slugInput]
  );

  // 8. Canonical Cleaner state
  const [canonInput, setCanonInput] = useState("https://mahadevweb.space/tools?utm_source=google&fbclid=123");
  const cleanedCanon = useMemo(() => {
    try {
      const u = new URL(canonInput.trim());
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid"].forEach(
        (p) => u.searchParams.delete(p)
      );
      u.hash = "";
      return u.toString();
    } catch {
      return "Enter a valid URL starting with https://";
    }
  }, [canonInput]);

  // 9. Hreflang state
  const [hreflangPairs, setHreflangPairs] = useState("en-IN, https://mahadevweb.space/\ngu-IN, https://mahadevweb.space/gu\nx-default, https://mahadevweb.space/");
  const hreflangOutput = useMemo(
    () =>
      hreflangPairs
        .split(/\r?\n/)
        .map((line) => line.split(",").map((p) => p.trim()))
        .filter(([lang, url]) => lang && url)
        .map(([lang, url]) => `<link rel="alternate" hreflang="${lang}" href="${url}" />`)
        .join("\n"),
    [hreflangPairs]
  );

  // 10. UTM Builder state
  const [utmBase, setUtmBase] = useState("https://mahadevweb.space");
  const [utmSource, setUtmSource] = useState("instagram");
  const [utmMedium, setUtmMedium] = useState("social");
  const [utmCampaign, setUtmCampaign] = useState("seo_launch");
  const utmResult = useMemo(() => {
    try {
      const u = new URL(utmBase);
      if (utmSource) u.searchParams.set("utm_source", utmSource);
      if (utmMedium) u.searchParams.set("utm_medium", utmMedium);
      if (utmCampaign) u.searchParams.set("utm_campaign", utmCampaign);
      return u.toString();
    } catch {
      return "Enter a valid base URL";
    }
  }, [utmBase, utmSource, utmMedium, utmCampaign]);

  // 11. Redirect Rules state
  const [redFrom, setRedFrom] = useState("/old-seo-page");
  const [redTo, setRedTo] = useState("/tools");
  const redirectOutput = useMemo(
    () =>
      `// vercel.json\n{\n  "redirects": [\n    { "source": "${redFrom}", "destination": "${redTo}", "permanent": true }\n  ]\n}\n\n# Apache .htaccess\nRedirect 301 ${redFrom} ${redTo}\n\n# Nginx\nrewrite ^${redFrom}$ ${redTo} permanent;`,
    [redFrom, redTo]
  );

  // 12. Security Headers state
  const headersOutput = useMemo(
    () =>
      JSON.stringify(
        {
          headers: [
            {
              source: "/(.*)",
              headers: [
                { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "X-Frame-Options", value: "SAMEORIGIN" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
              ],
            },
          ],
        },
        null,
        2
      ),
    []
  );

  const [aiTopic, setAiTopic] = useState("Next.js Web Development & Local SEO");
  const [aiUrl, setAiUrl] = useState("https://mahadevweb.co.in");
  const [aiExtra, setAiExtra] = useState("Bhavnagar, Gujarat");
  const [aiDraft, setAiDraft] = useState(
    "Mahadev Web builds fast websites in Bhavnagar. We help businesses rank on Google."
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiOutput, setAiOutput] = useState("");
  const [aiLiveUsed, setAiLiveUsed] = useState(false);

  async function runAiSeoTool(
    task:
      | "meta_writer"
      | "blog_brief"
      | "faq_schema"
      | "content_optimizer"
      | "internal_links"
      | "local_seo"
  ) {
    setAiLoading(true);
    setAiError(null);
    setAiOutput("");
    try {
      const res = await fetch("/api/ai-seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task,
          input: {
            topic: aiTopic,
            url: aiUrl,
            brand: "Mahadev Web",
            audience: aiExtra,
            business: "Mahadev Web",
            city: aiExtra,
            keyword: aiTopic,
            content: aiDraft,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiError(json.error || "AI request failed.");
      } else {
        setAiOutput(json.output);
        setAiLiveUsed(Boolean(json.usedLiveUrlContext));
      }
    } catch {
      setAiError("Network error while calling AI SEO service.");
    } finally {
      setAiLoading(false);
    }
  }

  const activeIndex = TOOLS.findIndex((t) => t.id === active);
  const activeTool = TOOLS[activeIndex];

  // Global 1-Click Auto-Fill from Website URL
  const [autoSiteUrl, setAutoSiteUrl] = useState("https://mahadevweb.co.in");
  const [autoLoading, setAutoLoading] = useState(false);
  const [autoError, setAutoError] = useState<string | null>(null);
  const [autoSuccess, setAutoSuccess] = useState<string | null>(null);

  async function handleAutoFillAllTools() {
    setAutoLoading(true);
    setAutoError(null);
    setAutoSuccess(null);
    try {
      const res = await fetch("/api/auto-generate-seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: autoSiteUrl }),
      });
      const d = await res.json();
      if (!res.ok) {
        setAutoError(d.error || "Could not scan website.");
        return;
      }

      // Populate all tools automatically from real website data
      setSmUrl(d.finalUrl);
      setLlmsUrl(d.finalUrl);
      setAiUrl(d.finalUrl);
      setAiTopic(d.title);

      setRbSitemap(d.sitemapUrl);

      setMetaTitle(d.title);
      setMetaDesc(d.description);
      setMetaUrl(d.canonical);
      setMetaImg(d.ogImage);

      setSchemaName(d.hostname);
      setSchemaUrl(d.finalUrl);

      setSerpTitle(d.title);
      setSerpUrl(d.finalUrl);
      setSerpDesc(d.description);

      if (d.visibleText) setKwText(d.visibleText);
      setCanonInput(d.finalUrl);
      if (d.hreflangPairs) setHreflangPairs(d.hreflangPairs);
      setUtmBase(d.finalUrl);

      setAutoSuccess(
        `Auto-generated all SEO tools from ${d.finalUrl}${d.aiEnhanced ? " (AI-optimized)" : ""}!`
      );
    } catch {
      setAutoError("Network error while scanning website.");
    } finally {
      setAutoLoading(false);
    }
  }

  // Live Inspector Tools state (Tools 14–18)
  const [inspectUrl, setInspectUrl] = useState("https://mahadevweb.co.in");
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [inspectResult, setInspectResult] = useState<Record<string, unknown> | null>(null);

  async function runInspectTool(mode: "links" | "headers" | "social" | "headings" | "images") {
    setInspectLoading(true);
    setInspectError(null);
    setInspectResult(null);
    try {
      const res = await fetch("/api/seo-inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: inspectUrl, mode }),
      });
      const json = await res.json();
      if (!res.ok) {
        setInspectError(json.error || "Could not inspect website.");
      } else {
        setInspectResult(json);
      }
    } catch {
      setInspectError("Network error while inspecting URL.");
    } finally {
      setInspectLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* 24-Tool Selector Card Grid */}
      <div
        role="tablist"
        aria-label="SEO Tools"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5"
      >
        {TOOLS.map((t, idx) => {
          const isSelected = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(t.id)}
              className={`group relative flex flex-col items-start gap-2.5 rounded-[22px] p-4 text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isSelected
                  ? "bg-gradient-to-br from-sky-600 to-sky-700 text-white shadow-lg shadow-sky-700/25 -translate-y-0.5 dark:from-sky-500 dark:to-sky-700"
                  : "mw-glass-card hover:-translate-y-0.5 text-slate-900 dark:text-slate-100"
                }`}
            >
              <div className="w-full flex items-center justify-between">
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${isSelected
                      ? "bg-white/20 text-white"
                      : "bg-sky-500/10 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
                    }`}
                >
                  {t.icon}
                </span>
                <span
                  className={`text-[10px] font-extrabold tracking-wider ${isSelected ? "text-sky-100" : "text-slate-400 dark:text-slate-500"
                    }`}
                >
                  {t.isAi ? "AI • " : ""}
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="min-w-0 w-full">
                <span className="block text-xs sm:text-sm font-extrabold truncate">
                  {t.name}
                </span>
                <span
                  className={`mt-0.5 block text-[11px] truncate ${isSelected ? "text-sky-100" : "text-slate-500 dark:text-slate-400"
                    }`}
                >
                  {t.desc}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Tool Workspace */}
      <section className="mw-glass-card relative overflow-hidden rounded-[32px] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-200/60 pb-4 dark:border-sky-900/50">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/10 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
              {activeTool.icon}
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              Tool {String(activeIndex + 1).padStart(2, "0")} of {TOOLS.length} • {activeTool.desc}
            </span>
          </div>
        </div>

        {/* Per-Tool Website URL Auto-Fill Bar (inside the selected tool) */}
        {!active.startsWith("inspect_") &&
          !active.startsWith("ai_") &&
          active !== "sitemap" &&
          active !== "llms" && (
            <div className="rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4 space-y-2.5 dark:border-sky-900/50 dark:bg-slate-900/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 dark:text-sky-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Auto-Fill {activeTool.name} from Website URL
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={autoSiteUrl}
                  onChange={(e) => setAutoSiteUrl(e.target.value)}
                  placeholder="https://yourwebsite.com"
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={handleAutoFillAllTools}
                  disabled={autoLoading}
                  className="mw-shine shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-sky-700 hover:bg-sky-800 px-5 py-2.5 text-xs font-bold text-white transition disabled:opacity-60"
                >
                  {autoLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>{autoLoading ? "Scanning..." : "Auto-Generate from URL"}</span>
                </button>
              </div>
              {autoError && (
                <p className="text-xs font-bold text-red-600 dark:text-red-400">{autoError}</p>
              )}
              {autoSuccess && (
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {autoSuccess}
                </p>
              )}
            </div>
          )}
        {active === "sitemap" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Official XML Sitemap Generator
            </h2>
            <div className="inline-flex rounded-full border border-sky-200 bg-white/80 p-1 dark:border-sky-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setSmMode("crawl")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold ${smMode === "crawl" ? "bg-sky-700 text-white" : "text-slate-600 dark:text-slate-300"
                  }`}
              >
                Auto-Crawl Live Website
              </button>
              <button
                type="button"
                onClick={() => setSmMode("manual")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold ${smMode === "manual" ? "bg-sky-700 text-white" : "text-slate-600 dark:text-slate-300"
                  }`}
              >
                Manual URLs
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Change Frequency</label>
                <ThemeSelect
                  ariaLabel="Change Frequency"
                  value={smFreq}
                  onChange={setSmFreq}
                  options={[
                    { value: "daily", label: "daily" },
                    { value: "weekly", label: "weekly" },
                    { value: "monthly", label: "monthly" },
                  ]}
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Default Priority</label>
                <ThemeSelect
                  ariaLabel="Default Priority"
                  value={smPriority}
                  onChange={setSmPriority}
                  options={[
                    { value: "1.0", label: "1.0" },
                    { value: "0.8", label: "0.8" },
                    { value: "0.6", label: "0.6" },
                    { value: "0.5", label: "0.5" },
                  ]}
                />
              </div>
            </div>

            {smMode === "crawl" ? (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="url"
                    value={smUrl}
                    onChange={(e) => setSmUrl(e.target.value)}
                    placeholder="https://example.com"
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={handleGenerateLiveSitemap}
                    disabled={smLoading}
                    className="mw-shine shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-sky-700 hover:bg-sky-800 px-6 py-2.5 text-xs font-bold text-white"
                  >
                    {smLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    <span>{smLoading ? "Crawling..." : "Generate Sitemap"}</span>
                  </button>
                </div>
                {smError && <p className="text-xs font-bold text-red-600">{smError}</p>}
                {smCrawledXml && (
                  <>
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      Generated sitemap.xml with {smCount} indexable URLs!
                    </p>
                    <CopyDownloadBar text={smCrawledXml} filename="sitemap.xml" />
                    <pre className="max-h-72 overflow-auto rounded-2xl bg-slate-950 p-4 text-[11px] text-sky-200">
                      {smCrawledXml}
                    </pre>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <label className="block text-xs font-bold">Enter URLs (one per line)</label>
                <textarea
                  rows={4}
                  value={smManualUrls}
                  onChange={(e) => setSmManualUrls(e.target.value)}
                  className={inputCls}
                />
                <CopyDownloadBar text={manualSitemapXml} filename="sitemap.xml" />
                <pre className="max-h-72 overflow-auto rounded-2xl bg-slate-950 p-4 text-[11px] text-sky-200">
                  {manualSitemapXml}
                </pre>
              </div>
            )}
          </div>
        )}

        {active === "llms" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Official llms.txt Generator (llmstxt.org)
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                Live Crawl + AI Polish
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Crawls your live website and builds an <code>llms.txt</code> file so ChatGPT, Claude,
              Perplexity, and Gemini understand your pages accurately.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="url"
                value={llmsUrl}
                onChange={(e) => setLlmsUrl(e.target.value)}
                placeholder="https://example.com"
                className={inputCls}
              />
              <label className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-sky-200 bg-white/85 px-4 py-2 text-xs font-bold dark:border-sky-800 dark:bg-slate-950/70">
                <input
                  type="checkbox"
                  checked={llmsUseAi}
                  onChange={(e) => setLlmsUseAi(e.target.checked)}
                  className="accent-sky-600"
                />
                <span>AI Polish</span>
              </label>
              <button
                type="button"
                onClick={handleGenerateLlms}
                disabled={llmsLoading}
                className="mw-shine shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-sky-700 hover:bg-sky-800 px-6 py-2.5 text-xs font-bold text-white"
              >
                {llmsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>{llmsLoading ? "Crawling..." : "Generate llms.txt"}</span>
              </button>
            </div>
            {llmsError && <p className="text-xs font-bold text-red-600">{llmsError}</p>}
            {llmsOutput && (
              <>
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  Generated llms.txt from {llmsMeta?.pages} real pages
                  {llmsMeta?.ai ? " (Enhanced with Gemini AI)" : ""}.
                </p>
                <CopyDownloadBar text={llmsOutput} filename="llms.txt" />
                <pre className="max-h-80 overflow-auto rounded-2xl bg-slate-950 p-4 text-xs leading-relaxed text-sky-200 whitespace-pre-wrap">
                  {llmsOutput}
                </pre>
              </>
            )}
          </div>
        )}

        {active === "robots" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Robots.txt Generator</h2>
            <div>
              <label className="block text-xs font-bold mb-1">Sitemap URL</label>
              <input value={rbSitemap} onChange={(e) => setRbSitemap(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Disallow Paths (one per line)</label>
              <textarea rows={3} value={rbDisallow} onChange={(e) => setRbDisallow(e.target.value)} className={inputCls} />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input type="checkbox" checked={rbBlockAi} onChange={(e) => setRbBlockAi(e.target.checked)} />
              <span>Block AI training bots (GPTBot, CCBot)</span>
            </label>
            <CopyDownloadBar text={robotsOutput} filename="robots.txt" />
            <pre className="rounded-2xl bg-slate-950 p-4 text-xs text-sky-200 overflow-x-auto">{robotsOutput}</pre>
          </div>
        )}

        {active === "meta" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Meta &amp; Open Graph Tag Generator</h2>
            <div>
              <label className="block text-xs font-bold mb-1">Title ({metaTitle.length}/60 chars)</label>
              <input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Description ({metaDesc.length}/160 chars)</label>
              <textarea rows={2} value={metaDesc} onChange={(e) => setMetaDesc(e.target.value)} className={inputCls} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Canonical URL</label>
                <input value={metaUrl} onChange={(e) => setMetaUrl(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">OG Image URL</label>
                <input value={metaImg} onChange={(e) => setMetaImg(e.target.value)} className={inputCls} />
              </div>
            </div>
            <CopyDownloadBar text={metaOutput} />
            <pre className="rounded-2xl bg-slate-950 p-4 text-[11px] text-sky-200 overflow-x-auto">{metaOutput}</pre>
          </div>
        )}

        {active === "schema" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">JSON-LD Schema Markup Generator</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Schema Type</label>
                <ThemeSelect
                  ariaLabel="Schema Type"
                  value={schemaType}
                  onChange={(v) => setSchemaType(v as "Organization" | "LocalBusiness" | "WebSite")}
                  options={[
                    { value: "LocalBusiness", label: "LocalBusiness" },
                    { value: "Organization", label: "Organization" },
                    { value: "WebSite", label: "WebSite" },
                  ]}
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Brand / Business Name</label>
                <input value={schemaName} onChange={(e) => setSchemaName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Website URL</label>
                <input value={schemaUrl} onChange={(e) => setSchemaUrl(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">City / Region</label>
                <input value={schemaCity} onChange={(e) => setSchemaCity(e.target.value)} className={inputCls} />
              </div>
            </div>
            <CopyDownloadBar text={schemaOutput} filename="schema.json" />
            <pre className="rounded-2xl bg-slate-950 p-4 text-[11px] text-sky-200 overflow-x-auto">{schemaOutput}</pre>
          </div>
        )}

        {active === "serp" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Google SERP Snippet Simulator</h2>
            <input value={serpTitle} onChange={(e) => setSerpTitle(e.target.value)} placeholder="Page Title" className={inputCls} />
            <input value={serpUrl} onChange={(e) => setSerpUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            <textarea rows={3} value={serpDesc} onChange={(e) => setSerpDesc(e.target.value)} className={inputCls} />
            <div className="rounded-2xl border border-sky-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-xs text-emerald-700 dark:text-emerald-400 truncate">{serpUrl}</div>
              <div className="mt-1 text-lg font-semibold text-blue-700 dark:text-sky-400 line-clamp-1">
                {serpTitle}
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{serpDesc}</p>
            </div>
          </div>
        )}

        {active === "keywords" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Keyword Density &amp; Word Counter</h2>
            <textarea rows={5} value={kwText} onChange={(e) => setKwText(e.target.value)} className={inputCls} />
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-white/85 p-3 dark:bg-slate-950/60">
                <div className="text-xl font-extrabold text-sky-700 dark:text-sky-400">{kwStats.total}</div>
                <div className="text-xs text-slate-500">Words</div>
              </div>
              <div className="rounded-2xl bg-white/85 p-3 dark:bg-slate-950/60">
                <div className="text-xl font-extrabold text-sky-700 dark:text-sky-400">{kwStats.chars}</div>
                <div className="text-xs text-slate-500">Characters</div>
              </div>
              <div className="rounded-2xl bg-white/85 p-3 dark:bg-slate-950/60">
                <div className="text-xl font-extrabold text-sky-700 dark:text-sky-400">{kwStats.readMin} min</div>
                <div className="text-xs text-slate-500">Read Time</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {kwStats.top.map(([term, count]) => (
                <span key={term} className="rounded-full bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
                  {term} ({count})
                </span>
              ))}
            </div>
          </div>
        )}

        {active === "slug" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">SEO URL Slug Cleaner</h2>
            <input value={slugInput} onChange={(e) => setSlugInput(e.target.value)} className={inputCls} />
            <div className="rounded-2xl bg-slate-950 p-4 text-sm font-mono text-sky-300">/{cleanedSlug}</div>
            <CopyDownloadBar text={`/${cleanedSlug}`} />
          </div>
        )}

        {active === "canonical" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Canonical URL Cleaner</h2>
            <input value={canonInput} onChange={(e) => setCanonInput(e.target.value)} className={inputCls} />
            <pre className="rounded-2xl bg-slate-950 p-4 text-xs text-sky-200 overflow-x-auto">
              {`<link rel="canonical" href="${cleanedCanon}" />`}
            </pre>
            <CopyDownloadBar text={`<link rel="canonical" href="${cleanedCanon}" />`} />
          </div>
        )}

        {active === "hreflang" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Hreflang Tag Generator</h2>
            <p className="text-xs text-slate-500">Format: language-code, URL (one per line)</p>
            <textarea rows={4} value={hreflangPairs} onChange={(e) => setHreflangPairs(e.target.value)} className={inputCls} />
            <CopyDownloadBar text={hreflangOutput} />
            <pre className="rounded-2xl bg-slate-950 p-4 text-xs text-sky-200 overflow-x-auto">{hreflangOutput}</pre>
          </div>
        )}

        {active === "utm" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">UTM Campaign Link Builder</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={utmBase} onChange={(e) => setUtmBase(e.target.value)} placeholder="Base URL" className={inputCls} />
              <input value={utmSource} onChange={(e) => setUtmSource(e.target.value)} placeholder="utm_source" className={inputCls} />
              <input value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} placeholder="utm_medium" className={inputCls} />
              <input value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} placeholder="utm_campaign" className={inputCls} />
            </div>
            <div className="rounded-2xl bg-slate-950 p-4 text-xs text-sky-200 break-all">{utmResult}</div>
            <CopyDownloadBar text={utmResult} />
          </div>
        )}

        {active === "redirect" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">301 Redirect Rules Generator</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={redFrom} onChange={(e) => setRedFrom(e.target.value)} placeholder="/old-path" className={inputCls} />
              <input value={redTo} onChange={(e) => setRedTo(e.target.value)} placeholder="/new-path" className={inputCls} />
            </div>
            <CopyDownloadBar text={redirectOutput} />
            <pre className="rounded-2xl bg-slate-950 p-4 text-xs text-sky-200 overflow-x-auto">{redirectOutput}</pre>
          </div>
        )}

        {active === "headers" && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold">Security &amp; SEO Headers (vercel.json)</h2>
            <CopyDownloadBar text={headersOutput} filename="vercel.json" />
            <pre className="rounded-2xl bg-slate-950 p-4 text-xs text-sky-200 overflow-x-auto">{headersOutput}</pre>
          </div>
        )}

        {active.startsWith("inspect_") && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {activeTool.name}
            </h2>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="url"
                value={inspectUrl}
                onChange={(e) => setInspectUrl(e.target.value)}
                placeholder="https://example.com"
                className={inputCls}
              />
              <button
                type="button"
                disabled={inspectLoading}
                onClick={() => {
                  const modeMap: Record<string, "links" | "headers" | "social" | "headings" | "images"> = {
                    inspect_links: "links",
                    inspect_headers: "headers",
                    inspect_social: "social",
                    inspect_headings: "headings",
                    inspect_images: "images",
                  };
                  runInspectTool(modeMap[active]);
                }}
                className="mw-shine shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-sky-700 hover:bg-sky-800 px-6 py-2.5 text-xs font-bold text-white transition disabled:opacity-60"
              >
                {inspectLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>{inspectLoading ? "Inspecting..." : "Inspect Website"}</span>
              </button>
            </div>
            {inspectError && <p className="text-xs font-bold text-red-600">{inspectError}</p>}
            {inspectResult && (
              <div className="space-y-3">
                <CopyDownloadBar text={JSON.stringify(inspectResult, null, 2)} filename="inspect-report.json" />
                <pre className="max-h-96 overflow-auto rounded-2xl bg-slate-950 p-4 text-xs leading-relaxed text-sky-200">
                  {JSON.stringify(inspectResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        {active.startsWith("ai_") && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {activeTool.name}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                Live Gemini AI + Real URL Context
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">
                  Topic / Target Keyword
                </label>
                <input
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Live Website URL (Optional real page scan)
                </label>
                <input
                  value={aiUrl}
                  onChange={(e) => setAiUrl(e.target.value)}
                  placeholder="https://mahadevweb.co.in"
                  className={inputCls}
                />
              </div>
            </div>

            {(active === "ai_brief" || active === "ai_local") && (
              <div>
                <label className="block text-xs font-bold mb-1">
                  {active === "ai_local" ? "City / Region" : "Target Country / Audience"}
                </label>
                <input
                  value={aiExtra}
                  onChange={(e) => setAiExtra(e.target.value)}
                  className={inputCls}
                />
              </div>
            )}

            {active === "ai_optimizer" && (
              <div>
                <label className="block text-xs font-bold mb-1">Draft Content to Optimize</label>
                <textarea
                  rows={4}
                  value={aiDraft}
                  onChange={(e) => setAiDraft(e.target.value)}
                  className={inputCls}
                />
              </div>
            )}

            <button
              type="button"
              disabled={aiLoading}
              onClick={() => {
                const map: Record<
                  string,
                  "meta_writer" | "blog_brief" | "faq_schema" | "content_optimizer" | "internal_links" | "local_seo"
                > = {
                  ai_meta: "meta_writer",
                  ai_brief: "blog_brief",
                  ai_faq: "faq_schema",
                  ai_optimizer: "content_optimizer",
                  ai_links: "internal_links",
                  ai_local: "local_seo",
                };
                runAiSeoTool(map[active]);
              }}
              className="mw-shine inline-flex items-center gap-2 rounded-full bg-sky-700 hover:bg-sky-800 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-sky-700/25 transition disabled:opacity-60"
            >
              {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>{aiLoading ? "Generating with AI..." : `Run ${activeTool.name}`}</span>
            </button>

            {aiError && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50/90 p-3 text-xs font-bold text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                {aiError}
              </p>
            )}

            {aiOutput && (
              <div className="space-y-3">
                {aiLiveUsed && (
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    Analyzed real live content from {aiUrl}
                  </p>
                )}
                <CopyDownloadBar text={aiOutput} />
                <pre className="whitespace-pre-wrap rounded-2xl bg-slate-950 p-5 text-xs leading-relaxed text-sky-100 overflow-x-auto">
                  {aiOutput}
                </pre>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
