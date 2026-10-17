"use client";

import { LayoutGrid, Zap, PhoneCall, MessageSquare, Timer, ShieldCheck } from "lucide-react";

export function CapabilitiesSection() {
  const capabilities = [
    {
      title: "Speed-to-Lead SLA Engine",
      description: "Countdown timers that alert your sales reps the second an inbound inquiry lands, holding the team to under 5-minute response times.",
      icon: Timer,
    },
    {
      title: "Inbound MagnetSDK Capture",
      description: "Drop 1 line of code onto any website to capture qualified visitors, calculate heat score, and route them to reps via round-robin.",
      icon: Zap,
    },
    {
      title: "WhatsApp & 1-Click Dialing",
      description: "Instant automated WhatsApp welcome touch, plus 1-click cellular phone bridging (Exotel) and browser VoIP (Twilio).",
      icon: PhoneCall,
    },
    {
      title: "Visual Kanban & Stage SLAs",
      description: "Track deal velocity with customizable stages, deal values, and SLA indicators directly on every opportunity card.",
      icon: LayoutGrid,
    },
    {
      title: "Zero Per-Seat Tax",
      description: "Flat predictable pricing for up to 15 reps. No penalizing your business for hiring more sales development representatives.",
      icon: ShieldCheck,
    },
    {
      title: "Unified Interaction Timeline",
      description: "Call recordings, call notes, WhatsApp conversation threads, tasks, and meetings all synced directly to the deal record.",
      icon: MessageSquare,
    },
  ];

  return (
    <section className="bg-white px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto max-w-[1220px]">
        <div className="mb-12 md:mb-16">
          <p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#505f52] sm:text-[11px]">Built for Outbound &amp; Speed-to-Lead</p>
          <h2 className="mt-3 max-w-[630px] text-[clamp(2rem,4.8vw,3.5rem)] font-medium leading-[1.03] tracking-[-.05em] text-[#12342b]">Everything needed to close leads while they&apos;re hot.</h2>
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
