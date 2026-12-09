import dns from "node:dns";
import net from "node:net";
import type { FetchPageResult } from "./types";

const MAX_REDIRECTS = 5;
const MAIN_TIMEOUT_MS = 10_000;
const SUBREQUEST_TIMEOUT_MS = 5_000;
const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB
const USER_AGENT = "Mahadevweb-SEO-Audit/1.0 (+https://mahadevweb.space)";

export class AuditFetchError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 422) {
    super(message);
    this.name = "AuditFetchError";
    this.statusCode = statusCode;
  }
}

function isPrivateOrReservedIPv4(ip: string): boolean {
  const parts = ip.split(".").map((part) => Number.parseInt(part, 10));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }

  const [a, b, c] = parts;

  // 0.0.0.0/8 (Current network / unspecified)
  if (a === 0) return true;
  // 10.0.0.0/8 (Private)
  if (a === 10) return true;
  // 100.64.0.0/10 (Carrier-grade NAT)
  if (a === 100 && b >= 64 && b <= 127) return true;
  // 127.0.0.0/8 (Loopback)
  if (a === 127) return true;
  // 169.254.0.0/16 (Link-local / cloud metadata)
  if (a === 169 && b === 254) return true;
  // 172.16.0.0/12 (Private)
  if (a === 172 && b >= 16 && b <= 31) return true;
  // 192.0.0.0/24 (IETF Protocol Assignments)
  if (a === 192 && b === 0 && c === 0) return true;
  // 192.0.2.0/24 (TEST-NET-1)
  if (a === 192 && b === 0 && c === 2) return true;
  // 192.168.0.0/16 (Private)
  if (a === 192 && b === 168) return true;
  // 198.18.0.0/15 (Benchmarking)
  if (a === 198 && (b === 18 || b === 19)) return true;
  // 198.51.100.0/24 (TEST-NET-2)
  if (a === 198 && b === 51 && c === 100) return true;
  // 203.0.113.0/24 (TEST-NET-3)
  if (a === 203 && b === 0 && c === 113) return true;
  // 224.0.0.0/4 (Multicast) & 240.0.0.0/4 (Reserved / Broadcast)
  if (a >= 224) return true;

  return false;
}

function isPrivateOrReservedIP(rawIp: string): boolean {
  const ip = rawIp.split("%")[0].toLowerCase();
  const version = net.isIP(ip);

  if (version === 4) {
    return isPrivateOrReservedIPv4(ip);
  }

  if (version === 6) {
    // Loopback (::1) and Unspecified (::)
    if (ip === "::1" || ip === "::" || ip === "0:0:0:0:0:0:0:1" || ip === "0:0:0:0:0:0:0:0") {
      return true;
    }

    // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:0001)
    if (ip.startsWith("::ffff:")) {
      const mapped = ip.slice("::ffff:".length);
      if (net.isIP(mapped) === 4) {
        return isPrivateOrReservedIPv4(mapped);
      }
      const hexParts = mapped.split(":");
      if (hexParts.length === 2) {
        const hi = Number.parseInt(hexParts[0], 16);
        const lo = Number.parseInt(hexParts[1], 16);
        if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
          const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
          return isPrivateOrReservedIPv4(ipv4);
        }
      }
    }

    // Unique local address fc00::/7 (fc00..fdff)
    if (ip.startsWith("fc") || ip.startsWith("fd")) {
      return true;
    }

    // Link-local fe80::/10 (fe80..febf)
    if (
      ip.startsWith("fe8") ||
      ip.startsWith("fe9") ||
      ip.startsWith("fea") ||
      ip.startsWith("feb")
    ) {
      return true;
    }

    // Multicast ff00::/8
    if (ip.startsWith("ff")) {
      return true;
    }

    return false;
  }

  return true;
}

export function normalizeAndValidateUrl(input: string): URL {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new AuditFetchError("Please enter a website URL.", 400);
  }

  // Reject explicit non-http(s) schemes like javascript:, file:, ftp:, data:
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    throw new AuditFetchError("Only http and https URLs are supported.", 400);
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new AuditFetchError("Please enter a valid website URL (e.g. https://example.com).", 400);
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new AuditFetchError("Only http and https URLs are supported.", 400);
  }

  if (parsed.username || parsed.password) {
    throw new AuditFetchError("URLs with embedded credentials are not allowed.", 400);
  }

  if (!parsed.hostname || !parsed.hostname.includes(".") && net.isIP(parsed.hostname.replace(/^\[|\]$/g, "")) === 0) {
    // Allow localhost to hit the private-IP check for a clearer security message if someone enters http://localhost
    if (parsed.hostname.toLowerCase() !== "localhost") {
      throw new AuditFetchError("Please enter a valid domain name (e.g. example.com).", 400);
    }
  }

  return parsed;
}

