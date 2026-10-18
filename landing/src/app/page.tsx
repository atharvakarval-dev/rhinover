import { TacticalNavbar } from "@/components/tactical-navbar";
import { Hero, PipelineSection } from "@/components/hero-section";
import { HowItWorksStepsSection, TwoWaysSection } from "@/components/info-sections";
import { CapabilitiesSection } from "@/components/capabilities-section";
import { DealContextSection, WorkflowExamplesSection } from "@/components/deal-story-sections";
import { TacticalFaqs } from "@/components/tactical-faqs";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { JsonLd } from "@/components/json-ld";
import { faqItems } from "@/lib/faqs";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Rhinover | The System Behind Your Growth",
  description:
    "Rhinover is the speed-to-lead CRM that calls your website leads in under 2 minutes. MagnetSDK visitor capture, automated WhatsApp outreach, countdown SLAs, and 1-click cellular phone dialing with zero per-seat fees.",
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#032125] overflow-x-clip font-sans selection:bg-[#abffae] selection:text-[#032125]">
      {/* FAQ Schema for SEO / AEO rich snippet readability */}
      <JsonLd data={faqJsonLd(faqItems)} />

      {/* 1. Navigation Bar (Warm Cream Paper & Spruce Aesthetic) */}
      <TacticalNavbar />

      {/* 2. Hero Section: Centered UserInterviews / Customer.io Hero with CrowdCanvas */}
      <Hero />

      {/* 2b. Live Interactive Pipeline Showcase */}
      <PipelineSection />

      {/* 3. How It Works: UserInterviews 3-Step Section */}
      <HowItWorksStepsSection />

      {/* 5. Core Platform Capabilities: Speed-to-Lead, MagnetSDK, Telephony, WhatsApp */}
      <section id="capabilities">
        <CapabilitiesSection />
      </section>

      {/* 6. Deal Dossier & Sector Workflow Pipelines */}
      <DealContextSection />
      <WorkflowExamplesSection />

      {/* 7. Dual Onboarding Pathways ("Your Business. Your Choice.") */}
      <TwoWaysSection />

      {/* 8. Focused 4-Question FAQ Section + Knowledge Hub Link */}
      <TacticalFaqs />

      {/* 9. Closing Ticket Stub Footer on Deep Spruce Abyss with 3D Globe & Orange Ticket */}
      <RhinoverTicketFooter />
    </main>
  );
}
