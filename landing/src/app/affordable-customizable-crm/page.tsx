import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { pageMetadata, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import {
  Check,
  ArrowRight,
  PhoneCall,
  MessageSquare,
  Timer,
  Layers,
  Sparkles,
  Sliders,
  DollarSign,
} from "lucide-react";
import Link from "next/link";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const metadata = pageMetadata({
  title: "Affordable Customizable CRM Software for High-Velocity Teams",
  description:
    "Rhinover is the affordable, customizable CRM with built-in speed-to-lead SLAs, Exotel/Twilio click-to-call, automated WhatsApp greetings, and custom pipelines on flat workspace tiers.",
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
    rhino: "Native RhinoSDK 3-second auto-responder",
    hubspot: "Third-party integrations via Zapier/Sinch",
    salesforce: "Digital Engagement add-on ($75/user)",
    zoho: "Requires Zia / Marketplace extension",
  },
  {
    feature: "RhinoSDK Instant Web Capture (<100ms)",
    rhino: "1-line JS tag creates deal & starts SLA clock",
    hubspot: "Standard forms with delayed sync",
    salesforce: "Web-to-Lead forms without real-time routing",
    zoho: "Basic web forms without instant SLA countdown",
  },
  {
    feature: "Custom AI Agent Studio & Copilot",
    rhino: "Native prompt builder, CRM action tools & polymorphic record copilot (Included)",
    hubspot: "Breeze AI (Expensive enterprise add-on / seat-tier gated)",
    salesforce: "Agentforce ($2 per conversation or $75+/user add-on)",
    zoho: "Basic Zia insights only",
  },
  {
    feature: "Slack Workspace Integration",
    rhino: "Native channel alerts, deal won celebrations & SLA breach notifications",
    hubspot: "Requires third-party connectors or Marketplace app",
    salesforce: "Requires Salesforce Enterprise + Slack add-on licensing",
    zoho: "Basic webhook notifications",
  },
  {
    feature: "Two-Way Calendar Sync (Google & 365)",
    rhino: "Native 2-way meeting sync with automatic attendee deal matching",
    hubspot: "Basic calendar sync with tier restrictions",
    salesforce: "Einstein Activity Capture (locks data in proprietary cloud)",
    zoho: "Requires extra Zoho Calendar configuration",
  },
  {
    feature: "Automated Account & Contact Enrichment",
    rhino: "Built-in logo, favicon, Gravatar/Unavatar & seniority parser (Included)",
    hubspot: "Breeze Intelligence ($180+/month credit packs)",
    salesforce: "Data Cloud / ZoomInfo ($15,000+/year contracts)",
    zoho: "Zia enrichment credits (paid add-on)",
  },
  {
    feature: "Multi-Currency FX Engine with ECB Feeds",
    rhino: "Real-time daily ECB feeds, base currency normalization & deal close FX lock",
    hubspot: "Multi-currency locked to Enterprise tier ($500+/mo)",
    salesforce: "Requires Advanced Currency Management setup",
    zoho: "Multi-currency restricted to higher tiers",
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
    title: "Predictable Flat Team Pricing",
    description:
      "Legacy CRMs penalize you for growing. Hiring 5 new sales development reps shouldn't multiply your software bill by $500/month. Rhinover offers transparent, affordable flat-rate plans.",
    icon: DollarSign,
  },
  {
    title: "Autonomous Custom AI Agents",
    description:
      "Build versioned AI copilots with tailored instructions, assigned CRM action tools (search_crm, draft_email, post_slack), and event triggers on deal.won or lead.score_high.",
    icon: Sparkles,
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
      "Engage high-intent prospects on their preferred channel. RhinoSDK triggers an automated WhatsApp message with dynamic variables (name, requirements, target SLA) in under 3 seconds.",
    icon: MessageSquare,
  },
  {
    title: "Connected Slack, Calendar & Enrichment",
    description:
      "Two-way Google & Outlook calendar sync, real-time Slack broadcasts, automated company logo/social lookups, and ECB multi-currency exchange rates built directly into your workspace.",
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
    q: "What is RhinoSDK and how do I install it?",
    a: "RhinoSDK is a single `<script>` tag you add to your website header. It captures form submissions, computes intent scores, creates the deal record, assigns reps via round-robin, and kicks off the response SLA in milliseconds.",
  },
  {
    q: "Can we migrate our existing data from HubSpot, Salesforce, or Excel?",
    a: "Yes. Rhinover provides one-click CSV imports as well as concierge data migration services to bring over all your contacts, companies, deals, and custom fields cleanly.",
  },
];

export default function AffordableCustomizableCRMPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125] overflow-x-clip">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Affordable Customizable CRM", path: "/affordable-customizable-crm" },
        ])}
      />
      <JsonLd data={faqJsonLd(faqs)} />
      <TacticalNavbar />

      {/* Hero Header */}
      <section className="pt-32 sm:pt-36 pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto text-center">
          <div className="relative inline-flex items-center mb-6">
            <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
              <Sparkles className="size-3.5 text-[#103d34]" />
              THE HIGH-VELOCITY SALES CRM &bull; FLAT TEAM PRICING
            </span>
            <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>

          <h1 className="font-newsreader text-[38px] sm:text-[54px] lg:text-[64px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827] mb-6 [text-wrap:balance]">
            CRM plans and pricing
          </h1>
          <section id="pricing" aria-label="Workspace pricing" className="my-10 grid gap-4 text-left md:grid-cols-3">
            {[
              ["Free Starter", "₹0", "Free with no expiry", "1 seat", "200 contacts", "50 deals", "1 pipeline"],
              ["Pro Sales Team", "₹999", "₹9,999 per year", "5 seats", "25,000 contacts", "10,000 deals", "3 pipelines"],
              ["Growth & Business OS", "₹2,499", "₹24,999 per year", "15 seats", "100,000 contacts", "50,000 deals", "Unlimited pipelines"],
            ].map(([name, price, annual, ...limits]) => (
              <article key={name} className="flex flex-col rounded-xl border border-[#cbd9d6] bg-white p-7 text-[#103d34]">
                <h2 className="text-xl font-semibold">{name}</h2>
                <p className="mt-6"><strong className="text-4xl">{price}</strong> / month</p>
                <p className="mt-2 text-sm">{annual}</p>
                <ul className="my-7 flex-1 space-y-3 border-t border-[#cbd9d6] pt-6">
                  {limits.map(limit => <li key={limit}>{limit}</li>)}
                </ul>
                <a href="/register" className="rounded-md bg-[#103d34] px-4 py-3 text-center font-medium text-white hover:bg-[#15525a]">Create a workspace</a>
              </article>
            ))}
          </section>
          <p className="text-[17px] sm:text-[20px] leading-[1.6] text-[#4b5563] max-w-[820px] mx-auto mb-10 [text-wrap:balance]">
            Stop paying $150/user/month for bloated software that ignores response times. Rhinover gives you instant RhinoSDK visitor capture, connection-verified countdown SLAs, native Exotel &amp; Twilio click-to-call, and automated WhatsApp outreach—at a fraction of the cost.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1b5144] hover:shadow-md hover:-translate-y-0.5"
            >
              <span>Start Free Ready-to-Use CRM</span>
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/onboarding"
              className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#cbd5c4] bg-white px-7 text-sm font-medium text-[#294838] shadow-xs transition hover:bg-[#f7f8f4]"
            >
              Scope a Custom CRM Build
            </Link>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e9eee8]">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center max-w-[760px] mx-auto mb-16">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                WHY TEAMS SWITCH TO RHINOVER
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[46px] font-normal tracking-[-0.02em] text-[#111827] leading-tight">
              Engineered for Speed-to-Lead and Complete Operational Freedom.
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-[20px] border border-[#e5e7eb] bg-[#fffcf6] p-7 transition hover:border-[#ccd6c3] hover:shadow-md hover:-translate-y-0.5 duration-200"
                >
                  <div className="size-11 rounded-lg bg-[#edf7ed] text-[#103d34] flex items-center justify-center mb-5 border border-[#c4e3c4]">
                    <Icon size={22} strokeWidth={1.75} />
                  </div>
                  <h3 className="text-base font-semibold text-[#0b363b] mb-2">{pillar.title}</h3>
                  <p className="text-[13.5px] leading-relaxed text-[#4b5563]">{pillar.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Comparison Matrix */}
      <section className="py-24 px-5 sm:px-8 lg:px-12 bg-[#fffcf6]">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center max-w-[760px] mx-auto mb-14">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                HONEST MARKET COMPARISON
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[46px] font-normal tracking-[-0.02em] text-[#111827] leading-tight">
              Rhinover vs. Legacy CRM Platforms
            </h2>
            <p className="text-[15px] sm:text-[17px] text-[#4b5563] mt-3">
              See why high-growth outbound teams and agencies choose Rhinover over complex legacy ecosystems.
            </p>
          </div>

          <div className="overflow-x-auto rounded-[20px] border border-[#e5e7eb] bg-white shadow-xs">
            <table className="w-full text-left text-[13px] sm:text-[14px]">
              <thead className="bg-[#f7f9f6] border-b border-[#e5e7eb] text-[#111827]">
                <tr>
                  <th className="p-4 sm:p-5 font-semibold w-1/4">Feature / Capability</th>
                  <th className="p-4 sm:p-5 font-bold w-1/4 bg-[#edf7ed] text-[#103d34] border-x border-[#c4e3c4]">
                    Rhinover (Speed-to-Lead)
                  </th>
                  <th className="p-4 sm:p-5 font-medium w-1/4">HubSpot Sales Hub</th>
                  <th className="p-4 sm:p-5 font-medium w-1/4">Salesforce</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ea]">
                {comparisonTable.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#fafaf7] transition-colors">
                    <td className="p-4 sm:p-5 font-medium text-[#0b363b]">{row.feature}</td>
                    <td className="p-4 sm:p-5 font-semibold text-[#103d34] bg-[#edf7ed]/40 border-x border-[#dce9dc]">
                      <div className="flex items-start gap-2">
                        <Check className="size-4 text-[#103d34] shrink-0 mt-0.5" />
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
              Everything you need to know about our affordable customizable CRM.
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
        </div>
      </section>

      <RhinoverTicketFooter />
    </main>
  );
}
