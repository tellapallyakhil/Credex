import { describe, expect, it } from 'vitest';
import type { WorkloadLine } from '@/domains/workload';
import { optimizeWorkload, optimizeWorkloadLine } from './engine';

function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'line-1',
    providerId: 'openai',
    modelId: 'gpt-6.3-astra',
    requestsPerMonth: 100_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 500,
    taskType: 'classification_extraction',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 0.5,
    batchableShare: 0.4,
    ...overrides,
  };
}

describe('cost-engine', () => {
  it('calculates baseline monthly cost accurately from per-1M token pricing', () => {
    // 100k req * 2k input = 200M input tokens ($8/1M = $1,600)
    // 100k req * 500 output = 50M output tokens ($40/1M = $2,000)
    const result = optimizeWorkloadLine(
      makeLine({
        qualityRequirement: 'must_stay_frontier',
        repeatedPrefixShare: 0,
        batchableShare: 0,
      }),
    );

    expect(result.currentMonthlyCost).toBe(3600);
  });

  it('never double-counts levers: sum of lever savings equals total monthly savings', () => {
    const result = optimizeWorkloadLine(makeLine());
    const {
      modelDowngrade,
      promptCaching,
      batchPricing,
      routing,
      committedCapacity,
    } = result.leverSavings;

    const sumOfLevers =
      modelDowngrade + promptCaching + batchPricing + routing + committedCapacity;

    // Allow <= $0.05 rounding delta across 5 rounded USD figures
    expect(Math.abs(sumOfLevers - result.monthlySavings)).toBeLessThanOrEqual(0.05);
    expect(result.optimisedMonthlyCost).toBeGreaterThan(0);
    expect(result.optimisedMonthlyCost).toBeLessThan(result.currentMonthlyCost);
  });

  it('computes caching and batch savings on the downgraded model, not the old frontier model', () => {
    const line = makeLine({
      taskType: 'classification_extraction',
      qualityRequirement: 'cheapest_that_works',
      repeatedPrefixShare: 0.8,
      batchableShare: 0.5,
    });
    const result = optimizeWorkloadLine(line);

    // Downgrade alone should bring cost down to the cheapest eligible model
    const postDowngradeCost = result.currentMonthlyCost - result.leverSavings.modelDowngrade;
    expect(result.leverSavings.promptCaching).toBeLessThanOrEqual(postDowngradeCost);
    expect(result.leverSavings.batchPricing).toBeLessThanOrEqual(
      postDowngradeCost - result.leverSavings.promptCaching,
    );
  });

  it('disables non-frontier routing when qualityRequirement is must_stay_frontier', () => {
    const result = optimizeWorkloadLine(
      makeLine({
        taskType: 'chat',
        qualityRequirement: 'must_stay_frontier',
        batchableShare: 0,
      }),
    );

    expect(result.leverSavings.routing).toBe(0);
  });

  it('returns top three eligible model options sorted by estimated monthly cost', () => {
    const result = optimizeWorkloadLine(makeLine());

    expect(result.topThreeOptions).toHaveLength(3);
    expect(result.topThreeOptions[0].estimatedMonthlyCost).toBeLessThanOrEqual(
      result.topThreeOptions[1].estimatedMonthlyCost,
    );
    expect(result.topThreeOptions[1].estimatedMonthlyCost).toBeLessThanOrEqual(
      result.topThreeOptions[2].estimatedMonthlyCost,
    );
  });

  it('aggregates multiple workload lines into monthly and annual savings', () => {
    const summary = optimizeWorkload([
      makeLine({ id: 'l1' }),
      makeLine({
        id: 'l2',
        modelId: 'claude-opus-5-5',
        providerId: 'anthropic',
        requestsPerMonth: 50_000,
      }),
    ]);

    expect(summary.lines).toHaveLength(2);
    expect(summary.totalMonthlySavings).toBeCloseTo(
      summary.currentMonthlySpend - summary.optimisedMonthlySpend,
      1,
    );
    expect(summary.totalAnnualSavings).toBeCloseTo(summary.totalMonthlySavings * 12, 1);
  });
});
