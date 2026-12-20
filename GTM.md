# Go-To-Market Plan

## Exact Target User
**Head of Engineering or Staff ML/Platform Engineer at a Seed to Series B B2B SaaS company (15–120 employees)** spending **$5,000–$40,000/month** on OpenAI, Anthropic, or Gemini APIs. They own the AI infrastructure budget, ship product features daily, and have zero spare sprints to benchmark 18 models or wire prompt caching by hand.

## The Trigger Moment
The first of the month hits and their OpenAI/Anthropic invoice jumps 40% after a new feature launch—or their CFO/CEO asks during a margin review why gross margin dropped below 70%. They immediately search Google/HN for `"reduce OpenAI API bill"`, `"LLM prompt caching calculator"`, or `"cheaper alternative to GPT-4/Opus"`.

## Where They Spend Time Online
- **Communities:** Hacker News (`Show HN`), `r/LocalLLaMA`, `r/MachineLearning`, and MLOps Community Slack (`#llm-ops`).
- **Newsletters:** *Latent Space* (swyx), *Ben's Bites*, *The Pragmatic Engineer* (Gergely Orosz), and *TLDR AI*.
- **Discord & X:** Latent Space Discord, LangChain/Vercel AI SDK Discords, and X lists of AI infra founders (e.g., Simon Willison, Hamel Husain, swyx).

## First 100 Users in 30 Days ($0 Paid Budget)
1. **Days 1–7 (`Show HN` + Open-Source Pricing Repo):** Publish the tool as a `Show HN: Free, deterministic LLM cost audit across 6 providers (no login)` and open-source `PRICING_SOURCES.md` + `MODEL_TIERS.md` so engineers can audit every number. Target: 35–45 users.
2. **Days 8–15 (Teardown Posts on X & LinkedIn):** Run 5 real-world teardowns of common AI patterns (e.g., *"Why a 200k-ticket nightly classifier on a frontier model burns \$1,400/mo unnecessarily"*) with screenshots of the shareable `/report/[id]` card. Target: 25–30 users.
3. **Days 16–30 (Community & Newsletter Drops):** Share the tool inside MLOps Community Slack, Latent Space Discord, and pitch *TLDR AI* / *Ben's Bites* "Tool of the Day" with a live pre-filled example link. Target: 30–35 users.

## One Unfair Distribution Channel Only Meterline Can Use
**Gateway Benchmark Reports:** Because Meterline operates the underlying routing gateway across thousands of anonymized production requests, Meterline can publish a quarterly **"State of LLM Token Waste"** benchmark (*"62% of classification calls sent to frontier models pass evals on models 15× cheaper"*). Every chart links directly to this calculator pre-loaded with industry averages—no third-party calculator has real routing telemetry to back its numbers.

## What Good Week-1 Numbers Look Like
- **120+ unique visitors** from `Show HN` and X
- **45+ completed calculations** (~38% visitor-to-calculation rate)
- **12+ saved/shared reports** (~27% calculation-to-lead rate)
- **3+ qualified calls booked** (teams with >\$1,000/mo identified savings)
