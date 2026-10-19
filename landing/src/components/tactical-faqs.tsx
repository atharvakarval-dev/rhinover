"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const landingFaqs = [
  {
    q: "How does Rhinover's speed-to-lead SLA engine guarantee under-2-minute response?",
    a: "When an inbound prospect submits an inquiry, Rhinover assigns the lead and starts a real-time countdown timer (<5 minutes for hot leads). Unlike basic email alerts, the clock only stops when a real outbound connection is verified (such as an answered Exotel cellular call, Twilio WebRTC call, or logged WhatsApp message). If a rep fails to make contact before time expires, managers receive an automated breach alert.",
  },
  {
    q: "How does 1-click Exotel cellular bridging work without computer headsets?",
    a: "When your sales rep clicks '1-Click Call' in Rhinover, Exotel rings the rep's mobile phone first. As soon as the rep picks up, Exotel instantly bridges the call to the prospect with your verified business caller ID. Neither party needs an app or headset, guaranteeing crystal-clear cellular audio quality even on low-bandwidth connections.",
  },
  {
    q: "What is MagnetSDK and how does it capture website leads in under 100ms?",
    a: "MagnetSDK is a lightweight, 1-line JavaScript snippet you paste onto your website or landing page. It tracks visitor intent, captures form inquiries, computes lead temperature, creates the deal record in Rhinover instantly, assigns it via round-robin, and kicks off the first-response SLA clock in milliseconds.",
  },
  {
    q: "Why does Rhinover have zero per-seat tax compared to HubSpot and Salesforce?",
    a: "Legacy CRMs charge $90 to $150 per user every month, penalizing high-velocity teams as they add reps. Rhinover uses a flat-rate infrastructure model with unlimited deal records, contacts, and custom pipelines so your entire team can collaborate without software seat taxes.",
  },
];

export function TacticalFaqs() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <section id="faqs" className="scroll-mt-24 bg-[#fffcf6] text-[#111827] py-20 sm:py-24 lg:py-28 px-5 sm:px-8 md:px-12 border-t border-[#ebebeb] font-sans relative">
      <div className="mx-auto max-w-[1240px]">
        {/* Header */}
        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16 items-start">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="relative inline-flex items-center">
                <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                  COMMON QUESTIONS
                </span>
                <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
              </div>

              {/* Hand-drawn Question Badge SVG from User Interviews assets */}
              <div className="shrink-0 -mt-2">
                <Image
                  src="/683de8baeef8001f005cc0f7_question-filled.svg"
                  alt="FAQ question mark badge"
                  width={48}
                  height={52}
                  className="w-10 sm:w-12 h-auto object-contain select-none"
                />
              </div>
            </div>

            <h2 className="font-newsreader text-[34px] sm:text-[46px] lg:text-[52px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827]">
              Good questions. Concrete answers.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#4b5563] leading-relaxed max-w-md">
              The foundational principles behind our speed-to-lead countdown SLAs, cellular bridging, and zero per-seat economics.
            </p>

            {/* Link to Full 12-Question Knowledge Hub with search emblem */}
            <div className="mt-8 p-6 sm:p-7 rounded-[20px] border border-[#e5e7eb] bg-white shadow-xs">
              <div className="flex items-center gap-3 mb-2">
                <Image
                  src="/68116894be3ff874d944830d_search-em.svg"
                  alt="Search knowledge hub emblem"
                  width={32}
                  height={34}
                  className="size-7 sm:size-8 object-contain shrink-0"
                />
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#1b4d47]">
                  LOOKING FOR DEEP TECHNICAL SPECS?
                </p>
              </div>
              <p className="text-sm text-[#4b5563] mt-2 leading-relaxed">
                Explore our full 12-question Knowledge Hub covering data migration, stage dwell SLAs, and custom APIs with full technical schemas.
              </p>
              <Link
                href="/faqs"
                className="mt-5 inline-flex items-center justify-center rounded-full border border-[#111827] bg-white hover:bg-[#f3f4f6] px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-[#111827] transition shadow-xs group"
              >
                <span>View all 12 answers in Knowledge Hub</span>
                <ArrowRight size={14} className="ml-1.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Focused 4-Question Accordion */}
          <div className="space-y-4">
            {landingFaqs.map((faq, i) => {
              const isOpen = openIndex === i;
              const qNumber = `0${i + 1}`;

              return (
                <div
                  key={faq.q}
                  className={`rounded-[16px] border transition-all duration-200 overflow-hidden ${
                    isOpen ? "border-[#111827] bg-white shadow-xs" : "border-[#e5e7eb] bg-white hover:border-[#9ca3af]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-start gap-4">
                      <span className="font-mono text-xs sm:text-[13px] text-[#1b4d47] font-bold shrink-0 pt-0.5">
                        {qNumber}
                      </span>
                      <span className="font-sans text-base sm:text-[17px] font-bold text-[#111827] leading-snug">
                        {faq.q}
                      </span>
                    </div>

                    <span
                      className={`grid size-7 place-items-center shrink-0 rounded-full border border-[#e5e7eb] transition-all duration-300 ${
                        isOpen ? "rotate-90 bg-[#1b4d47] text-white border-[#1b4d47]" : "rotate-0 text-[#6b7280] bg-[#f9fafb]"
                      }`}
                    >
                      <ArrowRight size={14} />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-0 border-t border-[#f3f4f6]">
                      <p className="mt-3 text-sm sm:text-[14.5px] text-[#4b5563] leading-relaxed pl-7 sm:pl-8">
                        {faq.a}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default TacticalFaqs;
