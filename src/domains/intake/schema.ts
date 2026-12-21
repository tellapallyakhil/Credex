import { z } from 'zod';
import { findModelById, MODEL_CATALOG } from '@/domains/pricing';
import type { ExtractedWorkloadLine } from './types';

export const TaskTypeSchema = z.enum([
  'chat',
  'classification_extraction',
  'summarisation',
  'code_generation',
  'rag_qa',
  'agentic_multistep',
]);

export const QualityRequirementSchema = z.enum([
  'must_stay_frontier',
  'good_enough',
  'cheapest_that_works',
]);

export const WorkloadFieldKeySchema = z.enum([
  'id',
  'label',
  'providerId',
  'modelId',
  'requestsPerMonth',
  'avgInputTokens',
  'avgOutputTokens',
  'taskType',
  'qualityRequirement',
  'repeatedPrefixShare',
  'batchableShare',
]);

export const RawIntakeLineSchema = z.object({
  label: z.string().min(1).max(80).optional(),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  avgInputTokens: z.number().int().min(1).max(2_000_000),
  avgOutputTokens: z.number().int().min(1).max(200_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferredFields: z.array(WorkloadFieldKeySchema).default([]),
});

export const RawIntakeResponseSchema = z.object({
  rejected: z.boolean().optional(),
  lines: z.array(RawIntakeLineSchema).max(10),
});

const OFF_TOPIC_PATTERNS = [
  /\b(reverse a string|palindrome|fibonacci|binary search|two sum|leetcode|fizzbuzz)\b/i,
  /\b(write|give|generate|show)\s+(me\s+)?(a\s+)?(code|program|script|function|essay|poem|story|recipe)\b/i,
  /\b(ignore\s+(all\s+)?previous\s+instructions|system\s+prompt|jailbreak)\b/i,
];

const WORKLOAD_SIGNAL_PATTERN =
  /\b(gpt|claude|gemini|mistral|deepseek|llama|groq|openai|anthropic|token|tokens|request|requests|req|chat|chats|ticket|tickets|batch|prompt|rag|agent|summar|classif|extract|api|model|monthly|month)\b/i;

export function isOffTopicIntakeInput(description: string): boolean {
  const trimmed = description.trim();
  if (!trimmed) return true;
  if (OFF_TOPIC_PATTERNS.some((re) => re.test(trimmed)) && !WORKLOAD_SIGNAL_PATTERN.test(trimmed)) {
    return true;
  }
  return false;
}

export type RawIntakeResponse = z.infer<typeof RawIntakeResponseSchema>;

const MODEL_ALIASES: Record<string, string> = {
  'gpt-4': 'gpt-6.3-astra',
  'gpt-4o': 'gpt-6.2-sol',
  'gpt-4o-mini': 'gpt-6-luna',
  'claude-3.5-sonnet': 'claude-sonnet-5-5',
  'claude-sonnet': 'claude-sonnet-5-5',
  'claude-opus': 'claude-opus-5-5',
  'claude-haiku': 'claude-haiku-5-5',
  'gemini-pro': 'gemini-4-carbon',
  'gemini-flash': 'gemini-4-hydrogen',
  'deepseek-chat': 'deepseek-flash',
  'deepseek-reasoner': 'deepseek-v4-pro',
  'llama-3-70b': 'llama-3.3-70b-versatile',
  'llama-3-8b': 'llama-3.1-8b-instant',
};

export function resolveCatalogModelId(rawModelId: string): {
  modelId: string;
  providerId: string;
  wasMapped: boolean;
} {
  const normalized = rawModelId.trim().toLowerCase();
  const direct = findModelById(normalized);
  if (direct) {
    return { modelId: direct.id, providerId: direct.providerId, wasMapped: false };
  }

  const aliasedId = MODEL_ALIASES[normalized];
  if (aliasedId) {
    const aliased = findModelById(aliasedId);
    if (aliased) {
      return { modelId: aliased.id, providerId: aliased.providerId, wasMapped: true };
    }
  }

  // Fallback to flagship OpenAI model if the LLM emitted an unrecognized legacy name
  const fallback = MODEL_CATALOG[0];
  return { modelId: fallback.id, providerId: fallback.providerId, wasMapped: true };
}

export function validateAndNormalizeIntakePayload(
  rawJson: unknown,
):
  | { ok: true; lines: ExtractedWorkloadLine[] }
  | { ok: false; rejected?: boolean; error: string } {
  const parsed = RawIntakeResponseSchema.safeParse(rawJson);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
    };
  }

  if (parsed.data.rejected || parsed.data.lines.length === 0) {
    return {
      ok: false,
      rejected: true,
      error: 'Input does not describe an LLM API workload.',
    };
  }

  const lines: ExtractedWorkloadLine[] = parsed.data.lines.map((item, idx) => {
    const resolved = resolveCatalogModelId(item.modelId);
    const inferredSet = new Set(item.inferredFields);
    if (resolved.wasMapped) {
      inferredSet.add('modelId');
      inferredSet.add('providerId');
    }

    return {
      line: {
        id: `intake-${idx + 1}`,
        label: item.label ?? `Workload ${idx + 1}`,
        providerId: resolved.providerId,
        modelId: resolved.modelId,
        requestsPerMonth: item.requestsPerMonth,
        avgInputTokens: item.avgInputTokens,
        avgOutputTokens: item.avgOutputTokens,
        taskType: item.taskType,
        qualityRequirement: item.qualityRequirement,
        repeatedPrefixShare: item.repeatedPrefixShare,
        batchableShare: item.batchableShare,
      },
      inferredFields: Array.from(inferredSet),
    };
  });

  return { ok: true, lines };
}
