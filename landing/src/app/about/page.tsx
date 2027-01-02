import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";

export const metadata = pageMetadata({
  title: "About Rhinover",
  description:
    "Rhinover is a customizable CRM and business operating system built for growing businesses.",
  path: "/about",
});

const proofMetrics = [
  { value: "< 2 min", label: "Target First-Response SLA" },
  { value: "Flat tiers", label: "5 Seats on Pro • 15 on Growth" },
  { value: "100%", label: "Customizable TypeScript Core" },
  { value: "Native", label: "Exotel, Twilio, WhatsApp & Mail" },
];

const corePillars = [
  {
    number: "01",
    icon: "/68002cb2338df4458e19e599_trophy.svg",
    iconAlt: "Ready-to-use CRM emblem",
    title: "Ready-to-Use CRM",
    desc: "A free, flexible starting point for teams moving beyond spreadsheets with built-in speed-to-lead SLAs from day one.",
    bullets: [
      "Kanban pipelines, tasks, goals & branded forms",
      "Instant RhinoSDK capture & round-robin routing",
    ],
  },
  {
    number: "02",
    icon: "/68116894c370ea3e44d835fa_ai-em.svg",
    iconAlt: "Custom core engineering emblem",
    title: "Custom Core Engineering",
    desc: "Dedicated scoping and development of custom modules, pipelines, and automations for complex multi-team workflows.",
    bullets: [
      "Direct TypeScript core — zero brittle plugin chains",
      "Custom objects, ERPNext sync & tailored handoffs",
    ],
  },
  {
    number: "03",
    icon: "/682e1791a330abb9e039ae4f_lock-em.svg",
    iconAlt: "Uncompromising speed and security emblem",
    title: "Uncompromising Speed & Security",
    desc: "Engineered to stay fast, predictable, and secure for everyday revenue operations across growing sales floors.",
    bullets: [
      "Role-based workspace access & audit visibility",
      "Encrypted credentials with predictable flat team pricing",
    ],
  },
];

