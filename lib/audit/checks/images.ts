import type { CheerioAPI } from "cheerio";
import type { AuditCheck } from "../types";

export function runImageChecks($: CheerioAPI): AuditCheck[] {
  const checks: AuditCheck[] = [];
  const images = $("img");
  const totalImages = images.length;

  const missingAltSrcs: string[] = [];
  let missingDimensionsOrLazy = 0;

  images.each((_, el) => {
    const img = $(el);
    const alt = img.attr("alt");
    const src = img.attr("src")?.trim() || img.attr("data-src")?.trim() || "(no src)";

    if (alt === undefined) {
      missingAltSrcs.push(src);
    }

    const hasWidth = Boolean(img.attr("width")?.trim());
    const hasHeight = Boolean(img.attr("height")?.trim());
    const hasLazy = img.attr("loading")?.trim().toLowerCase() === "lazy";

    if ((!hasWidth || !hasHeight) && !hasLazy) {
      missingDimensionsOrLazy += 1;
    }
  });

  // 9. Images missing alt attribute
  if (totalImages === 0) {
    checks.push({
      id: "images-alt",
      category: "images",
      title: "Image alt text",
      status: "pass",
      value: "0 images on page",
      explanation: "No <img> tags were found on this page.",
      fix: "No action needed.",
      weight: 6,
    });
  } else if (missingAltSrcs.length > 0) {
    const preview = missingAltSrcs.slice(0, 5).join(", ");
    checks.push({
      id: "images-alt",
      category: "images",
      title: "Image alt text",
      status: "warning",
      value: `${missingAltSrcs.length} of ${totalImages} missing alt (${preview})`,
      explanation:
        "Images without an alt attribute hurt accessibility and miss out on image search traffic.",
      fix: 'Add a descriptive alt="..." attribute to each image (or alt="" for purely decorative images).',
      weight: 6,
    });
  } else {
    checks.push({
      id: "images-alt",
      category: "images",
      title: "Image alt text",
      status: "pass",
      value: `All ${totalImages} images have alt`,
      explanation: "Every image on the page has an alt attribute.",
      fix: "No action needed.",
      weight: 6,
    });
  }

  // 10. Images without width/height or lazy-loading
  if (totalImages === 0) {
    checks.push({
      id: "images-optimization",
      category: "images",
      title: "Image dimensions & lazy loading",
      status: "pass",
      value: "0 images on page",
      explanation: "No <img> tags were found on this page.",
      fix: "No action needed.",
      weight: 3,
    });
  } else if (missingDimensionsOrLazy > 0) {
    checks.push({
      id: "images-optimization",
      category: "images",
      title: "Image dimensions & lazy loading",
      status: "warning",
      value: `${missingDimensionsOrLazy} of ${totalImages} missing width/height or lazy-loading`,
      explanation:
        "Images without width and height attributes can cause layout shifts while loading. Off-screen images load faster with lazy loading.",
      fix: 'Add explicit width and height attributes to <img> tags, and add loading="lazy" for below-the-fold images.',
      weight: 3,
    });
  } else {
    checks.push({
      id: "images-optimization",
      category: "images",
      title: "Image dimensions & lazy loading",
      status: "pass",
      value: `All ${totalImages} images optimized`,
      explanation: "Images include explicit dimensions or lazy-loading attributes.",
      fix: "No action needed.",
      weight: 3,
    });
  }

  return checks;
}
