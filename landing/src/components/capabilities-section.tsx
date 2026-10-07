"use client";

import { LayoutGrid, Settings, Zap, BarChart, Database, Network } from "lucide-react";

export function CapabilitiesSection() {
  const capabilities = [
    {
      title: "Core CRM Records",
      description: "Manage contacts, companies, deals, tasks, meetings, and quotes with linked records and timelines.",
      icon: Database,
    },
    {
      title: "Configurable Pipelines",
      description: "Map out multiple sales pipelines with customizable stages to match the way your deals actually close.",
      icon: LayoutGrid,
    },
    {
      title: "Custom Properties",
      description: "Capture the exact data you need with property groups, custom field types, and validation rules.",
      icon: Settings,
    },
    {
      title: "Workflow Automation",
      description: "We build custom automations to handle routing, handoffs, and follow-ups without manual data entry.",
      icon: Zap,
    },
    {
      title: "Custom Integrations",
      description: "Connect Rhinover to the tools your team already uses, from forms to billing systems.",
      icon: Network,
    },
    {
      title: "Reporting & Views",
      description: "Use global search, AND/OR filters, and saved views to quickly track the metrics that matter.",
      icon: BarChart,
    },
  ];

  return (
    <section className="bg-white px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto max-w-[1220px]">
        <div className="mb-12 md:mb-16">
          <p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#505f52] sm:text-[11px]">Everything you need</p>
          <h2 className="mt-3 max-w-[630px] text-[clamp(2rem,4.8vw,3.5rem)] font-medium leading-[1.03] tracking-[-.05em] text-[#12342b]">A system designed for flexibility.</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 sm:gap-8 lg:gap-10">
          {capabilities.map((cap) => (
            <article key={cap.title} className="flex flex-col gap-3 sm:gap-4 rounded-xl border border-[#edf0e8] bg-[#fdfdfb] p-6 sm:p-8 transition-shadow hover:shadow-sm">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#eaf0e3] text-[#3e5f49]">
                <cap.icon size={22} strokeWidth={1.5} />
              </span>
              <div className="mt-2">
                <h3 className="text-[16px] font-semibold text-[#163e39]">{cap.title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-[#505f52]">{cap.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