const principles = [
  {
    title: "Software adapts to you",
    desc: "Your handoffs, stages, and qualification rules shape the CRM — never the other way around.",
  },
  {
    title: "Speed beats bloated features",
    desc: "Every screen is optimized so reps can dial, follow up, and close without clicking through five menus.",
  },
  {
    title: "Flat pricing scales with teams",
    desc: "Adding a new rep, coordinator, or manager should grow revenue — not trigger a billing surprise.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] overflow-x-clip text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125]">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "About", path: "/about" },
        ])}
      />
      <TacticalNavbar />

      {/* Editorial Hero */}
      <section className="pt-32 sm:pt-36 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-12 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto text-center">
          <div className="relative inline-flex items-center mb-6">
            <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
              <Sparkles className="size-3.5 text-[#103d34]" />
              OUR COMPANY &bull; BUILT FOR MODERN SALES OPS
            </span>
            <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>

          <h1 className="font-newsreader text-[38px] sm:text-[54px] lg:text-[66px] font-normal leading-[1.04] tracking-[-0.02em] text-[#111827] mb-6 max-w-[900px] mx-auto [text-wrap:balance]">
            A CRM shaped around how your team actually sells.
          </h1>

          <p className="text-[17px] sm:text-[20px] leading-[1.6] text-[#4b5563] max-w-[700px] mx-auto mb-9 [text-wrap:balance]">
            Rhinover is a customizable speed-to-lead CRM and sales operating system helping growing teams respond faster, stay aligned, and close more deals on predictable flat team plans.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/register"
              className="group w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1b5144] hover:shadow-md hover:-translate-y-0.5"
            >
              <span>Start Free Workspace</span>
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/custom-crm"
              className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#cbd5c4] bg-white px-7 text-sm font-medium text-[#294838] shadow-xs transition hover:bg-[#f7f8f4]"
            >
              Explore Custom Builds
            </Link>
          </div>

          {/* Floating panoramic editorial illustration (no border/box) */}
          <div className="mt-10 sm:mt-14">
            <div className="hidden md:block">
              <Image
                src="/editorial/workflow-network-wide.png"
                alt="Connected sales operations workflow across leads, deals, and team handoffs"
                width={2000}
                height={1222}
                priority
                className="max-w-[1040px] mx-auto w-full h-auto object-contain"
              />
            </div>
            <div className="md:hidden">
              <Image
                src="/editorial/workflow-network-compact.png"
                alt="Connected sales operations workflow across leads, deals, and team handoffs"
                width={2560}
                height={1373}
                priority
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Proof Metrics Band */}
      <section className="bg-white border-y border-[#e9eee8]">
        <div className="max-w-[1240px] mx-auto grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#e9eee8]">
          {proofMetrics.map((metric) => (
            <div key={metric.label} className="px-6 py-8 sm:py-10 text-center">
              <p className="font-newsreader text-[34px] sm:text-[42px] font-normal tracking-[-0.02em] text-[#032125] leading-none">
                {metric.value}
              </p>
              <p className="mt-2.5 text-xs sm:text-[13px] font-medium text-[#4b5563]">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Three Numbered Core Pillars */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#fffcf6]">
        <div className="max-w-[1240px] mx-auto">
          <div className="max-w-[760px] mx-auto text-center mb-14 sm:mb-16">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                WHAT IS RHINOVER?
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[44px] font-normal tracking-[-0.02em] text-[#111827] mb-5 leading-tight">
              Built as a foundation, not a straitjacket.
            </h2>
            <p className="text-[16px] sm:text-[17px] leading-[1.7] text-[#4b5563]">
              Manage leads, contacts, companies, deals, tasks, meetings, quotes, and workflows in one connected system — start self-serve for free, or partner with our engineers to build around your exact process.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {corePillars.map((item) => (
              <div
                key={item.number}
                className="bg-white border border-[#e5e7eb] rounded-[24px] p-8 flex flex-col justify-between transition hover:border-[#ccd6c3] hover:shadow-md hover:-translate-y-0.5 duration-200"
              >
                <div>
                  <div className="flex items-start justify-between mb-6">
                    <Image
                      src={item.icon}
                      alt={item.iconAlt}
                      width={36}
                      height={36}
                      className="size-9 object-contain shrink-0"
                    />
                    <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#6b7280]">
                      {item.number}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-[#0b363b] mb-3 tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-[14.5px] leading-relaxed text-[#4b5563] mb-6">
                    {item.desc}
                  </p>
                </div>

                <ul className="space-y-2.5 pt-5 border-t border-[#f0f2ee]">
                  {item.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-[13.5px] text-[#374151]"
                    >
                      <Check size={15} className="text-[#15803d] shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two-Track Operating Model */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e9eee8]">
        <div className="max-w-[1240px] mx-auto">
          <div className="max-w-[740px] mx-auto text-center mb-12 sm:mb-14">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                TWO WAYS TO DEPLOY
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[44px] font-normal tracking-[-0.02em] text-[#111827] leading-tight">
              Start fast on your own, or build with our engineers.
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 sm:gap-8">
            <div className="rounded-[24px] bg-[#edf7f4] p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="inline-block size-2 rounded-full bg-[#15803d]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#166534]">
                    TRACK 01 &bull; SELF-SERVE
                  </span>
                </div>
                <h3 className="font-newsreader text-[28px] sm:text-[34px] font-normal text-[#111827] leading-tight mb-4">
                  Self-Serve Workspace
                </h3>
                <p className="text-[15px] leading-relaxed text-[#374151] mb-6">
                  Launch a clean CRM workspace in under two minutes. Configure pipelines, branded lead forms, countdown SLAs, role templates, and revenue goals with zero implementation wait.
                </p>
                <ul className="space-y-2.5 text-[14px] text-[#1f2937] mb-8">
                  {[
                    "Free starting tier with core CRM & Kanban pipelines",
                    "Custom properties, saved views & goal pacing dashboards",
                    "Native email, calendar, WhatsApp & telephony setup",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check size={16} className="text-[#15803d] shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/register"
                className="group inline-flex w-fit h-11 items-center gap-2 rounded-full bg-[#123e34] px-7 text-sm font-semibold text-white transition hover:bg-[#1b5144]"
              >
                <span>Create Free Account</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="rounded-[24px] bg-[#f1f6fb] p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="inline-block size-2 rounded-full bg-[#1d4ed8]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#1e40af]">
                    TRACK 02 &bull; BESPOKE
                  </span>
                </div>
                <h3 className="font-newsreader text-[28px] sm:text-[34px] font-normal text-[#111827] leading-tight mb-4">
                  Bespoke Engineering Build
                </h3>
                <p className="text-[15px] leading-relaxed text-[#374151] mb-6">
                  When standard pipelines are not enough, partner directly with Rhinover&apos;s engineers to ship custom objects, ERP synchronization, and multi-step automations in focused sprints.
                </p>
                <ul className="space-y-2.5 text-[14px] text-[#1f2937] mb-8">
                  {[
                    "Bespoke records for fleets, properties, candidates & projects",
                    "ERPNext accounting sync & internal API integrations",
                    "Concierge data migration & team onboarding support",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check size={16} className="text-[#1d4ed8] shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/onboarding"
                className="group inline-flex w-fit h-11 items-center gap-2 rounded-full bg-[#032125] px-7 text-sm font-semibold text-white transition hover:bg-[#0b363b]"
              >
                <span>Scope a Custom Build</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Founding Mission Showcase */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#fffcf6]">
        <div className="max-w-[1240px] mx-auto">
          <div className="bg-[#00191c] text-white p-8 sm:p-12 md:p-16 rounded-[28px] border border-white/10 grid lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-14 items-center shadow-xl shadow-[#032125]/10">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#abffae] mb-3">
                <Sparkles className="size-3.5 text-[#abffae]" />
                <span>FOUNDING MISSION</span>
              </div>
              <h2 className="font-newsreader text-[32px] sm:text-[44px] font-normal text-white leading-tight mb-6">
                Why Rhinover Exists
              </h2>
              <p className="text-[16px] leading-[1.7] text-[#a1c2c6] mb-5">
                Growing businesses outgrow spreadsheets quickly, yet traditional CRMs stay too rigid or expensive to customize. When teams try to squeeze unique operations into generic software, adoption stalls and per-user bills spiral.
              </p>
              <p className="text-[16px] leading-[1.7] text-[#a1c2c6] mb-8">
                Rhinover closes that gap with a fast, customizable core — simple enough for self-serve setup, and flexible enough for our engineers to mirror your exact handoffs.
              </p>

              <div className="grid sm:grid-cols-3 gap-5 pt-7 border-t border-white/10">
                {principles.map((p) => (
                  <div key={p.title}>
                    <h3 className="text-sm font-semibold text-white mb-1.5">{p.title}</h3>
                    <p className="text-xs leading-relaxed text-[#a1c2c6]">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-full bg-white/5 p-8 rounded-[20px] border border-white/10 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">
                Move past rigid software
              </h3>
              <p className="text-sm text-[#a1c2c6] mb-7 leading-relaxed">
                Most CRMs force businesses to adapt to the software. Rhinover adapts to the business.
              </p>
              <div className="space-y-3">
                <Link
                  href="/register"
                  className="group flex h-12 items-center justify-center gap-2 rounded-full bg-[#abffae] px-6 text-sm font-semibold text-[#00191c] transition hover:bg-[#95ed99] hover:shadow-[0_4px_14px_rgba(171,255,174,0.3)] w-full"
                >
                  <span>Get started today</span>
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/contact"
                  className="flex h-11 items-center justify-center rounded-full border border-white/20 px-6 text-sm font-medium text-white transition hover:bg-white/10 w-full"
                >
                  Contact the Founder
                </Link>
              </div>
            </div>
          </div>

          {/* Founder, Team & Location */}
          <div className="mt-10 rounded-[24px] border border-[#dce3da] bg-white p-8 sm:p-10 grid md:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#155e4d] mb-2">
                FOUNDER &amp; HEADQUARTERS
              </p>
              <h2 className="font-newsreader text-[28px] sm:text-[36px] font-normal text-[#0b363b] leading-tight mb-3">
                Built independently in Pune, India.
              </h2>
              <p className="text-[15px] leading-[1.7] text-[#4b5563] mb-4">
                Rhinover is founded and engineered by <strong className="text-[#0b363b]">Atharva Karval</strong> in Pune, Maharashtra. We are currently onboarding early design-partner sales teams directly — meaning when you reach out, you talk to the engineer building the product.
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#0b363b]">
                <a href="mailto:support@rhinover.com" className="font-semibold underline underline-offset-4">
                  support@rhinover.com
                </a>
                <a
                  href="https://github.com/atharvakarval-dev/rhinover"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline underline-offset-4"
                >
                  GitHub Repository
                </a>
                <Link href="/contact" className="font-semibold underline underline-offset-4">
                  Contact Page
                </Link>
              </div>
            </div>
            <div className="rounded-2xl border border-[#e3e9e1] bg-[#f7f9f5] p-6 space-y-3 text-sm text-[#374151]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#54645e]">Founder</p>
                <p className="font-semibold text-[#0b363b]">Atharva Karval</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#54645e]">Location</p>
                <p className="font-semibold text-[#0b363b]">Pune, Maharashtra, India (IST)</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#54645e]">Stage</p>
                <p className="font-semibold text-[#0b363b]">Early Access &amp; Design Partners</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <RhinoverTicketFooter />
    </main>
  );
}
