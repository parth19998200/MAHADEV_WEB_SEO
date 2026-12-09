import type { PageSpeedScores } from "../types";

interface PageSpeedResponse {
  lighthouseResult?: {
    categories?: {
      performance?: { score?: number };
      seo?: { score?: number };
      accessibility?: { score?: number };
      "best-practices"?: { score?: number };
    };
  };
}

export async function runPageSpeedCheck(targetUrl: string): Promise<{
  scores: PageSpeedScores | null;
  note?: string;
}> {
  const apiKey = process.env.PAGESPEED_API_KEY?.trim();
  if (!apiKey) {
    return {
      scores: null,
      note: "Add PAGESPEED_API_KEY to see performance scores.",
    };
  }

  const endpoint = new URL("https://www.googleapis.com/pagespeed/online/v5/runPagespeed");
  endpoint.searchParams.set("url", targetUrl);
  endpoint.searchParams.set("strategy", "mobile");
  endpoint.searchParams.append("category", "performance");
  endpoint.searchParams.append("category", "seo");
  endpoint.searchParams.append("category", "accessibility");
  endpoint.searchParams.append("category", "best-practices");
  endpoint.searchParams.set("key", apiKey);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(endpoint.toString(), {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        scores: null,
        note: "Google PageSpeed Insights could not score this URL right now.",
      };
    }

    const data = (await response.json()) as PageSpeedResponse;
    const cats = data.lighthouseResult?.categories;
    if (!cats) {
      return {
        scores: null,
        note: "Google PageSpeed Insights returned incomplete data.",
      };
    }

    const toScore = (val?: number) => Math.round((val ?? 0) * 100);

    return {
      scores: {
        performance: toScore(cats.performance?.score),
        seo: toScore(cats.seo?.score),
        accessibility: toScore(cats.accessibility?.score),
        bestPractices: toScore(cats["best-practices"]?.score),
        fetchedAt: new Date().toISOString(),
      },
    };
  } catch {
    return {
      scores: null,
      note: "Google PageSpeed Insights timed out or could not be reached.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
