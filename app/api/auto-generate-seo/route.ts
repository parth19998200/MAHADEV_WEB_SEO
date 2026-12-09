import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { AuditFetchError, fetchPageSafely, safeSubrequest } from "@/lib/audit/fetchPage";
import { checkRateLimit } from "@/lib/rateLimit";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

async function tryGeminiPolish(payload: {
  url: string;
  title: string;
  description: string;
  h1: string;
  excerpt: string;
}): Promise<{ title?: string; description?: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Optimize an SEO title (45-60 chars) and meta description (120-158 chars) for this real webpage. Return ONLY valid JSON: {"title":"...","description":"..."}
URL: ${payload.url}
Current Title: ${payload.title}
Current Description: ${payload.description}
H1: ${payload.h1}
Content: ${payload.excerpt.slice(0, 800)}`,
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.4, responseMimeType: "application/json" },
        }),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return JSON.parse(text) as { title?: string; description?: string };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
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

    const body = (await request.json().catch(() => ({}))) as { url?: unknown };
    if (typeof body.url !== "string" || !body.url.trim()) {
      return NextResponse.json({ error: "Please enter a valid website URL." }, { status: 400 });
    }

    const page = await fetchPageSafely(body.url);
    const $ = cheerio.load(page.html);
    const parsed = new URL(page.finalUrl);
    const origin = parsed.origin;

    const rawTitle = $("head title").first().text().trim();
    const rawDesc = $('meta[name="description" i]').attr("content")?.trim() ?? "";
    const h1 = $("h1").first().text().trim();
    const canonical = $('link[rel="canonical" i]').attr("href")?.trim() || page.finalUrl;

    const ogImgRaw = $('meta[property="og:image" i]').attr("content")?.trim() ?? "";
    let ogImage = `${origin}/og-image.jpg`;
    if (ogImgRaw) {
      try {
        ogImage = new URL(ogImgRaw, page.finalUrl).toString();
      } catch {
        ogImage = ogImgRaw;
      }
    }

    const bodyClone = $("body").clone();
    bodyClone.find("script, style, noscript, svg").remove();
    const visibleText = bodyClone.text().replace(/\s+/g, " ").trim().slice(0, 3000);

    const hreflangPairs: string[] = [];
    $('link[rel="alternate" i][hreflang]').each((_, el) => {
      const lang = $(el).attr("hreflang")?.trim();
      const href = $(el).attr("href")?.trim();
      if (lang && href) {
        try {
          hreflangPairs.push(`${lang}, ${new URL(href, page.finalUrl).toString()}`);
        } catch {}
      }
    });

    if (hreflangPairs.length === 0) {
      const htmlLang = $("html").attr("lang")?.trim() || "en";
      hreflangPairs.push(`${htmlLang}, ${page.finalUrl}`);
      hreflangPairs.push(`x-default, ${page.finalUrl}`);
    }

    const robotsRes = await safeSubrequest(`${origin}/robots.txt`, {
      method: "GET",
      timeoutMs: 4000,
    });
    const sitemapUrl =
      robotsRes?.ok && robotsRes.text.match(/^\s*Sitemap:\s*(\S+)/im)?.[1]
        ? robotsRes.text.match(/^\s*Sitemap:\s*(\S+)/im)![1]
        : `${origin}/sitemap.xml`;

    const aiPolished = await tryGeminiPolish({
      url: page.finalUrl,
      title: rawTitle,
      description: rawDesc,
      h1,
      excerpt: visibleText,
    });

    const finalTitle =
      aiPolished?.title?.trim() ||
      rawTitle ||
      h1 ||
      `${parsed.hostname} — Official Website`;
    const finalDesc =
      aiPolished?.description?.trim() ||
      rawDesc ||
      visibleText.slice(0, 155) ||
      `Explore ${parsed.hostname} for products, services, and information.`;

    return NextResponse.json({
      finalUrl: page.finalUrl,
      hostname: parsed.hostname,
      title: finalTitle,
      description: finalDesc,
      canonical,
      ogImage,
      sitemapUrl,
      visibleText,
      hreflangPairs: hreflangPairs.join("\n"),
      aiEnhanced: Boolean(aiPolished),
    });
  } catch (error) {
    if (error instanceof AuditFetchError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: "Could not auto-generate SEO data from this URL. Please try again." },
      { status: 500 }
    );
  }
}
