'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import {
  optimizeWorkload,
  type CostOptimizationSummary,
} from '@/domains/cost-engine';
import type { IntakeParseResult } from '@/domains/intake';
import { MODEL_CATALOG, type ProviderId } from '@/domains/pricing';
import {
  DEFAULT_WORKLOAD_LINES,
  loadWorkloadLines,
  saveWorkloadLines,
  type QualityRequirement,
  type TaskType,
  type WorkloadLine,
} from '@/domains/workload';

const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google (Gemini)',
  mistral: 'Mistral',
  deepseek: 'DeepSeek',
  hosted_open_weight: 'Groq (Open-Weight Llama)',
};

const TASK_LABELS: Record<TaskType, string> = {
  chat: 'Chat / Assistant',
  classification_extraction: 'Classification / Extraction',
  summarisation: 'Summarisation',
  code_generation: 'Code Generation',
  rag_qa: 'RAG / Q&A',
  agentic_multistep: 'Agentic / Multi-step',
};

const QUALITY_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: 'Must stay frontier',
  good_enough: 'Good enough is fine',
  cheapest_that_works: 'Cheapest that works',
};

const EXAMPLE_PROMPT =
  'We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.';

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

const emptySubscribe = () => () => {};

export function CostOptimizerClient() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!isClient) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
        Loading workload calculator...
      </div>
    );
  }

  return <CostOptimizerForm initialLines={loadWorkloadLines()} />;
}

