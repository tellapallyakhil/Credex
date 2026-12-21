# Automated Tests

All automated tests run with **Vitest** (`npm test`).

## How to Run

```bash
npm test          # Run all tests once
npm run lint      # ESLint
npm run typecheck # next typegen && tsc --noEmit
```

## Test Inventory (13 Tests Across 4 Files)

### 1. `src/domains/cost-engine/engine.test.ts` (6 tests)
- **Baseline monthly cost:** Verifies exact per-1M token input/output math (`$8/1M` input, `$40/1M` output).
- **Zero double-counting:** Asserts that `modelDowngrade + promptCaching + batchPricing + routing + committedCapacity` equals `totalMonthlySavings` within rounding tolerance (`<= $0.05`).
- **Post-downgrade lever ordering:** Proves prompt caching and batch discounts are computed on the *downgraded* model rather than the original frontier model.
- **Frontier quality guardrail:** Proves non-frontier routing (`routing`) is disabled (`$0`) when `qualityRequirement === 'must_stay_frontier'`.
- **Top-3 model options:** Verifies `topThreeOptions` returns 3 eligible models sorted by ascending estimated monthly cost.
- **Multi-line aggregation:** Verifies multiple workload lines aggregate accurately into monthly and annual savings.

### 2. `src/domains/intake/schema.test.ts` (4 tests)
- **Valid extraction & legacy alias mapping:** Confirms valid JSON passes `validateAndNormalizeIntakePayload`, maps `"gpt-4"` to `gpt-6.3-astra`, and tags `modelId`/`providerId` as `inferredFields`.
- **Invalid counts rejection:** Confirms negative requests or zero token counts are rejected cleanly.
- **Out-of-range share & task rejection:** Confirms `repeatedPrefixShare > 1` and unknown `taskType` values fail schema validation.
- **Off-topic & prompt-injection guardrail:** Confirms `"give a code for reverse a string"` and `{ rejected: true, lines: [] }` are blocked while legitimate code-generation workload descriptions pass.

### 3. `src/domains/reporting/types.test.ts` (1 test)
- **PII stripping (`stripLeadPii`):** Verifies `email`, `companyName`, `role`, and `monthlySpendBand` are completely removed from `PublicReport` objects before rendering `/report/[id]`.

### 4. `src/shared/guards/guards.test.ts` (2 tests)
- **Per-IP rate limiter:** Verifies requests are allowed up to `maxRequests` and blocked once exceeded within the time window.
- **Hard `$5/day` spend cap:** Verifies `checkDailySpendCap` blocks further LLM calls once daily spend reaches `$5.00`.
