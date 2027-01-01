export const DEFAULT_RATE_WINDOW_MS = 60_000;
export const DEFAULT_MAX_REQUESTS_PER_WINDOW = 12;
export const DEFAULT_MAX_RATE_LIMIT_KEYS = 10_000;
export const RATE_LIMIT_ERROR_MESSAGE = 'AI 请求过于频繁，请稍后再试';

export function parseMaxRateLimitKeys(value, fallback = DEFAULT_MAX_RATE_LIMIT_KEYS) {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function createRequestRateLimiter({
  windowMs = DEFAULT_RATE_WINDOW_MS,
  maxRequests = DEFAULT_MAX_REQUESTS_PER_WINDOW,
  maxKeys = DEFAULT_MAX_RATE_LIMIT_KEYS,
  now: getNow = Date.now,
} = {}) {
  const resolvedWindowMs = Number.isFinite(windowMs) && windowMs > 0 ? windowMs : DEFAULT_RATE_WINDOW_MS;
  const resolvedMaxRequests = Number.isFinite(maxRequests) && maxRequests >= 0 ? maxRequests : DEFAULT_MAX_REQUESTS_PER_WINDOW;
  const resolvedMaxKeys = parseMaxRateLimitKeys(maxKeys, DEFAULT_MAX_RATE_LIMIT_KEYS);

  const store = new Map();
  let lastSweepAt = null;
  let lastNow = -Infinity;
  let ordered = true;

  function sweep(now = getNow()) {
    const cutoff = now - resolvedWindowMs;
    let removed = 0;
    for (const [entryKey, timestamps] of store) {
      const expired = ordered
        ? timestamps.length === 0 || timestamps[timestamps.length - 1] <= cutoff
        : timestamps.every((timestamp) => timestamp <= cutoff);
      if (expired) {
        store.delete(entryKey);
        removed++;
      } else if (ordered) {
        break;
      }
    }
    if (store.size === 0) {
      ordered = true;
      lastNow = -Infinity;
    }
    return removed;
  }

  function assertAllowed(key, now = getNow()) {
    if (lastSweepAt === null) {
      lastSweepAt = now;
    } else if (now < lastSweepAt || now - lastSweepAt >= resolvedWindowMs) {
      sweep(now);
      lastSweepAt = now;
    }

    const existing = store.get(key);
    const recent = existing ? existing.filter((timestamp) => now - timestamp < resolvedWindowMs) : [];
    if (recent.length >= resolvedMaxRequests) {
      throw new Error(RATE_LIMIT_ERROR_MESSAGE);
    }

    if (!existing && store.size >= resolvedMaxKeys) {
      if (ordered || now !== lastSweepAt) {
        const removed = sweep(now);
        if (!ordered || removed > 0) {
          lastSweepAt = now;
        }
      }
      if (store.size >= resolvedMaxKeys) {
        throw new Error(RATE_LIMIT_ERROR_MESSAGE);
      }
    }

    recent.push(now);
    if (now < lastNow) {
      ordered = false;
    } else {
      lastNow = now;
    }
    if (existing) {
      store.delete(key);
    }
    store.set(key, recent);
  }

  return {
    assertAllowed,
    sweep,
    get size() {
      return store.size;
    },
  };
}