function CostOptimizerForm({ initialLines }: { initialLines: WorkloadLine[] }) {
  const [lines, setLines] = useState<WorkloadLine[]>(initialLines);

  const [plainText, setPlainText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [intakeNotice, setIntakeNotice] = useState<{
    kind: 'info' | 'fallback';
    text: string;
  } | null>(null);
  const [inferredByLine, setInferredByLine] = useState<Record<string, Set<string>>>({});
  const [summary, setSummary] = useState<CostOptimizationSummary | null>(null);

  const [leadEmail, setLeadEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [leadRole, setLeadRole] = useState('');
  const [spendBand, setSpendBand] = useState('');
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedReport, setSavedReport] = useState<{
    reportUrl: string;
    reportPath: string;
    emailSent: boolean;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    saveWorkloadLines(lines);
  }, [lines]);

  const modelsByProvider = useMemo(() => {
    const grouped: Record<string, typeof MODEL_CATALOG> = {};
    for (const model of MODEL_CATALOG) {
      grouped[model.providerId] ??= [];
      grouped[model.providerId].push(model);
    }
    return grouped;
  }, []);

  async function handleExtract() {
    if (!plainText.trim()) return;
    setIsExtracting(true);
    setIntakeNotice(null);
    setSummary(null);

    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: plainText }),
      });
      const data = (await res.json()) as IntakeParseResult;

      if (data.status === 'ok') {
        const nextLines = data.lines.map((item) => item.line);
        const inferredMap: Record<string, Set<string>> = {};
        for (const item of data.lines) {
          inferredMap[item.line.id] = new Set(item.inferredFields);
        }
        setLines(nextLines);
        setInferredByLine(inferredMap);
        setIntakeNotice({
          kind: 'info',
          text: 'Extracted workload below. Review and adjust any fields marked "Inferred" before calculating savings.',
        });
      } else {
        setIntakeNotice({
          kind: 'fallback',
          text: data.message,
        });
      }
    } catch {
      setIntakeNotice({
        kind: 'fallback',
        text: 'Could not reach the AI intake service. Use the manual workload form below.',
      });
    } finally {
      setIsExtracting(false);
    }
  }

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    );
  }

  function addLine() {
    const nextIndex = lines.length + 1;
    setLines((prev) => [
      ...prev,
      {
        ...DEFAULT_WORKLOAD_LINES[0],
        id: `line-${Date.now()}`,
        label: `Workload ${nextIndex}`,
      },
    ]);
  }

  function removeLine(id: string) {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((l) => l.id !== id));
  }

  function handleCalculate() {
    setSavedReport(null);
    setSaveError(null);
    setSummary(optimizeWorkload(lines));
  }

  async function handleSaveReport(e: React.FormEvent) {
    e.preventDefault();
    if (!leadEmail.trim()) return;
    setIsSavingReport(true);
    setSaveError(null);

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: leadEmail,
          companyName: companyName || undefined,
          role: leadRole || undefined,
          monthlySpendBand: spendBand || undefined,
          lines,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        reportUrl?: string;
        reportPath?: string;
        emailSent?: boolean;
      };

      if (!res.ok || !data.reportUrl || !data.reportPath) {
        setSaveError(data.error ?? 'Could not save report. Please try again.');
        return;
      }

      setSavedReport({
        reportUrl: data.reportUrl,
        reportPath: data.reportPath,
        emailSent: Boolean(data.emailSent),
      });
    } catch {
      setSaveError('Network error while saving report. Please try again.');
    } finally {
      setIsSavingReport(false);
    }
  }

  const totalLevers = useMemo(() => {
    if (!summary) return null;
    return summary.lines.reduce(
      (acc, l) => ({
        modelDowngrade: acc.modelDowngrade + l.leverSavings.modelDowngrade,
        promptCaching: acc.promptCaching + l.leverSavings.promptCaching,
        batchPricing: acc.batchPricing + l.leverSavings.batchPricing,
        routing: acc.routing + l.leverSavings.routing,
        committedCapacity: acc.committedCapacity + l.leverSavings.committedCapacity,
      }),
      {
        modelDowngrade: 0,
        promptCaching: 0,
        batchPricing: 0,
        routing: 0,
        committedCapacity: 0,
      },
    );
  }, [summary]);

  return (
    <div className="space-y-8">
      {/* 1. Plain-English Intake */}
      <section
        aria-labelledby="intake-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="intake-heading" className="text-lg font-semibold text-slate-900">
              Describe your LLM workload in plain English
            </h2>
            <p className="text-sm text-slate-600">
              Optional AI intake — extracts structured lines for you to review. Deterministic math
              runs separately.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPlainText(EXAMPLE_PROMPT)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Try example
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <label htmlFor="plain-english-input" className="sr-only">
            Plain-English workload description
          </label>
          <textarea
            id="plain-english-input"
            rows={3}
            maxLength={1500}
            value={plainText}
            onChange={(e) => setPlainText(e.target.value)}
            placeholder={EXAMPLE_PROMPT}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              {plainText.length}/1500 characters
            </span>
            <button
              type="button"
              onClick={handleExtract}
              disabled={isExtracting || !plainText.trim()}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExtracting ? 'Extracting...' : 'Extract Workload'}
            </button>
          </div>
        </div>

        {intakeNotice && (
          <div
            role="status"
            className={`mt-4 rounded-xl border p-3 text-sm ${
              intakeNotice.kind === 'info'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            {intakeNotice.text}
          </div>
        )}
      </section>

      {/* 2. Manual Workload Editor */}
      <section aria-labelledby="workload-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="workload-heading" className="text-lg font-semibold text-slate-900">
              Workload Lines
            </h2>
            <p className="text-sm text-slate-600">
              Saved automatically in your browser. Add each distinct prompt or job.
            </p>
          </div>
          <button
            type="button"
            onClick={addLine}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            + Add workload line
          </button>
        </div>

        {lines.map((line, index) => {
          const inferred = inferredByLine[line.id] ?? new Set<string>();
          const providerModels = modelsByProvider[line.providerId] ?? MODEL_CATALOG;

          const InferredTag = ({ field }: { field: keyof WorkloadLine }) =>
            inferred.has(field) ? (
              <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                Inferred
              </span>
            ) : null;

          return (
            <div
              key={line.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex-1">
                  <label
                    htmlFor={`label-${line.id}`}
                    className="block text-xs font-medium text-slate-600"
                  >
                    Workload #{index + 1} Name
                  </label>
                  <input
                    id={`label-${line.id}`}
                    type="text"
                    value={line.label ?? ''}
                    onChange={(e) => updateLine(line.id, { label: e.target.value })}
                    className="mt-1 w-full max-w-sm rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-900"
                  />
                </div>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    className="text-xs font-medium text-rose-700 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label
                    htmlFor={`provider-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Current Provider
                    <InferredTag field="providerId" />
                  </label>
                  <select
                    id={`provider-${line.id}`}
                    value={line.providerId}
                    onChange={(e) => {
                      const nextProvider = e.target.value;
                      const firstModel = modelsByProvider[nextProvider]?.[0];
                      updateLine(line.id, {
                        providerId: nextProvider,
                        modelId: firstModel?.id ?? line.modelId,
                      });
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {Object.entries(PROVIDER_LABELS).map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`model-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Current Model
                    <InferredTag field="modelId" />
                  </label>
                  <select
                    id={`model-${line.id}`}
                    value={line.modelId}
                    onChange={(e) => updateLine(line.id, { modelId: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {providerModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.displayName} (${m.inputPer1M}/${m.outputPer1M} per 1M)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`requests-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Requests / Month
                    <InferredTag field="requestsPerMonth" />
                  </label>
                  <input
                    id={`requests-${line.id}`}
                    type="number"
                    min={1}
                    value={line.requestsPerMonth}
                    onChange={(e) =>
                      updateLine(line.id, {
                        requestsPerMonth: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`in-tok-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Avg Input Tokens / Req
                    <InferredTag field="avgInputTokens" />
                  </label>
                  <input
                    id={`in-tok-${line.id}`}
                    type="number"
                    min={1}
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(line.id, {
                        avgInputTokens: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`out-tok-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Avg Output Tokens / Req
                    <InferredTag field="avgOutputTokens" />
                  </label>
                  <input
                    id={`out-tok-${line.id}`}
                    type="number"
                    min={1}
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(line.id, {
                        avgOutputTokens: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`task-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Task Type
                    <InferredTag field="taskType" />
                  </label>
                  <select
                    id={`task-${line.id}`}
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(line.id, { taskType: e.target.value as TaskType })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {Object.entries(TASK_LABELS).map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`quality-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Quality Requirement
                    <InferredTag field="qualityRequirement" />
                  </label>
                  <select
                    id={`quality-${line.id}`}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(line.id, {
                        qualityRequirement: e.target.value as QualityRequirement,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {Object.entries(QUALITY_LABELS).map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`prefix-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Repeated Prefix ({Math.round(line.repeatedPrefixShare * 100)}%)
                    <InferredTag field="repeatedPrefixShare" />
                  </label>
                  <input
                    id={`prefix-${line.id}`}
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateLine(line.id, {
                        repeatedPrefixShare: Number(e.target.value) / 100,
                      })
                    }
                    className="mt-3 w-full accent-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`batch-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Batchable 24h ({Math.round(line.batchableShare * 100)}%)
                    <InferredTag field="batchableShare" />
                  </label>
                  <input
                    id={`batch-${line.id}`}
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(line.batchableShare * 100)}
                    onChange={(e) =>
                      updateLine(line.id, {
                        batchableShare: Number(e.target.value) / 100,
                      })
                    }
                    className="mt-3 w-full accent-emerald-600"
                  />
                </div>
              </div>
            </div>
          );
        })}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleCalculate}
            className="rounded-xl bg-emerald-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            Calculate Deterministic Savings
          </button>
        </div>
      </section>

      {/* 3. Results Section */}
      {summary && totalLevers && (
        <section
          aria-labelledby="results-heading"
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 id="results-heading" className="text-xl font-bold text-slate-900">
            Cost Optimization Breakdown
          </h2>

          {/* Headline numbers */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Current Monthly Spend
              </p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {formatUsd(summary.currentMonthlySpend)}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
                Optimised Monthly Spend
              </p>
              <p className="mt-1 text-3xl font-bold text-emerald-800">
                {formatUsd(summary.optimisedMonthlySpend)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-900 p-4 text-white">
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
          </div>

          {/* Honest threshold messaging */}
          {summary.totalMonthlySavings >= 1000 && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
              <p className="text-sm font-semibold text-emerald-950">
                High-Savings Opportunity ({formatUsd(summary.totalMonthlySavings)}/mo)
              </p>
              <p className="mt-1 text-sm text-emerald-900">
                Meterline&apos;s routing gateway and 20% committed-capacity discount can lock in
                these savings automatically without rewriting your prompts.
              </p>
            </div>
          )}

          {summary.totalMonthlySavings < 50 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Your setup is already lean
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Potential savings are under $50/month, so we won&apos;t invent artificial cuts.
                (Price-drop email alerts coming in Day 4.)
              </p>
            </div>
          )}

          {/* Lever contribution chart */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Savings by Optimization Lever (Applied Sequentially — Zero Double-Counting)
            </h3>
            <div className="mt-3 space-y-2.5">
              {(
                [
                  ['Model Downgrade', totalLevers.modelDowngrade, 'bg-emerald-600'],
                  ['Prompt Caching', totalLevers.promptCaching, 'bg-teal-600'],
                  ['Batch Pricing', totalLevers.batchPricing, 'bg-cyan-600'],
                  ['Smart Routing (30% split)', totalLevers.routing, 'bg-sky-600'],
                  ['Meterline 20% Committed', totalLevers.committedCapacity, 'bg-slate-800'],
                ] as const
              ).map(([label, value, color]) => {
                const pct =
                  summary.totalMonthlySavings > 0
                    ? Math.round((value / summary.totalMonthlySavings) * 100)
                    : 0;
                return (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <span>{label}</span>
                      <span>
                        {formatUsd(value)}/mo ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full ${color}`}
                        style={{ width: `${Math.min(100, Math.max(pct, value > 0 ? 2 : 0))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Per-line breakdown */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Per-Workload Breakdown</h3>
            {summary.lines.map((item) => (
              <div
                key={item.line.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-slate-900">
                    {item.line.label || item.line.id}:{' '}
                    <span className="text-slate-600">
                      {formatUsd(item.currentMonthlyCost)}/mo
                    </span>{' '}
                    →{' '}
                    <span className="text-emerald-700">
                      {item.recommendedModel.displayName} (
                      {formatUsd(item.optimisedMonthlyCost)}/mo)
                    </span>
                  </p>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    Save {formatUsd(item.monthlySavings)}/mo
                  </span>
                </div>
                <p className="text-sm text-slate-600">{item.reason}</p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-1.5 pr-4 font-medium">Top Eligible Model</th>
                        <th className="py-1.5 pr-4 font-medium">Base Monthly Cost</th>
                        <th className="py-1.5 font-medium">Quality & Trade-off</th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.topThreeOptions.map((opt) => (
                        <tr key={opt.model.id} className="border-b border-slate-100">
                          <td className="py-1.5 pr-4 font-medium text-slate-900">
                            {opt.model.displayName}
                          </td>
                          <td className="py-1.5 pr-4 text-slate-700">
                            {formatUsd(opt.estimatedMonthlyCost)}/mo
                          </td>
                          <td className="py-1.5 text-slate-600">{opt.tradeOff}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {/* 4. Save & Share Report (Lead Capture after results) */}
          <div className="rounded-xl border border-emerald-200 bg-slate-50 p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {summary.totalMonthlySavings < 50
                  ? 'Tell me when prices drop for my stack'
                  : 'Save & share your report'}
              </h3>
              <p className="text-sm text-slate-600">
                Get a permanent public link (your email &amp; company are stripped from the
                shared URL) and an emailed copy.
                {summary.totalMonthlySavings >= 1000 &&
                  ' High-savings teams also get priority onboarding with Meterline.'}
              </p>
            </div>

            {savedReport ? (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 space-y-2">
                <p className="text-sm font-semibold text-emerald-950">
                  Report saved!{' '}
                  {savedReport.emailSent
                    ? 'We also emailed you the link.'
                    : 'Shareable link is ready below.'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={savedReport.reportPath}
                    className="text-sm font-medium text-emerald-800 underline break-all"
                  >
                    {savedReport.reportUrl}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(savedReport.reportUrl);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    className="rounded-lg border border-emerald-700 bg-white px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    {copiedLink ? 'Copied!' : 'Copy link'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveReport} className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lead-email"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Work Email *
                  </label>
                  <input
                    id="lead-email"
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lead-company"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Company (optional)
                  </label>
                  <input
                    id="lead-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme AI"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lead-role"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Role (optional)
                  </label>
                  <input
                    id="lead-role"
                    type="text"
                    value={leadRole}
                    onChange={(e) => setLeadRole(e.target.value)}
                    placeholder="CTO / Staff Engineer"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lead-spend"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Monthly LLM Spend Band (optional)
                  </label>
                  <select
                    id="lead-spend"
                    value={spendBand}
                    onChange={(e) => setSpendBand(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="">Select band...</option>
                    <option value="<$500">Under $500/mo</option>
                    <option value="$500-$2k">$500 – $2,000/mo</option>
                    <option value="$2k-$10k">$2,000 – $10,000/mo</option>
                    <option value="$10k+">$10,000+/mo</option>
                  </select>
                </div>

                {saveError && (
                  <p className="sm:col-span-2 text-xs font-medium text-rose-700">
                    {saveError}
                  </p>
                )}

                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingReport || !leadEmail.trim()}
                    className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {isSavingReport
                      ? 'Saving...'
                      : summary.totalMonthlySavings >= 1000
                        ? 'Save Report & Book Meterline Call'
                        : 'Save & Email Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
