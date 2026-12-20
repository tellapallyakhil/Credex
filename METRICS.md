# Product Metrics

Because **Meterline LLM Cost Optimizer** is a lead-generation audit tool that an engineering team runs a few times a year, **Daily Active Users (DAU) is the wrong metric**. A healthy user runs an audit, shares the report with their team, and doesn't come back until their next product launch or pricing change.

## North Star Metric
**Qualified High-Savings Reports Shared or Saved per Week**
*(Count of completed audits with `>\$1,000/month` in identified savings where the user either saves the report via email or shares the `/report/[id]` URL.)*

**Why this metric:** It captures both sides of the marketplace—genuine user value (the audit surfaced real, non-trivial savings) and Meterline pipeline quality (teams large enough to convert into committed-capacity customers).

## 3 Input Metrics That Drive the North Star
1. **Landing → Completed Calculation Rate** (`target: >= 35%`): Measures whether the plain-English intake + manual form makes it effortless to get to an answer without bouncing.
2. **Calculated Report → Saved/Shared Rate** (`target: >= 20%`): Measures trust in the deterministic numbers and visual quality of the breakdown.
3. **Shareable Link Viral Coefficient (`k`-factor)** (`target: >= 0.25`): New audits started by visitors who arrived via someone else's `/report/[id]` link or OG card.

## What I Would Instrument First
Before adding complex funnels, I would instrument **3 server/client events** on Day 1 of launch:
1. `audit_calculated` (with `lineCount`, `currentMonthlySpend`, `totalMonthlySavings`, `usedAiIntake: boolean`)
2. `report_saved` (with `reportId`, `spendBand`, `isHighSavings: totalMonthlySavings >= 1000`)
3. `public_report_viewed` (with `reportId`, `referrer`)

## What Number Would Make Me Change Direction
If after **200 completed audits**, the **Saved/Shared Rate on high-savings reports (`>\$1,000/mo`) is below 8%** (or `call booked` rate is `< 5%`), I would pivot away from a generic web calculator and instead build a **zero-effort CLI / OpenAI SDK wrapper** (`npx meterline-audit`) that reads 7 days of real API logs locally and outputs the same report—removing the friction of estimating token counts by hand.
