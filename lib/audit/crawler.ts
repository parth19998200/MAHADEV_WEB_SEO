import * as cheerio from "cheerio";
import { fetchPageSafely, safeSubrequest } from "./fetchPage";
import type {
  AuditCheck,
  CrawledPageData,
  DuplicateGroup,
  FetchPageResult,
  SiteCrawlSummary,
} from "./types";

const ASSET_EXT_REGEX =
  /\.(pdf|jpg|jpeg|png|gif|webp|svg|ico|css|js|mjs|json|xml|txt|zip|tar|gz|mp4|webm|mp3|wav|woff|woff2|ttf|eot)$/i;

const CRAWL_CONCURRENCY = 5;

function normalizeCrawlUrl(rawUrl: string): string {
  const u = new URL(rawUrl);
  u.hash = "";
  // Normalize trailing slash on root vs subpaths consistently
  if (u.pathname.length > 1 && u.pathname.endsWith("/")) {
    u.pathname = u.pathname.slice(0, -1);
  }
  return u.toString();
}

function extractJsonLdTypes($: cheerio.CheerioAPI): string[] {
  const types = new Set<string>();

  $('script[type="application/ld+json" i]').each((_, el) => {
    const raw = $(el).html()?.trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      const collect = (node: unknown) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          node.forEach(collect);
          return;
        }
        const obj = node as Record<string, unknown>;
        if (typeof obj["@type"] === "string") {
          types.add(obj["@type"]);
        } else if (Array.isArray(obj["@type"])) {
          obj["@type"].forEach((t) => {
            if (typeof t === "string") types.add(t);
          });
        }
        if (obj["@graph"]) {
          collect(obj["@graph"]);
        }
      };
      collect(parsed);
    } catch {
      // Ignore malformed JSON-LD
    }
  });

  return Array.from(types);
}

async function discoverSitemapUrls(origin: string, baseHostname: string): Promise<string[]> {
  const discovered: string[] = [];
  const sitemapCandidates = new Set<string>([`${origin}/sitemap.xml`]);

  const robotsRes = await safeSubrequest(`${origin}/robots.txt`, {
    method: "GET",
    timeoutMs: 4_000,
    maxBytes: 256 * 1024,
  });

  if (robotsRes?.ok && robotsRes.text) {
    const matches = robotsRes.text.matchAll(/^\s*Sitemap:\s*(\S+)/gim);
    for (const match of matches) {
      if (match[1]) {
        sitemapCandidates.add(match[1].trim());
      }
    }
  }

  for (const smUrl of Array.from(sitemapCandidates).slice(0, 3)) {
    const res = await safeSubrequest(smUrl, {
      method: "GET",
      timeoutMs: 4_000,
      maxBytes: 512 * 1024,
    });
    if (!res?.ok || !res.text) continue;

    const locMatches = res.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi);
    for (const m of locMatches) {
      const candidate = m[1]?.trim();
      if (!candidate) continue;
      try {
        const parsed = new URL(candidate);
        if (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          parsed.hostname === baseHostname &&
          !ASSET_EXT_REGEX.test(parsed.pathname)
        ) {
          discovered.push(normalizeCrawlUrl(parsed.toString()));
        }
      } catch {
        // Skip invalid URL
      }
      if (discovered.length >= 150) break;
    }
  }

  return Array.from(new Set(discovered));
}

