import { TacticalNavbar } from "@/components/tactical-navbar";
import { Hero, PipelineSection } from "@/components/hero-section";
import { HowItWorksStepsSection, TwoWaysSection } from "@/components/info-sections";
import { AgentStudioSection } from "@/components/agent-studio-section";
import { IntegrationsSection } from "@/components/integrations-section";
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
    "Rhinover is the speed-to-lead CRM with autonomous AI Agent Studio, 2-way Google/Microsoft Calendar sync, Slack integration, automated WhatsApp, and 1-click cellular phone dialing with zero per-seat fees.",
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

      {/* 4. Autonomous Custom AI Agent Studio & Polymorphic Record Copilot */}
      <AgentStudioSection />

      {/* 5. Deal Dossier with Universal Context & Facts Ledger */}
      <DealContextSection />

      {/* 6. Native Integrations Ecosystem: Slack, Calendar Sync, Multi-Currency FX, and Enrichment */}
      <IntegrationsSection />

      {/* 7. Core Platform Capabilities: Speed-to-Lead, RhinoSDK, Telephony, WhatsApp */}
      <section id="capabilities">
        <CapabilitiesSection />
      </section>

      {/* 8. Sector Workflow Pipelines */}
      <section id="pipeline"><WorkflowExamplesSection /></section>

      {/* 9. Dual Onboarding Pathways ("Your Business. Your Choice.") */}
      <TwoWaysSection />

      {/* 10. Focused 4-Question FAQ Section + Knowledge Hub Link */}
      <TacticalFaqs />

      {/* 11. Closing Ticket Stub Footer on Deep Spruce Abyss with 3D Globe & Orange Ticket */}
      <RhinoverTicketFooter />
    </main>
  );
}
