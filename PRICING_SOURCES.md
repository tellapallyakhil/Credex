# Pricing Sources

All prices are in USD per 1M tokens, verified on `2026-12-16`.

## OpenAI
- `gpt-6.3-astra`: input $8.00 / output $40.00 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-16
- `gpt-6.2-sol`: input $2.00 / output $10.00 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-16
- `gpt-6-luna`: input $0.10 / output $0.50 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-16
- Prompt caching: read $0.40 (`gpt-6.3-astra`), $0.10 (`gpt-6.2-sol`), $0.01 (`gpt-6-luna`) per 1M tokens; standard writes at base input rate — https://openai.com/api/pricing — checked 2026-12-16
- Batch API: 50% discount on input and output tokens (24h SLA) — https://openai.com/api/pricing — checked 2026-12-16

## Anthropic
- `claude-opus-5-5`: input $4.00 / output $20.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- `claude-sonnet-5-5`: input $2.00 / output $10.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- `claude-haiku-5-5` (<=100K context): input $0.10 / output $0.50 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- Prompt caching (5-min TTL): `claude-opus-5-5` write $5.00 / read $0.20; `claude-sonnet-5-5` write $2.50 / read $0.10; `claude-haiku-5-5` write $0.125 / read $0.01 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- Batch API: 50% discount on input, output, and cached tokens — https://www.anthropic.com/pricing — checked 2026-12-16

## Google (Gemini)
- `gemini-4-carbon`: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/pricing — checked 2026-12-16
- `gemini-4-hydrogen`: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/pricing — checked 2026-12-16
- `gemini-3.8-flash`: input $0.75 / output $3.75 per 1M tokens — https://ai.google.dev/pricing — checked 2026-12-16
- Context caching: write at base input rate ($4.00 / $1.50 / $0.75); read $0.20 (`gemini-4-carbon`), $0.075 (`gemini-4-hydrogen`), $0.075 (`gemini-3.8-flash`) per 1M tokens — https://ai.google.dev/pricing — checked 2026-12-16
- Batch API: 50% discount on input and output tokens — https://ai.google.dev/pricing — checked 2026-12-16

## Mistral
- `mistral-medium-3.5`: input $1.50 / output $7.50 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
- `mistral-large-3`: input $0.50 / output $1.50 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
- `mistral-small-4`: input $0.15 / output $0.60 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
- Prompt caching: 90% discount on cached input reads ($0.15 / $0.05 / $0.015 per 1M tokens) — https://mistral.ai/pricing — checked 2026-12-16
- Batch API: 50% discount on asynchronous batch processing — https://mistral.ai/pricing — checked 2026-12-16

## DeepSeek
- `deepseek-v4-pro` (Peak): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- `deepseek-flash` (Peak): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- `deepseek-flash` (Off-Peak): input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Context caching (Cache Hit): Peak $0.044 (`deepseek-v4-pro`) / $0.006 (`deepseek-flash`); Off-Peak $0.003 (`deepseek-flash`) per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16

## Hosted Open-Weight (Groq)
- `llama-3.3-70b-versatile`: input $0.59 / output $0.79 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- `llama-4-scout-17b`: input $0.11 / output $0.34 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- `llama-3.1-8b-instant`: input $0.05 / output $0.08 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
