import { Metadata } from "next";
import { Navbar, Footer, CTA } from "@/components/layout-components";

export const metadata: Metadata = {
  title: "Rhinover vs HubSpot: Which CRM fits a customizable business workflow?",
  description: "An honest comparison of Rhinover and HubSpot for businesses needing custom workflows, self-service, and tailored implementations.",
};

export default function CompareHubSpotPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#354d51] font-sans">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-[#032125] text-white pt-32 pb-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto text-center">
          <p className="text-[14px] font-bold tracking-[0.1em] text-[#a1c2c6] uppercase mb-6">Comparison Guide</p>
          <h1 className="text-[48px] md:text-[64px] lg:text-[96px] font-medium leading-[1] tracking-[0.19px] mb-8 text-[#ffffff]">
            Rhinover vs HubSpot
          </h1>
          <p className="text-[20px] md:text-[24px] font-medium leading-[1.13] text-[#a1c2c6] max-w-4xl mx-auto">
            Which CRM fits a customizable business workflow? An honest comparison for businesses needing custom workflows and tailored implementations.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto grid gap-24">
          
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-[18px] leading-[1.38]">
              When evaluating CRMs, businesses often ask: "What's the difference between Rhinover and HubSpot?" Both offer powerful tools for managing leads and contacts, but they approach customization and implementation differently.
            </p>
          </div>

          <div className="bg-[#ffffff] border border-[#ebebeb] rounded-[2px] overflow-x-auto shadow-none">
            <table className="w-full text-left text-[16px]">
              <thead className="bg-[#fafafa] border-b border-[#ebebeb]">
                <tr>
                  <th className="p-6 font-medium text-[#032125] text-[20px]">Feature / Capability</th>
                  <th className="p-6 font-medium text-[#032125] text-[20px]">Rhinover</th>
                  <th className="p-6 font-medium text-[#032125] text-[20px]">HubSpot</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebebeb]">
                {[
                  { feature: "Ready-to-use CRM", rhino: "Yes", rhinoIcon: true, hub: "Yes", hubIcon: true },
                  { feature: "Custom workflows", rhino: "Yes", rhinoIcon: true, hub: "Yes", hubIcon: true },
                  { feature: "Custom CRM implementation", rhino: "Yes (Directly provided)", rhinoIcon: true, hub: "Depends (Via Agency Partners)", hubIcon: false },
                  { feature: "Custom objects", rhino: "Yes", rhinoIcon: true, hub: "Depends on Enterprise plan", hubIcon: false },
                  { feature: "Self-service configuration", rhino: "Yes", rhinoIcon: true, hub: "Yes", hubIcon: true },
                  { feature: "AI workflows", rhino: "Yes", rhinoIcon: true, hub: "Yes", hubIcon: true },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-[#fafafa] transition-colors">
                    <td className="p-6 text-[#032125] font-medium">{row.feature}</td>
                    <td className="p-6">
                      <div className="flex items-center gap-2">
                        {row.rhinoIcon && <span className="w-5 h-5 rounded-full bg-[#eafde8] text-[#437278] flex items-center justify-center shrink-0"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg></span>}
                        <span className="text-[#354d51]">{row.rhino}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2">
                        {row.hubIcon ? 
                          <span className="w-5 h-5 rounded-full bg-[#eafde8] text-[#437278] flex items-center justify-center shrink-0"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg></span> :
                          <span className="w-5 h-5 rounded-full bg-[#fdf0e9] text-[#863d1c] flex items-center justify-center shrink-0"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg></span>
                        }
                        <span className="text-[#354d51]">{row.hub}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-[#0b363b] text-white p-8 md:p-16 rounded-[2px] text-center max-w-4xl mx-auto">
            <h2 className="text-[30px] font-medium text-[#ffffff] leading-[1.13] mb-6">The Rhinover Approach</h2>
            <p className="text-[16px] leading-[1.38] text-[#a1c2c6]">
              Rhinover is designed for businesses that want a system tailored tightly to their operations. If you need dedicated engineering to build a custom module or deeply specific automation, Rhinover offers that as a direct service alongside the core platform.
            </p>
          </div>

        </div>
      </section>

      <CTA />
      <Footer />
    </main>
  );
}
