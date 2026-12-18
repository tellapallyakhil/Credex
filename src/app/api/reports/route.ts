import { NextResponse } from 'next/server';
import { z } from 'zod';
import { optimizeWorkload } from '@/domains/cost-engine';
import {
  QualityRequirementSchema,
  TaskTypeSchema,
} from '@/domains/intake/schema';
import { saveReport, sendReportEmail } from '@/domains/reporting';
import { checkIpRateLimit } from '@/shared/guards';

const WorkloadLineInputSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().max(80).optional(),
  providerId: z.string().min(1).max(40),
  modelId: z.string().min(1).max(80),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  avgInputTokens: z.number().int().min(1).max(2_000_000),
  avgOutputTokens: z.number().int().min(1).max(200_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

const SaveReportBodySchema = z.object({
  email: z.string().trim().email().max(120),
  companyName: z.string().trim().max(100).optional(),
  role: z.string().trim().max(80).optional(),
  monthlySpendBand: z.string().trim().max(40).optional(),
  lines: z.array(WorkloadLineInputSchema).min(1).max(10),
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return request.headers.get('x-real-ip') ?? 'unknown';
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkIpRateLimit(`lead:${ip}`, {
    maxRequests: 5,
    windowMs: 15 * 60 * 1000,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many report submissions from your IP. Please try again shortly.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = SaveReportBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please provide a valid email address and at least one workload line.' },
      { status: 400 },
    );
  }

  // Recompute deterministically on the server so clients cannot forge savings figures
  let summary;
  try {
    summary = optimizeWorkload(parsed.data.lines);
  } catch {
    return NextResponse.json(
      { error: 'One or more workload lines reference an unknown model.' },
      { status: 400 },
    );
  }

  const { report, storageBackend } = await saveReport({
    summary,
    lead: {
      email: parsed.data.email,
      companyName: parsed.data.companyName || undefined,
      role: parsed.data.role || undefined,
      monthlySpendBand: parsed.data.monthlySpendBand || undefined,
    },
  });

  const origin = new URL(request.url).origin;
  const reportUrl = `${origin}/report/${report.id}`;

  const emailResult = await sendReportEmail({
    toEmail: parsed.data.email,
    reportUrl,
    summary,
  });

  return NextResponse.json(
    {
      id: report.id,
      reportPath: `/report/${report.id}`,
      reportUrl,
      emailSent: emailResult.sent,
      storageBackend,
    },
    { status: 201 },
  );
}
