import { NextRequest, NextResponse } from "next/server";
import { crawlWebsite } from "@/lib/audit/crawler";
import { AuditFetchError, fetchPageSafely } from "@/lib/audit/fetchPage";
import { checkRateLimit } from "@/lib/rateLimit";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit(getClientIp(request));
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Rate limit exceeded. Please wait ${rate.retryAfterSeconds}s and try again.` },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      url?: unknown;
      maxPages?: unknown;
      changefreq?: unknown;
      priority?: unknown;
    };

    if (typeof body.url !== "string") {
      return NextResponse.json({ error: "Please provide a valid website URL." }, { status: 400 });
    }

    const maxPages =
      typeof body.maxPages === "number" && Number.isFinite(body.maxPages)
        ? Math.max(1, Math.min(50, Math.floor(body.maxPages)))
        : 25;

    const changefreq = typeof body.changefreq === "string" ? body.changefreq : "weekly";
    const priority = typeof body.priority === "string" ? body.priority : "0.8";

    const startPage = await fetchPageSafely(body.url);
    const crawl = await crawlWebsite(startPage, maxPages);

    const validUrls = crawl.pages
      .filter((p) => p.statusCode >= 200 && p.statusCode < 400 && !p.hasNoindex)
      .map((p) => p.finalUrl);

    const today = new Date().toISOString().split("T")[0];
    const urlEntries = validUrls
      .map(
        (u, idx) =>
          `  <url>\n    <loc>${escapeXml(u)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${escapeXml(changefreq)}</changefreq>\n    <priority>${idx === 0 ? "1.0" : escapeXml(priority)}</priority>\n  </url>`
      )
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>`;

    return NextResponse.json({
      urlCount: validUrls.length,
      urls: validUrls,
      xml,
    });
  } catch (error) {
    if (error instanceof AuditFetchError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: "Could not generate sitemap for this website. Please try again." },
      { status: 500 }
    );
  }
}
