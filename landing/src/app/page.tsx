import { Navbar, Footer, CTA } from "@/components/layout-components";
import { Hero } from "@/components/hero-section";
import { DealContextSection, WorkflowExamplesSection, CustomBuildSection } from "@/components/deal-story-sections";
import { FAQSection, TwoWaysSection } from "@/components/info-sections";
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
