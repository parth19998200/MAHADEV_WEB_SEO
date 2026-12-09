interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const DEFAULT_TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_ENTRIES = 200;

class MemoryCache<T> {
  private store = new Map<string, CacheEntry<T>>();

  get(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value;
  }

  set(key: string, value: T, ttlMs: number = DEFAULT_TTL_MS): void {
    // Evict expired entries first if we hit capacity
    if (this.store.size >= MAX_ENTRIES) {
      const now = Date.now();
      for (const [k, entry] of this.store.entries()) {
        if (now > entry.expiresAt) {
          this.store.delete(k);
        }
      }
      // If still at capacity, delete the oldest inserted entry
      if (this.store.size >= MAX_ENTRIES) {
        const oldestKey = this.store.keys().next().value;
        if (oldestKey !== undefined) {
          this.store.delete(oldestKey);
        }
      }
    }

    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  clear(): void {
    this.store.clear();
  }
}

// Keep singleton across hot reloads in dev mode
const globalForCache = globalThis as unknown as {
  __mahadevAuditCache?: MemoryCache<unknown>;
};

export function getAuditCache<T>(): MemoryCache<T> {
  if (!globalForCache.__mahadevAuditCache) {
    globalForCache.__mahadevAuditCache = new MemoryCache<unknown>();
  }
  return globalForCache.__mahadevAuditCache as MemoryCache<T>;
}
