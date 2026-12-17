export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  resetAtEpochMs: number;
}

export interface DailySpendCapStatus {
  allowed: boolean;
  spentUsdToday: number;
  dailyCapUsd: number;
}

export { checkIpRateLimit, resetRateLimitStore } from './rate-limit';
export {
  checkDailySpendCap,
  DEFAULT_DAILY_LLM_CAP_USD,
  ESTIMATED_INTAKE_CALL_COST_USD,
  getDailyCapUsd,
  MAX_INTAKE_INPUT_CHARS,
  recordLlmSpend,
  resetDailySpendStore,
} from './spend-cap';
