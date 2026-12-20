import { ImageResponse } from 'next/og';
import { getPublicReportById } from '@/domains/reporting';

export const alt = 'Meterline LLM Cost Optimization Savings Card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getPublicReportById(id);

  const annualSavings = report
    ? formatUsd(report.summary.totalAnnualSavings)
    : '$0';
  const currentMonthly = report
    ? formatUsd(report.summary.currentMonthlySpend)
    : '$0';
  const optimisedMonthly = report
    ? formatUsd(report.summary.optimisedMonthlySpend)
    : '$0';
  const lineCount = report ? report.summary.lines.length : 0;

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '64px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#34d399', letterSpacing: 2 }}>
            METERLINE • LLM COST AUDIT
          </div>
          <div style={{ display: 'flex', fontSize: 22, color: '#94a3b8' }}>
            {`${lineCount} Workload${lineCount === 1 ? '' : 's'} Analysed`}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ fontSize: 30, color: '#cbd5e1' }}>
            Potential Annual Savings
          </div>
          <div style={{ display: 'flex', fontSize: 108, fontWeight: 800, color: '#10b981', lineHeight: 1 }}>
            {`${annualSavings}/yr`}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '48px',
            borderTop: '2px solid #1e293b',
            paddingTop: '32px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 22, color: '#94a3b8' }}>Current Monthly</span>
            <span style={{ fontSize: 40, fontWeight: 700 }}>{`${currentMonthly}/mo`}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 22, color: '#94a3b8' }}>Optimised Monthly</span>
            <span style={{ fontSize: 40, fontWeight: 700, color: '#34d399' }}>
              {`${optimisedMonthly}/mo`}
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
