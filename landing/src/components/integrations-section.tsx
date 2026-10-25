"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

export function IntegrationsSection() {
  return (
    <section
      id="integrations"
      className="relative overflow-hidden bg-[#fffcf6] text-[#032125] px-4 py-16 sm:px-8 sm:py-24 lg:px-12 lg:py-28 border-t border-[#ebebeb]"
    >
      <div className="relative mx-auto max-w-[1240px] w-full min-w-0">
        {/* Section Header with authentic highlighter stroke */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto px-1 sm:px-4">
          <div className="flex items-center justify-center mb-3 sm:mb-4">
            <div className="relative inline-flex items-center">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
                <Image
                  src="/userinterviews/67feefa7464b6bc0e77c9f53_Integrate.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="size-4 object-contain"
                />
                CONNECTED PLATFORM ECOSYSTEM
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
          </div>

          <h2 className="font-newsreader text-[30px] sm:text-[44px] lg:text-[54px] font-normal leading-[1.08] tracking-[-0.02em] text-[#111827]">
            Built to sync with your modern revenue stack.
          </h2>

          <p className="mt-3.5 sm:mt-4 text-sm sm:text-base lg:text-[17px] text-[#4b5563] leading-relaxed max-w-[620px]">
            Revenue teams don&apos;t work in a single silo. Rhinover ships native two-way sync for calendars, team messaging, automated company enrichment, and real-time currency conversion out of the box.
          </p>
        </div>

        {/* 4 Bento Grid Cards */}
        <div className="mt-10 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 w-full min-w-0">
          {/* Card 1: Slack Workspace Integration */}
          <article className="group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border border-[#e4eae8] bg-white p-5 sm:p-7 lg:p-8 shadow-xs hover:shadow-md transition-all duration-300 w-full min-w-0">
            <div>
              {/* Header matching TwoWaysSection style */}
              <div className="flex items-center justify-between gap-3 border-b border-[#f0f3f2] pb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Image
                    src="/68002cb2338df4458e19e599_trophy.svg"
                    alt=""
                    width={24}
                    height={26}
                    className="h-6 w-auto object-contain shrink-0"
                  />
                  <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#15803d] truncate">
                    Slack Workspace
                  </span>
                </div>
                <span className="shrink-0 rounded-md bg-[#edf7ed] border border-[#bbf7d0]/60 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#15803d]">
                  01
                </span>
              </div>

              <h3 className="font-newsreader text-[22px] sm:text-[28px] font-normal text-[#111827] leading-snug mt-4 sm:mt-5">
                Slack Workspace Alerts
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#4b5563] leading-relaxed break-words">
                Celebrate deal wins, escalate first-response SLA breaches, and broadcast daily pipeline summaries straight into your team&apos;s Slack channels.
              </p>

              {/* Mock Slack Alert Card */}
              <div className="mt-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-3.5 sm:p-4 text-xs font-sans space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="size-5 rounded bg-[#032125] flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                    R
                  </div>
                  <span className="font-bold text-[#111827]">Rhinover Bot</span>
                  <span className="font-mono text-[10px] text-[#6b7280]">APP &bull; 10:42 AM</span>
                  <span className="ml-auto font-mono text-[10px] text-[#4b5563] bg-white border border-[#e5e7eb] px-1.5 py-0.5 rounded">
                    #sales-wins
                  </span>
                </div>
                <div className="pl-3 sm:pl-3.5 space-y-1 border-l-2 border-[#15803d] min-w-0">
                  <p className="font-bold text-[#111827] break-words">
                    🎉 Deal Closed Won: Meridian Fleet Services
                  </p>
                  <p className="text-[#4b5563] break-words">
                    Amount: <strong className="text-[#111827]">$125,000 USD</strong> &bull; Rep: Sarah J.
                  </p>
                  <p className="text-[11px] text-[#6b7280] break-words">
                    Speed-to-lead: <strong className="text-[#15803d]">1m 42s</strong> &bull; Total cycle: 14 days
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#f0f3f2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#374151]">
              <span className="font-medium text-[#1b4d47]">Deal Won &bull; Deal Lost &bull; New Lead &bull; Meeting Alerts</span>
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#edf7ed] border border-[#bbf7d0] text-[#15803d]">
                <Check size={11} strokeWidth={2.5} />
              </span>
            </div>
          </article>

          {/* Card 2: 2-Way Calendar Sync */}
          <article className="group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border border-[#e4eae8] bg-white p-5 sm:p-7 lg:p-8 shadow-xs hover:shadow-md transition-all duration-300 w-full min-w-0">
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#f0f3f2] pb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Image
                    src="/68116893a6520b2eb77fa2c9_p verify-em.svg"
                    alt=""
                    width={22}
                    height={26}
                    className="h-6 w-auto object-contain shrink-0"
                  />
                  <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#15803d] truncate">
                    Calendar Synchronization
                  </span>
                </div>
                <span className="shrink-0 rounded-md bg-[#edf7ed] border border-[#bbf7d0]/60 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#15803d]">
                  02
                </span>
              </div>

              <h3 className="font-newsreader text-[22px] sm:text-[28px] font-normal text-[#111827] leading-snug mt-4 sm:mt-5">
                Two-Way Calendar Sync
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#4b5563] leading-relaxed break-words">
                Connect your Google Calendar or Microsoft Outlook account. Rhinover automatically matches meeting attendees against Contacts &amp; Deals, logging notes and attendee responses.
              </p>

              {/* Mock Calendar Item Card */}
              <div className="mt-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-3.5 sm:p-4 text-xs font-sans space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#111827] flex items-center gap-1.5 truncate">
                    <span className="size-2 rounded-full bg-[#1b4d47] shrink-0" />
                    Product Demo &amp; Scope Review
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#15803d] bg-[#edf7ed] border border-[#bbf7d0] px-2 py-0.5 rounded shrink-0">
                    Confirmed
                  </span>
                </div>
                <p className="text-[#4b5563] break-words">
                  Today at 3:30 PM &bull; 45 mins &bull; Google Meet
                </p>
                <div className="flex items-center gap-2 pt-1 border-t border-[#e5e7eb] text-[11px] text-[#6b7280] truncate">
                  <span>alex@meridian.com (VP Ops) &bull; sarah@rhinover.com</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#f0f3f2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#374151]">
              <span className="font-medium text-[#1b4d47]">Google Calendar &bull; Microsoft 365 &bull; iCal UID Sync</span>
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#edf7ed] border border-[#bbf7d0] text-[#15803d]">
                <Check size={11} strokeWidth={2.5} />
              </span>
            </div>
          </article>

          {/* Card 3: Multi-Currency Exchange Rate Engine */}
          <article className="group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border border-[#e4eae8] bg-white p-5 sm:p-7 lg:p-8 shadow-xs hover:shadow-md transition-all duration-300 w-full min-w-0">
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#f0f3f2] pb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Image
                    src="/682e1791a330abb9e039ae4f_lock-em.svg"
                    alt=""
                    width={22}
                    height={26}
                    className="h-6 w-auto object-contain shrink-0"
                  />
                  <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#15803d] truncate">
                    Multi-Currency FX
                  </span>
                </div>
                <span className="shrink-0 rounded-md bg-[#edf7ed] border border-[#bbf7d0]/60 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#15803d]">
                  03
                </span>
              </div>

              <h3 className="font-newsreader text-[22px] sm:text-[28px] font-normal text-[#111827] leading-snug mt-4 sm:mt-5">
                Multi-Currency FX Engine
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#4b5563] leading-relaxed break-words">
                Price and close deals in your client&apos;s local currency—USD, INR, EUR, GBP, AED, CAD. Automated daily ECB rates convert pipeline totals cleanly into your company&apos;s reporting currency.
              </p>

              {/* Currency pills visual */}
              <div className="mt-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-3.5 sm:p-4 text-xs font-mono space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-1 text-[#4b5563]">
                  <span>Deal: <strong className="text-[#111827]">$12,400 USD</strong></span>
                  <span className="text-[#15803d] font-bold">1 USD = 86.85 INR</span>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-[#e5e7eb] flex flex-wrap items-center justify-between gap-1 text-[#111827]">
                  <span>Normalized Base:</span>
                  <span className="font-bold text-[#15803d]">₹10,76,940 INR</span>
                </div>
                <p className="text-[10px] text-[#6b7280]">
                  * Rates locked upon deal close date to preserve historical accounting accuracy.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#f0f3f2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#374151]">
              <span className="font-medium text-[#1b4d47]">Daily ECB Feeds &bull; Audit Trail &bull; 30+ Currencies</span>
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#edf7ed] border border-[#bbf7d0] text-[#15803d]">
                <Check size={11} strokeWidth={2.5} />
              </span>
            </div>
          </article>

          {/* Card 4: Automated Company & Contact Enrichment */}
          <article className="group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border border-[#e4eae8] bg-white p-5 sm:p-7 lg:p-8 shadow-xs hover:shadow-md transition-all duration-300 w-full min-w-0">
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#f0f3f2] pb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Image
                    src="/68116894be3ff874d944830d_search-em.svg"
                    alt=""
                    width={24}
                    height={26}
                    className="h-6 w-auto object-contain shrink-0"
                  />
                  <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#15803d] truncate">
                    Data Intelligence
                  </span>
                </div>
                <span className="shrink-0 rounded-md bg-[#edf7ed] border border-[#bbf7d0]/60 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#15803d]">
                  04
                </span>
              </div>

              <h3 className="font-newsreader text-[22px] sm:text-[28px] font-normal text-[#111827] leading-snug mt-4 sm:mt-5">
                Live Account Enrichment
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#4b5563] leading-relaxed break-words">
                Never look at a blank CRM record again. Rhinover instantly enriches company domains with brand logos, LinkedIn profiles, executive contact photos, and seniority roles in real time.
              </p>

              {/* Enriched Profile Pill Visual */}
              <div className="mt-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-3.5 sm:p-4 text-xs space-y-2 min-w-0">
                <div className="flex items-center gap-3">
                  <div className="size-8 sm:size-9 rounded-lg bg-[#0b363b] flex items-center justify-center text-white font-bold text-xs shrink-0">
                    MF
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-bold text-[#111827] truncate">Meridian Fleet Services</h5>
                    <p className="text-[11px] text-[#6b7280] truncate">meridianfleet.com &bull; Telematics</p>
                  </div>
                  <span className="ml-auto font-mono text-[10px] text-[#15803d] bg-[#edf7ed] px-2 py-0.5 rounded border border-[#bbf7d0] shrink-0">
                    Enriched
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="px-2 py-0.5 bg-white border border-[#e5e7eb] rounded text-[10px] font-mono text-[#4b5563]">
                    Role: VP Operations
                  </span>
                  <span className="px-2 py-0.5 bg-white border border-[#e5e7eb] rounded text-[10px] font-mono text-[#4b5563]">
                    Level: Executive
                  </span>
                  <span className="px-2 py-0.5 bg-white border border-[#e5e7eb] rounded text-[10px] font-mono text-[#4b5563]">
                    LinkedIn Verified
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#f0f3f2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#374151]">
              <span className="font-medium text-[#1b4d47]">Gravatar &bull; Unavatar &bull; Instant Favicon &bull; Seniority</span>
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#edf7ed] border border-[#bbf7d0] text-[#15803d]">
                <Check size={11} strokeWidth={2.5} />
              </span>
            </div>
          </article>
        </div>

        {/* Bottom Banner */}
        <div className="mt-10 sm:mt-14 rounded-2xl sm:rounded-3xl bg-[#032125] text-white p-6 sm:p-8 lg:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6 w-full min-w-0">
          <div>
            <h4 className="text-base sm:text-lg lg:text-xl font-bold">
              Ready to replace five disconnected sales tools?
            </h4>
            <p className="mt-1 text-xs sm:text-sm text-[#a1c2c6]">
              CRM + Telephony + WhatsApp Auto-responder + Custom AI Agents + 2-Way Calendar + Slack.
            </p>
          </div>
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#abffae] px-7 py-3 text-sm font-semibold text-[#032125] transition hover:bg-[#95ed99] hover:shadow-[0_4px_14px_rgba(171,255,174,0.3)] shrink-0 text-center"
          >
            <span>Start with Rhinover</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