export async function assertSafeHost(hostname: string): Promise<void> {
  const cleanHost = hostname.replace(/^\[|\]$/g, "").toLowerCase();

  if (cleanHost === "localhost" || cleanHost.endsWith(".localhost") || cleanHost.endsWith(".local")) {
    throw new AuditFetchError("Private or local network addresses cannot be audited.", 400);
  }

  if (net.isIP(cleanHost) !== 0) {
    if (isPrivateOrReservedIP(cleanHost)) {
      throw new AuditFetchError("Private, loopback, or reserved IP addresses are not allowed.", 400);
    }
    return;
  }

  let records: dns.LookupAddress[];
  try {
    records = await dns.promises.lookup(cleanHost, { all: true });
  } catch {
    throw new AuditFetchError(
      `Could not resolve domain "${cleanHost}". Please check the spelling and try again.`,
      422
    );
  }

  if (!records || records.length === 0) {
    throw new AuditFetchError(`No DNS records found for "${cleanHost}".`, 422);
  }

  for (const record of records) {
    if (isPrivateOrReservedIP(record.address)) {
      throw new AuditFetchError(
        "The target domain resolves to a private or reserved IP address and cannot be audited.",
        400
      );
    }
  }
}

async function readBodyWithLimit(response: Response, maxBytes: number): Promise<{ text: string; byteLength: number }> {
  const contentLengthHeader = response.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (!Number.isNaN(declaredLength) && declaredLength > maxBytes) {
      await response.body?.cancel();
      throw new AuditFetchError("The page is larger than the 2 MB size limit.", 422);
    }
  }

  if (!response.body) {
    return { text: "", byteLength: 0 };
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new AuditFetchError("The page is larger than the 2 MB size limit.", 422);
      }
      chunks.push(value);
    }
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const decoder = new TextDecoder("utf-8", { fatal: false });
  return { text: decoder.decode(combined), byteLength: totalBytes };
}

export async function fetchPageSafely(rawUrl: string): Promise<FetchPageResult> {
  const initialUrl = normalizeAndValidateUrl(rawUrl);
  let currentUrl = initialUrl.toString();
  let redirectCount = 0;

  const startTime = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), MAIN_TIMEOUT_MS);

  try {
    await assertSafeHost(initialUrl.hostname);

    while (true) {
      const response = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        cache: "no-store",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        await response.body?.cancel();

        if (!location) {
          throw new AuditFetchError("The site returned an invalid redirect.", 422);
        }

        redirectCount += 1;
        if (redirectCount > MAX_REDIRECTS) {
          throw new AuditFetchError(`Too many redirects (more than ${MAX_REDIRECTS} hops).`, 422);
        }

        let nextUrl: URL;
        try {
          nextUrl = new URL(location, currentUrl);
        } catch {
          throw new AuditFetchError("The site returned a malformed redirect URL.", 422);
        }

        if (nextUrl.protocol !== "http:" && nextUrl.protocol !== "https:") {
          throw new AuditFetchError("Redirected to an unsupported protocol.", 422);
        }

        await assertSafeHost(nextUrl.hostname);
        currentUrl = nextUrl.toString();
        continue;
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.toLowerCase().includes("text/html") && !contentType.toLowerCase().includes("application/xhtml+xml")) {
        await response.body?.cancel();
        throw new AuditFetchError(
          `Expected an HTML page, but received content type "${contentType || "unknown"}".`,
          422
        );
      }

      const { text, byteLength } = await readBodyWithLimit(response, MAX_BODY_BYTES);
      const responseTimeMs = Math.round(performance.now() - startTime);
      const headers: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        headers[key.toLowerCase()] = value;
      });

      return {
        requestedUrl: initialUrl.toString(),
        finalUrl: currentUrl,
        statusCode: response.status,
        html: text,
        responseTimeMs,
        redirectCount,
        contentType,
        byteLength,
        headers,
      };
    }
  } catch (error) {
    if (error instanceof AuditFetchError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new AuditFetchError("The website took too long to respond (10s timeout).", 422);
    }
    throw new AuditFetchError("Could not reach the website. Please check the URL and try again.", 422);
  } finally {
    clearTimeout(timeoutId);
  }
}

export interface SubrequestResponse {
  ok: boolean;
  status: number;
  text: string;
}

export async function safeSubrequest(
  targetUrl: string,
  options: { method?: "HEAD" | "GET"; maxBytes?: number; timeoutMs?: number } = {}
): Promise<SubrequestResponse | null> {
  const { method = "GET", maxBytes = 512 * 1024, timeoutMs = SUBREQUEST_TIMEOUT_MS } = options;

  let currentUrl: URL;
  try {
    currentUrl = new URL(targetUrl);
  } catch {
    return null;
  }

  if (currentUrl.protocol !== "http:" && currentUrl.protocol !== "https:") {
    return null;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let urlString = currentUrl.toString();
    let hops = 0;

    while (hops <= 3) {
      const parsed = new URL(urlString);
      await assertSafeHost(parsed.hostname);

      const response = await fetch(urlString, {
        method,
        redirect: "manual",
        signal: controller.signal,
        cache: "no-store",
        headers: {
          "User-Agent": USER_AGENT,
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        await response.body?.cancel();
        if (!location) return null;
        hops += 1;
        urlString = new URL(location, urlString).toString();
        continue;
      }

      if (method === "HEAD") {
        await response.body?.cancel();
        return {
          ok: response.ok,
          status: response.status,
          text: "",
        };
      }

      const { text } = await readBodyWithLimit(response, maxBytes);
      return {
        ok: response.ok,
        status: response.status,
        text,
      };
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}
