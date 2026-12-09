export type CheckStatus = "pass" | "warning" | "fail";

export type CheckCategory =
  | "meta"
  | "headings"
  | "images"
  | "links"
  | "technical"
  | "social";

export type AuditMode = "single" | "crawl";

export interface AuditCheck {
  id: string;
  category: CheckCategory;
  title: string;
  status: CheckStatus;
  value: string;
  explanation: string;
  fix: string;
  weight: number;
}

export interface CategorySummary {
  label: string;
  score: number;
  passed: number;
  warnings: number;
  failed: number;
  total: number;
}

export interface PageSpeedScores {
  performance: number;
  seo: number;
  accessibility: number;
  bestPractices: number;
  fetchedAt: string;
}

export interface CrawledPageData {
  url: string;
  finalUrl: string;
  statusCode: number;
  depth: number;
  redirectCount: number;
  responseTimeMs: number;
  byteLength: number;
  title: string;
  titleLength: number;
  metaDescription: string;
  metaDescriptionLength: number;
  h1: string;
  h1Count: number;
  h2Count: number;
  canonical: string;
  canonicalIsSelf: boolean;
  hasNoindex: boolean;
  hasNofollow: boolean;
  lang: string;
  wordCount: number;
  imagesCount: number;
  imagesMissingAlt: number;
  internalLinksCount: number;
  externalLinksCount: number;
  structuredDataTypes: string[];
  hreflangCount: number;
  ogComplete: boolean;
  issues: string[];
}

export interface DuplicateGroup {
  value: string;
  urls: string[];
}

export interface SiteCrawlSummary {
  pagesCrawled: number;
  maxPages: number;
  urlsDiscovered: number;
  sitemapUrlsFound: number;
  statusCodes: {
    ok2xx: number;
    redirect3xx: number;
    clientError4xx: number;
    serverError5xx: number;
  };
  duplicateTitles: DuplicateGroup[];
  duplicateDescriptions: DuplicateGroup[];
  duplicateH1s: DuplicateGroup[];
  pages: CrawledPageData[];
}

export interface KeywordItem {
  term: string;
  count: number;
  density: number;
  inTitle: boolean;
  inH1: boolean;
}

export interface SerpPreviewData {
  title: string;
  description: string;
  url: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  siteName: string;
}

export interface ContentMetrics {
  fleschScore: number;
  readingLevel: string;
  sentenceCount: number;
  avgWordsPerSentence: number;
  textToHtmlRatio: number;
  urlFriendly: boolean;
  urlNotes: string;
}

export interface AuditReport {
  mode: AuditMode;
  url: string;
  finalUrl: string;
  fetchedAt: string;
  score: number;
  categories: Record<CheckCategory, CategorySummary>;
  checks: AuditCheck[];
  pagespeed: PageSpeedScores | null;
  pagespeedNote?: string;
  durationMs: number;
  cached?: boolean;
  crawl?: SiteCrawlSummary;
  serpPreview?: SerpPreviewData;
  keywords?: KeywordItem[];
  structuredDataTypes?: string[];
  contentMetrics?: ContentMetrics;
}

export interface FetchPageResult {
  requestedUrl: string;
  finalUrl: string;
  statusCode: number;
  html: string;
  responseTimeMs: number;
  redirectCount: number;
  contentType: string;
  byteLength: number;
  headers: Record<string, string>;
}
