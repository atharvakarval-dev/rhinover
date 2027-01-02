import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  Check,
  Database,
  Network,
  Settings2,
  Sparkles,
  Zap,
} from "lucide-react";
import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { CustomBuildSection } from "@/components/deal-story-sections";

export const metadata = pageMetadata({
  title: "Custom CRM Implementation & Development",
  description:
    "When off-the-shelf software doesn't fit, Rhinover provides the foundation to build a system shaped exactly around your business process.",
  path: "/custom-crm",
});

const capabilities = [
  {
    number: "01",
    title: "Custom modules & records",
    desc: "Track the unique objects your business runs on — properties, fleets, students, placements, or equipment.",
    deliverable: "Dedicated tables, APIs & views",
    icon: Blocks,
  },
  {
    number: "02",
    title: "Bespoke automation",
    desc: "Automate handoffs, routing, SLA escalations, and follow-ups without fragile third-party connectors.",
    deliverable: "Native event & trigger engine",
    icon: Zap,
  },
  {
    number: "03",
    title: "Tailored integrations",
    desc: "Connect Rhinover directly to proprietary tools, ERPNext ledgers, billing systems, and internal databases.",
    deliverable: "Two-way REST & webhook sync",
    icon: Network,
  },
  {
    number: "04",
    title: "Process mapping",
    desc: "Mirror your pipelines, qualification criteria, roles, and stage rules directly to proven team workflows.",
    deliverable: "End-to-end schema blueprint",
    icon: Settings2,
  },
];

const deliveryPhases = [
  {
    phase: "Phase 01",
    timeline: "Week 1",
    title: "Workflow Audit & Data Schema",
    desc: "We shadow your sales and ops handoffs, define custom objects and field relationships, and lock the architecture blueprint before writing a line of code.",
  },
  {
    phase: "Phase 02",
    timeline: "Week 2",
    title: "Core Modules, Automations & Integrations",
    desc: "Our engineers build directly inside Rhinover's TypeScript core — shipping your custom modules, role rules, SLA timers, and external API integrations.",
  },
  {
    phase: "Phase 03",
    timeline: "Week 3",
    title: "Migration, QA & Team Rollout",
    desc: "We migrate legacy spreadsheet or CRM data cleanly, run end-to-end verification with your leads, and onboard every team member smoothly.",
  },
];

