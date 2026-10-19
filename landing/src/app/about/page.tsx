import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Shield, Workflow, Blocks, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export const metadata = pageMetadata({
  title: "About Rhinover",
  description: "Rhinover is a customizable CRM and business operating system built for growing businesses.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] overflow-x-clip text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125]">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "About", path: "/about" },
        ])} 
      />
      <TacticalNavbar />
      
      {/* Hero Section */}
      <section className="pt-32 sm:pt-36 pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto text-center">
          <div className="relative inline-flex items-center mb-6">
            <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
              <Sparkles className="size-3.5 text-[#103d34]" />
              OUR COMPANY &bull; THE SYSTEM BEHIND YOUR GROWTH
            </span>
            <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>
          <h1 className="font-newsreader text-[38px] sm:text-[54px] lg:text-[64px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827] mb-6 [text-wrap:balance]">
            About Rhinover.
          </h1>
          <p className="text-[17px] sm:text-[20px] leading-[1.6] text-[#4b5563] max-w-[720px] mx-auto [text-wrap:balance]">
            Rhinover is a customizable speed-to-lead CRM and sales operating system built to help high-growth businesses respond faster and close more deals.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#e9eee8]">
        <div className="max-w-[1240px] mx-auto grid gap-20">
          
          <div className="max-w-[800px] mx-auto text-center">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                WHAT IS RHINOVER?
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[44px] font-normal tracking-[-0.02em] text-[#111827] mb-6">
              A CRM shaped around your actual workflow.
            </h2>
            <p className="text-[16px] sm:text-[17px] leading-[1.7] text-[#4b5563]">
              Rhinover helps teams manage leads, contacts, companies, deals, tasks, meetings, quotes and workflows in one connected system. Businesses have the option to configure Rhinover themselves by starting with our free tier, or they can engage our engineering team to have a bespoke custom CRM built exactly around their specific business process.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              { icon: Blocks, title: "Ready-to-use CRM", desc: "A free, flexible starting point for businesses moving beyond spreadsheets with built-in speed-to-lead SLAs." },
              { icon: Workflow, title: "Custom CRM Implementation", desc: "Dedicated scoping and building of custom modules, pipelines, and workflows for complex processes." },
              { icon: Shield, title: "Uncompromising Quality", desc: "A system engineered to be fast, secure, and intuitive for everyday sales and operational work." },
            ].map((item, i) => (
              <div key={i} className="bg-[#fffcf6] border border-[#e5e7eb] rounded-[24px] p-8 transition hover:border-[#ccd6c3] hover:shadow-md hover:-translate-y-0.5 duration-200">
                <span className="grid size-12 place-items-center rounded-xl bg-[#edf7ed] text-[#103d34] border border-[#c4e3c4] mb-6">
                  <item.icon size={22} strokeWidth={1.75} />
                </span>
                <h3 className="text-lg font-semibold text-[#0b363b] mb-3">{item.title}</h3>
                <p className="text-[14px] leading-relaxed text-[#4b5563]">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-[#00191c] text-white p-8 sm:p-12 md:p-16 rounded-[28px] border border-white/10 flex flex-col md:flex-row gap-12 items-center shadow-xl shadow-[#032125]/10">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#abffae] mb-3">
                <Sparkles className="size-3.5 text-[#abffae]" />
                <span>FOUNDING MISSION</span>
              </div>
              <h2 className="font-newsreader text-[32px] sm:text-[44px] font-normal text-white leading-tight mb-6">
                Why Rhinover Exists
              </h2>
              <p className="text-[16px] leading-[1.7] text-[#a1c2c6] mb-6">
                We saw that businesses outgrow spreadsheets quickly but often find traditional CRMs too rigid or expensive to customize. When you try to mold your unique operations into a generic CRM, adoption fails and costs spiral.
              </p>
              <p className="text-[16px] leading-[1.7] text-[#a1c2c6]">
                Rhinover solves this by offering a platform that adapts to your actual workflow—whether through simple configuration in the ready-to-use CRM, or a deeper custom build where our engineers map the software perfectly to your handoffs.
              </p>
            </div>
            <div className="w-full md:w-[360px] shrink-0 bg-white/5 p-8 rounded-[20px] border border-white/10 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-3">Move past rigid software</h3>
              <p className="text-sm text-[#a1c2c6] mb-6 leading-relaxed">
                Most CRMs force businesses to adapt to the software. Rhinover adapts to the business.
              </p>
              <Link href="/register" className="group flex h-12 items-center justify-center gap-2 rounded-full bg-[#abffae] px-6 text-sm font-semibold text-[#00191c] transition hover:bg-[#95ed99] hover:shadow-[0_4px_14px_rgba(171,255,174,0.3)] w-full">
                <span>Get started today</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

        </div>
      </section>
      
      <RhinoverTicketFooter />
    </main>
  );
}
