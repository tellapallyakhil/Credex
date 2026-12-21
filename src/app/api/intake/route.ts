import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  isOffTopicIntakeInput,
  parsePlainEnglishWorkload,
  type IntakeParseResult,
} from '@/domains/intake';
import {
  checkDailySpendCap,
  checkIpRateLimit,
  ESTIMATED_INTAKE_CALL_COST_USD,
  MAX_INTAKE_INPUT_CHARS,
  recordLlmSpend,
} from '@/shared/guards';

const RequestBodySchema = z.object({
  description: z.string().trim().min(1).max(MAX_INTAKE_INPUT_CHARS),
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return request.headers.get('x-real-ip') ?? 'unknown';
}

export async function POST(request: Request): Promise<NextResponse<IntakeParseResult>> {
  const ip = getClientIp(request);
  const rateLimit = checkIpRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        status: 'fallback',
        reason: 'rate_limited',
        message:
          'Too many AI intake requests from your IP. Please wait a few minutes or use the manual form below.',
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        status: 'fallback',
        reason: 'error',
        message: 'Invalid request body. Please use the manual workload form.',
      },
      { status: 400 },
    );
  }

  const parsed = RequestBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        status: 'fallback',
        reason: 'error',
        message: `Please enter a description between 1 and ${MAX_INTAKE_INPUT_CHARS} characters.`,
      },
      { status: 400 },
    );
  }

  if (isOffTopicIntakeInput(parsed.data.description)) {
    return NextResponse.json(
      {
        status: 'fallback',
        reason: 'off_topic',
        message:
          'Only LLM API workload descriptions are supported (e.g. models, request volume, tasks). Off-topic requests are blocked.',
      },
      { status: 200 },
    );
  }

  const budget = checkDailySpendCap();
  if (!budget.allowed) {
    return NextResponse.json(
      {
        status: 'fallback',
        reason: 'budget_exhausted',
        message:
          'Daily AI intake budget ($5/day cap) has been reached. The manual calculator below works without AI.',
      },
      { status: 429 },
    );
  }

  if (process.env.LLM_API_KEY) {
    recordLlmSpend(ESTIMATED_INTAKE_CALL_COST_USD);
  }

  const result = await parsePlainEnglishWorkload(parsed.data.description);
  return NextResponse.json(result, { status: 200 });
}
