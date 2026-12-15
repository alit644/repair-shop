export type RateLimitOptions = {
  /** الحد الأقصى للطلبات المسموحة خلال النافذة الزمنية */
  limit: number;
  /** طول النافذة الزمنية بالملي ثانية */
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const MAX_STORE_ENTRIES = 1000;
const store = new Map<string, RateLimitEntry>();

function pruneExpiredEntries(now: number): void {
  if (store.size < MAX_STORE_ENTRIES) return;

  for (const [entryKey, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(entryKey);
    }
  }
}

/**
 * محدد معدل طلبات (In-Memory Fixed Window) خفيف بدون تبعيات خارجية.
 * مناسب لمثيل واحد أو Serverless دافئ؛ وعند التوسع متعدد الخوادم يمكن استبدال
 * التخزين الداخلي بـ Redis/Upstash بدون تغيير أي مستدعٍ.
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions,
): RateLimitResult {
  const now = Date.now();
  pruneExpiredEntries(now);

  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + options.windowMs;
    store.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: Math.max(0, options.limit - 1),
      retryAfterSeconds: Math.ceil(options.windowMs / 1000),
    };
  }

  if (existing.count >= options.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, options.limit - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}
