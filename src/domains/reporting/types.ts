import type { CostOptimizationSummary } from '@/domains/cost-engine';

export interface LeadCaptureInput {
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
}

export interface PublicReport {
  id: string;
  createdAt: string;
  summary: CostOptimizationSummary;
}

export interface StoredReport extends PublicReport {
  lead?: LeadCaptureInput;
}

export function stripLeadPii(report: StoredReport): PublicReport {
  return {
    id: report.id,
    createdAt: report.createdAt,
    summary: report.summary,
  };
}
