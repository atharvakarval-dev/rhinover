import Link from "next/link";
import { ArrowUpRight, Braces, ListFilter, PlugZap, Settings, Database, Sliders, ShieldCheck, Globe, Timer, Phone, Receipt, MessageSquare, Facebook, Zap, Sparkles, Mail } from "lucide-react";

const settingsItems = [
  {
    title: "Email Inboxes & Senders",
    category: "Email Infrastructure & Sync",
    description: "Connect Google Workspace / Gmail, Microsoft 365 / Outlook, or custom SMTP/IMAP servers to send outbound sales campaigns and sync email communications.",
    href: "/settings/email",
    icon: Mail,
    badge: "OAuth & SMTP",
  },
  {
    title: "AI Agent & Copilot (Bring Your Own Key)",
    category: "Autonomous Intelligence & LLM",
    description: "Connect your OpenAI, Google Gemini, Anthropic Claude, or OpenRouter API keys to empower the CRM sales agent with live web journey synthesis and task execution.",
    href: "/settings/ai",
    icon: Sparkles,
    badge: "BYOK Keys",
  },
  {
    title: "Billing, Subscription & Plans",
    category: "Workspace Plans & UPI",
    description: "Manage your Free, Pro (₹999/mo), and Growth (₹2,499/mo) plans with 0% gateway fee UPI via YOUPI PG.",
    href: "/settings/billing",
    icon: Zap,
    badge: "0% UPI Gateway",
  },
  {
    title: "Lead Ingestion & Facebook Lead Ads",
    category: "Ad Ingestion & Marketing",
    description: "Stream Meta Lead Ad submissions via webhooks, map custom question fields, automate deduplication, and route reps.",
    href: "/settings/lead-sync",
    icon: Facebook,
    badge: "Meta Lead Ads",
  },
  {
    title: "ERPNext & Accounting Gateway",
    category: "ERP & Financial Sync",
    description: "Bi-directional synchronization for ERPNext items, customer ledger, quotation generation, and 1-click sales invoicing.",
    href: "/settings/erpnext",
    icon: Receipt,
    badge: "Frappe REST API",
  },
  {
    title: "WhatsApp Cloud API",
    category: "Omnichannel Messaging",
    description: "Connect Meta WhatsApp Cloud API to send & receive messages directly inside Leads and Deals with 1-click templates.",
    href: "/settings/whatsapp",
    icon: MessageSquare,
    badge: "Meta Cloud API",
  },
  {
    title: "Telephony & Cloud Softphone",
    category: "Voice Communications",
    description: "Configure Twilio Voice WebRTC softphone, in-app browser dialer, automatic call recording, and inbound routing.",
    href: "/settings/telephony",
    icon: Phone,
    badge: "WebRTC Dialer",
  },
  {
    title: "SLA & Response Time Engine",
    category: "Sales Velocity",
    description: "Automate first-response countdown timers, operating hours schedules, breach escalation triggers, and speed-to-lead analytics.",
    href: "/settings/sla",
    icon: Timer,
    badge: "Speed-to-Lead",
  },
  {
    title: "Territories & Lead Routing",
    category: "Sales Operations",
    description: "Configure geographic & industry territories, Round-Robin rep routing, and multi-tier sales hierarchy reporting lines.",
    href: "/settings/territories",
    icon: Globe,
    badge: "Auto-Assignment",
  },
  {
    title: "Custom Properties",
    category: "Data Schema",
    description: "Manage custom fields and attributes for leads, contacts, companies, and deals to capture business-critical data points.",
    href: "/settings/properties",
    icon: Braces,
    badge: "Schema Extension",
  },
  {
    title: "Saved Views & Filters",
    category: "Workflow & Segmentation",
    description: "Configure reusable segmented views, dynamic column layouts, and batch workflows across your pipeline.",
    href: "/settings/views",
    icon: ListFilter,
    badge: "Presets & Queries",
  },
  {
    title: "Integrations & APIs",
    category: "Ecosystem Connectors",
    description: "Connect Calendly scheduling, webhook automations, and manage security API tokens for seamless sync.",
    href: "/settings/integrations",
    icon: PlugZap,
    badge: "Third-party Sync",
  },
];

export default function SettingsPage() {
  return (
    <div className="w-full max-w-5xl space-y-6">
      {/* Customer.io Architectural Header */}
      <div className="pb-3 border-b border-charcoal-100">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2.5">
          <Settings className="size-3.5 text-spruce-700" />
          System Configuration & Ecosystem Controls
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
          Workspace Settings & Data Architecture
        </h1>
        <p className="text-sm text-spruce-600 mt-1.5 max-w-2xl font-normal leading-relaxed">
          Configure schema extensibility, shared filter views, third-party connectors, and workspace automations.
        </p>
      </div>

      {/* Snapshot Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Data Modeling</span>
            <div className="w-6 h-6 rounded-[2px] bg-spruce-900/5 text-spruce-700 flex items-center justify-center">
              <Database className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base font-bold text-spruce-900 mt-2 font-display">Schema Extensibility</div>
          <div className="text-[11px] text-spruce-500 mt-1">Multi-entity custom properties</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Pipeline Views</span>
            <div className="w-6 h-6 rounded-[2px] bg-verdant-whisper text-spruce-900 flex items-center justify-center">
              <Sliders className="w-3.5 h-3.5 text-spruce-700" />
            </div>
          </div>
          <div className="text-base font-bold text-spruce-900 mt-2 font-display">Smart Segmentation</div>
          <div className="text-[11px] text-spruce-500 mt-1">Compound boolean queries</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Ecosystem Sync</span>
            <div className="w-6 h-6 rounded-[2px] bg-wave-frost text-wave-700 flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-base font-bold text-spruce-900 mt-2 font-display">Encrypted Tokens</div>
          <div className="text-[11px] text-spruce-500 mt-1">AES-256 secure credentials</div>
        </div>
      </div>

      {/* Settings Navigation Cards */}
      <div className="bg-pure-white rounded-[2px] border border-charcoal-100 overflow-hidden divide-y divide-charcoal-100 shadow-2xs">
        <nav aria-label="Settings navigation">
          {settingsItems.map(({ title, category, description, href, icon: Icon, badge }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-4 p-5 transition-all duration-150 hover:bg-cream-100/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-verdant-300"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[3px] bg-spruce-900/5 text-spruce-700 border border-charcoal-100 group-hover:bg-spruce-900 group-hover:text-pure-white group-hover:border-spruce-900 transition-all shadow-xs">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold text-spruce-900 group-hover:text-spruce-950">
                    {title}
                  </span>
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-[2px] bg-spruce-900/5 text-spruce-700 border border-charcoal-100">
                    {badge}
                  </span>
                </div>
                <span className="mt-1 block text-xs text-spruce-600 font-normal leading-relaxed">
                  {description}
                </span>
              </span>
              <div className="size-8 rounded-[3px] border border-charcoal-100 bg-charcoal-mist flex items-center justify-center text-spruce-400 group-hover:text-spruce-900 group-hover:border-spruce-300 group-hover:bg-pure-white transition-all">
                <ArrowUpRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}