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
- **Native Autonomous Outbound Sales Agent ("Harvey"):**
  - Fully integrated in Rhinover (`backend/src/modules/agent/outbound-agent.service.ts` + `frontend/app/(main)/agent/outbound/page.tsx`).
  - Pure BYOK: Uses tenant's configured AI API keys (OpenAI, Gemini, Claude, OpenRouter) configured in `/settings/ai` with zero desktop CLI or subscription requirements.
  - Generates 3-step personalized sequences (AIDA hook, proof/metrics, breakup) using prospect signals and target audience positioning.
  - Outbox Approval Desk: Review gate to 1-click approve, edit, or reject AI drafts before emails leave.
  - Dispatching: Native sending via tenant's connected SMTP/Gmail accounts with `EmailSenderService`.
  - Auto-Lead & Speed-to-Lead SLA on Reply: Evaluates replies; if `interested`, promotes to HOT Lead (`leadTemperature: 'HOT'`), auto-creates an urgent Call Task (&lt;15 min SLA), logs activity, and halts sequence.
