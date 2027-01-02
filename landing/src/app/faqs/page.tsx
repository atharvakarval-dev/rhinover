import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { JsonLd } from "@/components/json-ld";
import { FaqsExplorer } from "@/components/faqs-explorer";
import { faqItems } from "@/lib/faqs";
import { faqJsonLd, pageMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Knowledge Ledger & FAQs | Rhinover Speed-to-Lead CRM",
  description:
    "Comprehensive technical and architectural FAQs about Rhinover's speed-to-lead SLA engine, Exotel cellular phone bridging, RhinoSDK visitor capture, and flat team workspace pricing.",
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
      <FaqsExplorer items={faqItems} />
      <RhinoverTicketFooter />
    </main>
  );
}
