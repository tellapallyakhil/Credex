# Architecture

## System Diagram

```mermaid
flowchart TD
    U[Visitor Browser] -->|Manual edits / reload| LS[(localStorage)]
    U -->|Plain English| API_IN[POST /api/intake]
    API_IN --> G1[IP Rate Limiter + $5/day Spend Cap]
    G1 -->|Within budget| LLM[OpenAI-Compatible LLM]
    G1 -->|Capped / Rate-limited| FB[Manual Form Fallback]
    LLM -->|JSON| ZOD[Zod Schema + Alias Resolver]
    ZOD -->|Valid| REV[Review UI with Inferred Badges]
    ZOD -->|Invalid / Timeout| FB
    REV --> CE[Pure Deterministic Cost Engine]
    CAT[6-Provider Pricing & Tier Catalog] --> CE
    CE --> RES[Results Breakdown & Lever Chart]
    RES -->|Save & Share| API_REP[POST /api/reports]
    API_REP -->|Server Recompute| CE
    API_REP --> DB[(Postgres: meterline_reports)]
    API_REP --> EMAIL[Resend Transactional Email]
    DB -->|stripLeadPii| PUB[GET /report/id + next/og PNG Card]
```

## Data Flow: Plain-English Input to Final Report

1. **Intake (`src/domains/intake/`):** The visitor optionally enters a plain-English workload description (max 1,500 chars). `POST /api/intake` checks the per-IP rate limit and `$5/day` spend cap, then calls the LLM with an 8-second `AbortController` timeout.
2. **Validation & Review (`src/domains/workload/`):** The raw JSON is parsed and validated against `RawIntakeResponseSchema` (Zod). Legacy model names (e.g., `"GPT-4"`) are mapped to current catalog IDs and tagged in `inferredFields`. Any failure triggers a clean fallback to the manual form. Extracted lines are persisted in `localStorage` and reviewed by the user **before** any math runs.
3. **Deterministic Cost Engine (`src/domains/cost-engine/` + `src/domains/pricing/`):** Pure TypeScript calculates current spend and applies five levers sequentially (`modelDowngrade` → `promptCaching` → `batchPricing` → `routing` → `committedCapacity`) so savings are never double-counted.
4. **Lead Capture & Shareable Report (`src/domains/reporting/`):** After viewing results, the user may enter their email (and optional company/role/spend band). `POST /api/reports` **recomputes** the cost summary server-side from the submitted workload lines, saves it to Postgres, dispatches an email via Resend, and returns `/report/[id]`.
5. **Public Share & OG Card (`src/app/report/[id]/`):** `getPublicReportById` runs `stripLeadPii` so email and company name are never exposed publicly. `opengraph-image.tsx` renders a dynamic `1200×630` PNG card via `next/og`.

## Why This Stack

- **Next.js 16 (App Router) + TypeScript:** A **Domain-Driven Modular Monolith** keeps Zod schemas, pure cost-engine math, API route handlers, and React UI in one type-safe codebase without microservice/CORS overhead, while giving us SSR metadata and `next/og` image generation out of the box.
- **Tailwind CSS:** Full layout and contrast control without prebuilt dashboard templates, making mobile Lighthouse Performance ≥ 85 and Accessibility ≥ 90 straightforward.
- **Postgres (`pg`) + Resend:** Standard SQL (`DATABASE_URL`) works on Supabase, Neon, or any Postgres host, with an in-memory fallback for zero-config local development.
- **Vitest:** Sub-second unit tests for pure domain logic (`cost-engine`, `intake` schema, `reporting`, `guards`).

## Bounding LLM Cost and Latency

- **Only one AI call in the entire app:** Cost math and model recommendations are 100% deterministic.
- **Hard `$5/day` spend cap:** `checkDailySpendCap()` in `src/shared/guards/spend-cap.ts` tracks estimated spend per UTC day and switches `/api/intake` to manual fallback once `$5.00` is reached.
- **Per-IP rate limiting & input cap:** `10` requests per `15` minutes per IP on `/api/intake`, `5` requests per `15` minutes on `/api/reports`, and `1,500`-character max input length.
- **Latency bound:** `8,000ms` `AbortController` timeout on upstream LLM requests with immediate fallback to the manual form.

## Scaling to 10,000 Reports / Day

1. **Distributed Guards:** Move `rate-limit.ts` and `spend-cap.ts` from in-memory `Map`s to **Upstash Redis** (atomic `INCR` + `EXPIRE`) so limits hold across all serverless instances.
2. **Database Pooling & Read Replicas:** Route `pg` through PgBouncer / Supabase Transaction Pooler and add a Redis/CDN cache in front of immutable `/report/[id]` reads.
3. **Async Email & OG Caching:** Offload Resend calls to a background queue (e.g., Upstash QStash / Inngest) and cache generated `opengraph-image` PNGs at the edge (`Cache-Control: public, max-age=86400, immutable`) since saved report figures are immutable.
