import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { AuditFetchError, fetchPageSafely, safeSubrequest } from "@/lib/audit/fetchPage";
import { checkRateLimit } from "@/lib/rateLimit";

export type InspectMode = "links" | "headers" | "social" | "headings" | "images";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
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
      mode?: InspectMode;
    };

    if (typeof body.url !== "string" || !body.url.trim()) {
      return NextResponse.json({ error: "Please enter a valid website URL." }, { status: 400 });
    }

    const mode = body.mode;
    if (!mode) {
      return NextResponse.json({ error: "Missing inspect mode." }, { status: 400 });
    }

    const page = await fetchPageSafely(body.url);
    const $ = cheerio.load(page.html);
    const base = new URL(page.finalUrl);

    if (mode === "headers") {
      return NextResponse.json({
        finalUrl: page.finalUrl,
        statusCode: page.statusCode,
        responseTimeMs: page.responseTimeMs,
        redirectCount: page.redirectCount,
        isHttps: base.protocol === "https:",
        headers: page.headers,
      });
    }

    if (mode === "social") {
      const ogTitle = $('meta[property="og:title" i]').attr("content")?.trim() ?? "";
      const ogDescription = $('meta[property="og:description" i]').attr("content")?.trim() ?? "";
      const ogImage = $('meta[property="og:image" i]').attr("content")?.trim() ?? "";
      const ogType = $('meta[property="og:type" i]').attr("content")?.trim() ?? "";
      const twitterCard = $('meta[name="twitter:card" i]').attr("content")?.trim() ?? "";
      const twitterTitle = $('meta[name="twitter:title" i]').attr("content")?.trim() ?? "";
      const favicon =
        $('link[rel="icon" i]').attr("href")?.trim() ||
        $('link[rel="shortcut icon" i]').attr("href")?.trim() ||
        "";

      return NextResponse.json({
        finalUrl: page.finalUrl,
        title: $("head title").first().text().trim(),
        ogTitle,
        ogDescription,
        ogImage,
        ogType,
        twitterCard,
        twitterTitle,
        favicon,
      });
    }

    if (mode === "headings") {
      const headings: Array<{ tag: string; level: number; text: string }> = [];
      $("h1, h2, h3, h4, h5, h6").each((_, el) => {
        const tag = el.tagName.toUpperCase();
        const level = Number.parseInt(tag.slice(1), 10);
        const text = $(el).text().replace(/\s+/g, " ").trim();
        if (headings.length < 80) {
          headings.push({ tag, level, text: text || "(empty)" });
        }
      });
      return NextResponse.json({
        finalUrl: page.finalUrl,
        total: headings.length,
        headings,
      });
    }

    if (mode === "images") {
      const images: Array<{
        src: string;
        hasAlt: boolean;
        alt: string;
        hasDimensions: boolean;
        lazy: boolean;
      }> = [];
      $("img").each((_, el) => {
        if (images.length >= 60) return;
        const img = $(el);
        const altAttr = img.attr("alt");
        images.push({
          src: img.attr("src")?.trim() || img.attr("data-src")?.trim() || "(no src)",
          hasAlt: altAttr !== undefined,
          alt: altAttr ?? "",
          hasDimensions: Boolean(img.attr("width") && img.attr("height")),
          lazy: img.attr("loading")?.toLowerCase() === "lazy",
        });
      });
      return NextResponse.json({
        finalUrl: page.finalUrl,
        total: images.length,
        missingAlt: images.filter((i) => !i.hasAlt).length,
        images,
      });
    }

    // mode === "links"
    const linkSet = new Set<string>();
    $("a[href]").each((_, el) => {
      const href = $(el).attr("href")?.trim() ?? "";
      if (
        !href ||
        href === "#" ||
        href.startsWith("javascript:") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        return;
      }
      try {
        const resolved = new URL(href, base);
        if (resolved.protocol === "http:" || resolved.protocol === "https:") {
          resolved.hash = "";
          linkSet.add(resolved.toString());
        }
      } catch {}
    });

    const targets = Array.from(linkSet).slice(0, 20);
    const checked: Array<{ url: string; status: number | null; internal: boolean }> = [];
    let idx = 0;

    async function worker() {
      while (idx < targets.length) {
        const current = targets[idx++];
        const res = await safeSubrequest(current, { method: "HEAD", timeoutMs: 4000 });
        checked.push({
          url: current,
          status: res ? res.status : null,
          internal: new URL(current).hostname === base.hostname,
        });
      }
    }

    await Promise.all(Array.from({ length: Math.min(5, targets.length) }, () => worker()));

    return NextResponse.json({
      finalUrl: page.finalUrl,
      totalFound: linkSet.size,
      checkedCount: checked.length,
      brokenCount: checked.filter((c) => c.status === null || c.status >= 400).length,
      links: checked,
    });
  } catch (error) {
    if (error instanceof AuditFetchError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: "Could not inspect this URL right now. Please try again." },
      { status: 500 }
    );
  }
}
