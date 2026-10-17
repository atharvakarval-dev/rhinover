import { Navbar, Footer, CTA } from "@/components/layout-components";
import { pageMetadata, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import {
  Timer,
  Zap,
  PhoneCall,
  MessageSquare,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Clock,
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
    <main className="min-h-screen bg-[#fbfaf5] text-[#12342b] font-sans overflow-x-clip">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Solutions", path: "/solutions" },
          { name: "Speed-to-Lead CRM", path: "/solutions/speed-to-lead" },
        ])}
      />
      <JsonLd data={faqJsonLd(faqs)} />
      <Navbar />

      {/* Hero Header */}
      <section className="pt-[130px] pb-20 px-5 sm:px-8 lg:px-12 bg-gradient-to-b from-[#f3f0e6] to-[#fbfaf5] relative">
        <div className="max-w-[1220px] mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e3ece0] text-[#2c523a] text-[11px] font-semibold uppercase tracking-[.15em] mb-6">
            <Timer className="size-3.5 text-[#2c523a]" />
            First-Response Operating System
          </div>
          <h1 className="text-[clamp(2.5rem,6.5vw,4.6rem)] font-medium leading-[1.02] tracking-[-.055em] text-[#12342b] mb-6 [text-wrap:balance]">
            Call Inbound Website Leads in Under 5 Minutes.
          </h1>
          <p className="text-[17px] sm:text-[20px] leading-[1.6] text-[#556557] max-w-[800px] mx-auto mb-10 [text-wrap:balance]">
            The moment a visitor submits an inquiry, the clock starts ticking. Rhinover equips your team with MagnetSDK visitor capture, connection-verified countdown SLAs, automated WhatsApp welcomes, and 1-click Exotel cellular dialing.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#1a5347]"
            >
              Start Free Speed-to-Lead CRM
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Step Interactive Flow */}
      <section className="py-20 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e7ebe1]">
        <div className="max-w-[1220px] mx-auto">
          <div className="text-center max-w-[700px] mx-auto mb-16">
            <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#505f52] mb-3">
              The 4-Step Velocity Engine
            </p>
            <h2 className="text-[32px] sm:text-[40px] font-medium tracking-[-.04em] text-[#12342b]">
              From Website Visitor to Closed Deal in Minutes.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            <div className="rounded-xl border border-[#e8ece3] bg-[#fafaf7] p-6 relative">
              <span className="text-[10px] font-bold tracking-widest text-[#505f52] uppercase">Step 01</span>
              <div className="size-10 rounded-lg bg-[#e8eee3] text-[#2c523a] flex items-center justify-center my-4">
                <Zap size={20} />
              </div>
              <h3 className="text-base font-semibold text-[#183a30] mb-2">MagnetSDK Capture</h3>
              <p className="text-xs leading-relaxed text-[#556456]">
                1-line embed instantly intercepts form submissions, scores lead temperature, and assigns the rep via round-robin.
              </p>
            </div>

            <div className="rounded-xl border border-[#e8ece3] bg-[#fafaf7] p-6 relative">
              <span className="text-[10px] font-bold tracking-widest text-[#505f52] uppercase">Step 02</span>
              <div className="size-10 rounded-lg bg-[#f9eed7] text-[#845b20] flex items-center justify-center my-4">
                <Timer size={20} />
              </div>
              <h3 className="text-base font-semibold text-[#183a30] mb-2">SLA Countdown</h3>
              <p className="text-xs leading-relaxed text-[#556456]">
                Live countdown clock (e.g. 5m for Hot leads) alerts reps in browser and Slack/Email. Breaches alert sales leadership.
              </p>
            </div>

            <div className="rounded-xl border border-[#e8ece3] bg-[#fafaf7] p-6 relative">
              <span className="text-[10px] font-bold tracking-widest text-[#505f52] uppercase">Step 03</span>
              <div className="size-10 rounded-lg bg-[#def4e2] text-[#1e6a32] flex items-center justify-center my-4">
                <MessageSquare size={20} />
              </div>
              <h3 className="text-base font-semibold text-[#183a30] mb-2">WhatsApp Auto-Reply</h3>
              <p className="text-xs leading-relaxed text-[#556456]">
                Personalized WhatsApp greeting is sent in &lt;3s with prospect name, requirement details, and promised callback SLA.
              </p>
            </div>

            <div className="rounded-xl border border-[#e8ece3] bg-[#fafaf7] p-6 relative">
              <span className="text-[10px] font-bold tracking-widest text-[#505f52] uppercase">Step 04</span>
              <div className="size-10 rounded-lg bg-[#e3ecfa] text-[#1c4885] flex items-center justify-center my-4">
                <PhoneCall size={20} />
              </div>
              <h3 className="text-base font-semibold text-[#183a30] mb-2">1-Click Telephony</h3>
              <p className="text-xs leading-relaxed text-[#556456]">
                Rep clicks to dial via Exotel cellular bridge or Twilio VoIP. Call connection verifies the SLA, records audio, and logs duration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-5 sm:px-8 lg:px-12 bg-[#fbfaf5]">
        <div className="max-w-[850px] mx-auto">
          <div className="text-center mb-12">
            <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#505f52] mb-2">
              Frequently Asked Questions
            </p>
            <h2 className="text-[30px] sm:text-[36px] font-medium tracking-[-.04em] text-[#12342b]">
              Speed-to-Lead &amp; First-Response Automation
            </h2>
          </div>

          <Accordion className="w-full space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`faq-${index}`}
                className="border border-[#e7ece2] rounded-xl px-5 py-2 bg-white"
              >
                <AccordionTrigger className="text-left font-semibold text-[15px] text-[#17392e] hover:no-underline hover:text-[#2d6e45]">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-[13.5px] leading-relaxed text-[#536354] pt-2 pb-4">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <CTA />
      <Footer />
    </main>
  );
}
