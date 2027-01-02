"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Braces,
  ListFilter,
  PlugZap,
  Settings,
  Database,
  Sliders,
  ShieldCheck,
  Globe,
  Timer,
  Phone,
  Receipt,
  MessageSquare,
  Facebook,
  Zap,
  Sparkles,
  Mail,
  Search,
  CheckCircle2,
  ExternalLink,
  Server,
  Layers,
  Activity,
  KeyRound,
  FileText,
  ShieldAlert,
  Coins,
  Target,
} from "lucide-react";
import { Input } from "@/components/ui/input";

type SettingCategory = "All" | "Channels & Mail" | "AI & Automations" | "Schema & Pipeline" | "Billing & Ecosystem";

interface SettingItem {
  title: string;
  category: SettingCategory;
  subcategoryTag: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
}

const settingsItems: SettingItem[] = [
  {
    title: "Roles & access",
    category: "Schema & Pipeline",
    subcategoryTag: "Team access",
    description: "Create custom roles from sales templates, choose access levels, and assign them to team members.",
    href: "/settings/roles",
    icon: ShieldCheck,
    badge: "Permissions",
  },
  {
    title: "Email Inboxes & Senders",
    category: "Channels & Mail",
    subcategoryTag: "Email Infrastructure & Sync",
    description: "Connect Google Workspace / Gmail, Microsoft 365 / Outlook, or custom SMTP/IMAP servers to send outbound sales campaigns and sync email communications.",
    href: "/settings/email",
    icon: Mail,
    badge: "OAuth & SMTP",
  },
  {
    title: "AI Agent & Copilot (BYOK)",
    category: "AI & Automations",
    subcategoryTag: "Autonomous Intelligence & LLM",
    description: "Connect your OpenAI, Google Gemini, Anthropic Claude, or OpenRouter API keys to empower the CRM sales agent with live web journey synthesis and task execution.",
    href: "/settings/ai",
    icon: Sparkles,
    badge: "BYOK Keys",
  },
  {
    title: "Billing, Subscription & Plans",
    category: "Billing & Ecosystem",
    subcategoryTag: "Workspace Plans & UPI",
    description: "Manage your Free, Pro (₹999/mo), and Growth (₹2,499/mo) plans with 0% gateway fee UPI via YOUPI PG.",
    href: "/settings/billing",
    icon: Zap,
    badge: "0% UPI Gateway",
  },
  {
    title: "Lead Ingestion & Facebook Lead Ads",
    category: "Billing & Ecosystem",
    subcategoryTag: "Ad Ingestion & Marketing",
    description: "Stream Meta Lead Ad submissions via webhooks, map custom question fields, automate deduplication, and route reps.",
    href: "/settings/lead-sync",
    icon: Facebook,
    badge: "Meta Lead Ads",
  },
  {
    title: "ERPNext & Accounting Gateway",
    category: "Billing & Ecosystem",
    subcategoryTag: "ERP & Financial Sync",
    description: "Bi-directional synchronization for ERPNext items, customer ledger, quotation generation, and 1-click sales invoicing.",
    href: "/settings/erpnext",
    icon: Receipt,
    badge: "Frappe REST API",
  },
  {
    title: "WhatsApp Cloud API",
    category: "Channels & Mail",
    subcategoryTag: "Omnichannel Messaging",
    description: "Connect Meta WhatsApp Cloud API to send & receive messages directly inside Leads and Deals with 1-click templates.",
    href: "/settings/whatsapp",
    icon: MessageSquare,
    badge: "Meta Cloud API",
  },
  {
    title: "Telephony & Cloud Softphone",
    category: "Channels & Mail",
    subcategoryTag: "Voice Communications",
    description: "Configure Twilio Voice WebRTC softphone, in-app browser dialer, automatic call recording, and inbound routing.",
    href: "/settings/telephony",
    icon: Phone,
    badge: "WebRTC Dialer",
  },
  {
    title: "SLA & Response Time Engine",
    category: "AI & Automations",
    subcategoryTag: "Sales Velocity",
    description: "Automate first-response countdown timers, operating hours schedules, breach escalation triggers, and speed-to-lead analytics.",
    href: "/settings/sla",
    icon: Timer,
    badge: "Speed-to-Lead",
  },
  {
    title: "Territories & Lead Routing",
    category: "Schema & Pipeline",
    subcategoryTag: "Sales Operations",
    description: "Configure geographic & industry territories, Round-Robin rep routing, and multi-tier sales hierarchy reporting lines.",
    href: "/settings/territories",
    icon: Globe,
    badge: "Auto-Assignment",
  },
  {
    title: "Custom Properties",
    category: "Schema & Pipeline",
    subcategoryTag: "Data Schema",
    description: "Manage custom fields and attributes for leads, contacts, companies, and deals to capture business-critical data points.",
    href: "/settings/properties",
    icon: Braces,
    badge: "Schema Extension",
  },
  {
    title: "Saved Views & Filters",
    category: "Schema & Pipeline",
    subcategoryTag: "Workflow & Segmentation",
    description: "Configure reusable segmented views, dynamic column layouts, and batch workflows across your pipeline.",
    href: "/settings/views",
    icon: ListFilter,
    badge: "Presets & Queries",
  },
  {
    title: "Integrations & APIs",
    category: "Billing & Ecosystem",
    subcategoryTag: "Ecosystem Connectors",
    description: "Connect Calendly scheduling, deploy the client JavaScript SDK, and manage API security tokens for seamless sync.",
    href: "/settings/integrations",
    icon: PlugZap,
    badge: "Third-party Sync",
  },
  {
    title: "Currency & Exchange Rates",
    category: "Billing & Ecosystem",
    subcategoryTag: "Treasury & Multi-Currency",
    description: "Configure your organization reporting currency, sync Open Exchange rate feeds, and set manual conversion overrides.",
    href: "/settings/currencies",
    icon: Coins,
    badge: "FX Engine",
  },
  {
    title: "Goals & Revenue Targets",
    category: "Schema & Pipeline",
    subcategoryTag: "Targets & Quotas",
    description: "Create weekly, monthly, quarterly, or yearly targets for Deal Revenue, Leads, Contacts, Companies, and Calls — tracked live on your Dashboard.",
    href: "/settings/goals",
    icon: Target,
    badge: "Live Tracking",
  },
  {
    title: "Roles & Access Control",
    category: "Schema & Pipeline",
    subcategoryTag: "Permissions & Security",
    description: "Start from role templates (Sales Rep, Sales Manager, Read-Only Analyst), tailor module access, and manage member assignments.",
    href: "/settings/roles",
    icon: ShieldCheck,
    badge: "RBAC Templates",
  },
];

