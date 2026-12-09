import { NextRequest, NextResponse } from "next/server";
import { getAuditCache } from "@/lib/cache";
import { checkRateLimit } from "@/lib/rateLimit";

export type KeywordIntent =
  | "transactional"
  | "commercial"
  | "informational"
  | "navigational";

export type KeywordCompetition = "low" | "medium" | "high";

export interface KeywordResearchItem {
  keyword: string;
  sources: Array<"google" | "bing" | "youtube" | "ai">;
  intent: KeywordIntent;
  demandScore: number;
  competition: KeywordCompetition;
}

export interface KeywordResearchResponse {
  query: string;
  country: string;
  totalFound: number;
  aiEnabled: boolean;
  aiNote?: string;
  aiClusters: Array<{ topic: string; keywords: string[] }>;
  results: KeywordResearchItem[];
  cached?: boolean;
}

const COUNTRY_CONFIG: Record<string, { gl: string; mkt: string; label: string }> = {
  in: { gl: "in", mkt: "en-IN", label: "India" },
  us: { gl: "us", mkt: "en-US", label: "United States" },
  gb: { gl: "gb", mkt: "en-GB", label: "United Kingdom" },
  ca: { gl: "ca", mkt: "en-CA", label: "Canada" },
  au: { gl: "au", mkt: "en-AU", label: "Australia" },
  ae: { gl: "ae", mkt: "en-AE", label: "UAE" },
};

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

function classifyIntent(kw: string): KeywordIntent {
  const q = kw.toLowerCase();
  if (
    /\b(book|booking|buy|price|cost|order|hire|near me|rent|deal|discount|hotel|ticket|online|shop|packages|tariff|fee)\b/.test(
      q
    )
  ) {
    return "transactional";
  }
  if (
    /\b(best|top|review|reviews|vs|compare|comparison|alternative|rated|star|cheap|affordable|luxury|budget)\b/.test(
      q
    )
  ) {
    return "commercial";
  }
  if (/\b(login|official|website|contact|phone|number|address|app|portal|map)\b/.test(q)) {
    return "navigational";
  }
  return "informational";
}

function estimateCompetition(
  kw: string,
  sourceCount: number,
  intent: KeywordIntent
): KeywordCompetition {
  const wordCount = kw.trim().split(/\s+/).length;
  if (wordCount >= 5) return "low";
  if ((intent === "transactional" || intent === "commercial") && sourceCount >= 2 && wordCount <= 3) {
    return "high";
  }
  if (wordCount <= 2 && sourceCount >= 2) return "high";
  if (sourceCount >= 2 || intent === "transactional") return "medium";
  return "low";
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 4000): Promise<unknown> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; MahadevwebSEO/1.0)",
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(id);
  }
}

async function queryGoogleSuggest(q: string, gl: string, isYoutube = false): Promise<string[]> {
  const endpoint = new URL("https://suggestqueries.google.com/complete/search");
  endpoint.searchParams.set("client", "firefox");
  endpoint.searchParams.set("gl", gl);
  endpoint.searchParams.set("hl", "en");
  if (isYoutube) endpoint.searchParams.set("ds", "yt");
  endpoint.searchParams.set("q", q);

  const data = await fetchJsonWithTimeout(endpoint.toString());
  if (Array.isArray(data) && Array.isArray(data[1])) {
    return data[1].filter((item): item is string => typeof item === "string");
  }
  return [];
}

async function queryBingSuggest(q: string, mkt: string): Promise<string[]> {
  const endpoint = new URL("https://api.bing.com/osjson.aspx");
  endpoint.searchParams.set("query", q);
  endpoint.searchParams.set("mkt", mkt);

  const data = await fetchJsonWithTimeout(endpoint.toString());
  if (Array.isArray(data) && Array.isArray(data[1])) {
    return data[1].filter((item): item is string => typeof item === "string");
  }
  return [];
}

