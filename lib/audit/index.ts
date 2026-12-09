import * as cheerio from "cheerio";
import { fetchPageSafely } from "./fetchPage";
import { runMetaChecks } from "./checks/meta";
import { runHeadingChecks } from "./checks/headings";
import { runImageChecks } from "./checks/images";
import { runLinkChecks } from "./checks/links";
import { runTechnicalChecks } from "./checks/technical";
import { runSocialChecks } from "./checks/social";
import { runPageSpeedCheck } from "./checks/performance";
import { buildSiteWideChecks, crawlWebsite } from "./crawler";
import {
  extractContentMetrics,
  extractSerpPreview,
  extractStructuredDataTypes,
  extractTopKeywords,
} from "./insights";
import type {
  AuditCheck,
  AuditMode,
  AuditReport,
  CategorySummary,
  CheckCategory,
  SiteCrawlSummary,
} from "./types";

const CATEGORY_LABELS: Record<CheckCategory, string> = {
  meta: "Meta & Content",
  headings: "Headings",
  images: "Images",
  links: "Links",
  technical: "Technical",
  social: "Social & Icons",
};

function computeScore(checks: AuditCheck[]): number {
  let totalWeight = 0;
  let earnedWeight = 0;

  for (const check of checks) {
    totalWeight += check.weight;
    if (check.status === "pass") {
      earnedWeight += check.weight;
    } else if (check.status === "warning") {
      earnedWeight += check.weight * 0.5;
    }
  }

  if (totalWeight === 0) return 0;
  return Math.round((earnedWeight / totalWeight) * 100);
}

function buildCategorySummaries(
  checks: AuditCheck[]
): Record<CheckCategory, CategorySummary> {
  const categories = {} as Record<CheckCategory, CategorySummary>;
  const keys = Object.keys(CATEGORY_LABELS) as CheckCategory[];

  for (const key of keys) {
    const catChecks = checks.filter((c) => c.category === key);
    categories[key] = {
      label: CATEGORY_LABELS[key],
      score: computeScore(catChecks),
      passed: catChecks.filter((c) => c.status === "pass").length,
      warnings: catChecks.filter((c) => c.status === "warning").length,
      failed: catChecks.filter((c) => c.status === "fail").length,
      total: catChecks.length,
    };
  }

  return categories;
}

export interface RunAuditOptions {
  mode?: AuditMode;
  maxPages?: number;
}

export async function runAudit(
  rawUrl: string,
  options: RunAuditOptions = {}
): Promise<AuditReport> {
  const mode: AuditMode = options.mode === "crawl" ? "crawl" : "single";
  const maxPages = Math.max(1, Math.min(100, options.maxPages ?? 25));

  const start = performance.now();
  const page = await fetchPageSafely(rawUrl);
  const $ = cheerio.load(page.html);

  const metaChecks = runMetaChecks($);
  const headingChecks = runHeadingChecks($);
  const imageChecks = runImageChecks($);
  const socialChecks = runSocialChecks($);

  const [linkChecks, technicalChecks, pageSpeedResult, crawlSummary] =
    await Promise.all([
      runLinkChecks($, page.finalUrl),
      runTechnicalChecks($, page),
      runPageSpeedCheck(page.finalUrl),
      mode === "crawl"
        ? crawlWebsite(page, maxPages)
        : Promise.resolve<SiteCrawlSummary | undefined>(undefined),
    ]);

  const siteWideChecks = crawlSummary ? buildSiteWideChecks(crawlSummary) : [];

  const allChecks: AuditCheck[] = [
    ...siteWideChecks,
    ...metaChecks,
    ...headingChecks,
    ...imageChecks,
    ...linkChecks,
    ...technicalChecks,
    ...socialChecks,
  ];

  const score = computeScore(allChecks);
  const categories = buildCategorySummaries(allChecks);
  const durationMs = Math.round(performance.now() - start);
  const serpPreview = extractSerpPreview($, page.finalUrl);
  const keywords = extractTopKeywords($);
  const structuredDataTypes = extractStructuredDataTypes($);
  const contentMetrics = extractContentMetrics($, page.html, page.finalUrl);

  return {
    mode,
    url: page.requestedUrl,
    finalUrl: page.finalUrl,
    fetchedAt: new Date().toISOString(),
    score,
    categories,
    checks: allChecks,
    pagespeed: pageSpeedResult.scores,
    pagespeedNote: pageSpeedResult.note,
    durationMs,
    crawl: crawlSummary,
    serpPreview,
    keywords,
    structuredDataTypes,
    contentMetrics,
  };
}
