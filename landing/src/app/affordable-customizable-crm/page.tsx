import { Navbar, Footer, CTA } from "@/components/layout-components";
import { pageMetadata, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import {
  Check,
  X,
  ArrowRight,
  Zap,
  PhoneCall,
  MessageSquare,
  Timer,
  ShieldCheck,
  Layers,
  Sparkles,
  ChevronRight,
  Sliders,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const metadata = pageMetadata({
  title: "Affordable Customizable CRM Software for High-Velocity Teams",
  description:
    "Rhinover is the affordable, customizable CRM with built-in speed-to-lead SLAs, Exotel/Twilio click-to-call, automated WhatsApp greetings, and custom pipelines—without per-seat taxes.",
  path: "/affordable-customizable-crm",
});

const comparisonTable = [
  {
    feature: "Pricing Model",
    rhino: "Flat, predictable team pricing (Free tier available)",
    hubspot: "$90–$150 / user / month",
    salesforce: "$100–$165 / user / month",
    zoho: "Per-user fees + multiple paid add-ons",
  },
  {
    feature: "Custom Pipeline Stages & Dwell SLAs",
    rhino: "Included with automated stagnation alerts",
    hubspot: "Limited stages; no dwell SLA monitoring",
    salesforce: "Requires custom Apex/Flow development",
    zoho: "Basic stages without dwell breach detection",
  },
  {
    feature: "Speed-to-Lead SLA Engine",
    rhino: "Connection-verified countdown timers (<5m / <15m)",
    hubspot: "Requires Enterprise tier ($500+/mo)",
    salesforce: "Requires custom configuration & Einstein add-on",
    zoho: "Basic task reminders only",
  },
  {
    feature: "Native Indian & Global Telephony",
    rhino: "Dual Exotel (India PSTN bridge) + Twilio (VoIP)",
    hubspot: "Twilio only (expensive for Indian cellular calls)",
    salesforce: "Requires third-party CTI integration",
    zoho: "Zoho PhoneBridge (additional integration)",
  },
  {
    feature: "Automated WhatsApp Inbound Greeting",
    rhino: "Native template engine with dynamic variables",
    hubspot: "Requires third-party Zapier/Sinch integration",
    salesforce: "Requires third-party AppExchange package",
    zoho: "Requires third-party WhatsApp add-on",
  },
  {
    feature: "Instant Visitor Capture (MagnetSDK)",
    rhino: "1-line JS snippet with auto lead creation & routing",
    hubspot: "Generic web forms or heavy tracking scripts",
    salesforce: "Web-to-Lead forms without real-time routing",
    zoho: "Basic web forms without instant SLA countdown",
  },
  {
    feature: "Custom Modules & Bespoke Development",
    rhino: "Direct engineering build available from core team",
    hubspot: "Enterprise plans only; external agency fees",
    salesforce: "Expensive systems integrators ($150–$250/hr)",
    zoho: "DIY customization via Zoho Creator",
  },
];

const pillars = [
  {
    title: "Zero Per-Seat Software Tax",
    description:
      "Legacy CRMs penalize you for growing. Hiring 5 new sales development reps shouldn't multiply your software bill by $500/month. Rhinover offers transparent, affordable flat-rate plans.",
    icon: DollarSign,
  },
  {
    title: "Connection-Verified Speed-to-Lead",
    description:
      "Studies show 78% of B2B customers buy from the vendor that responds first. Rhinover starts a sub-5-minute countdown clock that only stops when a verified phone call or email connects.",
    icon: Timer,
  },
  {
    title: "Exotel + Twilio 1-Click Dialing",
    description:
      "Bridge sales calls to reps' mobile phones with local Indian Caller IDs via Exotel, or use Twilio VoIP globally. All calls, durations, and audio recordings automatically sync to the CRM timeline.",
    icon: PhoneCall,
  },
  {
    title: "Personalized WhatsApp Auto-Responders",
    description:
      "Engage high-intent prospects on their preferred channel. MagnetSDK triggers an automated WhatsApp message with dynamic variables (name, requirements, target SLA) in under 3 seconds.",
    icon: MessageSquare,
  },
  {
    title: "Stage Dwell-Time Bottleneck Watch",
    description:
      "Prevent deals from rotting in your pipeline. Set maximum hours for stages like 'Demo Scheduled' or 'Proposal Sent' and get immediate alerts when opportunities stagnate.",
    icon: Layers,
  },
  {
    title: "Tailored to Your Exact Business Flow",
    description:
      "Configure custom properties, property groups, visual Kanban pipelines, and linked records yourself—or have our engineering team build bespoke business modules around your workflow.",
    icon: Sliders,
  },
];

const faqs = [
  {
    q: "Why is Rhinover considered the most affordable customizable CRM?",
    a: "Unlike HubSpot or Salesforce where costs compound with every user you hire and custom objects are restricted to expensive enterprise tiers, Rhinover provides an enterprise-grade TypeScript CRM at flat, predictable rates with full customization flexibility.",
  },
  {
    q: "How does the Speed-to-Lead SLA differ from regular email notifications?",
    a: "Email notifications get buried in inboxes. Rhinover's SLA countdown initiates immediately upon form capture, highlights overdue deals in amber and red badges across the pipeline, and only stops when an actual outbound phone call connects or email is sent.",
  },
  {
    q: "Can I use Exotel for Indian sales calls and Twilio for international clients?",
    a: "Yes. Rhinover provides dual-provider telephony configuration in Settings. Indian outbound calls route seamlessly over Exotel's low-latency PSTN network, while international destinations use Twilio WebRTC browser audio.",
  },
  {
    q: "What is MagnetSDK and how do I install it?",
    a: "MagnetSDK is a single `<script>` tag you add to your website header. It captures form submissions, computes intent scores, creates the deal record, assigns reps via round-robin, and kicks off the response SLA in milliseconds.",
  },
  {
    q: "Can we migrate our existing data from HubSpot, Salesforce, or Excel?",
    a: "Yes. Rhinover provides one-click CSV imports as well as concierge data migration services to bring over all your contacts, companies, deals, and custom fields cleanly.",
  },
];

export default function AffordableCustomizableCRMPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf5] text-[#12342b] font-sans overflow-x-clip">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Affordable Customizable CRM", path: "/affordable-customizable-crm" },
        ])}
      />
      <JsonLd data={faqJsonLd(faqs)} />
      <Navbar />

      {/* Hero Header */}
      <section className="pt-[130px] pb-20 px-5 sm:px-8 lg:px-12 bg-gradient-to-b from-[#f4f1e8] to-[#fbfaf5] relative overflow-hidden">
        <div className="max-w-[1220px] mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e8eee3] text-[#345942] text-[11px] font-semibold uppercase tracking-[.15em] mb-6">
            <Sparkles className="size-3.5 text-[#345942]" />
            The High-Velocity Sales CRM
          </div>
          <h1 className="text-[clamp(2.6rem,6.5vw,4.8rem)] font-medium leading-[1.02] tracking-[-.055em] text-[#12342b] mb-6 [text-wrap:balance]">
            The Affordable, Fully Customizable CRM for Growing Teams.
          </h1>
          <p className="text-[17px] sm:text-[20px] leading-[1.6] text-[#556557] max-w-[820px] mx-auto mb-10 [text-wrap:balance]">
            Stop paying $150/user/month for bloated software that ignores response times. Rhinover gives you instant MagnetSDK visitor capture, connection-verified countdown SLAs, native Exotel &amp; Twilio click-to-call, and automated WhatsApp outreach—at a fraction of the cost.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#1a5347]"
            >
              Start Free Ready-to-Use CRM
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/onboarding"
              className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#cbd5c4] bg-white px-7 text-[13px] font-medium text-[#294838] transition hover:bg-[#f7f8f4]"
            >
              Scope a Custom CRM Build
            </Link>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="py-20 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e7ebe1]">
        <div className="max-w-[1220px] mx-auto">
          <div className="text-center max-w-[700px] mx-auto mb-16">
            <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#505f52] mb-3">
              Why Teams Switch to Rhinover
            </p>
            <h2 className="text-[32px] sm:text-[42px] font-medium tracking-[-.04em] text-[#12342b] leading-tight">
              Engineered for Speed-to-Lead and Complete Operational Freedom.
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-[#e8ece3] bg-[#fbfbf9] p-7 transition hover:shadow-md hover:border-[#ccd6c3]"
                >
                  <div className="size-11 rounded-lg bg-[#e8eee3] text-[#30533d] flex items-center justify-center mb-5">
                    <Icon size={22} strokeWidth={1.75} />
                  </div>
                  <h3 className="text-base font-semibold text-[#183a30] mb-2">{pillar.title}</h3>
                  <p className="text-[13px] leading-relaxed text-[#556456]">{pillar.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Comparison Matrix */}
      <section className="py-24 px-5 sm:px-8 lg:px-12 bg-[#f4f2e9]">
        <div className="max-w-[1220px] mx-auto">
          <div className="text-center max-w-[750px] mx-auto mb-14">
            <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#505f52] mb-3">
              Honest Market Comparison
            </p>
            <h2 className="text-[32px] sm:text-[42px] font-medium tracking-[-.04em] text-[#12342b] leading-tight">
              Rhinover vs. Legacy CRM Platforms
            </h2>
            <p className="text-[15px] text-[#5d6d5f] mt-3">
              See why high-growth outbound teams and agencies choose Rhinover over complex legacy ecosystems.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#dde3d6] bg-white shadow-sm">
            <table className="w-full text-left text-[13px] sm:text-[14px]">
              <thead className="bg-[#eef3ea] border-b border-[#dde3d6] text-[#193d33]">
                <tr>
                  <th className="p-4 sm:p-5 font-semibold w-1/4">Feature / Capability</th>
                  <th className="p-4 sm:p-5 font-bold w-1/4 bg-[#e5eee0] text-[#144237] border-x border-[#d1dccb]">
                    Rhinover (Speed-to-Lead)
                  </th>
                  <th className="p-4 sm:p-5 font-medium w-1/4">HubSpot Sales Hub</th>
                  <th className="p-4 sm:p-5 font-medium w-1/4">Salesforce</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0e8]">
                {comparisonTable.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#fafaf7] transition-colors">
                    <td className="p-4 sm:p-5 font-medium text-[#1e3b31]">{row.feature}</td>
                    <td className="p-4 sm:p-5 font-semibold text-[#184537] bg-[#f2f7ef]/60 border-x border-[#dde7d7]">
                      <div className="flex items-start gap-2">
                        <Check className="size-4 text-[#2e7443] shrink-0 mt-0.5" />
                        <span>{row.rhino}</span>
                      </div>
                    </td>
                    <td className="p-4 sm:p-5 text-[#5e6b5f]">{row.hubspot}</td>
                    <td className="p-4 sm:p-5 text-[#5e6b5f]">{row.salesforce}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-5 sm:px-8 lg:px-12 bg-white border-t border-[#e7ebe1]">
        <div className="max-w-[900px] mx-auto">
          <div className="text-center mb-12">
            <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#505f52] mb-2">
              Frequently Asked Questions
            </p>
            <h2 className="text-[30px] sm:text-[38px] font-medium tracking-[-.04em] text-[#12342b]">
              Everything you need to know about our affordable customizable CRM.
            </h2>
          </div>

          <Accordion className="w-full space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`faq-${index}`}
                className="border border-[#e7ece2] rounded-xl px-5 py-2 bg-[#fdfdfb]"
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
