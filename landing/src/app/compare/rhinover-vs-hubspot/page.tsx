import { Navbar, Footer, CTA } from "@/components/layout-components";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Check, X, ArrowRight } from "lucide-react";
import Link from "next/link";
import { TwoWaysSection, FAQSection } from "@/components/info-sections";

export const metadata = pageMetadata({
  title: "Rhinover vs HubSpot",
  description: "An honest comparison of Rhinover and HubSpot for growing businesses. Understand which CRM fits your workflow and customization needs.",
  path: "/compare/rhinover-vs-hubspot",
});

const comparisonData = [
  { feature: "Ready-to-use CRM workspace", rhino: "Yes", rhinoIcon: true, hub: "Yes", hubIcon: true },
  { feature: "Speed-to-lead first-response SLAs (<5m countdown)", rhino: "Built-in with connection verification", rhinoIcon: true, hub: "Enterprise tier only ($500+/mo)", hubIcon: false },
  { feature: "Dual Exotel (India) & Twilio (Global) click-to-call", rhino: "Included natively", rhinoIcon: true, hub: "Third-party marketplace add-ons", hubIcon: false },
  { feature: "Custom WhatsApp auto-responder templates", rhino: "Built-in with dynamic tags", rhinoIcon: true, hub: "Requires Zapier/Sinch integration", hubIcon: false },
  { feature: "Pipeline stage dwell-time stagnation alerts", rhino: "Built-in with manager alerts", rhinoIcon: true, hub: "Complex custom report required", hubIcon: false },
  { feature: "Custom modules & business objects", rhino: "Built directly for you", rhinoIcon: true, hub: "Enterprise plans only", hubIcon: false },
  { feature: "Custom CRM implementation", rhino: "Direct service from our core team", rhinoIcon: true, hub: "Via external agency partners ($150/hr)", hubIcon: false },
  { feature: "Pricing structure", rhino: "Affordable flat team plans", rhinoIcon: true, hub: "Steep per-seat fee ($90–$150/user/mo)", hubIcon: false },
];

