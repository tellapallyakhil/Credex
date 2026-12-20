# Unit Economics

## What a Converted Customer Is Worth to Meterline
Meterline sells committed-use LLM capacity at a **20% discount off list price** and runs a smart routing gateway.
- **Target customer baseline spend:** \$10,000/month list API spend (\$120,000/year).
- **After Meterline optimization & 20% discount:** Customer pays Meterline ~\$6,500/month (**\$78,000/year** gross revenue).
- **Gross margin assumption:** Through wholesale committed-use capacity commits with providers and smart routing arbitrage (routing easy traffic to cheaper models while billing a blended margin), Meterline nets **22% gross margin** on routed spend.
- **Annual Gross Profit per Customer:** `\$78,000 × 22% = \$17,160/year`.
- **LTV (assuming 24-month average retention / 4% monthly churn):** `\$17,160 × 2 = \$34,320` gross-profit LTV.

## Customer Acquisition Cost (CAC) by GTM Channel
- **Organic `Show HN` / X Teardowns / Community Slack:** Founder/engineer time (~15 hrs/month at \$100/hr = \$1,500/mo) + ~\$15/mo hosting/LLM intake cost (`$5/day` hard cap, typically <\$0.50/day). If this yields 3 paying customers/month, **blended organic CAC ≈ \$505**.
- **Meterline Gateway Benchmark Report (owned channel):** ~\$1,000/quarter content effort → **CAC ≈ \$150–\$250** per closed customer.
- **LTV : CAC Ratio:** `\$34,320 : \$505 ≈ 68:1` (even with \$2,500 sales-assisted onboarding time added, `\$34,320 : \$3,005 ≈ 11.4:1`).

## Conversion Funnel Needed for Profitability
1. **Report Generated → Lead Saved (Email):** **20%** (user sees >\$500/mo savings and saves/shares report).
2. **Saved Report (>\$1,000/mo savings) → Call Booked:** **25%** of qualified high-savings leads book a 15-min architecture call.
3. **Call Booked → Paying Meterline Customer:** **30%** close rate within 30 days.
- **End-to-end Report → Paying Customer rate:** `20% × 25% × 30% = 1.5%` (i.e., **~67 reports per paying customer**).
- **Break-even check:** At \$505 CAC + \$2,500 sales time = \$3,005 total acquisition cost, **1 paying customer pays back acquisition cost in ~2.1 months** (`\$3,005 / (\$6,500 × 22%)`).

## What Must Be True to Drive $1M ARR in 18 Months
- **Target:** `$1,000,000 ARR` at `\$78,000` average annual contract = **~13 net new paying customers** (or **~17 customers** assuming \$60k average ACV) over 18 months—roughly **1 new customer per month**.
- **Required top-of-funnel volume:** At a `1.5%` report-to-customer conversion rate, Meterline needs `17 × 67 = ~1,140` completed reports over 18 months (**~64 reports/month**, or ~2/day).
- **Key assumptions that must hold:**
  1. At least **40% of audits** reveal `>\$1,000/mo` in actionable savings so the Meterline CTA triggers naturally.
  2. Shareable `/report/[id]` links with dynamic OG cards generate a **1.2× viral/referral loop** inside engineering Slacks and X.
  3. Gateway onboarding takes `<1 day` (drop-in OpenAI SDK base URL swap), keeping call-to-close at 30%.
