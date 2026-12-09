import type { CheerioAPI } from "cheerio";
import type { ContentMetrics, KeywordItem, SerpPreviewData } from "./types";

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "you", "your", "from", "are",
  "was", "were", "have", "has", "had", "not", "but", "can", "will", "all",
  "more", "about", "into", "than", "then", "them", "they", "their", "there",
  "what", "when", "where", "which", "who", "how", "why", "our", "out", "use",
  "used", "using", "also", "been", "being", "each", "other", "some", "such",
  "only", "over", "very", "just", "most", "make", "like", "time", "get", "page",
  "website", "site", "home", "click", "here", "read", "learn", "view", "now",
  "its", "may", "any", "new", "one", "two", "well", "way", "see", "does",
]);

export function extractSerpPreview($: CheerioAPI, finalUrl: string): SerpPreviewData {
  const title = $("head title").first().text().trim();
  const description = $('meta[name="description" i]').attr("content")?.trim() ?? "";
  const ogTitle = $('meta[property="og:title" i]').attr("content")?.trim() ?? "";
  const ogDescription = $('meta[property="og:description" i]').attr("content")?.trim() ?? "";
  const ogImage = $('meta[property="og:image" i]').attr("content")?.trim() ?? "";
  const siteName = $('meta[property="og:site_name" i]').attr("content")?.trim() ?? "";

  let resolvedOgImage = ogImage;
  if (ogImage) {
    try {
      resolvedOgImage = new URL(ogImage, finalUrl).toString();
    } catch {
      resolvedOgImage = ogImage;
    }
  }

  return {
    title,
    description,
    url: finalUrl,
    ogTitle,
    ogDescription,
    ogImage: resolvedOgImage,
    siteName,
  };
}

export function extractTopKeywords($: CheerioAPI): KeywordItem[] {
  const titleLower = $("head title").first().text().trim().toLowerCase();
  const h1Lower = $("h1").first().text().trim().toLowerCase();

  const bodyClone = $("body").clone();
  bodyClone.find("script, style, noscript, svg").remove();
  const rawText = bodyClone.text().toLowerCase();

  const tokens = rawText.match(/[a-z][a-z0-9-]{2,}/g) ?? [];
  const totalTokens = tokens.length;
  if (totalTokens === 0) return [];

  const counts = new Map<string, number>();
  for (const token of tokens) {
    if (STOP_WORDS.has(token)) continue;
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([term, count]) => ({
      term,
      count,
      density: Number(((count / totalTokens) * 100).toFixed(2)),
      inTitle: titleLower.includes(term),
      inH1: h1Lower.includes(term),
    }));
}

export function extractStructuredDataTypes($: CheerioAPI): string[] {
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

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

export function extractContentMetrics(
  $: CheerioAPI,
  rawHtml: string,
  finalUrl: string
): ContentMetrics {
  const bodyClone = $("body").clone();
  bodyClone.find("script, style, noscript, svg").remove();
  const visibleText = bodyClone.text().replace(/\s+/g, " ").trim();

  const words = visibleText.match(/[a-zA-Z0-9'-]+/g) ?? [];
  const wordCount = words.length;
  const sentences = visibleText.split(/[.!?]+/).filter((s) => s.trim().length > 2);
  const sentenceCount = Math.max(1, sentences.length);
  const avgWordsPerSentence = Number((wordCount / sentenceCount).toFixed(1));

  let totalSyllables = 0;
  for (const w of words) {
    totalSyllables += countSyllables(w);
  }

  let fleschScore = 0;
  if (wordCount > 0) {
    const rawFlesch =
      206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (totalSyllables / wordCount);
    fleschScore = Math.max(0, Math.min(100, Math.round(rawFlesch)));
  }

  let readingLevel = "Standard";
  if (fleschScore >= 80) readingLevel = "Very Easy";
  else if (fleschScore >= 60) readingLevel = "Easy / Clear";
  else if (fleschScore >= 40) readingLevel = "Standard";
  else if (fleschScore >= 20) readingLevel = "Fairly Difficult";
  else readingLevel = "Difficult";

  const textBytes = Buffer.byteLength(visibleText, "utf8");
  const htmlBytes = Math.max(1, Buffer.byteLength(rawHtml, "utf8"));
  const textToHtmlRatio = Number(((textBytes / htmlBytes) * 100).toFixed(1));

  const parsed = new URL(finalUrl);
  const pathPart = parsed.pathname;
  const issues: string[] = [];
  if (/[A-Z]/.test(pathPart)) issues.push("uppercase letters");
  if (pathPart.includes("_")) issues.push("underscores");
  if (finalUrl.length > 100) issues.push("over 100 characters");
  if (parsed.search.length > 0) issues.push("query parameters");

  return {
    fleschScore,
    readingLevel,
    sentenceCount,
    avgWordsPerSentence,
    textToHtmlRatio,
    urlFriendly: issues.length === 0,
    urlNotes:
      issues.length === 0
        ? "Clean, lowercase, SEO-friendly URL structure."
        : `URL contains ${issues.join(", ")}.`,
  };
}
