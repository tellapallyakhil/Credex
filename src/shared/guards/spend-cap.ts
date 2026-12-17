import type { DailySpendCapStatus } from './index';

const dailySpendUsd = new Map<string, number>();

export const DEFAULT_DAILY_LLM_CAP_USD = 5.0;
export const MAX_INTAKE_INPUT_CHARS = 1500;
/** Conservative worst-case cost per intake call (~2k input + 1k output tokens on a mini/flash model). */
export const ESTIMATED_INTAKE_CALL_COST_USD = 0.005;

function utcDateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function getDailyCapUsd(): number {
  const parsed = Number(process.env.DAILY_LLM_CAP_USD);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_DAILY_LLM_CAP_USD;
}

export function checkDailySpendCap(now: Date = new Date()): DailySpendCapStatus {
  const key = utcDateKey(now);
  const spentUsdToday = dailySpendUsd.get(key) ?? 0;
  const dailyCapUsd = getDailyCapUsd();

  return {
    allowed: spentUsdToday + ESTIMATED_INTAKE_CALL_COST_USD <= dailyCapUsd,
    spentUsdToday,
    dailyCapUsd,
  };
}

export function recordLlmSpend(amountUsd: number, now: Date = new Date()): void {
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) return;
  const key = utcDateKey(now);
  const current = dailySpendUsd.get(key) ?? 0;
  dailySpendUsd.set(key, current + amountUsd);
}

export function resetDailySpendStore(): void {
  dailySpendUsd.clear();
}
