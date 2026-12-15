import { describe, expect, it } from 'vitest';
import { stripLeadPii, type StoredReport } from './types';

describe('stripLeadPii', () => {
  it('removes lead email and company metadata from public reports', () => {
    const stored: StoredReport = {
      id: 'rep_123',
      createdAt: '2026-12-15T18:00:00.000Z',
      summary: {
        currentMonthlySpend: 1200,
        optimisedMonthlySpend: 420,
        totalMonthlySavings: 780,
        totalAnnualSavings: 9360,
        lines: [],
      },
      lead: {
        email: 'founder@example.com',
        companyName: 'Acme AI',
        role: 'CTO',
        monthlySpendBand: '$1k-$5k',
      },
    };

    const publicReport = stripLeadPii(stored);

    expect(publicReport).not.toHaveProperty('lead');
    expect(publicReport.id).toBe('rep_123');
    expect(publicReport.summary.totalAnnualSavings).toBe(9360);
  });
});
