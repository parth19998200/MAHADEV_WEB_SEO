import type { CheerioAPI } from "cheerio";
import type { AuditCheck } from "../types";

export function runMetaChecks($: CheerioAPI): AuditCheck[] {
  const checks: AuditCheck[] = [];

  // 1. Title tag
  const titleText = $("head title").first().text().trim();
  const titleLen = titleText.length;
  if (!titleText) {
    checks.push({
      id: "meta-title",
      category: "meta",
      title: "Page title tag",
      status: "fail",
      value: "Missing",
      explanation: "The page does not have a <title> tag in the <head>.",
      fix: "Add a unique <title> tag inside <head> that clearly describes the page in 30 to 60 characters.",
      weight: 10,
    });
  } else if (titleLen < 30 || titleLen > 60) {
    checks.push({
      id: "meta-title",
      category: "meta",
      title: "Page title tag",
      status: "warning",
      value: `${titleLen} characters ("${titleText.slice(0, 60)}${titleLen > 60 ? "..." : ""}")`,
      explanation:
        titleLen < 30
          ? "The title tag is shorter than 30 characters and may not describe the page well."
          : "The title tag is longer than 60 characters and may be cut off in search results.",
      fix: "Adjust your <title> tag to be between 30 and 60 characters with your main topic near the start.",
      weight: 10,
    });
  } else {
    checks.push({
      id: "meta-title",
      category: "meta",
      title: "Page title tag",
      status: "pass",
      value: `${titleLen} characters ("${titleText}")`,
      explanation: "The page has a title tag with an ideal length between 30 and 60 characters.",
      fix: "No action needed.",
      weight: 10,
    });
  }

  // 2. Meta description
  const metaDesc = $('meta[name="description" i]').attr("content")?.trim() ?? "";
  const descLen = metaDesc.length;
  if (!metaDesc) {
    checks.push({
      id: "meta-description",
      category: "meta",
      title: "Meta description",
      status: "fail",
      value: "Missing",
      explanation: "No meta description was found. Search engines use this snippet to summarize your page.",
      fix: 'Add <meta name="description" content="..."> inside <head> with a clear summary in 70 to 160 characters.',
      weight: 10,
    });
  } else if (descLen < 70 || descLen > 160) {
    checks.push({
      id: "meta-description",
      category: "meta",
      title: "Meta description",
      status: "warning",
      value: `${descLen} characters`,
      explanation:
        descLen < 70
          ? "The meta description is under 70 characters and may be too brief for search users."
          : "The meta description is over 160 characters and may get truncated in search results.",
      fix: "Rewrite the meta description to be between 70 and 160 characters and include a clear reason to click.",
      weight: 10,
    });
  } else {
    checks.push({
      id: "meta-description",
      category: "meta",
      title: "Meta description",
      status: "pass",
      value: `${descLen} characters`,
      explanation: "The meta description is present and within the recommended 70 to 160 character range.",
      fix: "No action needed.",
      weight: 10,
    });
  }

  // 3. Canonical link
  const canonical = $('link[rel="canonical" i]').attr("href")?.trim() ?? "";
  checks.push({
    id: "meta-canonical",
    category: "meta",
    title: "Canonical URL tag",
    status: canonical ? "pass" : "warning",
    value: canonical || "Missing",
    explanation: canonical
      ? "A canonical link is set, helping prevent duplicate content issues."
      : "No canonical link tag was found. Search engines may index duplicate URL versions.",
    fix: canonical
      ? "No action needed."
      : 'Add <link rel="canonical" href="https://yourdomain.com/this-page"> inside <head>.',
    weight: 5,
  });

  // 4. HTML lang attribute
  const htmlLang = $("html").attr("lang")?.trim() ?? "";
  checks.push({
    id: "meta-lang",
    category: "meta",
    title: "HTML lang attribute",
    status: htmlLang ? "pass" : "warning",
    value: htmlLang || "Missing",
    explanation: htmlLang
      ? `The <html> tag specifies language "${htmlLang}" for search engines and screen readers.`
      : "The <html> tag is missing a lang attribute.",
    fix: htmlLang
      ? "No action needed."
      : 'Add a lang attribute to your root element, such as <html lang="en">.',
    weight: 4,
  });

  // 5. Viewport meta tag
  const viewport = $('meta[name="viewport" i]').attr("content")?.trim() ?? "";
  checks.push({
    id: "meta-viewport",
    category: "meta",
    title: "Mobile viewport meta tag",
    status: viewport ? "pass" : "fail",
    value: viewport || "Missing",
    explanation: viewport
      ? "A viewport meta tag is present so the page can scale properly on mobile screens."
      : "The viewport meta tag is missing, which causes mobile browsers to render the page zoomed out.",
    fix: viewport
      ? "No action needed."
      : 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> inside <head>.',
    weight: 8,
  });

  // 6. Word count
  const bodyClone = $("body").clone();
  bodyClone.find("script, style, noscript, svg").remove();
  const visibleText = bodyClone.text().replace(/\s+/g, " ").trim();
  const wordCount = visibleText ? visibleText.split(" ").filter(Boolean).length : 0;

  checks.push({
    id: "meta-word-count",
    category: "meta",
    title: "Page word count",
    status: wordCount >= 300 ? "pass" : "warning",
    value: `${wordCount} words`,
    explanation:
      wordCount >= 300
        ? "The page has enough written content for search engines to understand the topic."
        : "The page has fewer than 300 words, which can look thin to search engines.",
    fix:
      wordCount >= 300
        ? "No action needed."
        : "Add helpful, original text (aim for at least 300 words) that answers what visitors are looking for.",
    weight: 5,
  });

  return checks;
}
