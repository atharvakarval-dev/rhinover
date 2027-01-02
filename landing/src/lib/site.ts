/**
 * Single source of truth for how Rhinover describes itself.
 *
 * Every page, metadata block and JSON-LD node should pull entity facts from
 * here so search engines and AI systems see one consistent description.
 *
 * IMPORTANT: `readyToUseCapabilities` must only list features that ship in the
 * product today (verified against backend/src/modules). Features that are
 * delivered through a custom engagement belong in `customBuildCapabilities`.
 */

export const SITE_URL = "https://rhinover.com";
export const BRAND = "Rhinover";
export const TAGLINE = "The System Behind Your Growth";

export const ENTITY_SHORT =
  "Rhinover is an affordable, customizable speed-to-lead CRM with autonomous AI Agent Studio, built-in Exotel/Twilio telephony, 2-way Google/Microsoft Calendar sync, Slack integration, and automated company enrichment.";

export const ENTITY_DEFINITION =
  "Rhinover is an affordable, fully customizable CRM and sales operating system built for high-velocity teams. It combines instant website visitor capture (RhinoSDK), connection-verified first-response countdown SLAs, an autonomous Custom AI Agent Builder, 1-click Exotel and Twilio telephony, automated WhatsApp auto-responder templates, 2-way Google and Microsoft Calendar synchronization, Slack alerts, multi-currency ECB exchange rates, automated company enrichment, and stage dwell-time stagnation alerts on flat workspace plans (1 seat Free, 5 seats Pro, 15 seats Growth).";

export const DIFFERENTIATOR =
  "Legacy CRMs lock custom modules, AI builders, and telephony behind expensive per-seat tiers and ignore speed-to-lead. Rhinover combines instant website inquiry capture, sub-5-minute SLA countdowns, autonomous custom AI agents, 1-click cellular phone bridging, 2-way calendar sync, Slack workspace alerts, and automated data enrichment in an affordable, highly customizable platform that adapts to your exact sales process.";

export const LOGO_URL = `${SITE_URL}/logos/app-icon.png`;

/** Shipped in the ready-to-use CRM today. */
export const readyToUseCapabilities = [
  "Autonomous Custom AI Agent Builder: Versioned prompts, model selection (Gemini, Claude, GPT), sandbox runner, and CRM tool execution",
  "Universal AI Agent Panel: Instant dossier summaries, facts ledger, and autonomous action proposals across Leads, Contacts, Companies, and Deals",
  "Speed-to-lead first-response SLA engine with live countdowns and manager breach alerts",
  "RhinoSDK: 1-line script for instant website visitor inquiry capture & auto-routing",
  "Calendar Synchronization: Native 2-way sync with Google Calendar and Microsoft Graph / Outlook meetings linked directly to deals and contacts",
  "Slack Workspace Integration: Real-time deal won celebrations, SLA breach alerts, and team pipeline broadcasts",
  "Automated Company & Contact Enrichment: Instant domain logo/favicon resolution, Unavatar/Gravatar social lookups, and seniority parsing",
  "Multi-Currency Exchange Rate Engine: Real-time ECB daily exchange rate feeds, reporting currency normalization, and live FX conversion",
  "Integrated Exotel (India cellular bridging) and Twilio (global browser VoIP) 1-click click-to-call",
  "Automated call duration tracking, audio recordings, and interaction timeline sync",
  "Custom WhatsApp inbound auto-responder templates with dynamic variable interpolation ({{firstName}}, {{slaMinutes}}, etc.)",
  "Pipeline stage dwell-time SLAs and stagnation bottleneck alarms",
  "Contacts, companies, and deals with rich bidirectional relationships",
  "Multiple visual sales pipelines with configurable stages and conversion probability weighting",
  "Activity timeline with notes, emails, calls, WhatsApp threads, and meetings",
  "Tasks with priorities, reminders, recurring tasks, and task queues",
  "Nurture queue for scheduled follow-ups and high-velocity outreach",
  "Custom properties with property groups, field types, and validation",
  "Global search and saved views with nested AND/OR filters",
  "Gmail, Outlook, and SMTP email accounts with custom sender domains",
  "Flat team workspace pricing: predictable tiers covering 1 seat (Free), 5 seats (Pro), or 15 seats (Growth)",
] as const;

/** Scoped and delivered by the Rhinover team as part of a custom CRM engagement. */
export const customBuildCapabilities = [
  "Custom modules and records for your business objects",
  "Pipelines, stages and fields mapped to your process",
  "Workflow automation for handoffs, assignments and follow-ups",
  "Integrations with the tools your team already uses",
  "Data migration from spreadsheets or another CRM",
  "Reports and dashboards around the metrics you track",
] as const;

export const primaryCtas = {
  free: { label: "Start with the free CRM", href: "/register" },
  custom: { label: "Build a custom CRM", href: "/onboarding" },
} as const;
