# Landing Page Copy

## Hero
- **Headline (8 words):** Stop paying frontier prices for routine LLM calls
- **Subheadline (23 words):** Audit your monthly API spend across 6 providers—deterministic savings from model downgrades, prompt caching, batch pricing, and routing. No login required.
- **Primary CTA:** `Calculate Deterministic Savings`
- **Secondary (AI Intake) CTA:** `Extract Workload`

## Social Proof Block `[MOCKED]`
> *[MOCKED FOR PROTOTYPE — labeled clearly as mocked per assignment guidelines]*
- **"Cut our support-bot + nightly tagging bill from $4,200/mo to $1,150/mo in 10 minutes without touching prompt quality."** — *Priya N., VP Engineering at Stackflow (Series A)* `[MOCKED]`
- **"Finally a calculator that doesn't double-count prompt caching on top of a model we're already replacing."** — *Daniel K., Staff Platform Engineer at Cartograph* `[MOCKED]`
- **"Shared the `/report/[id]` link in our Monday cost review and got instant sign-off to switch."** — *Maya R., Co-founder at VerityOps* `[MOCKED]`

## FAQ (5 Questions)

1. **Is my data stored?**
   Your workload inputs stay in your browser (`localStorage`) until you explicitly click **Save & Share Report**. Saved reports store your workload volumes and savings breakdown in Postgres—never your prompt text—and your email and company name are stripped from public `/report/[id]` share links.

2. **How accurate is this?**
   100% of cost math is deterministic code using published per-token, cache, and batch rates documented in `PRICING_SOURCES.md` and task-level quality tiers in `MODEL_TIERS.md`. AI is used *only* to parse plain-English descriptions into editable fields for your review before any math runs.

3. **Why don't all the savings percentages just add up on top of each other?**
   Because optimization levers interact. If we recommend downgrading from a flagship model to a mid-tier model, we compute prompt caching and batch discounts on the *new* cheaper model—never the old one—so you never see inflated, double-counted savings.

4. **What happens if the AI plain-English extractor fails or hits its daily cap?**
   The tool immediately falls back to the manual workload form with a clear message. Every calculation, comparison table, and shareable report works 100% without AI.

5. **When should I talk to Meterline?**
   If your audit shows less than \$50/month in savings, we'll tell you honestly that your stack is already lean. If you're leaving \$1,000+/month on the table, Meterline's routing gateway and 20% committed-capacity discount can capture those savings via a drop-in API endpoint.
