import type { CheerioAPI } from "cheerio";
import { safeSubrequest } from "../fetchPage";
import type { AuditCheck, FetchPageResult } from "../types";

export async function runTechnicalChecks(
  $: CheerioAPI,
  page: FetchPageResult
): Promise<AuditCheck[]> {
  const checks: AuditCheck[] = [];
  const finalParsed = new URL(page.finalUrl);
  const origin = finalParsed.origin;

  // 14. Uses HTTPS
  const isHttps = finalParsed.protocol === "https:";
  checks.push({
    id: "tech-https",
    category: "technical",
    title: "HTTPS encryption",
    status: isHttps ? "pass" : "fail",
    value: isHttps ? "HTTPS enabled" : "HTTP (not secure)",
    explanation: isHttps
      ? "The final page URL is served over encrypted HTTPS."
      : "The page is served over unencrypted HTTP, which browsers mark as Not Secure.",
    fix: isHttps
      ? "No action needed."
      : "Install an SSL/TLS certificate and redirect all HTTP traffic to HTTPS.",
    weight: 10,
  });

  // Fetch robots.txt and /sitemap.xml in parallel (5s timeout each)
  const [robotsRes, defaultSitemapRes] = await Promise.all([
    safeSubrequest(`${origin}/robots.txt`, { method: "GET", timeoutMs: 5_000 }),
    safeSubrequest(`${origin}/sitemap.xml`, { method: "HEAD", timeoutMs: 5_000 }),
  ]);

  // 15. robots.txt exists
  const hasRobots = Boolean(robotsRes && robotsRes.ok && robotsRes.text.trim().length > 0);
  checks.push({
    id: "tech-robots",
    category: "technical",
    title: "robots.txt file",
    status: hasRobots ? "pass" : "warning",
    value: hasRobots ? "Found at /robots.txt" : "Missing",
    explanation: hasRobots
      ? "A robots.txt file is present to guide search engine crawlers."
      : "No robots.txt file was found at the site root.",
    fix: hasRobots
      ? "No action needed."
      : "Create a robots.txt file at your site root (e.g., Allow: / and Sitemap: https://yourdomain.com/sitemap.xml).",
    weight: 4,
  });

  // 16. sitemap.xml exists at /sitemap.xml or referenced in robots.txt
  const sitemapRefMatch = robotsRes?.ok
    ? robotsRes.text.match(/^\s*Sitemap:\s*(\S+)/im)
    : null;
  const hasDefaultSitemap = Boolean(defaultSitemapRes && defaultSitemapRes.ok);
  const hasSitemapInRobots = Boolean(sitemapRefMatch?.[1]);
  const hasSitemap = hasDefaultSitemap || hasSitemapInRobots;

  checks.push({
    id: "tech-sitemap",
    category: "technical",
    title: "XML sitemap",
    status: hasSitemap ? "pass" : "warning",
    value: hasDefaultSitemap
      ? "Found at /sitemap.xml"
      : hasSitemapInRobots
        ? `Referenced in robots.txt (${sitemapRefMatch?.[1]})`
        : "Missing",
    explanation: hasSitemap
      ? "An XML sitemap is available to help search engines discover your pages."
      : "No sitemap.xml was found at /sitemap.xml or referenced in robots.txt.",
    fix: hasSitemap
      ? "No action needed."
      : "Generate an XML sitemap at /sitemap.xml and reference it in your robots.txt file.",
    weight: 4,
  });

  // 17. Meta robots & X-Robots-Tag noindex check
  const robotsMeta = $('meta[name="robots" i], meta[name="googlebot" i]')
    .map((_, el) => $(el).attr("content") ?? "")
    .get()
    .join(" ")
    .toLowerCase();
  const xRobotsHeader = (page.headers["x-robots-tag"] ?? "").toLowerCase();
  const hasNoindex = /\bnoindex\b/.test(robotsMeta) || /\bnoindex\b/.test(xRobotsHeader);

  checks.push({
    id: "tech-noindex",
    category: "technical",
    title: "Search indexability (noindex)",
    status: hasNoindex ? "fail" : "pass",
    value: hasNoindex ? "noindex detected" : "Indexable",
    explanation: hasNoindex
      ? "A meta robots tag or X-Robots-Tag header contains 'noindex', which blocks search engines from indexing this page."
      : "No 'noindex' directive was found in meta robots tags or HTTP headers.",
    fix: hasNoindex
      ? 'Remove "noindex" from <meta name="robots"> or the X-Robots-Tag HTTP header if you want this page indexed.'
      : "No action needed.",
    weight: 8,
  });

  // 18. Response time
  const sec = (page.responseTimeMs / 1000).toFixed(2);
  let rtStatus: "pass" | "warning" | "fail" = "pass";
  if (page.responseTimeMs > 3000) {
    rtStatus = "fail";
  } else if (page.responseTimeMs >= 1500) {
    rtStatus = "warning";
  }

  checks.push({
    id: "tech-response-time",
    category: "technical",
    title: "Server response time",
    status: rtStatus,
    value: `${sec}s (${page.responseTimeMs} ms)`,
    explanation:
      rtStatus === "pass"
        ? "The server responded quickly in under 1.5 seconds."
        : rtStatus === "warning"
          ? "The server took between 1.5 and 3 seconds to respond, which may slow down visitors."
          : "The server took over 3 seconds to respond, which hurts both user experience and SEO.",
    fix:
      rtStatus === "pass"
        ? "No action needed."
        : "Enable page caching, use a CDN, optimize database queries, or upgrade hosting to reduce server response time.",
    weight: 6,
  });

  // 19. Redirects count
  const tooManyRedirects = page.redirectCount > 2;
  checks.push({
    id: "tech-redirects",
    category: "technical",
    title: "Redirect chain length",
    status: tooManyRedirects ? "warning" : "pass",
    value: `${page.redirectCount} redirect${page.redirectCount === 1 ? "" : "s"}`,
    explanation: tooManyRedirects
      ? "The URL went through more than 2 redirects before loading, which adds delay."
      : "The page loads with 2 or fewer redirects.",
    fix: tooManyRedirects
      ? "Update links and server rules so URLs point directly to the final destination in a single redirect."
      : "No action needed.",
    weight: 4,
  });

  // 20. HTTP Security Headers (HSTS & X-Content-Type-Options)
  const hasHsts = Boolean(page.headers["strict-transport-security"]);
  const hasNoSniff = (page.headers["x-content-type-options"] ?? "").toLowerCase().includes("nosniff");
  checks.push({
    id: "tech-security-headers",
    category: "technical",
    title: "Security headers (HSTS & nosniff)",
    status: hasHsts && hasNoSniff ? "pass" : "warning",
    value: `HSTS: ${hasHsts ? "Yes" : "No"}, X-Content-Type-Options: ${hasNoSniff ? "nosniff" : "Missing"}`,
    explanation:
      hasHsts && hasNoSniff
        ? "Important security headers are enabled, protecting visitors and signaling trust."
        : "Adding HSTS and X-Content-Type-Options: nosniff hardens your site security.",
    fix:
      hasHsts && hasNoSniff
        ? "No action needed."
        : "Configure Strict-Transport-Security and X-Content-Type-Options: nosniff headers in your server or Vercel config.",
    weight: 3,
  });

  // 21. JSON-LD Structured Data on page
  const jsonLdCount = $('script[type="application/ld+json" i]').length;
  checks.push({
    id: "tech-jsonld",
    category: "technical",
    title: "Structured data (JSON-LD)",
    status: jsonLdCount > 0 ? "pass" : "warning",
    value: jsonLdCount > 0 ? `${jsonLdCount} JSON-LD block(s) found` : "Missing",
    explanation:
      jsonLdCount > 0
        ? "Structured data helps search engines understand your business, articles, FAQs, and rich snippets."
        : "No JSON-LD structured data was found on this page.",
    fix:
      jsonLdCount > 0
        ? "No action needed."
        : 'Add <script type="application/ld+json"> schema markup (WebSite, Organization, LocalBusiness, etc.) in <head> or <body>.',
    weight: 4,
  });

  return checks;
}
