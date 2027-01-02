import Link from "next/link";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Playbooks & Guides | Rhinover Blog",
  description:
    "Practical revenue operations guides covering speed-to-lead SLAs, custom CRM architecture, flat team pricing, and telephony workflows.",
  path: "/blog",
});

const guides = [
  {
    category: "Speed-to-Lead",
    title: "The Sub-2-Minute SLA Playbook",
    summary:
      "How to capture website inquiries with RhinoSDK, start connection-verified countdown timers, and bridge reps to prospects fast with Exotel or Twilio.",
    href: "/solutions/speed-to-lead",
    cta: "Read playbook",
  },
  {
    category: "CRM Architecture",
    title: "Designing a Custom Sales CRM Without Plugin Bloat",
    summary:
      "How teams map custom objects, multi-stage pipelines, dwell-time alerts, and automated handoffs directly onto a TypeScript CRM core.",
    href: "/custom-crm",
    cta: "Explore guide",
  },
  {
    category: "Pricing Breakdown",
    title: "Rhinover vs HubSpot: Flat Team Pricing vs Per-Seat Bills",
    summary:
      "A side-by-side comparison of seat tiers, calling rails, WhatsApp workflows, and total annual cost for growing 5–15 person sales teams.",
    href: "/compare/rhinover-vs-hubspot",
    cta: "View comparison",
  },
  {
    category: "Plans & Limits",
    title: "Workspace Tiers, Seat Caps & Pipeline Limits",
    summary:
      "Exact breakdowns of Free Starter (1 seat), Pro Sales Team (5 seats, 3 pipelines), and Growth Business OS (15 seats, unlimited pipelines).",
    href: "/pricing",
    cta: "See pricing",
  },
  {
    category: "Technical Specs",
    title: "Knowledge Ledger & Architecture FAQs",
    summary:
      "Answers to common questions about SLA verification, RhinoSDK capture, Gmail/Outlook sync, multi-currency FX rates, and data migration.",
    href: "/faqs",
    cta: "Read FAQs",
  },
];

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#032125] font-sans overflow-x-clip selection:bg-[#abffae] selection:text-[#032125]">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Playbooks & Guides", path: "/blog" },
        ])}
      />

      <TacticalNavbar />

      <section className="pt-32 sm:pt-36 pb-20 sm:pb-24 px-5 sm:px-8 lg:px-12">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-3xl mb-12 sm:mb-14">
            <div className="relative inline-flex items-center mb-5">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
                <Sparkles className="size-3.5 text-[#103d34]" />
                PLAYBOOKS &amp; ENGINEERING GUIDES
              </span>
              <span className="absolute inset-x-0 h-[6px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>

            <h1 className="font-newsreader text-[40px] sm:text-[54px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827] mb-4">
              Field notes on building faster sales operations.
            </h1>
            <p className="text-[17px] leading-[1.6] text-[#4b5563]">
              Practical guides from the Rhinover team covering inbound response times, custom pipeline design, calling setup, and predictable CRM economics.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="group flex flex-col rounded-2xl border border-[#dce3da] bg-white p-7 transition-all hover:border-[#0b363b]/40 hover:shadow-md"
              >
                <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#155e4d] mb-3">
                  <BookOpen className="size-3.5" />
                  <span>{guide.category}</span>
                </div>
                <h2 className="font-newsreader text-2xl font-normal leading-snug text-[#0b363b] group-hover:text-[#123e34]">
                  {guide.title}
                </h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4b5563]">
                  {guide.summary}
                </p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#123e34]">
                  {guide.cta}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-14 rounded-2xl border border-[#dce3da] bg-[#f7f9f5] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h2 className="font-newsreader text-2xl sm:text-3xl font-normal text-[#0b363b]">
                Want a walkthrough tailored to your sales team?
              </h2>
              <p className="mt-1.5 text-sm text-[#4b5563] max-w-xl">
                Send us your current pipeline setup or lead flow and we will walk through how to configure it in Rhinover.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#123e34] px-6 text-sm font-semibold text-white hover:bg-[#1b5144] transition-colors"
            >
              <span>Request a walkthrough</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <RhinoverTicketFooter />
    </main>
  );
}
