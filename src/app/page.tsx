import { CostOptimizerClient } from '@/components/CostOptimizerClient';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
            Meterline • Free LLM Spend Audit
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Stop paying frontier prices for routine LLM calls
          </h1>
          <p className="max-w-2xl text-base text-slate-600">
            Audit your monthly API spend across 6 providers—deterministic savings from model
            downgrades, prompt caching, batch pricing, and routing. No login required.
          </p>
        </header>

        <CostOptimizerClient />
      </div>
    </main>
  );
}
