"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  FileText,
  Mail,
  MessageSquareText,
  Sparkles,
  Zap,
} from "lucide-react";

const stages = ["Intro scheduled", "Qualification", "Demo", "Proposal", "Contract"];

export function DealContextSection() {
  return (
    <section className="scroll-mt-24 bg-[#fffcf6] py-16 sm:py-24 lg:py-28 border-t border-[#ebebeb] px-5 sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-[1240px] items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 xl:gap-20">
        
        {/* Deal Dossier Visual (Left Column) */}
        <div className="hidden lg:block order-2 lg:order-1">
          <div className="overflow-hidden rounded-[20px] border border-[#e5e7eb] bg-white shadow-sm transition-all hover:shadow-md">
            {/* Header bar with security lock emblem */}
            <div className="flex items-center justify-between gap-3 border-b border-[#f3f4f6] bg-[#fdfdf9] px-5 py-3.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                <Image
                  src="/682e1791a330abb9e039ae4f_lock-em.svg"
                  alt="Enterprise security & SLA lock"
                  width={24}
                  height={28}
                  className="w-5 h-auto object-contain shrink-0"
                />
                <span className="hidden sm:inline-block font-mono text-xs font-bold tracking-[0.1em] text-[#111827]">
                  SAMPLE DEAL DOSSIER
                </span>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#edf7ed] border border-[#bbf7d0] px-2.5 py-1 font-mono text-[10px] font-bold text-[#15803d]">
                <span className="size-1.5 rounded-full bg-[#15803d] animate-pulse" />
                ACTIVE SLA · 02:45
              </span>
            </div>

            {/* Dossier Body */}
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#4b5563]">
                    Meridian Fleet Services
                  </p>
                  <h3 className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-[#111827]">
                    Fleet Telematics Rollout
                  </h3>
                  <p className="mt-1 flex items-center text-xs text-[#6b7280]">
                    <span>Inbound MagnetSDK</span>
                    <ChevronRight size={13} className="mx-1 text-[#9ca3af]" />
                    <span className="font-medium text-[#111827]">Demo Stage</span>
                  </p>
                </div>
                <div className="shrink-0 rounded-[12px] bg-[#f8faf7] border border-[#e5e7eb] px-4 py-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6b7280]">
                    Deal Value
                  </p>
                  <p className="mt-0.5 text-base sm:text-lg font-bold text-[#111827]">
                    ₹8,40,000
                  </p>
                </div>
              </div>

              {/* Pipeline Stage Bar */}
              <div className="mt-6">
                <div className="flex items-center gap-2">
                  {stages.map((stage, index) => (
                    <div key={stage} className="flex min-w-0 flex-1 items-center gap-1.5">
                      <div
                        title={stage}
                        className={`h-2 flex-1 rounded-full transition-colors ${
                          index < 2
                            ? "bg-[#1b4d47]"
                            : index === 2
                            ? "bg-[#2dd4bf]"
                            : "bg-[#e5e7eb]"
                        }`}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[11px] font-mono text-[#6b7280]">
                  <span>Stage: Qualification</span>
                  <span className="font-semibold text-[#111827]">Next: Solution Walkthrough</span>
                </div>
              </div>

              {/* Deal Meta Grid */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
                {[
                  ["TARGET CLOSE", "22 Oct 2026"],
                  ["PRIORITY", "High Value"],
                  ["OWNER", "Atharva Karval"],
                  ["COMMUNICATION", "WhatsApp & Call"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="min-w-0 rounded-[10px] border border-[#f3f4f6] bg-[#fcfcfb] p-3"
                  >
                    <p className="font-mono text-[9px] font-bold tracking-[0.08em] text-[#6b7280]">
                      {label}
                    </p>
                    <p className="mt-1 truncate text-xs font-semibold text-[#111827]">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Immediate Next Step Card */}
              <div className="mt-5 rounded-[12px] border border-[#e5e7eb] bg-[#f9faf6] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Zap size={13} className="text-[#15803d]" />
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111827]">
                      Next Step &amp; Automated Follow-up
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#6b7280]">
                    <CalendarDays size={12} /> Today, 4:30 PM
                  </span>
                </div>
                <p className="mt-1.5 text-xs sm:text-[13px] font-medium text-[#111827]">
                  Conduct 1-click cellular bridge call via Exotel with champion Maya Shah
                </p>
              </div>

              {/* Champion & Activity Bar with Verified Contact Emblem */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#f3f4f6] pt-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative shrink-0">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#fef3c7] font-mono text-xs font-bold text-[#b45309]">
                      MS
                    </span>
                    <div className="absolute -bottom-1 -right-1">
                      <Image
                        src="/68116893a6520b2eb77fa2c9_p%20verify-em.svg"
                        alt="Verified contact checkmark"
                        width={16}
                        height={18}
                        className="size-4 object-contain"
                      />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#111827] flex items-center gap-1.5">
                      <span>Maya Shah</span>
                      <span className="inline-flex items-center font-mono text-[9px] font-bold text-[#15803d] bg-[#edf7ed] px-1.5 py-0.2 rounded-xs">
                        VERIFIED
                      </span>
                    </p>
                    <p className="truncate font-mono text-[10px] text-[#6b7280]">
                      VP Operations · Decision Maker
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 text-[#4b5563]">
                  {[FileText, Clock3, MessageSquareText, Mail].map((Icon, idx) => (
                    <span
                      key={idx}
                      className="grid size-8 place-items-center rounded-md border border-[#e5e7eb] bg-white text-[#111827] hover:bg-[#f3f4f6] transition-colors cursor-pointer"
                    >
                      <Icon size={14} />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Story Text (Right Column) with Custom Emblems */}
        <div className="order-1 lg:order-2">
          {/* Eyebrow with highlighter strike matching HowItWorks */}
          <div className="flex items-center">
            <div className="relative inline-flex items-center">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                A DEAL IS MORE THAN A ROW
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
          </div>

          <h2 className="font-newsreader text-[34px] sm:text-[46px] lg:text-[54px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827] mt-4">
            Keep the whole story close.
          </h2>

          <p className="mt-4 text-sm sm:text-base text-[#4b5563] leading-relaxed max-w-[500px]">
            Value and stage tell you where a deal stands. The owner, decision makers, notes, tasks, and real-time SLA countdowns tell your team what to do about it.
          </p>

          {/* Structured Key Points featuring Trophy, Verified, and AI emblems */}
          <div className="mt-8 space-y-5">
            {/* Point 01: Trophy */}
            <div className="flex items-start gap-4 border-t border-[#111827] pt-4.5">
              <div className="shrink-0 pt-0.5">
                <Image
                  src="/68002cb2338df4458e19e599_trophy.svg"
                  alt="Trophy win rate emblem"
                  width={34}
                  height={34}
                  className="size-8 object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#111827]">01</span>
                  <h3 className="font-sans text-[15px] sm:text-base font-bold text-[#111827]">
                    Know what’s at stake
                  </h3>
                </div>
                <p className="mt-1 font-mono text-[12.5px] sm:text-[13px] text-[#4b5563] leading-relaxed">
                  Amount, currency, close date, SLA countdown, and priority stay attached to the opportunity so reps focus on closing high-value deals first.
                </p>
              </div>
            </div>

            {/* Point 02: Verified Person */}
            <div className="flex items-start gap-4 border-t border-[#111827] pt-4.5">
              <div className="shrink-0 pt-0.5">
                <Image
                  src="/68116893a6520b2eb77fa2c9_p%20verify-em.svg"
                  alt="Verified champion and decision makers emblem"
                  width={34}
                  height={38}
                  className="size-8 object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#111827]">02</span>
                  <h3 className="font-sans text-[15px] sm:text-base font-bold text-[#111827]">
                    Know who’s involved
                  </h3>
                </div>
                <p className="mt-1 font-mono text-[12.5px] sm:text-[13px] text-[#4b5563] leading-relaxed">
                  Keep the company, key contacts, rep owner, and verified buying roles organized in one shared dossier for seamless team collaboration.
                </p>
              </div>
            </div>

            {/* Point 03: AI Engine */}
            <div className="flex items-start gap-4 border-t border-[#111827] pt-4.5">
              <div className="shrink-0 pt-0.5">
                <Image
                  src="/68116894c370ea3e44d835fa_ai-em.svg"
                  alt="AI automation and speed-to-lead emblem"
                  width={34}
                  height={36}
                  className="size-8 object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#111827]">03</span>
                  <h3 className="font-sans text-[15px] sm:text-base font-bold text-[#111827]">
                    Know what happens next
                  </h3>
                </div>
                <p className="mt-1 font-mono text-[12.5px] sm:text-[13px] text-[#4b5563] leading-relaxed">
                  Never let deals go cold. Automated WhatsApp reminders, 1-click cellular bridge calls, and stage dwell alerts keep revenue momentum high.
                </p>
              </div>
            </div>
          </div>

          {/* Action Link Button */}
          <div className="mt-9">
            <Link
              href="/#pricing"
              className="inline-flex items-center justify-center rounded-full bg-[#1b4d47] hover:bg-[#143c37] px-7 sm:px-8 py-3.5 text-sm sm:text-[15px] font-semibold text-white transition-all shadow-sm hover:shadow"
            >
              <span>Explore Rhinover plans</span>
              <ArrowRight size={15} className="ml-2" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}

const workflowExamples = [
  {
    sector: "RECRUITMENT & STAFFING",
    steps: ["Inbound Candidate", "Resume Screen", "Interview Round", "Offer & Placement"],
    number: "01",
    highlight: "SLA: &lt; 15m screen",
  },
  {
    sector: "REAL ESTATE & DEVELOPERS",
    steps: ["Website Inquiry", "Buyer Qualify", "Site Visit Hosted", "Unit Booking"],
    number: "02",
    highlight: "Instant WhatsApp brochure",
  },
  {
    sector: "HIGH-TICKET B2B SERVICES",
    steps: ["Form Captured", "Discovery Call", "Custom Scope", "Contract Signed"],
    number: "03",
    highlight: "1-Click Exotel dialer",
  },
];

export function WorkflowExamplesSection() {
  return (
    <section className="relative overflow-hidden bg-[#032125] px-5 py-20 text-[#fffcf6] sm:px-8 sm:py-24 lg:px-12 lg:py-28 border-t border-[#0b363b]">
      {/* Subtle background ambient rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-8 size-[350px] rounded-full border border-white/[.07] sm:size-[520px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 top-20 size-[270px] rounded-full border border-white/[.05] sm:size-[420px]"
      />

      <div className="relative mx-auto max-w-[1240px]">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end md:gap-12">
          <div>
            <span className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#abffae] bg-[#00191c]/80 border border-[#abffae]/30 px-3 py-1 rounded-[2px] inline-block">
              YOUR PROCESS HAS ITS OWN SHAPE
            </span>
            <h2 className="font-newsreader text-[34px] sm:text-[46px] lg:text-[54px] font-normal leading-[1.04] tracking-[-0.02em] text-[#fffcf6] mt-4">
              Make the stages make sense to you.
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[#a1c2c6] pb-1">
            A recruitment team, a real estate firm, and a SaaS startup don’t move deals in the same way. Start with Rhinover’s battle-tested defaults, then scope pipeline stages around the exact steps your reps follow.
          </p>
        </div>

        {/* 3 Workflow Cards + Recruitment Qualification Matrix Visual */}
        <div className="mt-12 grid gap-5 md:grid-cols-3 sm:mt-16 sm:gap-6">
          {workflowExamples.map((workflow) => (
            <article
              key={workflow.number}
              className="group relative flex flex-col justify-between rounded-[20px] border border-white/[0.12] bg-white/[0.04] backdrop-blur-sm p-6 sm:p-7 transition-all duration-300 hover:border-[#abffae]/50 hover:bg-white/[0.07]"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                  <span className="font-mono text-xs font-bold tracking-[0.12em] text-[#abffae]">
                    {workflow.sector}
                  </span>
                  <span className="font-mono text-xs text-white/40">
                    {workflow.number}
                  </span>
                </div>

                <div className="mt-6 space-y-3">
                  {workflow.steps.map((step, idx) => (
                    <div key={step} className="flex items-center gap-3">
                      <span
                        className={`grid size-6 shrink-0 place-items-center rounded-full font-mono text-[10px] font-bold ${
                          idx === 0
                            ? "bg-[#abffae] text-[#032125]"
                            : "bg-white/10 text-white/70"
                        }`}
                      >
                        {idx === 0 ? <Check size={12} /> : idx + 1}
                      </span>
                      <span className="text-sm font-medium text-[#fffcf6]">
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <span
                  className="font-mono text-[11px] text-[#a1c2c6]"
                  dangerouslySetInnerHTML={{ __html: workflow.highlight }}
                />
                <Sparkles size={14} className="text-[#abffae]/70" />
              </div>
            </article>
          ))}
        </div>

        {/* Qualification Matrix Showcase showcasing recruit-matrix-img.png */}
        <div className="mt-10 py-6 sm:py-8 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#abffae] bg-[#00191c]/80 border border-[#abffae]/30 px-2.5 py-1 rounded-[2px] inline-block">
              QUALIFICATION MATRIX
            </span>
            <h3 className="font-newsreader text-[24px] sm:text-[28px] font-normal text-white mt-3">
              Automate participant screening and buyer criteria
            </h3>
            <p className="mt-2 font-mono text-xs sm:text-[13px] text-[#a1c2c6] leading-relaxed">
              Match incoming inquiries directly against your company’s target criteria. Auto-route qualified leads to senior reps while filtering out low-fit noise in seconds.
            </p>
          </div>
          <div className="shrink-0 max-w-full sm:max-w-[340px]">
            <Image
              src="/683de92371e5de3089e3838f_recruit-matrix-img.png"
              alt="Qualification matrix criteria showcase"
              width={482}
              height={394}
              className="w-full h-auto object-contain"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="font-mono text-xs text-[#a1c2c6]/80">
            * Illustrative workflows. Custom stages, fields, and automation triggers can be adapted to your company.
          </p>
          <Link
            href="/custom-crm"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#abffae] hover:underline"
          >
            <span>Learn about custom CRM builds</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CustomBuildSection() {
  return (
    <section id="custom-build" className="scroll-mt-24 bg-[#fffcf6] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28 border-t border-[#ebebeb]">
      <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-16">
        <div>
          <span className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#111827] bg-[#f0f0ea] px-2.5 py-1 rounded-[2px] inline-block">
            CUSTOM BUILD WITHOUT GUESSWORK
          </span>
          <h2 className="font-newsreader text-[34px] sm:text-[46px] lg:text-[54px] font-normal leading-[1.04] tracking-[-0.02em] text-[#111827] mt-4">
            First understand the work. Then shape your CRM.
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4b5563] max-w-[480px]">
            Bring us the messy handoffs, missed follow-ups, or spreadsheets that have outgrown their job. We map your actual workflow with you and build the exact CRM setup your team needs.
          </p>

          {/* Agency Team Illustration from User Interviews asset */}
          <div className="mt-6 max-w-[280px] sm:max-w-[320px]">
            <Image
              src="/689cefd84f8f99ae9f76bb4c_Agency.svg"
              alt="Team agency workflow mapping illustration"
              width={400}
              height={400}
              className="w-full h-auto object-contain"
            />
          </div>

          <div className="mt-6">
            <Link
              href="/onboarding"
              className="inline-flex items-center justify-center rounded-full bg-[#1b4d47] hover:bg-[#143c37] px-7 sm:px-8 py-3.5 text-sm sm:text-[15px] font-semibold text-white transition-all shadow-sm hover:shadow group"
            >
              <span>Talk through your workflow</span>
              <ArrowUpRight size={16} className="ml-1.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        <div className="grid gap-4">
          {[
            ["01", "Listen & Discover", "See how new inquiries enter, who owns them, and where leads get stuck in the funnel."],
            ["02", "Map Workflow & SLAs", "Agree on stages, deal details, team handoffs, and instant response milestones."],
            ["03", "Build & Integrate", "Configure custom pipelines, Exotel/Twilio telephony, and automated WhatsApp follow-ups."],
          ].map(([number, title, description], index) => (
            <article
              key={number}
              className={`relative overflow-hidden rounded-[16px] border p-5 sm:p-6 transition-all ${
                index === 1
                  ? "border-[#1b4d47] bg-[#edf7f4] shadow-xs"
                  : "border-[#e5e7eb] bg-white hover:border-[#d1d5db]"
              }`}
            >
              <span className="absolute right-5 top-3 font-mono text-[32px] sm:text-[40px] font-bold tracking-tight text-[#111827]/10 select-none">
                {number}
              </span>
              <div className="relative flex items-start gap-3.5">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-[#1b4d47] text-white">
                  <Check size={14} />
                </span>
                <div className="min-w-0">
                  <h3 className="font-sans text-base sm:text-lg font-bold text-[#111827]">
                    {title}
                  </h3>
                  <p className="mt-1 font-mono text-xs sm:text-[13px] text-[#4b5563] leading-relaxed max-w-[420px]">
                    {description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
