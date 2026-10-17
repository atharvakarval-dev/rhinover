import { Navbar, Footer, CTA } from "@/components/layout-components";
import { Hero } from "@/components/hero-section";
import { DealContextSection, WorkflowExamplesSection, CustomBuildSection } from "@/components/deal-story-sections";
import { FAQSection, TwoWaysSection } from "@/components/info-sections";
import { CapabilitiesSection } from "@/components/capabilities-section";
import { JsonLd } from "@/components/json-ld";
import { faqItems } from "@/lib/faqs";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Rhinover | Speed-to-Lead CRM & Sales Operating System",
  description:
    "Rhinover is the speed-to-lead CRM that calls your website leads in under 2 minutes. MagnetSDK visitor capture, automated WhatsApp outreach, countdown SLAs, and 1-click cellular phone dialing with zero per-seat fees.",
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return (
    <main className="min-h-screen bg-white overflow-x-clip">
      {/* FAQ rich results are limited to authoritative gov/health sites; this markup
          mirrors the visible FAQ for machine readability, not for a rich result. */}
      <JsonLd data={faqJsonLd(faqItems)} />
      <Navbar />
      <Hero />
      <CapabilitiesSection />
      <DealContextSection />
      <TwoWaysSection />
      <WorkflowExamplesSection />
      <CustomBuildSection />
      <FAQSection />
      <CTA />
      <Footer />
    </main>
  );
}
