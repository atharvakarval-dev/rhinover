"use client";

import { LayoutGrid, Zap, PhoneCall, MessageSquare, Timer, ShieldCheck, Sparkles } from "lucide-react";

export function CapabilitiesSection() {
  const capabilities = [
    {
      title: "Autonomous Executive Briefs",
      description: "The moment a lead arrives, the background research agent synthesizes a 1-page dossier with proven company intelligence, talking points, and anticipated pain points before reps dial.",
      icon: Sparkles,
    },
    {
      title: "Speed-to-Lead SLA Engine",
      description: "Live ticking countdown timers (<5m for Hot leads) alert reps in real-time. Verified connection stops the clock, holding teams to guaranteed first response.",
      icon: Timer,
    },
    {
      title: "Grounded Evidence Ledger",
      description: "Zero model guessing. Facts like job titles and direct phone numbers are confirmed by observed evidence (email signatures, web forms, verified domains) with 1-click conflict settlement.",
      icon: ShieldCheck,
    },
    {
      title: "Inbound MagnetSDK Capture",
      description: "1-line JavaScript snippet captures website visitor inquiries, calculates lead temperature, and routes to reps via round-robin in under 100ms.",
      icon: Zap,
    },
    {
      title: "Exotel + Twilio 1-Click Dialing",
      description: "Bridge cellular phone calls with local Indian Caller IDs (Exotel) or browser WebRTC VoIP (Twilio), with automatic call recording & duration logging.",
      icon: PhoneCall,
    },
    {
      title: "WhatsApp Auto-Responder Engine",
      description: "Automated instant greetings dispatched via WhatsApp with dynamic placeholder tags ({{firstName}}, {{companyName}}, {{requirement}}, {{slaMinutes}}).",
      icon: MessageSquare,
    },
  ];

  return (
    <section className="bg-white px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto max-w-[1220px]">
        <div className="mb-12 md:mb-16">
          <p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#505f52] sm:text-[11px]">Agentic Intelligence &amp; Speed-to-Lead</p>
          <h2 className="mt-3 max-w-[630px] text-[clamp(2rem,4.8vw,3.5rem)] font-medium leading-[1.03] tracking-[-.05em] text-[#12342b]">Autonomous dossiers. Live SLAs. Everything to close hot leads.</h2>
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
