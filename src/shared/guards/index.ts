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
