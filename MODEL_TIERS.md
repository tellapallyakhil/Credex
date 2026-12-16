# Model Quality Tiers

Each model is mapped to a task-specific quality tier (`frontier`, `strong`, or `capable`) so the cost engine only recommends downgrades that satisfy the user's stated quality requirement:

- **`must_stay_frontier`** → requires `frontier`
- **`good_enough`** → accepts `frontier` or `strong`
- **`cheapest_that_works`** → accepts `frontier`, `strong`, or `capable`

## Benchmark & Documentation Sources

- **General Reasoning, Chat & Instruction Following:** LMArena (Chatbot Arena) & Artificial Analysis Quality Index — https://lmarena.ai/ and https://artificialanalysis.ai/
- **Coding & Agentic Tool Use:** SWE-bench Verified & LiveCodeBench — https://www.swebench.com/
- **Provider Model Cards & Capabilities:**
  - OpenAI Models: https://platform.openai.com/docs/models
  - Anthropic Claude Models: https://docs.anthropic.com/en/docs/about-claude/models
  - Google Gemini Models: https://ai.google.dev/gemini-api/docs/models
  - Mistral Models: https://docs.mistral.ai/getting-started/models/models_overview/
  - DeepSeek API Models: https://api-docs.deepseek.com/
  - Groq Hosted Models: https://console.groq.com/docs/models

## Tier Matrix by Task Type

| Model | Chat | Classification / Extraction | Summarisation | Code Generation | RAG / Q&A | Agentic / Multi-step |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `gpt-6.3-astra` | frontier | frontier | frontier | frontier | frontier | frontier |
| `gpt-6.2-sol` | strong | frontier | frontier | strong | frontier | strong |
| `gpt-6-luna` | capable | strong | capable | capable | capable | capable |
| `claude-opus-5-5` | frontier | frontier | frontier | frontier | frontier | frontier |
| `claude-sonnet-5-5` | frontier | frontier | frontier | frontier | frontier | strong |
| `claude-haiku-5-5` | capable | strong | strong | capable | capable | capable |
| `gemini-4-carbon` | frontier | frontier | frontier | frontier | frontier | frontier |
| `gemini-4-hydrogen` | strong | frontier | frontier | strong | frontier | strong |
| `gemini-3.8-flash` | capable | strong | strong | capable | capable | capable |
| `mistral-medium-3.5` | strong | frontier | frontier | strong | strong | strong |
| `mistral-large-3` | strong | frontier | strong | strong | strong | capable |
| `mistral-small-4` | capable | strong | capable | capable | capable | capable |
| `deepseek-v4-pro` | frontier | frontier | frontier | frontier | frontier | strong |
| `deepseek-flash` | strong | strong | strong | strong | capable | capable |
| `deepseek-flash-offpeak` | strong | strong | strong | strong | capable | capable |
| `llama-3.3-70b-versatile` | strong | frontier | strong | strong | strong | capable |
| `llama-4-scout-17b` | capable | strong | capable | capable | capable | capable |
| `llama-3.1-8b-instant` | capable | capable | capable | capable | capable | capable |

## Where Judgment Was Used

1. **Structured Classification / Extraction:** Small/mid-tier models (`gpt-6.2-sol`, `gemini-4-hydrogen`, `claude-haiku-5-5`, `llama-3.3-70b-versatile`) are rated `frontier` or `strong` here because schema-constrained JSON classification saturates well before open-ended reasoning benchmarks.
2. **Agentic / Multi-step Workflows:** Only flagship reasoning models (`gpt-6.3-astra`, `claude-opus-5-5`, `gemini-4-carbon`) are rated `frontier` for multi-step tool use, because small errors compound across turns.
3. **DeepSeek Peak vs. Off-Peak:** `deepseek-flash-offpeak` represents batchable/async off-peak scheduling (00:00–01:00, 04:00–06:00, 10:00–24:00 UTC or weekends) where quality is identical to `deepseek-flash` but cost is 50% lower.
