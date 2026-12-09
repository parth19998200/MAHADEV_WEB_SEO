import type { CheerioAPI } from "cheerio";
import type { AuditCheck } from "../types";

export function runHeadingChecks($: CheerioAPI): AuditCheck[] {
  const checks: AuditCheck[] = [];

  // 7. Exactly one H1
  const h1Elements = $("h1");
  const h1Count = h1Elements.length;
  const firstH1 = h1Elements.first().text().trim().slice(0, 80);

  if (h1Count === 0) {
    checks.push({
      id: "headings-h1",
      category: "headings",
      title: "Main H1 heading",
      status: "fail",
      value: "0 H1 tags found",
      explanation: "The page has no H1 heading. Search engines use the H1 to identify the main topic.",
      fix: "Add one clear <h1> heading near the top of your main content.",
      weight: 8,
    });
  } else if (h1Count > 1) {
    checks.push({
      id: "headings-h1",
      category: "headings",
      title: "Main H1 heading",
      status: "warning",
      value: `${h1Count} H1 tags found`,
      explanation: "Multiple H1 tags were found. Using a single H1 keeps the page structure clear.",
      fix: "Keep only one <h1> for the main page title and change extra ones to <h2> or <h3>.",
      weight: 8,
    });
  } else {
    checks.push({
      id: "headings-h1",
      category: "headings",
      title: "Main H1 heading",
      status: "pass",
      value: `1 H1 ("${firstH1 || "empty"}")`,
      explanation: "The page has exactly one H1 heading.",
      fix: "No action needed.",
      weight: 8,
    });
  }

  // 8. Heading hierarchy does not skip levels
  const headingLevels: number[] = [];
  $("h1, h2, h3, h4, h5, h6").each((_, el) => {
    const tag = el.tagName.toLowerCase();
    const level = Number.parseInt(tag.slice(1), 10);
    if (!Number.isNaN(level)) {
      headingLevels.push(level);
    }
  });

  const skippedTransitions: string[] = [];
  for (let i = 1; i < headingLevels.length; i++) {
    const prev = headingLevels[i - 1];
    const curr = headingLevels[i];
    if (curr > prev + 1) {
      skippedTransitions.push(`H${prev} -> H${curr}`);
    }
  }

  if (headingLevels.length === 0) {
    checks.push({
      id: "headings-hierarchy",
      category: "headings",
      title: "Heading level hierarchy",
      status: "warning",
      value: "No headings found",
      explanation: "No H1-H6 headings were found on the page.",
      fix: "Structure your content with headings starting at H1, followed by H2 and H3.",
      weight: 4,
    });
  } else if (skippedTransitions.length > 0) {
    checks.push({
      id: "headings-hierarchy",
      category: "headings",
      title: "Heading level hierarchy",
      status: "warning",
      value: `Skipped: ${skippedTransitions.slice(0, 3).join(", ")}`,
      explanation: "Some headings jump over levels (for example, going directly from H1 to H3).",
      fix: "Use headings in order (H1, then H2, then H3) without skipping levels.",
      weight: 4,
    });
  } else {
    checks.push({
      id: "headings-hierarchy",
      category: "headings",
      title: "Heading level hierarchy",
      status: "pass",
      value: `${headingLevels.length} headings in order`,
      explanation: "Headings follow a clean sequential order without skipping levels.",
      fix: "No action needed.",
      weight: 4,
    });
  }

  return checks;
}
