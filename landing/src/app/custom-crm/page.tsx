import { Navbar, Footer, CTA } from "@/components/layout-components";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { ArrowRight, Settings2, Blocks, Zap, Network, Database, ChevronRight, Check } from "lucide-react";
import Link from "next/link";
import { CustomBuildSection } from "@/components/deal-story-sections";

export const metadata = pageMetadata({
  title: "Custom CRM Implementation & Development",
  description: "When off-the-shelf software doesn't fit, Rhinover provides the foundation to build a system shaped exactly around your business process.",
  path: "/custom-crm",
});

const capabilities = [
  { title: "Custom modules & records", desc: "Track the unique objects your business deals with, whether that's properties, fleets, students, or equipment.", icon: Blocks },
  { title: "Bespoke automation", desc: "Automate handoffs, routing, and follow-ups without relying on fragile third-party connectors.", icon: Zap },
  { title: "Tailored integrations", desc: "Connect Rhinover directly to your proprietary tools, billing systems, and internal databases.", icon: Network },
  { title: "Process mapping", desc: "We map your pipelines, stages, and fields exactly to your proven operational methods.", icon: Settings2 },
];

export default function CustomCRMPage() {
  return (
    <main className="min-h-screen bg-[#f4f1e8] overflow-x-clip text-[#17372d] font-sans">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "Solutions", path: "/solutions" },
          { name: "Custom CRM", path: "/custom-crm" },
        ])} 
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-[120px] pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden bg-[#0b332d] text-[#f8f5e8]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 size-[400px] rounded-full border border-white/[.07] sm:size-[600px]"/>
        <div className="max-w-[1220px] mx-auto relative z-10 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div>
            <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.18em] text-[#bbca98] sm:text-[11px] mb-6">
              <span className="h-px w-8 bg-[#bbca98]" />
              Direct Service
            </p>
            <h1 className="text-[clamp(2.5rem,6.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-.06em] text-[#f8f5e8] mb-6 [text-wrap:balance]">
              Custom CRM Development & Implementation.
            </h1>
            <p className="text-[16px] md:text-[18px] leading-[1.7] text-[#bdc9ba] max-w-[600px]">
              When off-the-shelf software doesn't fit, Rhinover provides the foundation to build a system shaped exactly around your business process.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link href="/onboarding" className="group inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#dbe9b7] px-7 text-[13px] font-semibold text-[#193a30] transition hover:bg-[#ebf4d4]">
                Discuss your custom build <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-8 backdrop-blur-sm relative hidden lg:block">
            <h3 className="text-[12px] font-semibold uppercase tracking-[.15em] text-[#bbca98] mb-6">Capabilities Include</h3>
            <div className="grid gap-6">
              {capabilities.map((cap, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/10 text-[#dbe9b7]">
                    <cap.icon size={18} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-white mb-1">{cap.title}</h4>
                    <p className="text-[13px] leading-[1.6] text-[#bdc9ba]">{cap.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Custom bespoke component explaining schemas */}
      <section className="py-24 px-5 sm:px-8 lg:px-12 bg-white">
        <div className="max-w-[1220px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-[32px] font-medium tracking-[-.04em] text-[#12342b] mb-4">Break free from the generic data model.</h2>
            <p className="text-[16px] text-[#5d6b5d] max-w-[600px] mx-auto">Off-the-shelf CRMs force you to map your complex business operations into a rigid "Contacts & Deals" structure.</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <div className="border border-[#e1e3d9] bg-[#fbfaf5] p-8 sm:p-10 rounded-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-10"><Database size={100} /></div>
              <h3 className="text-[12px] font-semibold uppercase tracking-[.15em] text-[#a45a3c] mb-6">Standard CRM</h3>
              
              <div className="space-y-3 relative z-10">
                <div className="bg-white border border-[#e1e3d9] p-4 rounded-lg shadow-sm flex items-center justify-between opacity-80">
                  <span className="font-medium text-[#12342b]">Companies</span>
                </div>
                <div className="bg-white border border-[#e1e3d9] p-4 rounded-lg shadow-sm flex items-center justify-between opacity-80">
                  <span className="font-medium text-[#12342b]">Contacts</span>
                </div>
                <div className="bg-white border border-[#e1e3d9] p-4 rounded-lg shadow-sm flex items-center justify-between opacity-80">
                  <span className="font-medium text-[#12342b]">Deals</span>
                </div>
                <div className="border border-dashed border-[#a45a3c]/30 p-4 rounded-lg flex items-center justify-center bg-[#fdf0e9]/50">
                  <span className="text-[13px] text-[#863d1c] font-medium text-center">Where do properties, vehicles, or courses go?</span>
                </div>
              </div>
            </div>

            <div className="border border-[#123d34] bg-[#0b332d] p-8 sm:p-10 rounded-xl relative overflow-hidden shadow-xl shadow-[#12342b]/[0.03]">
              <div className="absolute top-0 right-0 p-6 opacity-10"><Database size={100} color="white" /></div>
              <h3 className="text-[12px] font-semibold uppercase tracking-[.15em] text-[#bbca98] mb-6">Rhinover Custom CRM</h3>
              
              <div className="space-y-3 relative z-10">
                <div className="bg-[#123e34] border border-[#1b5144] p-4 rounded-lg shadow-sm flex items-center justify-between">
                  <span className="font-medium text-white">Companies</span>
                </div>
                <div className="bg-[#123e34] border border-[#1b5144] p-4 rounded-lg shadow-sm flex items-center justify-between">
                  <span className="font-medium text-white">Contacts</span>
                </div>
                <div className="bg-[#123e34] border border-[#1b5144] p-4 rounded-lg shadow-sm flex items-center justify-between">
                  <span className="font-medium text-white">Deals</span>
                </div>
                
                <div className="relative pt-3 flex gap-3">
                  <div className="w-px bg-gradient-to-b from-[#bbca98] to-transparent ml-6 absolute top-0 bottom-0" />
                  <div className="bg-[#ebf4d4] p-4 rounded-lg shadow-sm flex-1 ml-[40px] relative">
                    <div className="absolute -left-[40px] top-1/2 w-[40px] h-px bg-[#bbca98]" />
                    <span className="font-semibold text-[#12342b] flex items-center gap-2"><Check size={14} className="text-[#43654b]"/> Custom Object: Vehicles</span>
                  </div>
                </div>
                <div className="relative flex gap-3">
                  <div className="w-px bg-gradient-to-b from-[#bbca98] to-transparent ml-6 absolute top-0 bottom-0" />
                  <div className="bg-[#ebf4d4] p-4 rounded-lg shadow-sm flex-1 ml-[40px] relative">
                    <div className="absolute -left-[40px] top-1/2 w-[40px] h-px bg-[#bbca98]" />
                    <span className="font-semibold text-[#12342b] flex items-center gap-2"><Check size={14} className="text-[#43654b]"/> Custom Object: Properties</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content using Landing Page components */}
      <CustomBuildSection />
      
      <CTA />
      <Footer />
    </main>
  );
}
