import {
  findModelById,
  meetsQualityRequirement,
  MODEL_CATALOG,
  type ModelPricing,
} from '@/domains/pricing';
import type { WorkloadLine } from '@/domains/workload';
import type {
  CostOptimizationSummary,
  LeverSavings,
  LineOptimizationResult,
  ModelOptionComparison,
} from './types';

export const METERLINE_COMMITTED_DISCOUNT = 0.2;
export const ROUTING_EASY_TRAFFIC_SHARE = 0.3;
export const CACHE_STEADY_STATE_HIT_RATE = 0.9;

function roundUsd(value: number): number {
  return Math.round(value * 100) / 100;
}

function clampShare(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function computeBaseMonthlyCost(
  model: ModelPricing,
  line: Pick<WorkloadLine, 'requestsPerMonth' | 'avgInputTokens' | 'avgOutputTokens'>,
): number {
  const inputM = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const outputM = (line.requestsPerMonth * line.avgOutputTokens) / 1_000_000;
  return inputM * model.inputPer1M + outputM * model.outputPer1M;
}

function computePromptCachingSavings(
  model: ModelPricing,
  line: Pick<WorkloadLine, 'requestsPerMonth' | 'avgInputTokens' | 'repeatedPrefixShare'>,
): number {
  const prefixShare = clampShare(line.repeatedPrefixShare);
  if (prefixShare === 0 || model.cacheReadPer1M === undefined) {
    return 0;
  }

  const inputM = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const repeatedM = inputM * prefixShare;
  const uncachedCost = repeatedM * model.inputPer1M;
  const writeRate = model.cacheWritePer1M ?? model.inputPer1M;
  const cachedCost =
    repeatedM *
    (CACHE_STEADY_STATE_HIT_RATE * model.cacheReadPer1M +
      (1 - CACHE_STEADY_STATE_HIT_RATE) * writeRate);

  return Math.max(0, uncachedCost - cachedCost);
}

function buildComparisonReason(
  currentModel: ModelPricing,
  targetModel: ModelPricing,
  leverSavings: LeverSavings,
): string {
  if (targetModel.id !== currentModel.id) {
    return `Switch from ${currentModel.displayName} to ${targetModel.displayName} for the same task quality tier, then apply caching/batch/Meterline discounts.`;
  }
  if (leverSavings.promptCaching > 0 || leverSavings.batchPricing > 0) {
    return `Keep ${currentModel.displayName} and capture savings via prompt caching, batch pricing, and Meterline committed capacity.`;
  }
  return `${currentModel.displayName} is already cost-optimal for this tier; Meterline's 20% committed capacity discount provides additional savings.`;
}

function getEligibleModels(line: WorkloadLine): ModelPricing[] {
  const eligible = MODEL_CATALOG.filter((model) =>
    meetsQualityRequirement(model.qualityByTask[line.taskType], line.qualityRequirement),
  );
  return eligible.sort(
    (a, b) => computeBaseMonthlyCost(a, line) - computeBaseMonthlyCost(b, line),
  );
}

export function optimizeWorkloadLine(line: WorkloadLine): LineOptimizationResult {
  const currentModel = findModelById(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId in workload line: ${line.modelId}`);
  }

  const currentMonthlyCost = computeBaseMonthlyCost(currentModel, line);
  const eligibleModels = getEligibleModels(line);
  const cheapestEligible = eligibleModels[0] ?? currentModel;
  const cheapestEligibleCost = computeBaseMonthlyCost(cheapestEligible, line);

  // Lever 1: Model downgrade (applied first so subsequent levers never double-count the old model)
  const targetModel =
    cheapestEligibleCost < currentMonthlyCost ? cheapestEligible : currentModel;
  const costAfterDowngrade = computeBaseMonthlyCost(targetModel, line);
  const modelDowngrade = Math.max(0, currentMonthlyCost - costAfterDowngrade);

  // Lever 2: Prompt caching on the target model
  const promptCaching = computePromptCachingSavings(targetModel, line);
  const costAfterCaching = Math.max(0, costAfterDowngrade - promptCaching);

  // Lever 3: Batch pricing on the post-cache cost for batchable traffic
  const batchShare = clampShare(line.batchableShare);
  const batchDiscount = targetModel.batchDiscount ?? 0;
  const batchPricing =
    batchShare > 0 && batchDiscount > 0
      ? costAfterCaching * batchShare * batchDiscount
      : 0;
  const costAfterBatch = Math.max(0, costAfterCaching - batchPricing);

  // Lever 4: Routing 30% of remaining non-batchable traffic to the cheapest capable model
  // Respect "must_stay_frontier" by disabling non-frontier routing.
  let routing = 0;
  if (line.qualityRequirement !== 'must_stay_frontier' && 1 - batchShare > 0) {
    const allSorted = [...MODEL_CATALOG].sort(
      (a, b) => computeBaseMonthlyCost(a, line) - computeBaseMonthlyCost(b, line),
    );
    const routerTarget = allSorted[0];
    if (routerTarget && routerTarget.id !== targetModel.id) {
      const routerBase = computeBaseMonthlyCost(routerTarget, line);
      const routerCacheSavings = computePromptCachingSavings(routerTarget, line);
      const routerEffective = Math.max(0, routerBase - routerCacheSavings);
      const nonBatchShare = 1 - batchShare;
      const currentSlice = costAfterBatch * nonBatchShare * ROUTING_EASY_TRAFFIC_SHARE;
      const routedSlice = routerEffective * nonBatchShare * ROUTING_EASY_TRAFFIC_SHARE;
      routing = Math.max(0, currentSlice - routedSlice);
    }
  }
  const costAfterRouting = Math.max(0, costAfterBatch - routing);

  // Lever 5: Meterline 20% committed capacity discount on remaining spend
  const committedCapacity = costAfterRouting * METERLINE_COMMITTED_DISCOUNT;
  const optimisedMonthlyCost = Math.max(0, costAfterRouting - committedCapacity);

  const leverSavings: LeverSavings = {
    modelDowngrade: roundUsd(modelDowngrade),
    promptCaching: roundUsd(promptCaching),
    batchPricing: roundUsd(batchPricing),
    routing: roundUsd(routing),
    committedCapacity: roundUsd(committedCapacity),
  };

  const topThreeOptions: ModelOptionComparison[] = eligibleModels.slice(0, 3).map((model) => {
    const estimatedMonthlyCost = roundUsd(computeBaseMonthlyCost(model, line));
    const qualityTier = model.qualityByTask[line.taskType];
    const tradeOff =
      model.id === currentModel.id
        ? `Current model (${qualityTier} tier for ${line.taskType})`
        : `${qualityTier} tier • ${model.sizeTier.replace('_', ' ')} (${model.providerId})`;
    return {
      model,
      estimatedMonthlyCost,
      tradeOff,
    };
  });

  const roundedCurrent = roundUsd(currentMonthlyCost);
  const roundedOptimised = roundUsd(optimisedMonthlyCost);

  return {
    line,
    currentMonthlyCost: roundedCurrent,
    optimisedMonthlyCost: roundedOptimised,
    monthlySavings: roundUsd(Math.max(0, roundedCurrent - roundedOptimised)),
    recommendedModel: targetModel,
    reason: buildComparisonReason(currentModel, targetModel, leverSavings),
    leverSavings,
    topThreeOptions,
  };
}

export function optimizeWorkload(lines: WorkloadLine[]): CostOptimizationSummary {
  const results = lines.map(optimizeWorkloadLine);
  const currentMonthlySpend = roundUsd(
    results.reduce((sum, r) => sum + r.currentMonthlyCost, 0),
  );
  const optimisedMonthlySpend = roundUsd(
    results.reduce((sum, r) => sum + r.optimisedMonthlyCost, 0),
  );
  const totalMonthlySavings = roundUsd(
    Math.max(0, currentMonthlySpend - optimisedMonthlySpend),
  );

  return {
    currentMonthlySpend,
    optimisedMonthlySpend,
    totalMonthlySavings,
    totalAnnualSavings: roundUsd(totalMonthlySavings * 12),
    lines: results,
  };
}
