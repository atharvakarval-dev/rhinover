# Long-Term Memory (Rhinover AI & CRM Intelligence)

## Architectural Principles & Decisions
- **Bring Your Own Key (BYOK):** Rhinover allows tenants to connect their own LLM API keys (OpenAI, Gemini, Anthropic Claude, OpenRouter, Ollama, Groq) with 0% markup. Keys are encrypted/masked per-tenant in `agent_ai_settings`.
- **Graceful Heuristic Fallback:** If a customer does not configure an API key, the AI Copilot and Executive Briefs operate deterministically using rule-based synthesis and pre-conversion signals.
- **Pre-Conversion Web Journey Context:** Browsing events (`web_events` with `occurredAt`, `path`, `title`, `dwellTimeMs`, `utm_campaign`, `referrer`) tracked by `MagnetSDK` are automatically linked to inbound leads and surfaced to the AI Copilot system prompt, executive briefs, and the lead detail drawer.
- **Executable Agent Actions:** The AI Agent is actionable, not just a conversational chatbot. Reps and the copilot can trigger 1-click CRM tasks:
  - `create_task`: Schedules follow-up SLA tasks in `tasks`.
  - `send_whatsapp`: Sends Meta Cloud WhatsApp templates/intros via `WhatsAppService`.
  - `update_lead`: Updates lead properties (`leadTemperature`, `status`, etc.).
  - `add_timeline_note`: Records strategic observations to the lead timeline via `Note` entity and `ActivityService`.
