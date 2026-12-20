<div align="center">

<!-- Animated Wave Header -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,50:065f46,100:10b981&height=200&section=header&text=Meterline%20LLM%20Cost%20Optimizer&fontSize=40&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Deterministic%20API%20Spend%20Analysis%20%E2%80%A2%20AI%20Workload%20Intake&descAlignY=60&descSize=16" width="100%" alt="Meterline LLM Cost Optimizer Header" />

<!-- Animated Typing Tagline -->
<a href="https://github.com/tellapallyakhil/Credex">
  <img src="https://readme-typing-svg.demolab.com?font=Inter&weight=600&size=18&duration=2800&pause=900&color=10B981&center=true&vCenter=true&width=720&lines=Paste+your+LLM+workload+in+plain+English.;Audit+model+downgrades%2C+prompt+caching%2C+batch+%26+routing.;Zero+AI+in+the+math+%E2%80%94+100%25+deterministic+cost+engine.;Shareable+public+reports+with+dynamic+Open+Graph+cards." alt="Animated feature summary" />
</a>

<br />

<!-- Status & Stack Badges -->
[![CI](https://github.com/tellapallyakhil/Credex/actions/workflows/ci.yml/badge.svg)](https://github.com/tellapallyakhil/Credex/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-Tested-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

</div>

---

## What It Is

**Meterline LLM Cost Optimizer** is a free, no-login web application built for engineering leads, founders, and AI product teams who picked a frontier LLM at launch and never revisited their API bill. Visitors describe their workload in plain English (or enter it manually) and receive an instant, deterministic breakdown of monthly and annual savings across model downgrades, prompt caching, batch pricing, request routing, and Meterline's 20% committed-capacity discount. High-savings teams can save their report via email, book a call with Meterline, or share a public report URL with a dynamically generated Open Graph savings card.

> **Live Deployed URL:** *Deploying to Vercel in Day 5 — link will be updated here.*

---

## Screenshots & Demo

> *Updated as UI milestones ship across Days 2–6.*

* **Demo Video:** *Recording on Day 6 — link coming soon*

| Workload Intake & Review | Cost Breakdown & Lever Chart | Shareable Report & OG Card |
| :---: | :---: | :---: |
| *Screenshot 1 (Day 3)* | *Screenshot 2 (Day 4)* | *Screenshot 3 (Day 5)* |

---

## Architecture Overview

The application is structured as a **Domain-Driven Modular Monolith** inside Next.js (App Router) so UI, API boundaries, and pure deterministic math share strict TypeScript types without microservice overhead.

```mermaid
flowchart LR
    U[Visitor] -->|Plain English| API["/api/intake (Rate-limited + $5/day cap)"]
    API -->|Zod Schema| I[intake domain]
    I -->|Inferred fields for review| W[workload domain]
    U -->|Manual edits| W
    W --> CE[cost-engine domain\nPure deterministic TS]
    P[pricing domain\n6+ providers] --> CE
    CE --> R[reporting domain\nPII-stripped public URL + OG]
```

### Domain Boundaries (`src/domains/`)

| Domain | Responsibility | Boundary Rule |
| :--- | :--- | :--- |
| `workload` | `WorkloadLine` contracts, task types, quality tiers, reload persistence | Canonical input schema |
| `intake` | Plain-English LLM parser, Zod validation, manual-form fallback | **Only** domain allowed to call an LLM |
| `pricing` | 6+ provider pricing catalog & task-level quality tiers | Maps 1:1 to `PRICING_SOURCES.md` & `MODEL_TIERS.md` |
| `cost-engine` | Ordered lever math (downgrade → cache → batch → routing → committed) | **Zero** AI, DB, or network calls |
| `reporting` | Report persistence, PII stripping (`stripLeadPii`), email & OG cards | Never exposes email/company on public URLs |
| `shared/guards` | IP rate limiting, max input length, daily LLM spend circuit breaker | Shared across `intake` and lead capture |

### Implemented Docs & Milestones
- [x] **Day 1:** Domain-driven Next.js scaffold, Vitest, GitHub Actions CI, `BUILD_LOG.md`
- [x] **Day 2:** 18-model / 6-provider catalog (`PRICING_SOURCES.md`, `MODEL_TIERS.md`) & deterministic cost engine (6 unit tests)
- [x] **Day 3:** Rate-limited & `$5/day`-capped `/api/intake` with Zod validation + fallback (`PROMPTS.md`, 3 unit tests) & interactive calculator UI with `localStorage` persistence
- [x] **Day 4:** Postgres lead/report persistence, Resend email delivery, shareable `/report/[id]` + dynamic `opengraph-image.tsx`
- [x] **Day 5–6:** Landing FAQ & mocked social proof, `ARCHITECTURE.md`, `TESTS.md` (12 unit tests), `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`
- [ ] **Final Pre-Submit:** Live Vercel deployment + Lighthouse audit, 3 real interviews in `CUSTOMER_CONVERSATIONS.md`, screenshots & demo video

---

## Quick Start

### 1. Install & Run Locally

```bash
git clone https://github.com/tellapallyakhil/Credex.git
cd Credex
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Verify Quality Checks

```bash
npm run lint       # ESLint
npm run typecheck  # Next.js typegen + TypeScript (tsc --noEmit)
npm test           # Vitest unit tests (12/12 passing)
npm run build      # Production Next.js build
```

### 3. Environment Variables

Create a `.env.local` file for local development (never commit `.env*` files):

| Variable | Purpose | Required For |
| :--- | :--- | :--- |
| `LLM_API_KEY` | Server-side API key for plain-English intake | AI intake (falls back to manual form if unset) |
| `LLM_BASE_URL` | OpenAI-compatible chat completions URL (optional) | Custom LLM provider endpoint |
| `LLM_MODEL` | Model ID for intake extraction (default `gpt-4o-mini`) | AI intake model selection |
| `DAILY_LLM_CAP_USD` | Hard daily spend ceiling (default `5.00`) | Cost safety guard |
| `DATABASE_URL` | Postgres connection string (Supabase / Neon) | Saving reports & leads (Day 4) |
| `RESEND_API_KEY` | Transactional email delivery key | Sending report links (Day 4) |

### 4. Deploy

Deploy directly to **Vercel** by importing `tellapallyakhil/Credex`, adding the environment variables above in Project Settings, and pushing to `main`.

---

## Decisions (5 Key Trade-offs)

1. **Domain-Driven Modular Monolith (Next.js App Router) over separate SPA + API:** Keeps Zod intake schemas, the pure cost engine, and UI in one type-safe repo while giving us SSR and `next/og` for dynamic Open Graph cards out of the box.
2. **Strict AI Isolation (`intake` only) over LLM-assisted recommendations:** Using an LLM only to parse messy natural language—and keeping 100% of cost math and tier selection deterministic—makes every dollar figure auditable, repeatable, and testable.
3. **Zod Schema Validation + Mandatory Review Step:** Extracted fields are always shown to the user with inferred values marked *before* calculating spend, and any timeout or schema failure falls back cleanly to the manual form.
4. **Ordered, Non-Double-Counting Lever Pipeline:** Applying model downgrade before caching, batch, and routing prevents phantom savings (e.g., claiming cache savings on a frontier model the engine just recommended replacing).
5. **Vitest for Pure Domain Testing:** Choosing Vitest over heavier E2E-only setups keeps cost-engine and schema-validation tests sub-second in both local dev and GitHub Actions CI.

---

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:10b981,50:065f46,100:0f172a&height=100&section=footer" width="100%" alt="Footer Wave" />
</div>