const categories: SettingCategory[] = [
  "All",
  "Channels & Mail",
  "AI & Automations",
  "Schema & Pipeline",
  "Billing & Ecosystem",
];

export default function SettingsPage() {
  const [selectedCategory, setSelectedCategory] = useState<SettingCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = useMemo(() => {
    return settingsItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === "" ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.badge.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="w-full max-w-[1680px] mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="pb-4 border-b border-charcoal-100 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2">
            <Settings className="size-3.5 text-spruce-700" />
            System Configuration & Ecosystem Controls
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
            Workspace Settings & Data Architecture
          </h1>
          <p className="text-xs sm:text-sm text-spruce-600 mt-1 max-w-2xl font-normal leading-relaxed">
            Configure communication channels, AI intelligence keys, custom entity schema, third-party connectors, and workspace automations.
          </p>
        </div>

        {/* Search Filter */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-spruce-500 pointer-events-none" />
          <Input
            type="search"
            placeholder="Search all settings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 pl-9 text-xs bg-pure-white border-charcoal-100 rounded-[2px]"
          />
        </div>
      </div>

      {/* Snapshot Metric Cards (Full Width 4-Column Grid) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Channels</span>
            <div className="size-6 rounded-[2px] bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center">
              <Mail className="size-3.5 text-emerald-700" />
            </div>
          </div>
          <div className="text-base font-bold text-spruce-900 mt-2 font-display">Omnichannel Sync</div>
          <div className="text-[11px] text-spruce-500 mt-0.5">Google OAuth, Outlook & SMTP</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Data Modeling</span>
            <div className="size-6 rounded-[2px] bg-spruce-900/5 text-spruce-700 border border-charcoal-100 flex items-center justify-center">
              <Database className="size-3.5" />
            </div>
          </div>
          <div className="text-base font-bold text-spruce-900 mt-2 font-display">Schema Extensibility</div>
          <div className="text-[11px] text-spruce-500 mt-0.5">Multi-entity custom properties</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Pipeline Views</span>
            <div className="size-6 rounded-[2px] bg-verdant-whisper text-spruce-900 border border-verdant-300/40 flex items-center justify-center">
              <Sliders className="size-3.5 text-spruce-700" />
            </div>
          </div>
          <div className="text-base font-bold text-spruce-900 mt-2 font-display">Smart Segmentation</div>
          <div className="text-[11px] text-spruce-500 mt-0.5">Compound boolean queries</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Ecosystem Sync</span>
            <div className="size-6 rounded-[2px] bg-wave-frost text-wave-700 border border-wave-300/40 flex items-center justify-center">
              <ShieldCheck className="size-3.5" />
            </div>
          </div>
          <div className="text-base font-bold text-spruce-900 mt-2 font-display">Encrypted Tokens</div>
          <div className="text-[11px] text-spruce-500 mt-0.5">AES-256 secure credentials</div>
        </div>
      </div>

      {/* Main Grid: Settings Cards (8 Cols) + Live Ecosystem & Operations Panel (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Settings Navigation Grid */}
        <div className="lg:col-span-8 xl:col-span-8 space-y-4">
          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-[3px] text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-spruce-900 text-pure-white shadow-xs"
                    : "bg-pure-white border border-charcoal-100 text-spruce-700 hover:bg-[#f6f2e8]"
                }`}
              >
                {cat}
                {cat === "All" && ` (${settingsItems.length})`}
              </button>
            ))}
          </div>

          {/* 2-Column Responsive Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredItems.map(({ title, subcategoryTag, description, href, icon: Icon, badge }) => (
              <Link
                key={href}
                href={href}
                className="group p-4 bg-pure-white rounded-[2px] border border-charcoal-100 shadow-2xs hover:border-spruce-700/40 hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="size-9 rounded-[3px] bg-spruce-900/5 text-spruce-700 border border-charcoal-100 group-hover:bg-spruce-900 group-hover:text-pure-white group-hover:border-spruce-900 transition-all flex items-center justify-center shrink-0 shadow-2xs">
                        <Icon className="size-4" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold tracking-wider uppercase text-spruce-500">
                          {subcategoryTag}
                        </div>
                        <h3 className="text-sm font-semibold text-spruce-900 group-hover:text-spruce-950 transition-colors">
                          {title}
                        </h3>
                      </div>
                    </div>

                    <span className="text-[9.5px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded-[2px] bg-spruce-900/5 text-spruce-700 border border-charcoal-100 shrink-0">
                      {badge}
                    </span>
                  </div>

                  <p className="text-xs text-spruce-600 font-normal leading-relaxed line-clamp-3">
                    {description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-charcoal-100/60 flex items-center justify-between text-xs font-medium text-spruce-700 group-hover:text-spruce-900">
                  <span className="text-[11px] group-hover:underline">Open Configuration</span>
                  <div className="size-6 rounded-[2px] border border-charcoal-100 bg-[#faf8f2] flex items-center justify-center text-spruce-400 group-hover:text-spruce-900 group-hover:bg-pure-white transition-all">
                    <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="p-8 text-center bg-pure-white rounded border border-charcoal-100 space-y-2">
              <p className="text-sm font-semibold text-spruce-900">No settings found</p>
              <p className="text-xs text-spruce-500">
                No configurations matched &quot;{searchQuery}&quot;. Try clearing your search query.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Live Ecosystem Health, Quick Actions & Architecture Sidebar */}
        <div className="lg:col-span-4 xl:col-span-4 space-y-4">
          {/* Live Ecosystem Health Card */}
          <div className="bg-pure-white p-5 rounded-[2px] border border-charcoal-100 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal-100">
              <div className="flex items-center gap-2">
                <Activity className="size-4 text-emerald-600" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-spruce-900">
                  Ecosystem Live Status
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                All Systems Operational
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-spruce-800">
                  <Mail className="size-3.5 text-spruce-600" />
                  <span>Outbound Mailbox Engine</span>
                </div>
                <Link
                  href="/settings/email"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-800"
                >
                  <CheckCircle2 className="size-3 text-emerald-600" />
                  <span>OAuth Ready</span>
                </Link>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-spruce-800">
                  <Sparkles className="size-3.5 text-spruce-600" />
                  <span>Autonomous Agent Barney</span>
                </div>
                <Link
                  href="/agent/outbound"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-800"
                >
                  <CheckCircle2 className="size-3 text-emerald-600" />
                  <span>Online</span>
                </Link>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-spruce-800">
                  <KeyRound className="size-3.5 text-spruce-600" />
                  <span>BYOK AI Key Vault</span>
                </div>
                <Link
                  href="/settings/ai"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-800"
                >
                  <CheckCircle2 className="size-3 text-emerald-600" />
                  <span>AES-256 Vaulted</span>
                </Link>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-spruce-800">
                  <Facebook className="size-3.5 text-spruce-600" />
                  <span>Meta Lead Ad Webhook</span>
                </div>
                <Link
                  href="/settings/lead-sync"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-spruce-600 hover:text-spruce-900"
                >
                  <span>Configured</span>
                </Link>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-spruce-800">
                  <Receipt className="size-3.5 text-spruce-600" />
                  <span>ERPNext Ledger Sync</span>
                </div>
                <Link
                  href="/settings/erpnext"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-spruce-600 hover:text-spruce-900"
                >
                  <span>Ready</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Operations Bar */}
          <div className="bg-pure-white p-5 rounded-[2px] border border-charcoal-100 shadow-2xs space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-spruce-700">
              Frequent Actions
            </h3>
            <div className="space-y-1.5">
              <Link
                href="/settings/email"
                className="flex items-center justify-between p-2 rounded hover:bg-[#faf7ee] text-xs text-spruce-800 font-medium group transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Mail className="size-3.5 text-spruce-600" />
                  <span>Connect New Email Inbox</span>
                </div>
                <ArrowUpRight className="size-3.5 text-spruce-400 group-hover:text-spruce-900" />
              </Link>

              <Link
                href="/settings/ai"
                className="flex items-center justify-between p-2 rounded hover:bg-[#faf7ee] text-xs text-spruce-800 font-medium group transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="size-3.5 text-spruce-600" />
                  <span>Configure Custom AI Keys</span>
                </div>
                <ArrowUpRight className="size-3.5 text-spruce-400 group-hover:text-spruce-900" />
              </Link>

              <Link
                href="/settings/integrations"
                className="flex items-center justify-between p-2 rounded hover:bg-[#faf7ee] text-xs text-spruce-800 font-medium group transition-colors"
              >
                <div className="flex items-center gap-2">
                  <PlugZap className="size-3.5 text-spruce-600" />
                  <span>Deploy JavaScript Chat SDK</span>
                </div>
                <ArrowUpRight className="size-3.5 text-spruce-400 group-hover:text-spruce-900" />
              </Link>

              <Link
                href="/settings/properties"
                className="flex items-center justify-between p-2 rounded hover:bg-[#faf7ee] text-xs text-spruce-800 font-medium group transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Braces className="size-3.5 text-spruce-600" />
                  <span>Add Lead Custom Field</span>
                </div>
                <ArrowUpRight className="size-3.5 text-spruce-400 group-hover:text-spruce-900" />
              </Link>
            </div>
          </div>

          {/* Infrastructure & Security Architecture Card */}
          <div className="bg-[#faf8f2] p-5 rounded-[2px] border border-charcoal-100 shadow-2xs space-y-3 text-spruce-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-spruce-900 uppercase tracking-wider">
              <Server className="size-3.5 text-spruce-700" />
              <span>Workspace Infrastructure</span>
            </div>

            <div className="space-y-2 text-xs divide-y divide-charcoal-100/60 font-mono">
              <div className="flex justify-between items-center pt-1.5">
                <span className="text-spruce-500 font-sans">Cloud Region</span>
                <span className="font-semibold text-spruce-900">AWS us-east-1</span>
              </div>
              <div className="flex justify-between items-center pt-1.5">
                <span className="text-spruce-500 font-sans">Database Engine</span>
                <span className="font-semibold text-spruce-900">PostgreSQL 16 (SSL)</span>
              </div>
              <div className="flex justify-between items-center pt-1.5">
                <span className="text-spruce-500 font-sans">Encryption Standard</span>
                <span className="font-semibold text-emerald-700">AES-256-GCM</span>
              </div>
              <div className="flex justify-between items-center pt-1.5">
                <span className="text-spruce-500 font-sans">API Gateway</span>
                <span className="font-semibold text-spruce-900">Fastify / Node 20</span>
              </div>
            </div>

            {/* Legal compliance links */}
            <div className="pt-3 border-t border-charcoal-100/80 flex items-center justify-between text-[11px] text-spruce-600 font-sans">
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline flex items-center gap-1"
              >
                <span>Privacy Policy</span>
                <ExternalLink className="size-2.5" />
              </a>
              <span>•</span>
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline flex items-center gap-1"
              >
                <span>Terms of Service</span>
                <ExternalLink className="size-2.5" />
              </a>
              <span>•</span>
              <span className="text-emerald-700 font-medium">Google API Verified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}