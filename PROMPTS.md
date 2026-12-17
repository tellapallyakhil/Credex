# LLM Prompts & Output Schema

AI is used **only** in the `intake` domain (`src/domains/intake/`) to convert a user's plain-English workload description into structured `WorkloadLine` records for review. All cost calculations and recommendations are 100% deterministic TypeScript.

## System Prompt (`src/domains/intake/prompt.ts`)

```text
You are a structured workload extractor for an LLM API cost calculator.
Convert the user's plain-English description into a JSON object matching this exact shape:
{
  "lines": [
    {
      "label": "short workload name",
      "modelId": "one of: gpt-6.3-astra, gpt-6.2-sol, gpt-6-luna, claude-opus-5-5, claude-sonnet-5-5, claude-haiku-5-5, gemini-4-carbon, gemini-4-hydrogen, gemini-3.8-flash, mistral-medium-3.5, mistral-large-3, mistral-small-4, deepseek-v4-pro, deepseek-flash, deepseek-flash-offpeak, llama-3.3-70b-versatile, llama-4-scout-17b, llama-3.1-8b-instant",
      "requestsPerMonth": integer >= 1,
      "avgInputTokens": integer >= 1,
      "avgOutputTokens": integer >= 1,
      "taskType": "chat | classification_extraction | summarisation | code_generation | rag_qa | agentic_multistep",
      "qualityRequirement": "must_stay_frontier | good_enough | cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 1,
      "batchableShare": number between 0 and 1,
      "inferredFields": ["list of field names you estimated because the user did not state them explicitly"]
    }
  ]
}
```

Rules included in the system prompt:
- Return ONLY valid JSON (no markdown fences or commentary).
- Split distinct jobs (e.g., support bot + nightly ticket tagging) into separate objects in `lines`.
- Map legacy/generic model names (e.g., `GPT-4`, `Claude Sonnet`) to the closest catalog model ID and mark `modelId` in `inferredFields`.
- Estimate realistic token defaults when omitted and mark `avgInputTokens` / `avgOutputTokens` in `inferredFields`.
- Infer `repeatedPrefixShare` (0.6–0.8) for "long system prompt" / "shared context" and `batchableShare` (0.9–1.0) for "nightly" / "offline" / "batch".

## Zod Output Schema (`src/domains/intake/schema.ts`)

- `RawIntakeLineSchema`: validates `modelId` (non-empty string), `requestsPerMonth` (int `1..1,000,000,000`), `avgInputTokens` (int `1..2,000,000`), `avgOutputTokens` (int `1..200,000`), `taskType` (6-value enum), `qualityRequirement` (3-value enum), `repeatedPrefixShare` (`0..1`), `batchableShare` (`0..1`), and `inferredFields`.
- `RawIntakeResponseSchema`: requires `lines` array with `1..10` items.

## Why It's Written This Way & What Failed Earlier

1. **Legacy Model Aliases:** Early tests showed users naturally type `"GPT-4"` or `"Claude 3.5 Sonnet"` instead of exact catalog IDs. Rather than rejecting those with a hard schema error, `resolveCatalogModelId()` maps common aliases to current catalog IDs and tags `modelId` and `providerId` as `inferredFields` so the user sees and confirms the mapping.
2. **Explicit `inferredFields` Array:** Asking the model to self-report which numbers were guessed lets the UI highlight estimated token counts before any cost is calculated.
3. **Strict `response_format: { type: 'json_object' }` + 8s `AbortController`:** Prevents markdown-wrapped JSON from breaking `JSON.parse` and guarantees the UI falls back to the manual form within 8 seconds on slow/stalled upstream calls.
