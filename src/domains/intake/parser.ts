import { buildIntakeUserPrompt, INTAKE_SYSTEM_PROMPT } from './prompt';
import {
  isOffTopicIntakeInput,
  validateAndNormalizeIntakePayload,
} from './schema';
import type { IntakeParseResult } from './types';

const DEFAULT_TIMEOUT_MS = 25000;

export async function parsePlainEnglishWorkload(
  description: string,
  options: { timeoutMs?: number } = {},
): Promise<IntakeParseResult> {
  if (isOffTopicIntakeInput(description)) {
    return {
      status: 'fallback',
      reason: 'off_topic',
      message:
        'Only LLM API workload descriptions are supported (e.g. models, request volume, tasks). Off-topic requests are blocked.',
    };
  }

  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    return {
      status: 'fallback',
      reason: 'disabled',
      message:
        'AI intake is not configured on this server. Fill in your workload manually below.',
    };
  }

  const baseUrl =
    process.env.LLM_BASE_URL ?? 'https://api.openai.com/v1/chat/completions';
  const model = process.env.LLM_MODEL ?? 'gpt-4o-mini';
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  );

  try {
    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: INTAKE_SYSTEM_PROMPT },
          { role: 'user', content: buildIntakeUserPrompt(description) },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        status: 'fallback',
        reason: 'error',
        message:
          'The AI parser returned an error. Switched to the manual workload form.',
      };
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) {
      return {
        status: 'fallback',
        reason: 'invalid_schema',
        message:
          'The AI parser returned an empty response. Please enter your workload manually.',
      };
    }

    let parsedJson: unknown;
    try {
      const cleaned = rawContent
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim();
      parsedJson = JSON.parse(cleaned);
    } catch {
      return {
        status: 'fallback',
        reason: 'invalid_schema',
        message:
          'The AI parser returned malformed JSON. Switched to the manual workload form.',
      };
    }

    const validated = validateAndNormalizeIntakePayload(parsedJson);
    if (!validated.ok) {
      return {
        status: 'fallback',
        reason: validated.rejected ? 'off_topic' : 'invalid_schema',
        message: validated.rejected
          ? 'Only LLM API workload descriptions are supported. Please describe your models and monthly volume, or use the manual form below.'
          : 'Extracted workload failed schema validation. Please fill in the manual form below.',
      };
    }

    return {
      status: 'ok',
      lines: validated.lines,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      status: 'fallback',
      reason: isAbort ? 'timeout' : 'error',
      message: isAbort
        ? 'AI extraction timed out. Switched to the manual workload form.'
        : 'Could not reach the AI parser. Please use the manual workload form.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
