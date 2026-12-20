import { beforeEach, describe, expect, it } from 'vitest';
import {
  checkDailySpendCap,
  checkIpRateLimit,
  recordLlmSpend,
  resetDailySpendStore,
  resetRateLimitStore,
} from './index';

describe('shared abuse-protection guards', () => {
  beforeEach(() => {
    resetRateLimitStore();
    resetDailySpendStore();
  });

  it('blocks requests from an IP once the window limit is reached', () => {
    const now = 1_700_000_000_000;
    expect(checkIpRateLimit('203.0.113.10', { maxRequests: 2, nowMs: now }).allowed).toBe(
      true,
    );
    expect(checkIpRateLimit('203.0.113.10', { maxRequests: 2, nowMs: now }).allowed).toBe(
      true,
    );

    const third = checkIpRateLimit('203.0.113.10', { maxRequests: 2, nowMs: now });
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
  });

  it('enforces the hard $5/day LLM spend cap', () => {
    const today = new Date('2026-12-20T12:00:00.000Z');
    expect(checkDailySpendCap(today).allowed).toBe(true);

    recordLlmSpend(5.0, today);

    const status = checkDailySpendCap(today);
    expect(status.allowed).toBe(false);
    expect(status.spentUsdToday).toBe(5.0);
    expect(status.dailyCapUsd).toBe(5.0);
  });
});
