# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 1
**Shipped today:** Initialized Next.js (App Router) + TypeScript + Tailwind repository, configured `.gitignore` (excluding the assignment brief PDF), defined domain-driven module boundaries (`workload`, `pricing`, `cost-engine`, `intake`, `reporting`, and `shared/guards`), wired Vitest with an initial PII-stripping unit test, and added GitHub Actions CI (`lint`, `typecheck`, `test`).
**Learned:** Separating the pure deterministic `cost-engine` and `pricing` domains from the `intake` AI boundary makes it straightforward to enforce zero AI usage in cost math and test levers in isolation.
**Stuck on:** Nothing blocking today; pricing catalog verification and LLM intake provider key selection are queued for Day 2.
**Tomorrow:** Populate verified pricing and quality tiers for 6+ providers (`PRICING_SOURCES.md` and `MODEL_TIERS.md`), implement the deterministic cost engine with anti-double-counting tests, and build the workload input UI.

## Day 2 — 2026-12-16
**Hours worked:** 2
**Shipped today:** Diagnosed and fixed the Day 1 GitHub Actions `typecheck` failure (`next typegen && tsc --noEmit` so `LayoutProps` is generated on fresh CI runners), populated verified pricing and task-level quality tiers for 18 models across 6 providers (`PRICING_SOURCES.md`, `MODEL_TIERS.md`, `src/domains/pricing/catalog.ts`), and implemented the deterministic cost engine (`src/domains/cost-engine/engine.ts`) with 6 unit tests verifying baseline math, non-double-counting lever ordering, frontier routing guards, and multi-line aggregation.
**Learned:** Next.js 16's `LayoutProps` global type lives in `.next/`, which is gitignored, so CI must run `next typegen` before `tsc --noEmit`.
**Stuck on:** Nothing blocking; ready to build the workload UI and plain-English intake endpoint next.
**Tomorrow:** Build the manual workload input form with `localStorage` persistence, implement the rate-limited and $5/day-capped `/api/intake` route with Zod schema validation + fallback, and add `PROMPTS.md`.

## Day 3 — 2026-12-17
**Hours worked:** 2.5
**Shipped today:** Built the abuse-protected `/api/intake` endpoint (`checkIpRateLimit`, `MAX_INTAKE_INPUT_CHARS=1500`, and `$5/day` `checkDailySpendCap`), implemented the `intake` LLM parser with Zod validation, legacy model alias mapping, 8s timeout, and automatic manual-form fallback (`src/domains/intake/`), added 3 schema validation unit tests, documented prompts in `PROMPTS.md`, and shipped the interactive workload & results UI (`src/components/CostOptimizerClient.tsx`) with `localStorage` persistence, "Inferred" field badges, lever contribution bars, and top-3 model comparisons.
**Learned:** Separating `resolveCatalogModelId` from raw Zod validation prevents users typing `"GPT-4"` from hitting a validation error while still flagging the mapped model as inferred for user review.
**Stuck on:** Nothing blocking; database persistence for lead capture, transactional email, and dynamic OG shareable URLs are queued for Day 4.
**Tomorrow:** Wire Postgres persistence for reports & leads, add Resend transactional email delivery, and build `/report/[id]` with PII stripping and dynamic `opengraph-image.tsx`.

## Day 4 — 2026-12-18
**Hours worked:** 2.5
**Shipped today:** Added Postgres report & lead persistence (`src/domains/reporting/repository.ts` using `pg` with auto-created `meterline_reports` table and in-memory fallback when `DATABASE_URL` is unset), Resend transactional email dispatch (`src/domains/reporting/email.ts`), rate-limited `POST /api/reports` with server-side deterministic recomputation, the PII-stripped public `/report/[id]` page (`src/app/report/[id]/page.tsx`), dynamic Open Graph card generation (`src/app/report/[id]/opengraph-image.tsx`), and the post-results "Save & Share Your Report" lead capture form in `CostOptimizerClient.tsx`.
**Learned:** Recomputing `optimizeWorkload(lines)` on the server inside `POST /api/reports` prevents clients from forging savings numbers in shareable public URLs.
**Stuck on:** Nothing blocking; ready to write `ARCHITECTURE.md`, `TESTS.md`, and the entrepreneurial docs (`GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`) on Day 5, plus deploy to Vercel.
**Tomorrow:** Deploy to Vercel with Supabase Postgres + Resend + LLM env vars, run Lighthouse mobile audit, and complete `ARCHITECTURE.md`, `TESTS.md`, and entrepreneurial markdown deliverables.

## Day 5 — 2026-12-19
**Hours worked:** 0
**Shipped today:** Took a rest day away from the project.
**Learned:** N/A
**Stuck on:** N/A
**Tomorrow:** Complete all remaining engineering & entrepreneurial documentation, add guard unit tests, polish the landing page FAQ/social proof, and prepare for final deployment and testing.

## Day 6 — 2026-12-20
**Hours worked:** 3
**Shipped today:** Added `src/shared/guards/guards.test.ts` (2 tests for IP rate limiting and the `$5/day` LLM spend cap, bringing the suite to 12 passing tests), wired the 5-question FAQ and labeled mocked social-proof block onto `src/app/page.tsx`, and wrote all remaining required root deliverables: `ARCHITECTURE.md`, `TESTS.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`, and the `CUSTOMER_CONVERSATIONS.md` template.
**Learned:** Auditing every deliverable against the automated checklist early surfaced that `TESTS.md` and the entrepreneurial files carry 40% of the rubric weight combined.
**Stuck on:** Need to complete the 3 real 10–15 minute customer interviews in `CUSTOMER_CONVERSATIONS.md`, deploy to Vercel with live env vars, and record the demo video + Lighthouse mobile audit tomorrow.
**Tomorrow:** Run live end-to-end testing on Vercel (Supabase + Resend + LLM intake + `/report/[id]` OG preview), run Lighthouse mobile audit, fill `CUSTOMER_CONVERSATIONS.md`, and capture 3+ screenshots + demo video.
