interface RateLimitBucket {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 10;

class InMemoryRateLimiter {
  private buckets = new Map<string, RateLimitBucket>();

  check(ip: string): RateLimitResult {
    const now = Date.now();
    const cutoff = now - WINDOW_MS;

    // Periodic cleanup when map grows
    if (this.buckets.size > 500) {
      for (const [key, bucket] of this.buckets.entries()) {
        const active = bucket.timestamps.filter((ts) => ts > cutoff);
        if (active.length === 0) {
          this.buckets.delete(key);
        } else {
          bucket.timestamps = active;
        }
      }
    }

    const bucket = this.buckets.get(ip) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);

    if (bucket.timestamps.length >= MAX_REQUESTS) {
      const oldestActive = bucket.timestamps[0];
      const retryAfterMs = Math.max(1000, oldestActive + WINDOW_MS - now);
      this.buckets.set(ip, bucket);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
      };
    }

    bucket.timestamps.push(now);
    this.buckets.set(ip, bucket);

    return {
      allowed: true,
      remaining: MAX_REQUESTS - bucket.timestamps.length,
      retryAfterSeconds: 0,
    };
  }
}

const globalForLimiter = globalThis as unknown as {
  __mahadevRateLimiter?: InMemoryRateLimiter;
};

export function checkRateLimit(ip: string): RateLimitResult {
  if (!globalForLimiter.__mahadevRateLimiter) {
    globalForLimiter.__mahadevRateLimiter = new InMemoryRateLimiter();
  }
  return globalForLimiter.__mahadevRateLimiter.check(ip);
}
