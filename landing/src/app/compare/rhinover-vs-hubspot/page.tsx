import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Check, X, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { TwoWaysSection } from "@/components/info-sections";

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
    <main className="min-h-screen bg-[#fffcf6] overflow-x-clip text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125]">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "Compare", path: "/compare" },
          { name: "Rhinover vs HubSpot", path: "/compare/rhinover-vs-hubspot" },
        ])} 
      />
      <TacticalNavbar />
      
      {/* Hero Section */}
      <section className="pt-32 sm:pt-36 pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto text-center">
          <div className="relative inline-flex items-center mb-6">
            <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
              <Sparkles className="size-3.5 text-[#103d34]" />
              COMPARISON GUIDE &bull; OBJECTIVE ARCHITECTURAL BREAKDOWN
            </span>
            <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>

          <h1 className="font-newsreader text-[38px] sm:text-[54px] lg:text-[64px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827] mb-6 [text-wrap:balance]">
            Rhinover vs HubSpot.
          </h1>
          <p className="text-[17px] sm:text-[20px] leading-[1.6] text-[#4b5563] max-w-[760px] mx-auto [text-wrap:balance]">
            Both platforms offer powerful tools for managing leads and contacts, but they take completely different approaches to customization, implementation, and pricing.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e9eee8] relative">
        <div className="max-w-[1240px] mx-auto grid gap-20">
          
          <div className="max-w-[800px] mx-auto text-center">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                THE CORE DISTINCTION
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[44px] font-normal tracking-[-0.02em] text-[#111827] mb-6">
              What&apos;s the difference?
            </h2>
            <p className="text-[16px] sm:text-[17px] leading-[1.7] text-[#4b5563] mb-6">
              HubSpot is an incredible ecosystem for inbound marketing, but its CRM configuration relies heavily on generic settings or requires you to hire an external agency to mold it to your complex processes.
            </p>
            <p className="text-[16px] sm:text-[17px] leading-[1.7] text-[#4b5563]">
              Rhinover is built differently. We provide a ready-to-use CRM for free, but our primary focus is helping businesses that have outgrown rigid software. Instead of searching for third-party agency partners, you work directly with Rhinover engineers to build custom modules, bespoke workflows, and deep integrations specifically for your operations.
            </p>
          </div>

          <div className="border border-[#e5e7eb] rounded-[20px] overflow-hidden bg-white shadow-xs">
            <table className="w-full text-left text-[14px] sm:text-[15px]">
              <thead className="bg-[#f7f9f6] border-b border-[#e5e7eb]">
                <tr>
                  <th className="p-5 sm:p-6 font-semibold text-[#111827] w-1/3">Capability</th>
                  <th className="p-5 sm:p-6 font-bold text-[#103d34] bg-[#edf7ed] w-1/3 border-l border-[#c4e3c4]">Rhinover</th>
                  <th className="p-5 sm:p-6 font-medium text-[#4b5563] w-1/3 border-l border-[#e5e7eb]">HubSpot</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ea]">
                {comparisonData.map((row, i) => (
                  <tr key={i} className="transition-colors hover:bg-[#fafaf7]">
                    <td className="p-5 sm:p-6 text-[#0b363b] font-medium">{row.feature}</td>
                    <td className="p-5 sm:p-6 border-l border-[#dce9dc] bg-[#edf7ed]/30">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        {row.rhinoIcon && (
                          <span className="grid size-6 place-items-center rounded-full bg-[#edf7ed] text-[#103d34] border border-[#c4e3c4] shrink-0">
                            <Check size={14} strokeWidth={2.5}/>
                          </span>
                        )}
                        <span className="text-[#103d34] font-semibold">{row.rhino}</span>
                      </div>
                    </td>
                    <td className="p-5 sm:p-6 border-l border-[#e5e7eb]">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        {row.hubIcon ? (
                          <span className="grid size-6 place-items-center rounded-full bg-[#edf7ed] text-[#103d34] shrink-0">
                            <Check size={14} strokeWidth={2.5}/>
                          </span>
                        ) : (
                          <span className="grid size-6 place-items-center rounded-full bg-[#fdf0e9] text-[#863d1c] shrink-0">
                            <X size={14} strokeWidth={2.5}/>
                          </span>
                        )}
                        <span className="text-[#5e6b5f]">{row.hub}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <article className="relative overflow-hidden border border-[#123e34] bg-[#00191c] p-8 sm:p-10 rounded-[24px] text-white shadow-lg shadow-[#032125]/10">
              <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 size-44 rounded-full border border-white/[.08] sm:size-56"/>
              
              <div className="relative inline-flex items-center mb-4">
                <span className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#abffae]">
                  RECOMMENDED PATH
                </span>
              </div>
              <h3 className="relative font-newsreader text-[26px] sm:text-[32px] font-normal mb-4 text-white">
                When to choose Rhinover
              </h3>
              <ul className="relative space-y-4 text-[14px] sm:text-[15px] text-[#a1c2c6] mt-6">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#abffae]/20 text-[#abffae]"><Check size={12}/></span>
                  You have a highly specific sales or operational process that rigid CRMs can&apos;t support natively.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#abffae]/20 text-[#abffae]"><Check size={12}/></span>
                  You want the team building the software to also be the team implementing your custom workflows.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#abffae]/20 text-[#abffae]"><Check size={12}/></span>
                  You want a simple, uncluttered CRM interface focused solely on speed-to-lead and deals.
                </li>
              </ul>
              <Link href="/onboarding" className="relative mt-10 group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#abffae] px-8 text-sm font-semibold text-[#00191c] transition hover:bg-[#95ed99] hover:shadow-[0_4px_14px_rgba(171,255,174,0.3)] hover:-translate-y-0.5">
                <span>Explore a custom build</span>
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </article>

            <article className="border border-[#e5e7eb] bg-[#fffcf6] p-8 sm:p-10 rounded-[24px] text-[#032125] shadow-xs">
              <div className="relative inline-flex items-center mb-4">
                <span className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#863d1c]">
                  MARKETPLACE ECOSYSTEM
                </span>
              </div>
              <h3 className="font-newsreader text-[26px] sm:text-[32px] font-normal mb-4 text-[#111827]">
                When to choose HubSpot
              </h3>
              <ul className="space-y-4 text-[14px] sm:text-[15px] text-[#4b5563] mt-6">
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
      
      <RhinoverTicketFooter />
    </main>
  );
}
