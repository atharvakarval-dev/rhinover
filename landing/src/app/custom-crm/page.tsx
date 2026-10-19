import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { ArrowRight, Settings2, Blocks, Zap, Network, Database, Check, Sparkles } from "lucide-react";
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
    <main className="min-h-screen bg-[#fffcf6] overflow-x-clip text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125]">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "Solutions", path: "/solutions" },
          { name: "Custom CRM", path: "/custom-crm" },
        ])} 
      />
      <TacticalNavbar />
      
      {/* Hero Section */}
      <section className="pt-32 sm:pt-36 pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden bg-[#00191c] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 size-[400px] rounded-full border border-white/[.07] sm:size-[600px]"/>
        <div className="max-w-[1240px] mx-auto relative z-10 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div>
            <div className="relative inline-flex items-center mb-6">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#abffae] relative z-10 flex items-center gap-2">
                <Sparkles className="size-3.5 text-[#abffae]" />
                BESPOKE ARCHITECTURE &bull; DIRECT CORE ENGINEERING
              </span>
            </div>
            <h1 className="font-newsreader text-[38px] sm:text-[54px] lg:text-[62px] font-normal leading-[1.04] tracking-[-0.02em] text-white mb-6 [text-wrap:balance]">
              Custom CRM Development &amp; Implementation.
            </h1>
            <p className="text-[17px] sm:text-[19px] leading-[1.7] text-[#a1c2c6] max-w-[620px]">
              When off-the-shelf software doesn&apos;t fit, Rhinover provides the foundation to build a system shaped exactly around your business process.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link href="/onboarding" className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#abffae] px-8 text-sm font-semibold text-[#032125] transition hover:bg-[#95ed99] hover:shadow-[0_4px_14px_rgba(171,255,174,0.3)] hover:-translate-y-0.5">
                <span>Discuss your custom build</span>
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-[24px] p-8 backdrop-blur-sm relative hidden lg:block">
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#abffae] mb-6">Capabilities Include</h3>
            <div className="grid gap-6">
              {capabilities.map((cap, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#abffae]">
                    <cap.icon size={18} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-semibold text-white mb-1">{cap.title}</h4>
                    <p className="text-[13px] leading-[1.6] text-[#a1c2c6]">{cap.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Custom bespoke component explaining schemas */}
      <section className="py-24 px-5 sm:px-8 lg:px-12 bg-[#fffcf6]">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center mb-16 max-w-[760px] mx-auto">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                UNLIMITED SCHEMA FREEDOM
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[46px] font-normal tracking-[-0.02em] text-[#111827] mb-4">
              Break free from the generic data model.
            </h2>
            <p className="text-[16px] sm:text-[17px] text-[#4b5563]">
              Off-the-shelf CRMs force you to map your complex business operations into a rigid &quot;Contacts &amp; Deals&quot; structure.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <div className="border border-[#e5e7eb] bg-white p-8 sm:p-10 rounded-[24px] relative overflow-hidden group shadow-xs">
              <div className="absolute top-0 right-0 p-6 opacity-5"><Database size={120} /></div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#863d1c] mb-6">Standard Rigid CRM</h3>
              
              <div className="space-y-3 relative z-10">
                <div className="bg-[#fcfcf9] border border-[#e5e7eb] p-4 rounded-xl flex items-center justify-between">
                  <span className="font-medium text-[#111827]">Companies</span>
                </div>
                <div className="bg-[#fcfcf9] border border-[#e5e7eb] p-4 rounded-xl flex items-center justify-between">
                  <span className="font-medium text-[#111827]">Contacts</span>
                </div>
                <div className="bg-[#fcfcf9] border border-[#e5e7eb] p-4 rounded-xl flex items-center justify-between">
                  <span className="font-medium text-[#111827]">Deals</span>
                </div>
                <div className="border border-dashed border-[#863d1c]/30 p-4 rounded-xl flex items-center justify-center bg-[#fdf0e9]/60">
                  <span className="text-[13px] text-[#863d1c] font-medium text-center">Where do properties, vehicles, or candidate files go?</span>
                </div>
              </div>
            </div>

            <div className="border border-[#123e34] bg-[#00191c] p-8 sm:p-10 rounded-[24px] relative overflow-hidden shadow-lg shadow-[#032125]/10">
              <div className="absolute top-0 right-0 p-6 opacity-10"><Database size={120} color="white" /></div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#abffae] mb-6">Rhinover Custom CRM</h3>
              
              <div className="space-y-3 relative z-10">
                <div className="bg-[#0b363b] border border-[#1b5144] p-4 rounded-xl flex items-center justify-between">
                  <span className="font-medium text-white">Companies</span>
                </div>
                <div className="bg-[#0b363b] border border-[#1b5144] p-4 rounded-xl flex items-center justify-between">
                  <span className="font-medium text-white">Contacts</span>
                </div>
                <div className="bg-[#0b363b] border border-[#1b5144] p-4 rounded-xl flex items-center justify-between">
                  <span className="font-medium text-white">Deals</span>
                </div>
                
                <div className="relative pt-3 flex gap-3">
                  <div className="w-px bg-gradient-to-b from-[#abffae] to-transparent ml-6 absolute top-0 bottom-0" />
                  <div className="bg-[#abffae]/15 border border-[#abffae]/30 p-4 rounded-xl shadow-xs flex-1 ml-[40px] relative">
                    <div className="absolute -left-[40px] top-1/2 w-[40px] h-px bg-[#abffae]/40" />
                    <span className="font-semibold text-[#abffae] flex items-center gap-2"><Check size={14} className="text-[#abffae]"/> Custom Object: Vehicles &amp; Fleets</span>
                  </div>
                </div>
                <div className="relative flex gap-3">
                  <div className="w-px bg-gradient-to-b from-[#abffae] to-transparent ml-6 absolute top-0 bottom-0" />
                  <div className="bg-[#abffae]/15 border border-[#abffae]/30 p-4 rounded-xl shadow-xs flex-1 ml-[40px] relative">
                    <div className="absolute -left-[40px] top-1/2 w-[40px] h-px bg-[#abffae]/40" />
                    <span className="font-semibold text-[#abffae] flex items-center gap-2"><Check size={14} className="text-[#abffae]"/> Custom Object: Properties &amp; Units</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content using Landing Page components */}
      <CustomBuildSection />
      
      <RhinoverTicketFooter />
    </main>
  );
}
