import { Navbar, Footer, CTA } from "@/components/layout-components";
import { Hero } from "@/components/hero-section";
import { 
  ProblemSection, ValuePropSection, ProductShowcase, 
  CustomizationSection, IndustrySection, AISection 
} from "@/components/feature-sections";
import { 
  HowItWorksSection, SocialProofSection, PricingSection, 
  FAQSection, AutomationSection, AnalyticsSection, TwoWaysSection
} from "@/components/info-sections";
import { IntegrationShowcase } from "@/components/ui/integration-showcase";
import { SiGmail, SiNotion, SiZoom, SiStripe, SiMailchimp, SiZapier } from "react-icons/si";
import { FaSlack, FaCalendarAlt } from "react-icons/fa";
import { faqItems } from "@/lib/faqs";

const faqPageSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.a,
    },
  })),
};

const integrations = [
  { name: "Slack", description: "Get real-time notifications about deals and activities.", icon: <FaSlack size={24} color="#E01E5A" /> },
  { name: "Gmail", description: "Two-way email sync, templates, and open tracking.", icon: <SiGmail size={24} color="#EA4335" /> },
  { name: "Google Calendar", description: "Sync meetings, availability, and automated reminders.", icon: <FaCalendarAlt size={24} color="#4285F4" /> },
  { name: "Notion", description: "Export reports, sync notes, and build documentation.", icon: <SiNotion size={24} /> },
  { name: "Zoom", description: "Auto-generate meeting links for discovery calls.", icon: <SiZoom size={24} color="#0B5CFF" /> },
  { name: "Stripe", description: "Track payments, invoices, and subscriptions instantly.", icon: <SiStripe size={24} color="#008CDD" /> },
  { name: "Mailchimp", description: "Sync marketing audiences with your CRM segments.", icon: <SiMailchimp size={24} color="#FFE01B" /> },
  { name: "Zapier", description: "Connect Rhinover to 3000+ other apps seamlessly.", icon: <SiZapier size={24} color="#FF4A00" /> },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageSchema).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      <Hero />
      <ProblemSection />
      <TwoWaysSection />
      <ValuePropSection />
      <ProductShowcase />
      <CustomizationSection />
      <IndustrySection />
      <IntegrationShowcase 
        title="Keep the tools your team already uses."
        subtitle="Rhinover sits at the center of your stack, deeply integrated with the software your team already uses."
        illustrationSrc=""
        illustrationAlt="Integrations network illustration"
        integrations={integrations}
      />
      <AutomationSection />
      <AnalyticsSection />
      <AISection />
      <HowItWorksSection />
      <SocialProofSection />
      <PricingSection />
      <FAQSection />
      <CTA />
      <Footer />
    </main>
  );
}
