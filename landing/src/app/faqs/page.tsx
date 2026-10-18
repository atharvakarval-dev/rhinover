import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { JsonLd } from "@/components/json-ld";
import { faqItems } from "@/lib/faqs";
import { faqJsonLd, pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft, ArrowRight, HelpCircle, Sparkles } from "lucide-react";
import { chamfer } from "@/lib/chamfer";

export const metadata = pageMetadata({
  title: "Knowledge Ledger & FAQs | Rhinover Speed-to-Lead CRM",
  description:
    "Comprehensive technical and architectural FAQs about Rhinover's speed-to-lead SLA engine, Exotel cellular phone bridging, MagnetSDK visitor capture, and zero per-seat flat pricing.",
  path: "/faqs",
});

export default function FaqsPage() {
  return (
    <main className="min-h-screen bg-[#0e0e0e] text-[#f5f2ea] font-sans selection:bg-[#ff6d36] selection:text-[#0e0e0e]">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Knowledge Ledger & FAQs", path: "/faqs" },
        ])}
      />
      <JsonLd data={faqJsonLd(faqItems)} />

      <TacticalNavbar />

      <div className="pt-28 pb-20 px-4 sm:px-8 max-w-[1200px] mx-auto">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-[#ff6d36] hover:text-white transition-colors mb-8"
        >
          <ArrowLeft size={14} />
          <span>Back to Landing Overview</span>
        </Link>

        {/* Page Header */}
        <div className="mb-14 border-b border-white/10 pb-10">
          <div className="flex items-center gap-2 text-xs font-mono text-[#ff6d36] uppercase tracking-widest mb-3">
            <span className="tsf-pulse" />
            <span>KNOWLEDGE LEDGER &bull; ALL 12 DIRECT ANSWERS</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-light tracking-[-0.035em] text-white">
            Architecture, Telephony &amp; Pricing FAQs
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#9e988f] max-w-3xl leading-relaxed">
            Detailed, factual answers regarding Rhinover's speed-to-lead countdown engine, Indian Exotel cellular bridging, MagnetSDK visitor capture, and our anti-per-seat flat-rate subscription models.
          </p>
        </div>

        {/* Full FAQ List */}
        <div className="space-y-4">
          {faqItems.map((item, idx) => (
            <article
              key={item.q}
              className="border border-white/10 bg-[#161616] p-6 sm:p-8"
              style={{ clipPath: chamfer(8, 8, 8, 8) }}
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-xs font-bold text-[#ff6d36] shrink-0 pt-0.5">
                  [Q.{String(idx + 1).padStart(2, "0")}]
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
                    {item.q}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-[#a1c2c6] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom CTA Card */}
        <div
          className="mt-16 border border-[var(--color-ops-orange)] bg-[var(--color-ops-orange)]/[0.08] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          style={{ clipPath: chamfer(10, 10, 10, 10) }}
        >
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              Have a specific workflow or custom integration question?
            </h3>
            <p className="text-sm text-[#a1c2c6] mt-1 font-mono">
              Our engineering team responds directly within 15 minutes.
            </p>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[var(--color-ops-orange)] text-[#00191c] font-mono font-semibold text-xs uppercase tracking-wider hover:bg-[#ff8554] transition-all shrink-0"
            style={{ clipPath: chamfer(0, 0, 8, 0) }}
          >
            <span>Talk with an Engineer</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <RhinoverTicketFooter />
    </main>
  );
}
