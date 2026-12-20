import { CostOptimizerClient } from '@/components/CostOptimizerClient';

const FAQ_ITEMS = [
  {
    q: 'Is my data stored?',
    a: 'Your workload inputs stay in your browser (localStorage) until you explicitly click Save & Share Report. Saved reports store your volumes and savings breakdown in Postgres—never your prompt text—and email/company details are stripped from public /report/[id] links.',
  },
  {
    q: 'How accurate is this?',
    a: '100% of cost math is deterministic TypeScript using published per-token, cache, and batch rates documented in PRICING_SOURCES.md and task-level quality tiers in MODEL_TIERS.md. AI is used only to parse plain-English descriptions into editable fields for your review.',
  },
  {
    q: 'Why don’t all the savings percentages just add up?',
    a: 'Because optimization levers interact. If we recommend downgrading from a flagship model to a mid-tier model, prompt caching and batch discounts are calculated on the new cheaper model—never the old one—so savings are never double-counted.',
  },
  {
    q: 'What happens if the AI extractor fails or hits its daily cap?',
    a: 'The tool immediately falls back to the manual workload form with a clear message. Every calculation, comparison table, and shareable report works 100% without AI.',
  },
  {
    q: 'When should I talk to Meterline?',
    a: 'If your audit shows under $50/month in savings, we say so honestly. If you are leaving $1,000+/month on the table, Meterline’s routing gateway and 20% committed-capacity discount can capture those savings via a drop-in API endpoint.',
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
        <header className="space-y-2">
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

        {/* Mocked Social Proof (labeled per assignment spec) */}
        <section
          aria-labelledby="social-proof-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="social-proof-heading" className="text-base font-semibold text-slate-900">
              What Engineering Teams Say
            </h2>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              Mocked Prototype Quotes
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <blockquote className="rounded-xl bg-slate-50 p-4 text-xs text-slate-700 space-y-2">
              <p>
                &ldquo;Cut our support-bot + nightly tagging bill from $4,200/mo to
                $1,150/mo in 10 minutes without touching prompt quality.&rdquo;
              </p>
              <footer className="font-semibold text-slate-900">
                — Priya N., VP Engineering (Series A)
              </footer>
            </blockquote>
            <blockquote className="rounded-xl bg-slate-50 p-4 text-xs text-slate-700 space-y-2">
              <p>
                &ldquo;Finally a calculator that doesn&apos;t double-count prompt caching on
                top of a model we&apos;re already replacing.&rdquo;
              </p>
              <footer className="font-semibold text-slate-900">
                — Daniel K., Staff Platform Engineer
              </footer>
            </blockquote>
            <blockquote className="rounded-xl bg-slate-50 p-4 text-xs text-slate-700 space-y-2">
              <p>
                &ldquo;Shared the public report link in our Monday cost review and got
                instant sign-off to switch.&rdquo;
              </p>
              <footer className="font-semibold text-slate-900">
                — Maya R., Co-founder at VerityOps
              </footer>
            </blockquote>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-heading" className="space-y-4">
          <h2 id="faq-heading" className="text-xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {FAQ_ITEMS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-1.5"
              >
                <h3 className="text-sm font-semibold text-slate-900">{item.q}</h3>
                <p className="text-xs leading-relaxed text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
