import { NextRequest, NextResponse } from "next/server";
import { runAudit } from "@/lib/audit";
import { AuditFetchError, normalizeAndValidateUrl } from "@/lib/audit/fetchPage";
import type { AuditMode, AuditReport } from "@/lib/audit/types";
import { getAuditCache } from "@/lib/cache";
import { checkRateLimit } from "@/lib/rateLimit";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const rate = checkRateLimit(clientIp);

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit exceeded. You can run up to 10 audits per minute. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds),
          },
        }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body. Please send { \"url\": \"https://example.com\" }." },
        { status: 400 }
      );
    }

    const payload =
      typeof body === "object" && body !== null
        ? (body as { url?: unknown; mode?: unknown; maxPages?: unknown })
        : {};

    if (typeof payload.url !== "string") {
      return NextResponse.json(
        { error: "Please provide a 'url' string in the request body." },
        { status: 400 }
      );
    }

    const mode: AuditMode = payload.mode === "crawl" ? "crawl" : "single";
    const parsedMax =
      typeof payload.maxPages === "number" && Number.isFinite(payload.maxPages)
        ? Math.floor(payload.maxPages)
        : 25;
    const maxPages = Math.max(1, Math.min(100, parsedMax));

    const normalizedUrl = normalizeAndValidateUrl(payload.url).toString();
    const cacheKey = mode === "crawl" ? `crawl:${maxPages}:${normalizedUrl}` : `single:${normalizedUrl}`;
    const cache = getAuditCache<AuditReport>();
    const cachedReport = cache.get(cacheKey);

    if (cachedReport) {
      return NextResponse.json({
        ...cachedReport,
        cached: true,
        durationMs: 1,
      });
    }

    const report = await runAudit(normalizedUrl, { mode, maxPages });
    cache.set(cacheKey, report);

    return NextResponse.json({
      ...report,
      cached: false,
    });
  } catch (error) {
    if (error instanceof AuditFetchError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { error: "Something went wrong while auditing this website. Please try again." },
      { status: 500 }
    );
  }
}
