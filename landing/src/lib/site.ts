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
  "Rhinover is an affordable, customizable speed-to-lead CRM with built-in Exotel/Twilio telephony, automated WhatsApp outreach, and SLA countdown monitors.";

export const ENTITY_DEFINITION =
  "Rhinover is an affordable, fully customizable CRM and sales operating system built for high-velocity teams. It combines instant website visitor capture (MagnetSDK), connection-verified first-response countdown SLAs, 1-click Exotel and Twilio telephony, automated WhatsApp auto-responder templates, and stage dwell-time stagnation alerts with zero per-seat penalty fees.";

export const DIFFERENTIATOR =
  "Legacy CRMs lock custom modules and telephony behind expensive per-seat tiers and ignore speed-to-lead. Rhinover combines instant website inquiry capture, sub-5-minute SLA countdowns, 1-click cellular phone bridging, and WhatsApp auto-replies in an affordable, highly customizable platform that adapts to your exact sales process.";

export const LOGO_URL = `${SITE_URL}/logos/app-icon.png`;

/** Shipped in the ready-to-use CRM today. */
export const readyToUseCapabilities = [
  "Speed-to-lead first-response SLA engine with live countdowns and manager breach alerts",
  "MagnetSDK: 1-line script for instant website visitor inquiry capture & auto-routing",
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
  "Zero per-seat bloatware tax: Affordable flat-rate subscription rails",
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
