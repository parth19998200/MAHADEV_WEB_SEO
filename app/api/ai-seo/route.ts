import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { fetchPageSafely } from "@/lib/audit/fetchPage";
import { checkRateLimit } from "@/lib/rateLimit";

export type AiSeoTask =
  | "meta_writer"
  | "blog_brief"
  | "faq_schema"
  | "content_optimizer"
  | "internal_links"
  | "local_seo";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

async function extractRealPageContext(rawUrl?: string): Promise<string> {
  if (!rawUrl || !rawUrl.trim()) return "";
  try {
    const page = await fetchPageSafely(rawUrl.trim());
    const $ = cheerio.load(page.html);
    const title = $("head title").first().text().trim();
    const desc = $('meta[name="description" i]').attr("content")?.trim() ?? "";
    const h1 = $("h1").first().text().trim();
    const bodyClone = $("body").clone();
    bodyClone.find("script, style, noscript, svg").remove();
    const snippet = bodyClone.text().replace(/\s+/g, " ").trim().slice(0, 1200);

    const internalLinks: string[] = [];
    const base = new URL(page.finalUrl);
    $("a[href]").each((_, el) => {
      const href = $(el).attr("href")?.trim();
      const text = $(el).text().trim();
      if (!href || !text) return;
      try {
        const resolved = new URL(href, base);
        if (resolved.hostname === base.hostname && internalLinks.length < 15) {
          internalLinks.push(`${text.slice(0, 40)} -> ${resolved.pathname}`);
        }
      } catch {}
    });

    return `REAL PAGE CONTEXT (${page.finalUrl}):
Title: ${title}
Description: ${desc}
H1: ${h1}
Internal links found: ${internalLinks.join(" | ")}
Content excerpt: ${snippet}`;
  } catch {
    return "";
  }
}

function buildPrompt(task: AiSeoTask, input: Record<string, string>, pageContext: string): string {
  const ctx = pageContext ? `\n\n${pageContext}` : "";

  switch (task) {
    case "meta_writer":
      return `You are an expert SEO copywriter. Generate 5 high-CTR SEO title tags (each 45-60 characters) and 5 meta descriptions (each 120-158 characters) for:
Topic/Keyword: "${input.topic || ""}"
Brand: "${input.brand || "Mahadev Web"}"${ctx}

Return clear plain text with numbered sections:
TITLES:
1. ...
META DESCRIPTIONS:
1. ...`;

    case "blog_brief":
      return `You are an SEO content strategist. Create a complete SEO blog content brief for target keyword "${input.topic || ""}" (Country/Audience: ${input.audience || "India"}).${ctx}
Include:
- Recommended H1 Title
- Search Intent
- Target Word Count
- Full H2 / H3 Outline
- 10 Semantic / LSI Keywords to include`;

    case "faq_schema":
      return `Generate 5 real, high-value customer FAQs with concise SEO answers for "${input.topic || ""}"${ctx}.
Then output a valid <script type="application/ld+json"> FAQPage schema block ready to paste into HTML.`;

    case "content_optimizer":
      return `You are an SEO editor. Optimize the following draft for target keyword "${input.keyword || ""}".
Draft:
"${(input.content || "").slice(0, 2000)}"

Provide:
1. SEO & Readability Feedback (3 bullet points)
2. Improved, SEO-friendly rewrite with natural keyword placement.`;

    case "internal_links":
      return `Analyze the following real website context and suggest 6 high-impact internal linking opportunities with exact anchor text and target URLs.${ctx || `\nWebsite/Topic: ${input.topic || ""}`}`;

    case "local_seo":
      return `You are a Local SEO specialist. Create a Google Business Profile optimization kit for:
Business Name: "${input.business || "Mahadev Web"}"
Service/Category: "${input.topic || "Web Development & SEO"}"
City/Region: "${input.city || "Bhavnagar, Gujarat"}"

Include:
1. Optimized 750-char Google Business Profile Description
2. 8 Local Search Keywords
3. Valid LocalBusiness JSON-LD Schema.`;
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
      task?: AiSeoTask;
      input?: Record<string, string>;
    };

    if (!body.task || !body.input) {
      return NextResponse.json({ error: "Missing task or input." }, { status: 400 });
    }

    const pageContext = await extractRealPageContext(body.input.url);
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured in .env.local. Add an active Gemini API key to run live AI SEO tools.",
        },
        { status: 400 }
      );
    }

    const prompt = buildPrompt(body.task, body.input, pageContext);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18_000);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.5 },
          }),
        }
      );

      const json = (await res.json()) as {
        error?: { message?: string };
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };

      if (!res.ok) {
        return NextResponse.json(
          {
            error:
              json.error?.message ||
              "Gemini API rejected the request. Please check your GEMINI_API_KEY in .env.local.",
          },
          { status: 422 }
        );
      }

      const output = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
      if (!output) {
        return NextResponse.json(
          { error: "Gemini returned an empty response. Please try again." },
          { status: 422 }
        );
      }

      return NextResponse.json({
        output,
        usedLiveUrlContext: Boolean(pageContext),
      });
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return NextResponse.json(
      { error: "Could not run AI SEO tool right now. Please try again." },
      { status: 500 }
    );
  }
}