function analyzePageHtml(
  page: FetchPageResult,
  depth: number,
  baseHostname: string
): { data: CrawledPageData; discoveredInternalUrls: string[] } {
  const $ = cheerio.load(page.html);
  const finalParsed = new URL(page.finalUrl);

  const title = $("head title").first().text().trim();
  const titleLength = title.length;
  const metaDescription = $('meta[name="description" i]').attr("content")?.trim() ?? "";
  const metaDescriptionLength = metaDescription.length;

  const h1Els = $("h1");
  const h1Count = h1Els.length;
  const h1 = h1Els.first().text().trim();
  const h2Count = $("h2").length;

  const canonical = $('link[rel="canonical" i]').attr("href")?.trim() ?? "";
  let canonicalIsSelf = false;
  if (canonical) {
    try {
      const resolvedCanon = normalizeCrawlUrl(new URL(canonical, page.finalUrl).toString());
      canonicalIsSelf = resolvedCanon === normalizeCrawlUrl(page.finalUrl);
    } catch {
      canonicalIsSelf = false;
    }
  }

  const robotsMeta = $('meta[name="robots" i], meta[name="googlebot" i]')
    .map((_, el) => $(el).attr("content") ?? "")
    .get()
    .join(" ")
    .toLowerCase();
  const hasNoindex = /\bnoindex\b/.test(robotsMeta);
  const hasNofollow = /\bnofollow\b/.test(robotsMeta);

  const lang = $("html").attr("lang")?.trim() ?? "";

  const bodyClone = $("body").clone();
  bodyClone.find("script, style, noscript, svg").remove();
  const visibleText = bodyClone.text().replace(/\s+/g, " ").trim();
  const wordCount = visibleText ? visibleText.split(" ").filter(Boolean).length : 0;

  const images = $("img");
  const imagesCount = images.length;
  let imagesMissingAlt = 0;
  images.each((_, el) => {
    if ($(el).attr("alt") === undefined) {
      imagesMissingAlt += 1;
    }
  });

  let internalLinksCount = 0;
  let externalLinksCount = 0;
  const discoveredSet = new Set<string>();

  $("a").each((_, el) => {
    const href = $(el).attr("href")?.trim() ?? "";
    if (
      !href ||
      href === "#" ||
      href.toLowerCase().startsWith("javascript:") ||
      href.toLowerCase().startsWith("mailto:") ||
      href.toLowerCase().startsWith("tel:")
    ) {
      return;
    }

    try {
      const resolved = new URL(href, finalParsed);
      if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return;

      if (resolved.hostname === baseHostname) {
        internalLinksCount += 1;
        if (!ASSET_EXT_REGEX.test(resolved.pathname)) {
          discoveredSet.add(normalizeCrawlUrl(resolved.toString()));
        }
      } else {
        externalLinksCount += 1;
      }
    } catch {
      // Skip malformed URL
    }
  });

  const structuredDataTypes = extractJsonLdTypes($);
  const hreflangCount = $('link[rel="alternate" i][hreflang]').length;

  const hasOgTitle = Boolean($('meta[property="og:title" i]').attr("content")?.trim());
  const hasOgDesc = Boolean($('meta[property="og:description" i]').attr("content")?.trim());
  const hasOgImage = Boolean($('meta[property="og:image" i]').attr("content")?.trim());
  const ogComplete = hasOgTitle && hasOgDesc && hasOgImage;

  const issues: string[] = [];
  if (page.statusCode >= 400) issues.push(`HTTP ${page.statusCode}`);
  if (!title) issues.push("Missing title");
  else if (titleLength < 30 || titleLength > 60) issues.push("Title length out of 30-60 chars");
  if (!metaDescription) issues.push("Missing meta description");
  else if (metaDescriptionLength < 70 || metaDescriptionLength > 160)
    issues.push("Meta desc length out of 70-160 chars");
  if (h1Count === 0) issues.push("Missing H1");
  else if (h1Count > 1) issues.push(`Multiple H1s (${h1Count})`);
  if (!canonical) issues.push("Missing canonical");
  if (hasNoindex) issues.push("Noindex tag");
  if (wordCount < 300) issues.push("Thin content (<300 words)");
  if (imagesMissingAlt > 0) issues.push(`${imagesMissingAlt} image(s) missing alt`);
  if (page.responseTimeMs > 3000) issues.push("Slow response (>3s)");
  if (page.redirectCount > 2) issues.push(`Long redirect chain (${page.redirectCount})`);

  return {
    data: {
      url: page.requestedUrl,
      finalUrl: page.finalUrl,
      statusCode: page.statusCode,
      depth,
      redirectCount: page.redirectCount,
      responseTimeMs: page.responseTimeMs,
      byteLength: page.byteLength,
      title,
      titleLength,
      metaDescription,
      metaDescriptionLength,
      h1,
      h1Count,
      h2Count,
      canonical,
      canonicalIsSelf,
      hasNoindex,
      hasNofollow,
      lang,
      wordCount,
      imagesCount,
      imagesMissingAlt,
      internalLinksCount,
      externalLinksCount,
      structuredDataTypes,
      hreflangCount,
      ogComplete,
      issues,
    },
    discoveredInternalUrls: Array.from(discoveredSet),
  };
}

