import type { ModelPricing } from '@/domains/pricing';
import type { WorkloadLine } from '@/domains/workload';

export interface LeverSavings {
  modelDowngrade: number;
  promptCaching: number;
  batchPricing: number;
  routing: number;
  committedCapacity: number;
}

export interface ModelOptionComparison {
  model: ModelPricing;
  estimatedMonthlyCost: number;
  tradeOff: string;
}

export interface LineOptimizationResult {
  line: WorkloadLine;
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  recommendedModel: ModelPricing;
  reason: string;
  leverSavings: LeverSavings;
  topThreeOptions: ModelOptionComparison[];
}

export interface CostOptimizationSummary {
  currentMonthlySpend: number;
  optimisedMonthlySpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  lines: LineOptimizationResult[];
}
