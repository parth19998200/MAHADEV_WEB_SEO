import type { CheerioAPI } from "cheerio";
import { safeSubrequest } from "../fetchPage";
import type { AuditCheck } from "../types";

const MAX_INTERNAL_LINKS_TO_CHECK = 20;
const LINK_CHECK_CONCURRENCY = 5;

async function checkLinksWithConcurrency(urls: string[]): Promise<Array<{ url: string; status: number | null }>> {
  const results: Array<{ url: string; status: number | null }> = [];
  let index = 0;

  async function worker() {
    while (index < urls.length) {
      const currentIdx = index;
      index += 1;
      const targetUrl = urls[currentIdx];
      const res = await safeSubrequest(targetUrl, { method: "HEAD", timeoutMs: 5_000 });
      results.push({
        url: targetUrl,
        status: res ? res.status : null,
      });
    }
  }

  const workerCount = Math.min(LINK_CHECK_CONCURRENCY, urls.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

export async function runLinkChecks($: CheerioAPI, finalUrl: string): Promise<AuditCheck[]> {
  const checks: AuditCheck[] = [];
  const baseUrl = new URL(finalUrl);

  let internalCount = 0;
  let externalCount = 0;
  let emptyOrHashCount = 0;
  const internalUrlsSet = new Set<string>();

  $("a").each((_, el) => {
    const rawHref = $(el).attr("href");
    const href = rawHref?.trim() ?? "";

    if (!href || href === "#" || href.toLowerCase().startsWith("javascript:")) {
      emptyOrHashCount += 1;
      return;
    }

    // Ignore non-HTTP utility links for broken-link HTTP checks
    if (
      href.toLowerCase().startsWith("mailto:") ||
      href.toLowerCase().startsWith("tel:") ||
      href.toLowerCase().startsWith("sms:")
    ) {
      return;
    }

    try {
      const resolved = new URL(href, baseUrl);
      if (resolved.protocol !== "http:" && resolved.protocol !== "https:") {
        return;
      }

      if (resolved.hostname === baseUrl.hostname) {
        internalCount += 1;
        // Strip fragment for HEAD checking
        resolved.hash = "";
        internalUrlsSet.add(resolved.toString());
      } else {
        externalCount += 1;
      }
    } catch {
      emptyOrHashCount += 1;
    }
  });

  // 11. Count of internal and external links
  const totalLinks = internalCount + externalCount;
  checks.push({
    id: "links-count",
    category: "links",
    title: "Internal & external links",
    status: totalLinks > 0 ? "pass" : "warning",
    value: `${internalCount} internal, ${externalCount} external`,
    explanation:
      totalLinks > 0
        ? "The page contains links that help users and search crawlers navigate."
        : "No valid internal or external links were found on this page.",
    fix:
      totalLinks > 0
        ? "No action needed."
        : "Add relevant internal links to other pages on your site to help visitors and crawlers.",
    weight: 3,
  });

  // 12. Empty or "#" href links
  checks.push({
    id: "links-empty",
    category: "links",
    title: "Empty or '#' links",
    status: emptyOrHashCount === 0 ? "pass" : "warning",
    value: emptyOrHashCount === 0 ? "None found" : `${emptyOrHashCount} empty or '#' links`,
    explanation:
      emptyOrHashCount === 0
        ? "All anchor tags have meaningful destinations."
        : "Links with empty href or '#' go nowhere and can confuse users and crawlers.",
    fix:
      emptyOrHashCount === 0
        ? "No action needed."
        : "Replace empty or '#' links with real URLs, or use <button> elements for interactive actions.",
    weight: 4,
  });

  // 13. Broken internal links (up to 20, concurrency 5, HEAD)
  const urlsToCheck = Array.from(internalUrlsSet).slice(0, MAX_INTERNAL_LINKS_TO_CHECK);
  if (urlsToCheck.length === 0) {
    checks.push({
      id: "links-broken-internal",
      category: "links",
      title: "Broken internal links",
      status: "pass",
      value: "0 internal links to check",
      explanation: "No internal links needed checking.",
      fix: "No action needed.",
      weight: 7,
    });
  } else {
    const results = await checkLinksWithConcurrency(urlsToCheck);
    const broken = results.filter((r) => r.status !== null && (r.status === 404 || r.status >= 500));

    if (broken.length > 0) {
      const sample = broken
        .slice(0, 3)
        .map((b) => `${b.url} (${b.status})`)
        .join(", ");
      checks.push({
        id: "links-broken-internal",
        category: "links",
        title: "Broken internal links",
        status: "fail",
        value: `${broken.length} broken out of ${urlsToCheck.length} checked (${sample})`,
        explanation: "Broken internal links return 404 or 5xx errors and hurt user experience and crawling.",
        fix: "Update or remove the broken links, or set up redirects to the correct pages.",
        weight: 7,
      });
    } else {
      checks.push({
        id: "links-broken-internal",
        category: "links",
        title: "Broken internal links",
        status: "pass",
        value: `Checked ${urlsToCheck.length} internal links (0 broken)`,
        explanation: "None of the checked internal links returned 404 or 5xx server errors.",
        fix: "No action needed.",
        weight: 7,
      });
    }
  }

  return checks;
}
