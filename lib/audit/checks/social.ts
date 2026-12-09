import type { CheerioAPI } from "cheerio";
import type { AuditCheck } from "../types";

export function runSocialChecks($: CheerioAPI): AuditCheck[] {
  const checks: AuditCheck[] = [];

  // 20. Open Graph tags: og:title, og:description, og:image
  const ogTitle = $('meta[property="og:title" i]').attr("content")?.trim() ?? "";
  checks.push({
    id: "social-og-title",
    category: "social",
    title: "Open Graph title (og:title)",
    status: ogTitle ? "pass" : "warning",
    value: ogTitle ? `"${ogTitle.slice(0, 70)}${ogTitle.length > 70 ? "..." : ""}"` : "Missing",
    explanation: ogTitle
      ? "og:title is set for clean previews when shared on social media."
      : "og:title is missing. Social platforms may fall back to a less appealing title.",
    fix: ogTitle
      ? "No action needed."
      : 'Add <meta property="og:title" content="Your Page Title"> inside <head>.',
    weight: 2,
  });

  const ogDesc = $('meta[property="og:description" i]').attr("content")?.trim() ?? "";
  checks.push({
    id: "social-og-description",
    category: "social",
    title: "Open Graph description (og:description)",
    status: ogDesc ? "pass" : "warning",
    value: ogDesc ? `${ogDesc.length} characters` : "Missing",
    explanation: ogDesc
      ? "og:description is set for social link previews."
      : "og:description is missing, so social shares may show no summary or random page text.",
    fix: ogDesc
      ? "No action needed."
      : 'Add <meta property="og:description" content="Short summary of your page"> inside <head>.',
    weight: 2,
  });

  const ogImage = $('meta[property="og:image" i]').attr("content")?.trim() ?? "";
  checks.push({
    id: "social-og-image",
    category: "social",
    title: "Open Graph image (og:image)",
    status: ogImage ? "pass" : "warning",
    value: ogImage || "Missing",
    explanation: ogImage
      ? "og:image is set so shared links display a preview image."
      : "og:image is missing. Links shared on social media will lack a rich preview image.",
    fix: ogImage
      ? "No action needed."
      : 'Add <meta property="og:image" content="https://yourdomain.com/preview.jpg"> (recommended 1200x630px).',
    weight: 2,
  });

  // 21. Twitter card meta tag
  const twitterCard =
    $('meta[name="twitter:card" i]').attr("content")?.trim() ||
    $('meta[property="twitter:card" i]').attr("content")?.trim() ||
    "";
  checks.push({
    id: "social-twitter-card",
    category: "social",
    title: "Twitter / X card tag",
    status: twitterCard ? "pass" : "warning",
    value: twitterCard || "Missing",
    explanation: twitterCard
      ? `Twitter card type "${twitterCard}" is configured.`
      : "No twitter:card meta tag was found.",
    fix: twitterCard
      ? "No action needed."
      : 'Add <meta name="twitter:card" content="summary_large_image"> inside <head>.',
    weight: 2,
  });

  // 22. Favicon link
  const faviconHref =
    $('link[rel="icon" i]').attr("href")?.trim() ||
    $('link[rel="shortcut icon" i]').attr("href")?.trim() ||
    $('link[rel="apple-touch-icon" i]').attr("href")?.trim() ||
    "";
  checks.push({
    id: "social-favicon",
    category: "social",
    title: "Favicon link",
    status: faviconHref ? "pass" : "warning",
    value: faviconHref || "Missing",
    explanation: faviconHref
      ? "A favicon link is declared for browser tabs and bookmarks."
      : "No favicon link tag was found in the HTML <head>.",
    fix: faviconHref
      ? "No action needed."
      : 'Add <link rel="icon" href="/favicon.ico"> inside <head>.',
    weight: 2,
  });

  return checks;
}