function findDuplicates(
  pages: CrawledPageData[],
  selector: (p: CrawledPageData) => string
): DuplicateGroup[] {
  const map = new Map<string, string[]>();
  for (const page of pages) {
    if (page.statusCode >= 400) continue;
    const val = selector(page).trim();
    if (!val) continue;
    const list = map.get(val) ?? [];
    list.push(page.finalUrl);
    map.set(val, list);
  }

  const groups: DuplicateGroup[] = [];
  for (const [value, urls] of map.entries()) {
    const uniqueUrls = Array.from(new Set(urls));
    if (uniqueUrls.length > 1) {
      groups.push({ value, urls: uniqueUrls });
    }
  }

  return groups.sort((a, b) => b.urls.length - a.urls.length);
}

export async function crawlWebsite(
  startPage: FetchPageResult,
  maxPages: number
): Promise<SiteCrawlSummary> {
  const clampedMax = Math.max(1, Math.min(100, maxPages));
  const startParsed = new URL(startPage.finalUrl);
  const baseHostname = startParsed.hostname;

  const visited = new Set<string>();
  const visitedFinal = new Set<string>();
  const queued = new Set<string>();
  const queue: Array<{ url: string; depth: number }> = [];
  const pages: CrawledPageData[] = [];

  const normalizedStart = normalizeCrawlUrl(startPage.finalUrl);
  visited.add(normalizedStart);
  visitedFinal.add(normalizedStart);

  // Analyze the already-fetched start page first
  const startAnalysis = analyzePageHtml(startPage, 0, baseHostname);
  pages.push(startAnalysis.data);

  for (const link of startAnalysis.discoveredInternalUrls) {
    if (!visited.has(link) && !queued.has(link)) {
      queued.add(link);
      queue.push({ url: link, depth: 1 });
    }
  }

  // Discover additional URLs from sitemap.xml (Screaming Frog paid feature)
  const sitemapUrls = await discoverSitemapUrls(startParsed.origin, baseHostname);
  for (const smUrl of sitemapUrls) {
    if (!visited.has(smUrl) && !queued.has(smUrl)) {
      queued.add(smUrl);
      queue.push({ url: smUrl, depth: 1 });
    }
  }

  // BFS crawl with concurrency limit
  async function worker() {
    while (true) {
      if (pages.length + 0 >= clampedMax) break;
      const next = queue.shift();
      if (!next) break;
      if (visited.has(next.url)) continue;
      visited.add(next.url);

      if (pages.length >= clampedMax) break;

      try {
        const fetched = await fetchPageSafely(next.url);
        if (pages.length >= clampedMax) break;

        const normFinal = normalizeCrawlUrl(fetched.finalUrl);
        if (visitedFinal.has(normFinal)) {
          continue;
        }
        visitedFinal.add(normFinal);

        const analysis = analyzePageHtml(fetched, next.depth, baseHostname);
        pages.push(analysis.data);

        for (const childUrl of analysis.discoveredInternalUrls) {
          if (!visited.has(childUrl) && !queued.has(childUrl) && queue.length < clampedMax * 4) {
            queued.add(childUrl);
            queue.push({ url: childUrl, depth: next.depth + 1 });
          }
        }
      } catch {
        // Record unreachable/errored internal URL cleanly if it wasn't a non-HTML asset
        const headCheck = await safeSubrequest(next.url, { method: "HEAD", timeoutMs: 4_000 });
        if (headCheck && headCheck.status >= 400 && pages.length < clampedMax) {
          pages.push({
            url: next.url,
            finalUrl: next.url,
            statusCode: headCheck.status,
            depth: next.depth,
            redirectCount: 0,
            responseTimeMs: 0,
            byteLength: 0,
            title: "",
            titleLength: 0,
            metaDescription: "",
            metaDescriptionLength: 0,
            h1: "",
            h1Count: 0,
            h2Count: 0,
            canonical: "",
            canonicalIsSelf: false,
            hasNoindex: false,
            hasNofollow: false,
            lang: "",
            wordCount: 0,
            imagesCount: 0,
            imagesMissingAlt: 0,
            internalLinksCount: 0,
            externalLinksCount: 0,
            structuredDataTypes: [],
            hreflangCount: 0,
            ogComplete: false,
            issues: [`HTTP ${headCheck.status}`],
          });
        }
      }
    }
  }

  if (clampedMax > 1 && queue.length > 0) {
    const workerCount = Math.min(CRAWL_CONCURRENCY, queue.length);
    await Promise.all(Array.from({ length: workerCount }, () => worker()));
  }

  const ok2xx = pages.filter((p) => p.statusCode >= 200 && p.statusCode < 300).length;
  const redirect3xx = pages.filter((p) => p.redirectCount > 0).length;
  const clientError4xx = pages.filter((p) => p.statusCode >= 400 && p.statusCode < 500).length;
  const serverError5xx = pages.filter((p) => p.statusCode >= 500).length;

  return {
    pagesCrawled: pages.length,
    maxPages: clampedMax,
    urlsDiscovered: visited.size + queue.length,
    sitemapUrlsFound: sitemapUrls.length,
    statusCodes: {
      ok2xx,
      redirect3xx,
      clientError4xx,
      serverError5xx,
    },
    duplicateTitles: findDuplicates(pages, (p) => p.title),
    duplicateDescriptions: findDuplicates(pages, (p) => p.metaDescription),
    duplicateH1s: findDuplicates(pages, (p) => p.h1),
    pages,
  };
}

