import Link from "next/link";
import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { PricingPlansGrid } from "@/components/pricing-plans-grid";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import { Sparkles } from "lucide-react";

export const metadata = pageMetadata({
  title: "Pricing | Flat Team Plans for Rhinover CRM",
  description:
    "Simple, flat workspace pricing for Rhinover CRM. Start free with 1 seat, upgrade to Pro (₹999/mo for 5 seats & 3 pipelines), or Growth (₹2,499/mo for 15 seats & unlimited pipelines).",
  path: "/pricing",
});

const pricingFaqs = [
  {
    q: "How does flat team pricing work?",
    a: "Every tier includes a fixed pool of user seats under one flat monthly or annual workspace bill—no per-user add-on fee inside your tier. Free includes 1 seat, Pro includes 5 seats, and Growth includes 15 seats.",
  },
  {
    q: "What are the pipeline and record limits?",
    a: "Free Starter supports 1 pipeline, 200 contacts, and 50 deals. Pro Sales Team supports 3 pipelines, 25,000 contacts, and 10,000 deals. Growth Business OS supports unlimited pipelines, 100,000 contacts, and 50,000 deals.",
  },
  {
    q: "Can we switch between monthly and annual billing?",
    a: "Yes. Annual billing saves two months (₹9,999/year for Pro, ₹24,999/year for Growth). You can upgrade or change cycles directly from Settings → Billing inside your workspace.",
  },
  {
    q: "What if our team needs more than 15 seats?",
    a: "Reach out via our contact page for a custom workspace tier covering larger seat pools, dedicated modules, or bespoke migration support.",
  },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#032125] font-sans overflow-x-clip selection:bg-[#abffae] selection:text-[#032125]">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Pricing", path: "/pricing" },
        ])}
      />
      <JsonLd data={faqJsonLd(pricingFaqs)} />

      <TacticalNavbar />

      <section className="pt-32 sm:pt-36 pb-16 sm:pb-24 px-5 sm:px-8 lg:px-12">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
            <div className="relative inline-flex items-center mb-5">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
                <Sparkles className="size-3.5 text-[#103d34]" />
                SIMPLE FLAT TEAM PRICING
              </span>
              <span className="absolute inset-x-0 h-[6px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>

            <h1 className="font-newsreader text-[40px] sm:text-[54px] lg:text-[64px] font-normal leading-[1.04] tracking-[-0.02em] text-[#111827] mb-5 [text-wrap:balance]">
              Predictable workspace plans. Built to grow with your team.
            </h1>

            <p className="text-[17px] sm:text-[19px] leading-[1.6] text-[#4b5563]">
              Start free with zero expiry. Upgrade to a flat workspace tier when you need more seats, pipelines, calling, and automation.
            </p>
          </div>

          <PricingPlansGrid />

          {/* Pricing FAQs */}
          <div className="mt-20 pt-14 border-t border-[#e5ebe4]">
            <div className="max-w-3xl mb-8">
              <h2 className="font-newsreader text-3xl sm:text-4xl font-normal text-[#0b363b]">
                Pricing questions
              </h2>
              <p className="mt-2 text-sm text-[#4b5563]">
                Exact seat caps, pipeline limits, and billing terms match what is enforced inside the Rhinover app.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {pricingFaqs.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#e3e9e1] bg-white p-6"
                >
                  <h3 className="text-base font-semibold text-[#0b363b] mb-2">
                    {item.q}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4b5563]">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-8 text-sm text-[#4b5563]">
              Looking for full technical and architecture specs?{" "}
              <Link href="/faqs" className="font-semibold text-[#0b363b] underline underline-offset-4">
                Read the full FAQ
              </Link>{" "}
              or{" "}
              <Link href="/affordable-customizable-crm" className="font-semibold text-[#0b363b] underline underline-offset-4">
                compare Rhinover with legacy CRMs
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <RhinoverTicketFooter />
    </main>
  );
}