export default function CompareHubSpotPage() {
  return (
    <main className="min-h-screen bg-[#f4f1e8] overflow-x-clip text-[#17372d] font-sans">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "Compare", path: "/compare" },
          { name: "Rhinover vs HubSpot", path: "/compare/rhinover-vs-hubspot" },
        ])} 
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-[120px] pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden bg-[#f4f1e8]">
        <div className="max-w-[1220px] mx-auto text-center">
          <p className="flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[.18em] text-[#505f52] sm:text-[11px] mb-6">
            <span className="h-px w-8 bg-[#8a4b32]" />
            Comparison Guide
            <span className="h-px w-8 bg-[#8a4b32]" />
          </p>
          <h1 className="text-[clamp(2.5rem,6.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-.06em] text-[#12342b] mb-6 [text-wrap:balance]">
            Rhinover vs HubSpot.
          </h1>
          <p className="text-[16px] md:text-[20px] leading-[1.6] text-[#5d6b5d] max-w-[750px] mx-auto [text-wrap:balance]">
            Both platforms offer powerful tools for managing leads and contacts, but they take completely different approaches to customization, implementation, and pricing.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20 px-5 sm:px-8 lg:px-12 bg-white relative">
        <div aria-hidden="true" className="pointer-events-none absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e1e3d9] to-transparent" />
        
        <div className="max-w-[1100px] mx-auto grid gap-20">
          
          <div className="max-w-[800px] mx-auto text-center">
            <h2 className="text-[32px] font-medium tracking-[-.04em] text-[#12342b] mb-6">What's the difference?</h2>
            <p className="text-[16px] leading-[1.7] text-[#5d6b5d] mb-6">
              HubSpot is an incredible ecosystem for inbound marketing, but its CRM configuration relies heavily on generic settings or requires you to hire an external agency to mold it to your complex processes.
            </p>
            <p className="text-[16px] leading-[1.7] text-[#5d6b5d]">
              Rhinover is built differently. We provide a ready-to-use CRM for free, but our primary focus is helping businesses that have outgrown rigid software. Instead of searching for third-party agency partners, you work directly with Rhinover engineers to build custom modules, bespoke workflows, and deep integrations specifically for your operations.
            </p>
          </div>

          <div className="border border-[#e1e3d9] rounded-xl overflow-hidden bg-[#fbfaf5] shadow-xl shadow-[#12342b]/[0.03]">
            <table className="w-full text-left text-[14px] sm:text-[16px]">
              <thead className="bg-[#f0f4ec] border-b border-[#e1e3d9]">
                <tr>
                  <th className="p-5 sm:p-6 font-semibold text-[#163e39] w-1/3">Capability</th>
                  <th className="p-5 sm:p-6 font-semibold text-[#163e39] w-1/3 border-l border-[#e1e3d9]">Rhinover</th>
                  <th className="p-5 sm:p-6 font-semibold text-[#163e39] w-1/3 border-l border-[#e1e3d9]">HubSpot</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3d9]">
                {comparisonData.map((row, i) => (
                  <tr key={i} className="transition-colors hover:bg-white">
                    <td className="p-5 sm:p-6 text-[#284639] font-medium">{row.feature}</td>
                    <td className="p-5 sm:p-6 border-l border-[#e1e3d9]">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        {row.rhinoIcon && <span className="grid size-6 place-items-center rounded-full bg-[#eaf0e3] text-[#43654b] shrink-0"><Check size={14} strokeWidth={2.5}/></span>}
                        <span className="text-[#3b5745] font-medium">{row.rhino}</span>
                      </div>
                    </td>
                    <td className="p-5 sm:p-6 border-l border-[#e1e3d9]">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        {row.hubIcon ? 
                          <span className="grid size-6 place-items-center rounded-full bg-[#eaf0e3] text-[#43654b] shrink-0"><Check size={14} strokeWidth={2.5}/></span> :
                          <span className="grid size-6 place-items-center rounded-full bg-[#fdf0e9] text-[#863d1c] shrink-0"><X size={14} strokeWidth={2.5}/></span>
                        }
                        <span className="text-[#69776a]">{row.hub}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <article className="relative overflow-hidden border border-[#123d34] bg-[#0b332d] p-8 sm:p-10 rounded-xl text-white">
              <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 size-44 rounded-full border border-white/[.08] sm:size-56"/><div aria-hidden="true" className="pointer-events-none absolute -right-1 -top-5 size-32 rounded-full border border-white/[.07] sm:size-40"/>
              
              <h3 className="relative text-[24px] font-medium mb-4">When to choose Rhinover</h3>
              <ul className="relative space-y-4 text-[15px] text-[#c1cfc0] mt-6">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/10 text-[#d6e4c1]"><Check size={12}/></span>
                  You have a highly specific sales or operational process that rigid CRMs can't support natively.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/10 text-[#d6e4c1]"><Check size={12}/></span>
                  You want the team building the software to also be the team implementing your custom workflows.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/10 text-[#d6e4c1]"><Check size={12}/></span>
                  You want a simple, uncluttered CRM interface focused solely on what your team actually needs.
                </li>
              </ul>
              <Link href="/onboarding" className="relative mt-10 group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#dbe9b7] px-7 text-[13px] font-semibold text-[#193a30] transition hover:bg-[#ebf4d4]">
                Explore a custom build <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </article>

            <article className="border border-[#e1e3d9] bg-[#fbfaf5] p-8 sm:p-10 rounded-xl text-[#17372d]">
              <h3 className="text-[24px] font-medium mb-4 text-[#12342b]">When to choose HubSpot</h3>
              <ul className="space-y-4 text-[15px] text-[#5d6b5d] mt-6">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#eaf0e3] text-[#43654b]"><Check size={12}/></span>
                  Your primary focus is inbound marketing, SEO, and content management tools connected to the CRM.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#eaf0e3] text-[#43654b]"><Check size={12}/></span>
                  You are happy using a vast marketplace of generic third-party integrations rather than bespoke connections.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#eaf0e3] text-[#43654b]"><Check size={12}/></span>
                  You have the budget for Enterprise tiers to unlock custom objects, or the budget for third-party agency implementers.
                </li>
              </ul>
            </article>
          </div>

        </div>
      </section>

      <TwoWaysSection />
      <FAQSection />
      
      <CTA />
      <Footer />
    </main>
  );
}