export function buildSiteWideChecks(crawl: SiteCrawlSummary): AuditCheck[] {
  const total = crawl.pagesCrawled;
  const htmlPages = crawl.pages.filter((p) => p.statusCode < 400);
  const htmlCount = Math.max(1, htmlPages.length);
  const checks: AuditCheck[] = [];

  // Duplicate Titles
  const dupTitles = crawl.duplicateTitles.length;
  checks.push({
    id: "crawl-dup-titles",
    category: "meta",
    title: "Duplicate page titles (Site-wide)",
    status: dupTitles === 0 ? "pass" : "warning",
    value:
      dupTitles === 0
        ? `0 duplicates across ${total} pages`
        : `${dupTitles} duplicate title group(s) found`,
    explanation:
      dupTitles === 0
        ? "Every crawled page has a unique <title> tag."
        : "Multiple pages share the exact same <title> tag, which confuses search engines about which page to rank.",
    fix:
      dupTitles === 0
        ? "No action needed."
        : "Give each page a unique, descriptive <title> tag tailored to its specific topic.",
    weight: 8,
  });

  // Duplicate Meta Descriptions
  const dupDescs = crawl.duplicateDescriptions.length;
  checks.push({
    id: "crawl-dup-descriptions",
    category: "meta",
    title: "Duplicate meta descriptions (Site-wide)",
    status: dupDescs === 0 ? "pass" : "warning",
    value:
      dupDescs === 0
        ? `0 duplicates across ${total} pages`
        : `${dupDescs} duplicate description group(s) found`,
    explanation:
      dupDescs === 0
        ? "Every page with a meta description has a unique summary."
        : "Several pages reuse the same meta description, reducing click-through rates from search results.",
    fix:
      dupDescs === 0
        ? "No action needed."
        : "Write a unique meta description for each page summarizing its distinct content.",
    weight: 6,
  });

  // Missing Meta Descriptions across site
  const missingDescCount = htmlPages.filter((p) => !p.metaDescription).length;
  checks.push({
    id: "crawl-missing-descriptions",
    category: "meta",
    title: "Missing meta descriptions (Site-wide)",
    status: missingDescCount === 0 ? "pass" : missingDescCount > htmlCount / 2 ? "fail" : "warning",
    value: `${missingDescCount} of ${htmlPages.length} pages missing meta description`,
    explanation:
      missingDescCount === 0
        ? "All crawled pages have a meta description."
        : "Pages without meta descriptions force search engines to auto-generate snippets.",
    fix:
      missingDescCount === 0
        ? "No action needed."
        : "Add a 70–160 character meta description to every indexable page.",
    weight: 6,
  });

  // Duplicate / Missing H1s across site
  const missingH1Count = htmlPages.filter((p) => p.h1Count === 0).length;
  const dupH1Count = crawl.duplicateH1s.length;
  checks.push({
    id: "crawl-h1-audit",
    category: "headings",
    title: "H1 coverage & uniqueness (Site-wide)",
    status:
      missingH1Count === 0 && dupH1Count === 0
        ? "pass"
        : missingH1Count > 0
          ? "fail"
          : "warning",
    value: `${missingH1Count} missing H1, ${dupH1Count} duplicate H1 group(s)`,
    explanation:
      missingH1Count === 0 && dupH1Count === 0
        ? "All crawled pages have unique H1 headings."
        : "Missing or duplicate H1 headings weaken topical clarity across your site.",
    fix:
      missingH1Count === 0 && dupH1Count === 0
        ? "No action needed."
        : "Ensure every page has one unique <h1> heading describing its main subject.",
    weight: 7,
  });

  // Site-wide broken pages (4xx/5xx)
  const brokenCount = crawl.statusCodes.clientError4xx + crawl.statusCodes.serverError5xx;
  checks.push({
    id: "crawl-broken-pages",
    category: "links",
    title: "Broken internal pages (4xx / 5xx)",
    status: brokenCount === 0 ? "pass" : "fail",
    value:
      brokenCount === 0
        ? `0 broken pages out of ${total} crawled`
        : `${brokenCount} broken page(s) (${crawl.statusCodes.clientError4xx} 4xx, ${crawl.statusCodes.serverError5xx} 5xx)`,
    explanation:
      brokenCount === 0
        ? "All crawled internal URLs returned healthy HTTP status codes."
        : "Broken internal pages waste crawl budget and create dead ends for visitors.",
    fix:
      brokenCount === 0
        ? "No action needed."
        : "Fix or remove links pointing to 404/5xx URLs, or redirect them to live pages.",
    weight: 10,
  });

  // Structured Data (JSON-LD) coverage
  const schemaPages = htmlPages.filter((p) => p.structuredDataTypes.length > 0).length;
  checks.push({
    id: "crawl-structured-data",
    category: "technical",
    title: "Structured data (JSON-LD Schema)",
    status: schemaPages > 0 ? "pass" : "warning",
    value:
      schemaPages > 0
        ? `${schemaPages} of ${htmlPages.length} pages include JSON-LD`
        : "No JSON-LD structured data detected",
    explanation:
      schemaPages > 0
        ? "Structured data helps Google display rich results (stars, FAQs, breadcrumbs, local business info)."
        : "No JSON-LD schema markup was found on the crawled pages.",
    fix:
      schemaPages > 0
        ? "No action needed."
        : 'Add <script type="application/ld+json"> schema markup (Organization, WebSite, LocalBusiness, Article, etc.).',
    weight: 5,
  });

  // Images missing alt across site
  const totalImages = htmlPages.reduce((sum, p) => sum + p.imagesCount, 0);
  const totalMissingAlt = htmlPages.reduce((sum, p) => sum + p.imagesMissingAlt, 0);
  checks.push({
    id: "crawl-images-alt",
    category: "images",
    title: "Image alt text across site",
    status: totalMissingAlt === 0 ? "pass" : "warning",
    value:
      totalImages === 0
        ? "0 images found across crawled pages"
        : `${totalMissingAlt} of ${totalImages} images missing alt`,
    explanation:
      totalMissingAlt === 0
        ? "Every image across all crawled pages has an alt attribute."
        : "Images missing alt attributes reduce accessibility and image search visibility.",
    fix:
      totalMissingAlt === 0
        ? "No action needed."
        : "Add descriptive alt text to all content images across your pages.",
    weight: 5,
  });

  // Thin content across site
  const thinPages = htmlPages.filter((p) => p.wordCount < 300).length;
  checks.push({
    id: "crawl-thin-content",
    category: "meta",
    title: "Thin content pages (<300 words)",
    status: thinPages === 0 ? "pass" : "warning",
    value: `${thinPages} of ${htmlPages.length} pages under 300 words`,
    explanation:
      thinPages === 0
        ? "All crawled pages have at least 300 words of readable content."
        : "Pages with very little text may struggle to rank for competitive keywords.",
    fix:
      thinPages === 0
        ? "No action needed."
        : "Expand thin pages with useful, original explanations, FAQs, or examples.",
    weight: 4,
  });

  return checks;
}