async function fetchGeminiAiKeywords(
  seedQuery: string,
  countryLabel: string,
  existingSample: string[]
): Promise<{
  keywords: string[];
  clusters: Array<{ topic: string; keywords: string[] }>;
} | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const prompt = `You are an expert SEO strategist.
Seed keyword: "${seedQuery}"
Target country: ${countryLabel}
Real search suggestions already found: ${existingSample.slice(0, 15).join(", ")}

Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "keywords": ["12 high-value long-tail SEO keywords people actually search for this topic"],
  "clusters": [
    { "topic": "Cluster 1 Title", "keywords": ["kw1", "kw2", "kw3"] },
    { "topic": "Cluster 2 Title", "keywords": ["kw4", "kw5", "kw6"] },
    { "topic": "Cluster 3 Title", "keywords": ["kw7", "kw8", "kw9"] }
  ]
}`;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 12_000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText) as {
      keywords?: unknown;
      clusters?: unknown;
    };

    const keywords = Array.isArray(parsed.keywords)
      ? parsed.keywords.filter((k): k is string => typeof k === "string").map((k) => k.trim().toLowerCase())
      : [];

    const clusters = Array.isArray(parsed.clusters)
      ? parsed.clusters
          .filter(
            (c): c is { topic: string; keywords: string[] } =>
              typeof c === "object" &&
              c !== null &&
              typeof (c as { topic?: unknown }).topic === "string" &&
              Array.isArray((c as { keywords?: unknown }).keywords)
          )
          .slice(0, 4)
      : [];

    return { keywords, clusters };
  } catch {
    return null;
  } finally {
    clearTimeout(id);
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const countryCode = (searchParams.get("country") ?? "in").toLowerCase();
  const cfg = COUNTRY_CONFIG[countryCode] ?? COUNTRY_CONFIG.in;

  if (q.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }

  const [googleList, bingList] = await Promise.all([
    queryGoogleSuggest(q, cfg.gl, false),
    queryBingSuggest(q, cfg.mkt),
  ]);

  const merged = Array.from(
    new Set([...googleList, ...bingList].map((s) => s.trim().toLowerCase()))
  ).slice(0, 10);

  return NextResponse.json({ suggestions: merged });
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
      query?: unknown;
      country?: unknown;
      useAi?: unknown;
    };

    const rawQuery = typeof body.query === "string" ? body.query.trim() : "";
    if (!rawQuery || rawQuery.length < 2 || rawQuery.length > 120) {
      return NextResponse.json(
        { error: "Please enter a keyword between 2 and 120 characters." },
        { status: 400 }
      );
    }

    const countryCode =
      typeof body.country === "string" && COUNTRY_CONFIG[body.country.toLowerCase()]
        ? body.country.toLowerCase()
        : "in";
    const countryCfg = COUNTRY_CONFIG[countryCode];
    const useAi = body.useAi !== false;

    const cacheKey = `kw:${countryCode}:${useAi ? "ai" : "std"}:${rawQuery.toLowerCase()}`;
    const cache = getAuditCache<KeywordResearchResponse>();
    const cached = cache.get(cacheKey);
    if (cached) {
      return NextResponse.json({ ...cached, cached: true });
    }

    // Build real search expansion queries (like KeywordTool / Ubersuggest / screenshot)
    const expansions = [
      rawQuery,
      `best ${rawQuery}`,
      `${rawQuery} online`,
      `${rawQuery} near me`,
      `${rawQuery} price`,
      `${rawQuery} in `,
      `how to ${rawQuery}`,
      `${rawQuery} a`,
      `${rawQuery} b`,
      `${rawQuery} c`,
      `${rawQuery} s`,
      `${rawQuery} t`,
      `${rawQuery} p`,
      `${rawQuery} m`,
    ];

    const scoreMap = new Map<
      string,
      { sources: Set<"google" | "bing" | "youtube" | "ai">; rankScore: number }
    >();

    const record = (
      list: string[],
      source: "google" | "bing" | "youtube" | "ai",
      baseBonus: number
    ) => {
      list.forEach((item, idx) => {
        const clean = item.trim().toLowerCase();
        if (!clean) return;
        const entry = scoreMap.get(clean) ?? { sources: new Set(), rankScore: 0 };
        entry.sources.add(source);
        entry.rankScore = Math.max(entry.rankScore, baseBonus + Math.max(0, 12 - idx));
        scoreMap.set(clean, entry);
      });
    };

    // Query Google, Bing, and YouTube in parallel for broad real coverage
    await Promise.all([
      ...expansions.map(async (q, i) => {
        const list = await queryGoogleSuggest(q, countryCfg.gl, false);
        record(list, "google", i === 0 ? 38 : 22);
      }),
      ...expansions.slice(0, 8).map(async (q, i) => {
        const list = await queryBingSuggest(q, countryCfg.mkt);
        record(list, "bing", i === 0 ? 32 : 20);
      }),
      ...expansions.slice(0, 7).map(async (q, i) => {
        const list = await queryGoogleSuggest(q, countryCfg.gl, true);
        record(list, "youtube", i === 0 ? 28 : 18);
      }),
    ]);

    // Ensure the seed query itself is always present
    const seedLower = rawQuery.toLowerCase();
    if (!scoreMap.has(seedLower)) {
      scoreMap.set(seedLower, { sources: new Set(["google"]), rankScore: 30 });
    }

    const existingSample = Array.from(scoreMap.keys());
    let aiEnabled = false;
    let aiNote: string | undefined;
    let aiClusters: Array<{ topic: string; keywords: string[] }> = [];

    if (useAi) {
      const geminiResult = await fetchGeminiAiKeywords(
        rawQuery,
        countryCfg.label,
        existingSample
      );
      if (geminiResult) {
        aiEnabled = true;
        record(geminiResult.keywords, "ai", 20);
        aiClusters = geminiResult.clusters;
      } else {
        aiNote = "Add GEMINI_API_KEY in .env.local to unlock live Gemini AI keyword ideation.";
      }
    }

    const results: KeywordResearchItem[] = Array.from(scoreMap.entries())
      .map(([keyword, info]) => {
        const sourceBonus = info.sources.size * 18;
        const exactBonus = keyword === seedLower ? 15 : 0;
        const relevanceBonus = keyword.includes(seedLower) ? 10 : 0;
        const demandScore = Math.min(
          99,
          Math.max(12, Math.round(info.rankScore + sourceBonus + exactBonus + relevanceBonus))
        );
        const intent = classifyIntent(keyword);
        const competition = estimateCompetition(keyword, info.sources.size, intent);

        return {
          keyword,
          sources: Array.from(info.sources),
          intent,
          demandScore,
          competition,
        };
      })
      .sort((a, b) => b.demandScore - a.demandScore);

    // Fallback smart intent clustering if Gemini API key wasn't provided
    if (aiClusters.length === 0 && results.length > 0) {
      const byIntent = (intent: KeywordIntent) =>
        results
          .filter((r) => r.intent === intent)
          .slice(0, 5)
          .map((r) => r.keyword);

      aiClusters = [
        { topic: "High-Intent Buying / Booking", keywords: byIntent("transactional") },
        { topic: "Comparison & Best-Of", keywords: byIntent("commercial") },
        { topic: "Questions & Guides", keywords: byIntent("informational") },
      ].filter((c) => c.keywords.length > 0);
    }

    const responsePayload: KeywordResearchResponse = {
      query: rawQuery,
      country: countryCfg.label,
      totalFound: results.length,
      aiEnabled,
      aiNote,
      aiClusters,
      results,
    };

    cache.set(cacheKey, responsePayload, 30 * 60 * 1000);

    return NextResponse.json(responsePayload);
  } catch {
    return NextResponse.json(
      { error: "Could not complete keyword research right now. Please try again." },
      { status: 500 }
    );
  }
}
