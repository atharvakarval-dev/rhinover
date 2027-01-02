import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  MessageSquare,
  PhoneCall,
  Timer,
  X,
  Zap,
} from "lucide-react";
import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { pageMetadata, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata = pageMetadata({
  title: "Speed-to-Lead CRM & Fast Inbound Sales Response System",
  description:
    "Respond to website leads in under 5 minutes with Rhinover. Inbound RhinoSDK visitor capture, connection-verified countdown SLAs, Exotel/Twilio click-to-call, and automated WhatsApp greetings.",
  path: "/solutions/speed-to-lead",
});

const faqs = [
  {
    q: "Why does speed-to-lead matter so much?",
    a: "Lead conversion rates drop by up to 8x after the first 5 minutes. High-intent buyers often browse multiple competitors simultaneously. The first team to initiate a personal phone call or WhatsApp message wins the deal over 70% of the time.",
  },
  {
    q: "What makes Rhinover's SLA countdown different from simple reminders?",
    a: "Simple reminders get ignored. Rhinover calculates a live ticking countdown badge based on lead temperature and business hours. It tracks connection verification—meaning clicking 'call' isn't enough; the prospect must answer the phone or an email must be sent to satisfy the timer.",
  },
  {
    q: "How does Exotel click-to-call work for sales reps?",
    a: "When a rep clicks 'Call via Exotel', Exotel instantly rings the rep's mobile phone. As soon as the rep answers, Exotel dials the prospect with a local business caller ID. Neither party needs an app or computer headset, ensuring perfect cellular audio quality.",
  },
  {
    q: "How quickly does the automated WhatsApp message send?",
    a: "Within 2 to 3 seconds of the visitor submitting the RhinoSDK form, Rhinover's backend renders the personalized template with prospect details and dispatches it over WhatsApp.",
  },
];

const timelineEvents = [
  {
    time: "T + 0.0s",
    title: "RhinoSDK captures form & intent",
    desc: "Intercepts the website inquiry, scores lead temperature, creates the CRM record, and assigns the rep via round-robin.",
  },
  {
    time: "T + 0.4s",
    title: "Countdown SLA starts ticking",
    desc: "Launches a 5m Hot / 15m Warm countdown badge across the CRM workspace and pushes instant Slack & browser alerts.",
  },
  {
    time: "T + 2.3s",
    title: "WhatsApp welcome dispatched",
    desc: "Sends a personalized message with {{firstName}} and promised callback time before the prospect leaves your tab.",
  },
  {
    time: "T + 48s",
    title: "Exotel cellular bridge answered",
    desc: "Connection verified stops the SLA clock, records call audio automatically, and logs duration straight to the timeline.",
  },
];

const velocitySteps = [
  {
    step: "Step 01",
    timing: "< 500ms",
    badgeClass: "text-[#103d34] bg-[#edf7ed] border-[#c4e3c4]",
    iconClass: "text-[#103d34]",
    Icon: Zap,
    title: "RhinoSDK Capture",
    desc: "1-line embed instantly intercepts form submissions, scores lead temperature, and assigns the rep via round-robin.",
  },
  {
    step: "Step 02",
    timing: "5m SLA",
    badgeClass: "text-[#845b20] bg-[#fcf4e6] border-[#eed7b0]",
    iconClass: "text-[#845b20]",
    Icon: Timer,
    title: "SLA Countdown",
    desc: "Live countdown clock (e.g. 5m for Hot leads) alerts reps in browser and Slack/Email. Breaches alert sales leadership.",
  },
  {
    step: "Step 03",
    timing: "< 3s",
    badgeClass: "text-[#1e6a32] bg-[#edf9ee] border-[#bfe7c4]",
    iconClass: "text-[#1e6a32]",
    Icon: MessageSquare,
    title: "WhatsApp Auto-Reply",
    desc: "Personalized WhatsApp greeting is sent in <3s with prospect name, requirement details, and promised callback SLA.",
  },
  {
    step: "Step 04",
    timing: "1-Click",
    badgeClass: "text-[#123a88] bg-[#e2f4ff] border-[#bfe3ff]",
    iconClass: "text-[#123a88]",
    Icon: PhoneCall,
    title: "1-Click Telephony",
    desc: "Rep clicks to dial via Exotel cellular bridge or Twilio VoIP. Call connection verifies the SLA, records audio, and logs duration.",
  },
];

export default function SpeedToLeadSolutionPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125] overflow-x-clip">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Solutions", path: "/solutions" },
          { name: "Speed-to-Lead CRM", path: "/solutions/speed-to-lead" },
        ])}
      />
      <JsonLd data={faqJsonLd(faqs)} />
      <TacticalNavbar />

      {/* Asymmetric 2-Column Editorial Hero */}
      <section className="pt-32 sm:pt-36 pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div>
            <div className="relative inline-flex items-center mb-6">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
                <Timer className="size-3.5 text-[#103d34]" />
                FIRST-RESPONSE OPERATING SYSTEM &bull; UNDER 2 MINUTES
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>

            <h1 className="font-newsreader text-[38px] sm:text-[54px] lg:text-[62px] font-normal leading-[1.04] tracking-[-0.02em] text-[#111827] mb-6 [text-wrap:balance]">
              Call Inbound Website Leads in Under 2 Minutes.
            </h1>

            <p className="text-[17px] sm:text-[19px] leading-[1.6] text-[#4b5563] max-w-[600px] mb-9 [text-wrap:balance]">
              The moment a visitor submits an inquiry, the clock starts ticking. Rhinover pairs RhinoSDK visitor capture with connection-verified countdown SLAs, automated WhatsApp welcomes, and 1-click Exotel cellular dialing.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-9">
              <Link
                href="/register"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1b5144] hover:shadow-md hover:-translate-y-0.5"
              >
                <span>Start Free Speed-to-Lead CRM</span>
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/onboarding"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#cbd5c4] bg-white px-7 text-sm font-medium text-[#294838] shadow-xs transition hover:bg-[#f7f8f4]"
              >
                Custom Telephony Integration
              </Link>
            </div>

            {/* 3 Inline Micro-Stats */}
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-6 border-t border-[#e9eee8] text-xs sm:text-[13px] font-medium text-[#374151]">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[#15803d]" />
                <span><strong className="text-[#032125]">8&times;</strong> higher conversion</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[#1d4ed8]" />
                <span><strong className="text-[#032125]">&lt; 3s</strong> WhatsApp welcome</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[#123e34]" />
                <span><strong className="text-[#032125]">Verified</strong> call connection</span>
              </div>
            </div>
          </div>

          {/* Right: Floating illustration + telemetry pills */}
          <div className="relative flex items-center justify-center">
            <Image
              src="/editorial/rocket-launch-screen.png"
              alt="Speed-to-lead launch engine turning inbound website visits into live calls"
              width={718}
              height={718}
              priority
              className="w-full max-w-[360px] lg:max-w-[420px] h-auto object-contain"
            />
            <div className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white border border-[#e5e7eb] px-3.5 py-2 shadow-md absolute top-6 left-2 lg:left-0">
              <span className="size-2 rounded-full bg-[#15803d] animate-pulse" />
              <span className="font-mono text-[11px] font-bold text-[#032125]">
                HOT LEAD &bull; 01:42 SLA
              </span>
            </div>
            <div className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#00191c] border border-white/10 px-3.5 py-2 shadow-lg absolute bottom-6 right-2 lg:right-0">
              <Check size={13} className="text-[#abffae]" strokeWidth={2.75} />
              <span className="font-mono text-[11px] font-bold text-white">
                Exotel Connected
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Real-Time Second-by-Second Velocity Showcase */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#00191c] text-white">
        <div className="max-w-[1240px] mx-auto grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#abffae] mb-3">
              <span className="size-1.5 rounded-full bg-[#abffae] animate-pulse" />
              <span>LIVE TELEMETRY TIMELINE</span>
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[44px] font-normal text-white leading-tight mb-10">
              What happens in the first 60 seconds.
            </h2>

            <div className="relative space-y-7 pl-8">
              <div
                aria-hidden="true"
                className="absolute left-[11px] top-2 bottom-2 w-px bg-gradient-to-b from-[#abffae] via-[#2dd4bf]/60 to-white/15"
              />
              {timelineEvents.map((ev) => (
                <div key={ev.time} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[27px] top-1.5 size-3 rounded-full bg-[#abffae] ring-4 ring-[#00191c]"
                  />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#abffae]">
                    {ev.time}
                  </span>
                  <h3 className="text-base sm:text-lg font-semibold text-white mt-0.5">
                    {ev.title}
                  </h3>
                  <p className="text-sm text-[#a1c2c6] leading-relaxed mt-1">
                    {ev.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center">
            <Image
              src="/sales-workspace-visual.png"
              alt="Rhinover Sales Workspace with WhatsApp and telephony integrations"
              width={1261}
              height={768}
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4-Step Velocity Engine Cards */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e9eee8]">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center max-w-[760px] mx-auto mb-14 sm:mb-16">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                THE 4-STEP VELOCITY ENGINE
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[46px] font-normal tracking-[-0.02em] text-[#111827] leading-tight">
              From Website Visitor to Closed Deal in Minutes.
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {velocitySteps.map((item) => (
              <div
                key={item.step}
                className="rounded-[20px] border border-[#e5e7eb] bg-[#fffcf6] p-6 sm:p-7 flex flex-col transition hover:border-[#ccd6c3] hover:shadow-md hover:-translate-y-0.5 duration-200"
              >
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span
                    className={`text-[11px] font-mono font-bold tracking-widest uppercase border px-2 py-0.5 rounded-[4px] ${item.badgeClass}`}
                  >
                    {item.step}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#4b5563]">
                    {item.timing}
                  </span>
                </div>
                <item.Icon size={24} className={`${item.iconClass} mb-4`} strokeWidth={1.85} />
                <h3 className="text-base font-semibold text-[#0b363b] mb-2">
                  {item.title}
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[#4b5563]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Connection-Verified SLA vs Legacy Reminders */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#fffcf6]">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center max-w-[740px] mx-auto mb-12 sm:mb-14">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                WHY VERIFIED SLAS WIN
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[30px] sm:text-[42px] font-normal tracking-[-0.02em] text-[#111827] leading-tight">
              Not just another unread task reminder.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
            <div className="rounded-[24px] border border-[#e5e7eb] bg-white p-8 sm:p-10">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#863d1c] mb-3">
                Traditional CRM Alerts
              </p>
              <h3 className="text-xl font-semibold text-[#111827] mb-5">
                Easy to miss, impossible to audit
              </h3>
              <ul className="space-y-3.5 text-sm text-[#4b5563]">
                {[
                  "Static email notifications get buried under inbox noise",
                  "Clicking 'dial' marks tasks complete even on unanswered voicemails",
                  "Zero stage dwell visibility when proposals sit cold for days",
                  "Managers discover dropped leads only at the end of the month",
                ].map((row) => (
                  <li key={row} className="flex items-start gap-2.5">
                    <X size={16} className="text-[#b45309] shrink-0 mt-0.5" />
                    <span>{row}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[24px] border border-[#c4e3c4] bg-[#edf7f4] p-8 sm:p-10">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#166534] mb-3">
                Rhinover Verified SLA Engine
              </p>
              <h3 className="text-xl font-semibold text-[#0b363b] mb-5">
                Real-time accountability on every lead
              </h3>
              <ul className="space-y-3.5 text-sm text-[#1f2937]">
                {[
                  "Live ticking countdowns scaled by lead temperature & business hours",
                  "Timer stops only on an answered call, sent email, or logged meeting",
                  "Stage dwell-time SLAs flag stagnant opportunities automatically",
                  "Instant manager breach escalations before buyer intent cools off",
                ].map((row) => (
                  <li key={row} className="flex items-start gap-2.5">
                    <Check size={16} className="text-[#15803d] shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span>{row}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-5 sm:px-8 lg:px-12 bg-white border-t border-[#e9eee8]">
        <div className="max-w-[920px] mx-auto">
          <div className="text-center mb-12">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                FREQUENTLY ASKED QUESTIONS
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[30px] sm:text-[42px] font-normal tracking-[-0.02em] text-[#111827]">
              Speed-to-Lead &amp; First-Response Automation
            </h2>
          </div>

          <Accordion className="w-full space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`faq-${index}`}
                className="border border-[#e5e7eb] rounded-[16px] px-6 py-2 bg-[#fffcf6]"
              >
                <AccordionTrigger className="text-left font-semibold text-[15px] sm:text-[16px] text-[#0b363b] hover:no-underline hover:text-[#103d34]">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-[14px] leading-relaxed text-[#4b5563] pt-2 pb-4">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Final Conversion Strip */}
          <div className="mt-14 rounded-[24px] bg-[#00191c] text-white p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-newsreader text-2xl sm:text-3xl font-normal text-white">
                Stop losing hot leads to slow callbacks.
              </h3>
              <p className="text-sm text-[#a1c2c6] mt-1.5">
                Start your free workspace with SLA countdowns and RhinoSDK ready out of the box.
              </p>
            </div>
            <Link
              href="/register"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#abffae] px-7 text-sm font-semibold text-[#00191c] transition hover:bg-[#95ed99] shrink-0"
            >
              <span>Start Free Now</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      <RhinoverTicketFooter />
    </main>
  );
}
