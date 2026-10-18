"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { chamfer } from "@/lib/chamfer";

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
    <section id="faqs" className="scroll-mt-16 bg-[#fffcf6] text-[#032125] py-24 px-6 sm:px-8 md:px-12 border-b border-[#ebebeb] font-sans relative">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-12 lg:gap-16 items-start">
          <div>
            <span className="inline-block py-1.5 px-3.5 rounded-[2px] bg-[#fafafa] text-[#354d51] text-xs font-semibold tracking-wider uppercase mb-4 border border-[#ebebeb]">
              Common Questions
            </span>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-[#032125] leading-[1.08]">
              Good questions. Concrete answers.
            </h2>
            <p className="mt-4 text-base text-[#354d51] leading-relaxed max-w-md">
              The foundational principles behind our speed-to-lead countdown SLAs, cellular bridging, and zero per-seat economics.
            </p>

            {/* Link to Full 12-Question Knowledge Hub */}
            <div className="mt-8 p-6 rounded-[2px] border border-[#ebebeb] bg-white shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0b363b]">LOOKING FOR DEEP TECHNICAL SPECS?</p>
              <p className="text-sm text-[#354d51] mt-1.5 leading-relaxed">
                Explore our full 12-question Knowledge Hub covering data migration, stage dwell SLAs, and custom APIs with full technical schemas.
              </p>
              <Link
                href="/faqs"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b363b] hover:text-[#437278] transition-colors group"
              >
                <span>View all 12 answers in Knowledge Hub</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Focused 4-Question Accordion */}
          <div className="space-y-3.5">
            {landingFaqs.map((faq, i) => {
              const isOpen = openIndex === i;
              const qNumber = `0${i + 1}`;

              return (
                <div
                  key={faq.q}
                  className={`rounded-[2px] border transition-all duration-200 ${
                    isOpen ? "border-[#0b363b] bg-white shadow-xs" : "border-[#ebebeb] bg-white hover:border-[#0b363b]/30"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    className="w-full p-6 text-left flex items-start justify-between gap-4 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-start gap-4">
                      <span className="font-mono text-xs text-[#0b363b] font-bold shrink-0 pt-0.5">
                        {qNumber}
                      </span>
                      <span className="text-base sm:text-lg font-medium text-[#032125] tracking-tight">
                        {faq.q}
                      </span>
                    </div>

                    <span
                      className={`grid size-6 place-items-center shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-90 text-[#0b363b]" : "rotate-0 text-[#a1c2c6]"
                      }`}
                    >
                      <ArrowRight size={16} />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 border-t border-[#ebebeb]/60">
                      <p className="text-sm sm:text-base text-[#354d51] leading-relaxed pl-8">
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
