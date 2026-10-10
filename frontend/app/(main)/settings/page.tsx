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
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* Customer.io Architectural Header */}
      <div className="pb-2 border-b border-charcoal-100">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase bg-spruce-mist text-spruce-800 border border-spruce-200 mb-2">
          <Settings className="w-3 h-3 text-spruce-700" />
          System Configuration & Ecosystem Controls
        </div>
        <h1 className="text-3xl lg:text-4xl font-normal tracking-tight text-spruce-950 font-display">
          Workspace <span className="text-[#863d1c]">Settings</span> & Data <span className="text-[#123a88]">Architecture</span>
        </h1>
        <p className="text-sm text-spruce-800/70 mt-1 max-w-2xl font-light leading-relaxed">
          Configure schema extensibility, shared filter views, team authentication credentials, and platform automations.
        </p>
      </div>

      <div className="bg-pure-white rounded-[2px] border border-charcoal-100 overflow-hidden divide-y divide-charcoal-100">
        <nav aria-label="Settings navigation">
          {settingsItems.map(({ title, description, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-4 p-5 transition-all duration-150 hover:bg-cream-100/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-verdant-300"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[2px] bg-spruce-mist text-spruce-800 border border-spruce-200 group-hover:bg-spruce-700 group-hover:text-cream-50 transition-colors">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-[475] text-spruce-950 group-hover:text-spruce-800">
                  {title}
                </span>
                <span className="mt-0.5 block text-xs text-spruce-700/80 font-light">
                  {description}
                </span>
              </span>
              <div className="size-8 rounded-full flex items-center justify-center text-spruce-400 group-hover:text-spruce-950 group-hover:bg-spruce-100 transition-colors">
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}