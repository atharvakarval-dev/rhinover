import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { pageMetadata, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import {
  Timer,
  Zap,
  PhoneCall,
  MessageSquare,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const metadata = pageMetadata({
  title: "Speed-to-Lead CRM & Fast Inbound Sales Response System",
  description:
    "Respond to website leads in under 5 minutes with Rhinover. Inbound MagnetSDK visitor capture, connection-verified countdown SLAs, Exotel/Twilio click-to-call, and automated WhatsApp greetings.",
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
    a: "Within 2 to 3 seconds of the visitor submitting the MagnetSDK form, Rhinover's backend renders the personalized template with prospect details and dispatches it over WhatsApp.",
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

      {/* Hero Header */}
      <section className="pt-32 sm:pt-36 pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto text-center">
          <div className="relative inline-flex items-center mb-6">
            <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
              <Timer className="size-3.5 text-[#103d34]" />
              FIRST-RESPONSE OPERATING SYSTEM &bull; UNDER 2 MINUTES
            </span>
            <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>

          <h1 className="font-newsreader text-[38px] sm:text-[54px] lg:text-[64px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827] mb-6 [text-wrap:balance]">
            Call Inbound Website Leads in Under 5 Minutes.
          </h1>
          <p className="text-[17px] sm:text-[20px] leading-[1.6] text-[#4b5563] max-w-[800px] mx-auto mb-10 [text-wrap:balance]">
            The moment a visitor submits an inquiry, the clock starts ticking. Rhinover equips your team with MagnetSDK visitor capture, connection-verified countdown SLAs, automated WhatsApp welcomes, and 1-click Exotel cellular dialing.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1b5144] hover:shadow-md hover:-translate-y-0.5"
            >
              <span>Start Free Speed-to-Lead CRM</span>
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/onboarding"
              className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#cbd5c4] bg-white px-7 text-sm font-medium text-[#294838] shadow-xs transition hover:bg-[#f7f8f4]"
            >
              Custom Telephony Integration
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Step Interactive Flow */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e9eee8]">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center max-w-[760px] mx-auto mb-16">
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

          <div className="grid gap-6 md:grid-cols-4">
            <div className="rounded-[20px] border border-[#e5e7eb] bg-[#fffcf6] p-6 sm:p-7 relative transition hover:border-[#ccd6c3] hover:shadow-md hover:-translate-y-0.5 duration-200">
              <span className="text-[11px] font-mono font-bold tracking-widest text-[#103d34] uppercase bg-[#edf7ed] border border-[#c4e3c4] px-2 py-0.5 rounded-[4px]">Step 01</span>
              <div className="size-11 rounded-lg bg-[#edf7ed] text-[#103d34] flex items-center justify-center my-4 border border-[#c4e3c4]">
                <Zap size={20} />
              </div>
              <h3 className="text-base font-semibold text-[#0b363b] mb-2">MagnetSDK Capture</h3>
              <p className="text-[13px] leading-relaxed text-[#4b5563]">
                1-line embed instantly intercepts form submissions, scores lead temperature, and assigns the rep via round-robin.
              </p>
            </div>

            <div className="rounded-[20px] border border-[#e5e7eb] bg-[#fffcf6] p-6 sm:p-7 relative transition hover:border-[#ccd6c3] hover:shadow-md hover:-translate-y-0.5 duration-200">
              <span className="text-[11px] font-mono font-bold tracking-widest text-[#845b20] uppercase bg-[#fcf4e6] border border-[#eed7b0] px-2 py-0.5 rounded-[4px]">Step 02</span>
              <div className="size-11 rounded-lg bg-[#fcf4e6] text-[#845b20] flex items-center justify-center my-4 border border-[#eed7b0]">
                <Timer size={20} />
              </div>
              <h3 className="text-base font-semibold text-[#0b363b] mb-2">SLA Countdown</h3>
              <p className="text-[13px] leading-relaxed text-[#4b5563]">
                Live countdown clock (e.g. 5m for Hot leads) alerts reps in browser and Slack/Email. Breaches alert sales leadership.
              </p>
            </div>

            <div className="rounded-[20px] border border-[#e5e7eb] bg-[#fffcf6] p-6 sm:p-7 relative transition hover:border-[#ccd6c3] hover:shadow-md hover:-translate-y-0.5 duration-200">
              <span className="text-[11px] font-mono font-bold tracking-widest text-[#1e6a32] uppercase bg-[#edf9ee] border border-[#bfe7c4] px-2 py-0.5 rounded-[4px]">Step 03</span>
              <div className="size-11 rounded-lg bg-[#edf9ee] text-[#1e6a32] flex items-center justify-center my-4 border border-[#bfe7c4]">
                <MessageSquare size={20} />
              </div>
              <h3 className="text-base font-semibold text-[#0b363b] mb-2">WhatsApp Auto-Reply</h3>
              <p className="text-[13px] leading-relaxed text-[#4b5563]">
                Personalized WhatsApp greeting is sent in &lt;3s with prospect name, requirement details, and promised callback SLA.
              </p>
            </div>

            <div className="rounded-[20px] border border-[#e5e7eb] bg-[#fffcf6] p-6 sm:p-7 relative transition hover:border-[#ccd6c3] hover:shadow-md hover:-translate-y-0.5 duration-200">
              <span className="text-[11px] font-mono font-bold tracking-widest text-[#123a88] uppercase bg-[#e2f4ff] border border-[#bfe3ff] px-2 py-0.5 rounded-[4px]">Step 04</span>
              <div className="size-11 rounded-lg bg-[#e2f4ff] text-[#123a88] flex items-center justify-center my-4 border border-[#bfe3ff]">
                <PhoneCall size={20} />
              </div>
              <h3 className="text-base font-semibold text-[#0b363b] mb-2">1-Click Telephony</h3>
              <p className="text-[13px] leading-relaxed text-[#4b5563]">
                Rep clicks to dial via Exotel cellular bridge or Twilio VoIP. Call connection verifies the SLA, records audio, and logs duration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-5 sm:px-8 lg:px-12 bg-[#fffcf6]">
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
                className="border border-[#e5e7eb] rounded-[16px] px-6 py-2 bg-white"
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
        </div>
      </section>

      <RhinoverTicketFooter />
    </main>
  );
}
