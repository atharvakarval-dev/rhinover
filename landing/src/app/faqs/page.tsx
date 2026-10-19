import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { JsonLd } from "@/components/json-ld";
import { faqItems } from "@/lib/faqs";
import { faqJsonLd, pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles, MessageCircleQuestion } from "lucide-react";

export const metadata = pageMetadata({
  title: "Knowledge Ledger & FAQs | Rhinover Speed-to-Lead CRM",
  description:
    "Comprehensive technical and architectural FAQs about Rhinover's speed-to-lead SLA engine, Exotel cellular phone bridging, MagnetSDK visitor capture, and zero per-seat flat pricing.",
  path: "/faqs",
});

export default function FaqsPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125] overflow-x-clip">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Knowledge Ledger & FAQs", path: "/faqs" },
        ])}
      />
      <JsonLd data={faqJsonLd(faqItems)} />

      <TacticalNavbar />

      <div className="pt-32 pb-24 px-5 sm:px-8 max-w-[1240px] mx-auto">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#42584a] hover:text-[#0b363b] transition-colors mb-8 group"
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Landing Overview</span>
        </Link>

        {/* Page Header */}
        <div className="mb-14 border-b border-[#e9eee8] pb-10">
          <div className="relative inline-flex items-center mb-4">
            <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
              KNOWLEDGE LEDGER &bull; ALL 12 DIRECT ANSWERS
            </span>
            <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>

          <h1 className="font-newsreader text-[36px] sm:text-[52px] lg:text-[60px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827]">
            Architecture, Telephony &amp; Pricing FAQs
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#4b5563] max-w-3xl leading-relaxed">
            Detailed, factual answers regarding Rhinover&apos;s speed-to-lead countdown engine, Indian Exotel cellular bridging, MagnetSDK visitor capture, and our anti-per-seat flat-rate subscription models.
          </p>
        </div>

        {/* Full FAQ List */}
        <div className="space-y-5">
          {faqItems.map((item, idx) => (
            <article
              key={item.q}
              className="rounded-[20px] border border-[#e5e7eb] bg-white p-6 sm:p-8 shadow-xs hover:border-[#ccd6c3] hover:shadow-sm transition-all"
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-xs font-bold text-[#103d34] bg-[#edf7ed] border border-[#c4e3c4] px-2 py-0.5 rounded-[4px] shrink-0 pt-0.5">
                  Q.{String(idx + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-[#0b363b] tracking-tight">
                    {item.q}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-[#42584a] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom CTA Card */}
        <div className="mt-16 rounded-[24px] border border-[#d6ded5] bg-[#f4f7f2] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#103d34] mb-2">
              <Sparkles className="size-3.5 text-[#103d34]" />
              <span>Dedicated Engineering Support</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-semibold text-[#0b363b] tracking-tight">
              Have a specific workflow or custom integration question?
            </h3>
            <p className="text-sm text-[#4b5563] mt-1.5 max-w-xl">
              Our engineering team responds directly within 15 minutes to review your pipelines and custom architecture.
            </p>
          </div>
          <Link
            href="/onboarding"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-7 text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#1b5144] hover:shadow-md hover:-translate-y-0.5 shrink-0"
          >
            <span>Talk with an Engineer</span>
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <RhinoverTicketFooter />
    </main>
  );
}
