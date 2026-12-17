import type { RateLimitDecision } from './index';

interface Bucket {
  count: number;
  resetAtEpochMs: number;
}

const buckets = new Map<string, Bucket>();

export function checkIpRateLimit(
  ip: string,
  options: { maxRequests?: number; windowMs?: number; nowMs?: number } = {},
): RateLimitDecision {
  const maxRequests = options.maxRequests ?? 10;
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const nowMs = options.nowMs ?? Date.now();
  const key = ip || 'unknown';

  const existing = buckets.get(key);
  if (!existing || nowMs >= existing.resetAtEpochMs) {
    const resetAtEpochMs = nowMs + windowMs;
    buckets.set(key, { count: 1, resetAtEpochMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      resetAtEpochMs,
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAtEpochMs: existing.resetAtEpochMs,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    resetAtEpochMs: existing.resetAtEpochMs,
  };
}

export function resetRateLimitStore(): void {
  buckets.clear();
}
