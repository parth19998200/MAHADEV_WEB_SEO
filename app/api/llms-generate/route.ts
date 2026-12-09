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

async function enhanceLlmsWithAi(draftLlms: string, siteUrl: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14_000);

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
                  text: `Polish this llms.txt file for ${siteUrl} following the llmstxt.org Markdown specification (# Title, > Blockquote summary, ## Sections with - [Title](URL): concise description). Keep all real URLs unchanged and do not invent URLs.\n\n${draftLlms}`,
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.3 },
        }),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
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

    const body = (await request.json().catch(() => ({}))) as {
      url?: unknown;
      useAi?: unknown;
      maxPages?: unknown;
    };

    if (typeof body.url !== "string" || !body.url.trim()) {
      return NextResponse.json({ error: "Please provide a valid website URL." }, { status: 400 });
    }

    const maxPages =
      typeof body.maxPages === "number" && Number.isFinite(body.maxPages)
        ? Math.max(1, Math.min(30, Math.floor(body.maxPages)))
        : 20;
    const useAi = body.useAi !== false;

    const startPage = await fetchPageSafely(body.url);
    const crawl = await crawlWebsite(startPage, maxPages);
    const home = crawl.pages[0];
    const origin = new URL(startPage.finalUrl).origin;

    const siteTitle = home?.title || new URL(startPage.finalUrl).hostname;
    const siteDesc =
      home?.metaDescription ||
      `Official documentation, pages, and services for ${new URL(startPage.finalUrl).hostname}.`;

    const indexablePages = crawl.pages.filter(
      (p) => p.statusCode >= 200 && p.statusCode < 400 && !p.hasNoindex
    );

    const pageLines = indexablePages.map((p) => {
      const label = p.title || p.h1 || new URL(p.finalUrl).pathname || "/";
      const desc = p.metaDescription ? `: ${p.metaDescription}` : "";
      return `- [${label}](${p.finalUrl})${desc}`;
    });

    const draftLlms = [
      `# ${siteTitle}`,
      ``,
      `> ${siteDesc}`,
      ``,
      `## Main Pages`,
      ...pageLines,
      ``,
      `## Technical & Indexing`,
      `- [XML Sitemap](${origin}/sitemap.xml): Machine-readable list of site URLs`,
      `- [Robots.txt](${origin}/robots.txt): Crawler directives`,
    ].join("\n");

    let finalLlms = draftLlms;
    let aiEnhanced = false;

    if (useAi) {
      const aiVersion = await enhanceLlmsWithAi(draftLlms, startPage.finalUrl);
      if (aiVersion) {
        finalLlms = aiVersion;
        aiEnhanced = true;
      }
    }

    return NextResponse.json({
      pagesIncluded: indexablePages.length,
      aiEnhanced,
      llmsTxt: finalLlms,
    });
  } catch (error) {
    if (error instanceof AuditFetchError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: "Could not generate llms.txt for this website. Please try again." },
      { status: 500 }
    );
  }
}
