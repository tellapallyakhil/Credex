import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getPublicReportById } from '@/domains/reporting';

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReportById(id);

  if (!report) {
    return { title: 'Report Not Found | Meterline' };
  }

  const { summary } = report;
  const title = `Save ${formatUsd(summary.totalAnnualSavings)}/yr on LLM APIs | Meterline Audit`;
  const description = `Monthly LLM spend reduced from ${formatUsd(summary.currentMonthlySpend)} to ${formatUsd(summary.optimisedMonthlySpend)} across ${summary.lines.length} workload(s).`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

async function ReportContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getPublicReportById(id);

  if (!report) {
    notFound();
  }

  const { summary } = report;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
            Meterline • Public Cost Audit
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            LLM Optimization Report
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Report ID: {report.id} • Generated{' '}
            {new Date(report.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}{' '}
            • Personal &amp; company details stripped
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Audit Your Own Stack →
        </Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Current Monthly Spend
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {formatUsd(summary.currentMonthlySpend)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
            Optimised Monthly Spend
          </p>
          <p className="mt-1 text-3xl font-bold text-emerald-800">
            {formatUsd(summary.optimisedMonthlySpend)}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-300">
            Potential Annual Savings
          </p>
          <p className="mt-1 text-3xl font-bold">
            {formatUsd(summary.totalAnnualSavings)}
          </p>
          <p className="text-xs text-slate-300">
            ({formatUsd(summary.totalMonthlySavings)}/mo)
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Workload Breakdown ({summary.lines.length})
        </h2>
        {summary.lines.map((item) => (
          <div
            key={item.line.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-semibold text-slate-900">
                {item.line.label || item.line.id} •{' '}
                <span className="text-sm font-normal text-slate-600">
                  {item.line.requestsPerMonth.toLocaleString('en-US')} req/mo
                </span>
              </p>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                Save {formatUsd(item.monthlySavings)}/mo
              </span>
            </div>
            <p className="text-sm text-slate-700">
              {formatUsd(item.currentMonthlyCost)}/mo →{' '}
              <strong>{item.recommendedModel.displayName}</strong> (
              {formatUsd(item.optimisedMonthlyCost)}/mo)
            </p>
            <p className="text-sm text-slate-600">{item.reason}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export default function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl px-4 py-10 text-sm text-slate-500">
            Loading audit report...
          </div>
        }
      >
        <ReportContent params={params} />
      </Suspense>
    </main>
  );
}