export default function CustomCRMPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] overflow-x-clip text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125]">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Solutions", path: "/solutions" },
          { name: "Custom CRM", path: "/custom-crm" },
        ])}
      />
      <TacticalNavbar />

      {/* Warm Cream Hero (blends cleanly with transparent TacticalNavbar) */}
      <section className="pt-32 sm:pt-36 pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div>
            <div className="relative inline-flex items-center mb-6">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
                <Sparkles className="size-3.5 text-[#103d34]" />
                BESPOKE ARCHITECTURE &bull; DIRECT CORE ENGINEERING
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>

            <h1 className="font-newsreader text-[38px] sm:text-[54px] lg:text-[62px] font-normal leading-[1.04] tracking-[-0.02em] text-[#111827] mb-6 [text-wrap:balance]">
              Custom CRM Development, Built on Real Core Code.
            </h1>

            <p className="text-[17px] sm:text-[19px] leading-[1.65] text-[#4b5563] max-w-[600px] mb-9 [text-wrap:balance]">
              When off-the-shelf software doesn&apos;t fit, Rhinover gives you a modern foundation — and direct engineering access to build a CRM shaped around your exact business process.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-9">
              <Link
                href="/onboarding"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1b5144] hover:shadow-md hover:-translate-y-0.5"
              >
                <span>Discuss your custom build</span>
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#schema-freedom"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#cbd5c4] bg-white px-7 text-sm font-medium text-[#294838] shadow-xs transition hover:bg-[#f7f8f4]"
              >
                Compare Data Models
              </a>
            </div>

            {/* 3 Compact Proof Badges */}
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-6 border-t border-[#e9eee8] text-xs sm:text-[13px] font-medium text-[#374151]">
              <div className="flex items-center gap-2">
                <Check size={15} className="text-[#15803d]" strokeWidth={2.5} />
                <span>Direct TypeScript Core</span>
              </div>
              <div className="flex items-center gap-2">
                <Check size={15} className="text-[#15803d]" strokeWidth={2.5} />
                <span>No Plugin Bloat</span>
              </div>
              <div className="flex items-center gap-2">
                <Check size={15} className="text-[#15803d]" strokeWidth={2.5} />
                <span>1–3 Week Sprints</span>
              </div>
            </div>
          </div>

          {/* Floating transparent editorial illustration (no border/box) */}
          <div className="flex items-center justify-center">
            <Image
              src="/editorial/architect-graph.png"
              alt="Custom CRM object graph and workflow architecture"
              width={1168}
              height={1288}
              priority
              className="w-full max-w-[380px] lg:max-w-[440px] h-auto object-contain mx-auto"
            />
          </div>
        </div>
      </section>

      {/* Core Capabilities Grid (visible on ALL viewports) */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e9eee8]">
        <div className="max-w-[1240px] mx-auto">
          <div className="max-w-[740px] mb-12 sm:mb-14">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                CAPABILITIES INCLUDED
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[44px] font-normal tracking-[-0.02em] text-[#111827] leading-tight">
              Everything required to replace rigid CRMs and internal spreadsheets.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {capabilities.map((cap) => (
              <div
                key={cap.number}
                className="rounded-[20px] border border-[#e5e7eb] bg-[#fffcf6] p-6 sm:p-7 flex flex-col justify-between transition hover:border-[#ccd6c3] hover:shadow-md hover:-translate-y-0.5 duration-200"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <cap.icon size={22} className="text-[#103d34]" strokeWidth={1.85} />
                    <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#6b7280]">
                      {cap.number}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#0b363b] mb-2">
                    {cap.title}
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-[#4b5563]">
                    {cap.desc}
                  </p>
                </div>
                <p className="mt-5 pt-4 border-t border-[#eceee8] font-mono text-[11px] font-semibold text-[#166534]">
                  {cap.deliverable}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Unlimited Schema Freedom */}
      <section id="schema-freedom" className="scroll-mt-24 py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#fffcf6]">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center mb-14 max-w-[780px] mx-auto">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                UNLIMITED SCHEMA FREEDOM
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[46px] font-normal tracking-[-0.02em] text-[#111827] mb-4 leading-tight">
              Break free from the generic data model.
            </h2>
            <p className="text-[16px] sm:text-[17px] text-[#4b5563]">
              Off-the-shelf CRMs force you to bend complex operations into rigid &ldquo;Contacts &amp; Deals&rdquo; tables. Rhinover models your real business objects natively.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-10 mb-14">
            <div className="border border-[#e5e7eb] bg-white p-8 sm:p-10 rounded-[24px] relative overflow-hidden shadow-xs">
              <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                <Database size={120} />
              </div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#863d1c] mb-6">
                Standard Rigid CRM
              </h3>

              <div className="space-y-3 relative z-10">
                {["Companies", "Contacts", "Deals"].map((obj) => (
                  <div
                    key={obj}
                    className="bg-[#fcfcf9] border border-[#e5e7eb] p-4 rounded-xl flex items-center justify-between"
                  >
                    <span className="font-medium text-[#111827]">{obj}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#9ca3af]">
                      Locked
                    </span>
                  </div>
                ))}
                <div className="border border-dashed border-[#863d1c]/35 p-4 rounded-xl flex items-center justify-center bg-[#fdf0e9]/60 mt-2">
                  <span className="text-[13px] text-[#863d1c] font-medium text-center">
                    Where do properties, vehicles, or candidate placements go?
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-[#123e34] bg-[#00191c] p-8 sm:p-10 rounded-[24px] relative overflow-hidden shadow-lg shadow-[#032125]/10">
              <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                <Database size={120} color="white" />
              </div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#abffae] mb-6">
                Rhinover Custom CRM
              </h3>

              <div className="space-y-3 relative z-10">
                {["Companies", "Contacts", "Deals"].map((obj) => (
                  <div
                    key={obj}
                    className="bg-[#0b363b] border border-[#1b5144] p-4 rounded-xl flex items-center justify-between"
                  >
                    <span className="font-medium text-white">{obj}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#a1c2c6]">
                      Extensible
                    </span>
                  </div>
                ))}

                {[
                  { name: "Vehicles & Fleets", rel: "1 → Many Deals" },
                  { name: "Properties & Units", rel: "Linked to Contacts" },
                  { name: "Candidate Placements & Payouts", rel: "Auto-invoiced" },
                ].map((custom, i) => (
                  <div key={custom.name} className={`relative flex gap-3 ${i === 0 ? "pt-2" : ""}`}>
                    <div className="w-px bg-gradient-to-b from-[#abffae] to-[#abffae]/30 ml-6 absolute top-0 bottom-0" />
                    <div className="bg-[#abffae]/15 border border-[#abffae]/30 p-3.5 sm:p-4 rounded-xl flex-1 ml-[40px] relative flex flex-wrap items-center justify-between gap-2">
                      <div className="absolute -left-[40px] top-1/2 w-[40px] h-px bg-[#abffae]/40" />
                      <span className="font-semibold text-sm text-[#abffae] flex items-center gap-2">
                        <Check size={14} className="text-[#abffae] shrink-0" />
                        {custom.name}
                      </span>
                      <span className="font-mono text-[10px] text-white/75 uppercase tracking-wider">
                        {custom.rel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Floating Custom Field Criteria Showcase */}
          <div className="rounded-[24px] bg-[#edf7f4] p-6 sm:p-10 grid lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-12 items-center">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#166534]">
                CUSTOM FIELDS &amp; QUALIFICATION
              </span>
              <h3 className="font-newsreader text-[28px] sm:text-[36px] font-normal text-[#111827] leading-tight mt-2 mb-4">
                Every field, owner rule, and SLA tuned to your ops.
              </h3>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#374151] mb-6">
                Configure lead sources, territory routing, deal owner policies, SLA thresholds, and custom qualification attributes without waiting on enterprise admin consultants.
              </p>
              <Link
                href="/onboarding"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-[#123e34] px-6 text-sm font-semibold text-white transition hover:bg-[#1b5144]"
              >
                <span>Map Your Schema With Us</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="flex items-center justify-center">
              <Image
                src="/crm-setup-criteria-visual.png"
                alt="Rhinover custom CRM setup criteria and field architecture"
                width={2000}
                height={1184}
                className="w-full h-auto max-w-[560px] object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3-Phase Engineering Delivery Timeline */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e9eee8]">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center max-w-[740px] mx-auto mb-14">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                FOCUSED DELIVERY
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[44px] font-normal tracking-[-0.02em] text-[#111827] leading-tight">
              From workflow audit to live rollout in weeks, not quarters.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            {deliveryPhases.map((item) => (
              <div
                key={item.phase}
                className="rounded-[24px] border border-[#e5e7eb] bg-[#fffcf6] p-8 flex flex-col"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#103d34] bg-[#edf7ed] border border-[#c4e3c4] px-2.5 py-1 rounded-[4px]">
                    {item.phase}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#6b7280]">
                    {item.timeline}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-[#0b363b] mb-2.5">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4b5563]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content using Landing Page components */}
      <CustomBuildSection />

      <RhinoverTicketFooter />
    </main>
  );
}
