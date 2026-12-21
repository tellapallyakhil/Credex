import { describe, expect, it } from 'vitest';
import {
  isOffTopicIntakeInput,
  validateAndNormalizeIntakePayload,
} from './schema';

describe('intake schema validation', () => {
  it('validates structured LLM output and maps legacy model names to catalog models', () => {
    const payload = {
      lines: [
        {
          label: 'Support bot',
          modelId: 'gpt-4',
          requestsPerMonth: 40_000,
          avgInputTokens: 1800,
          avgOutputTokens: 350,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0.65,
          batchableShare: 0,
          inferredFields: ['avgInputTokens', 'avgOutputTokens'],
        },
      ],
    };

    const result = validateAndNormalizeIntakePayload(payload);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].line.modelId).toBe('gpt-6.3-astra');
    expect(result.lines[0].line.providerId).toBe('openai');
    expect(result.lines[0].inferredFields).toContain('modelId');
    expect(result.lines[0].inferredFields).toContain('avgInputTokens');
  });

  it('rejects empty lines array or negative/zero token counts', () => {
    const badPayload = {
      lines: [
        {
          modelId: 'claude-opus-5-5',
          requestsPerMonth: -100,
          avgInputTokens: 0,
          avgOutputTokens: 200,
          taskType: 'chat',
          qualityRequirement: 'must_stay_frontier',
          repeatedPrefixShare: 0.2,
          batchableShare: 0,
        },
      ],
    };

    const result = validateAndNormalizeIntakePayload(badPayload);
    expect(result.ok).toBe(false);
  });

  it('rejects out-of-range share percentages or unknown task types', () => {
    const badSharePayload = {
      lines: [
        {
          modelId: 'gemini-4-carbon',
          requestsPerMonth: 10_000,
          avgInputTokens: 1000,
          avgOutputTokens: 200,
          taskType: 'unknown_task',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 1.5,
          batchableShare: 0,
        },
      ],
    };

    const result = validateAndNormalizeIntakePayload(badSharePayload);
    expect(result.ok).toBe(false);
  });

  it('blocks off-topic code requests while allowing legitimate code-generation workloads', () => {
    expect(isOffTopicIntakeInput('give a code for reverse a string')).toBe(true);
    expect(
      isOffTopicIntakeInput('We run a code generation bot on GPT-4 with 50k requests/mo'),
    ).toBe(false);

    const rejected = validateAndNormalizeIntakePayload({ rejected: true, lines: [] });
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.rejected).toBe(true);
    }
  });
});
