import Link from "next/link";
import { ArrowUpRight, Braces, ListFilter, PlugZap, Settings } from "lucide-react";

import { Card } from "@/components/ui/card";

const settingsItems = [
  {
    title: "Custom Properties",
    description: "Manage custom fields and attributes for contacts, companies, and deals.",
    href: "/settings/properties",
    icon: Braces,
  },
  {
    title: "Saved Views & Filters",
    description: "Configure reusable segmented views, dynamic columns, and batch workflows.",
    href: "/settings/views",
    icon: ListFilter,
  },
  {
    title: "Integrations & APIs",
    description: "Manage connected services, Calendly automation, and security tokens.",
    href: "/settings/integrations",
    icon: PlugZap,
  },
];

export default function SettingsPage() {
  return (
    <div className="w-full max-w-5xl space-y-6">
      {/* Customer.io Architectural Header */}
      <div className="pb-3 border-b border-charcoal-100">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-3">
          <Settings className="size-3.5 text-spruce-600" />
          System Configuration & Ecosystem Controls
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
          Workspace Settings & Data Architecture
        </h1>
        <p className="text-sm text-spruce-mist mt-1 max-w-2xl font-normal leading-relaxed">
          Configure schema extensibility, shared filter views, team authentication credentials, and platform automations.
        </p>
      </div>

      <div className="bg-pure-white rounded-[2px] border border-charcoal-100 overflow-hidden divide-y divide-charcoal-100 shadow-xs">
        <nav aria-label="Settings navigation">
          {settingsItems.map(({ title, description, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-4 p-5 transition-all duration-150 hover:bg-charcoal-mist/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-verdant-300"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[3px] bg-spruce-900/5 text-spruce-700 border border-charcoal-100 group-hover:bg-spruce-900 group-hover:text-pure-white group-hover:border-spruce-900 transition-all shadow-xs">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold text-spruce-900 group-hover:text-spruce-950">
                  {title}
                </span>
                <span className="mt-0.5 block text-xs text-spruce-mist font-normal">
                  {description}
                </span>
              </span>
              <div className="size-8 rounded-[3px] border border-charcoal-100 bg-charcoal-mist flex items-center justify-center text-spruce-400 group-hover:text-spruce-900 group-hover:border-spruce-300 transition-colors">
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}