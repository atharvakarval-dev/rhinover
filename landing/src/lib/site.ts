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
  "Rhinover is a customizable CRM and business operating system for growing businesses.";

export const ENTITY_DEFINITION =
  "Rhinover is a customizable CRM and business operating system for growing businesses. It helps teams manage leads, contacts, companies, deals, activities, tasks and follow-ups in one connected system, with the option to configure Rhinover themselves or have a custom CRM built around their business.";

export const DIFFERENTIATOR =
  "Most CRMs force businesses to adapt to the software. Rhinover adapts to the business.";

export const LOGO_URL = `${SITE_URL}/logos/app-icon.png`;

/** Shipped in the ready-to-use CRM today. */
export const readyToUseCapabilities = [
  "Contacts, companies and deals with linked records",
  "Multiple sales pipelines with configurable stages",
  "Activity timeline with notes, emails, calls and meetings",
  "Tasks with priorities, reminders, recurring tasks and task queues",
  "Nurture queue for scheduled follow-ups",
  "Custom properties with property groups, field types and validation",
  "Global search and saved views with AND/OR filters",
  "Bulk updates, tags and CSV export",
  "Gmail, Outlook and SMTP email accounts with custom sender domains",
  "Calendly integration",
  "API key for sending website form submissions into deals",
  "Team workspaces with mentions and in-app notifications",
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
