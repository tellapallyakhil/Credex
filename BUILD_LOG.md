# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 1
**Shipped today:** Initialized Next.js (App Router) + TypeScript + Tailwind repository, configured `.gitignore` (excluding the assignment brief PDF), defined domain-driven module boundaries (`workload`, `pricing`, `cost-engine`, `intake`, `reporting`, and `shared/guards`), wired Vitest with an initial PII-stripping unit test, and added GitHub Actions CI (`lint`, `typecheck`, `test`).
**Learned:** Separating the pure deterministic `cost-engine` and `pricing` domains from the `intake` AI boundary makes it straightforward to enforce zero AI usage in cost math and test levers in isolation.
**Stuck on:** Nothing blocking today; pricing catalog verification and LLM intake provider key selection are queued for Day 2.
**Tomorrow:** Populate verified pricing and quality tiers for 6+ providers (`PRICING_SOURCES.md` and `MODEL_TIERS.md`), implement the deterministic cost engine with anti-double-counting tests, and build the workload input UI.
