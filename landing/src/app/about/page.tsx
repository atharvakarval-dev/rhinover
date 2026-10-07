import { Navbar, Footer, CTA } from "@/components/layout-components";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Shield, Workflow, Blocks, ArrowRight } from "lucide-react";
import Link from "next/link";

export const metadata = pageMetadata({
  title: "About Rhinover",
  description: "Rhinover is a customizable CRM and business operating system built for growing businesses.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white overflow-x-clip text-[#17372d] font-sans">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "About", path: "/about" },
        ])} 
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-[#f4f1e8] pt-[120px] pb-24 px-5 sm:px-8 lg:px-12 border-b border-[#e1e3d9]">
        <div className="max-w-[1000px] mx-auto text-center">
          <p className="flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[.18em] text-[#74806e] sm:text-[11px] mb-6">
            <span className="h-px w-8 bg-[#a45a3c]" />
            Company
            <span className="h-px w-8 bg-[#a45a3c]" />
          </p>
          <h1 className="text-[clamp(2.5rem,6.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-.06em] text-[#12342b] mb-6">
            About Rhinover.
          </h1>
          <p className="text-[16px] md:text-[20px] leading-[1.6] text-[#5d6b5d] max-w-[700px] mx-auto">
            Rhinover is a customizable CRM and business operating system built for growing businesses.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 px-5 sm:px-8 lg:px-12 bg-white">
        <div className="max-w-[1100px] mx-auto grid gap-24">
          
          <div className="max-w-[800px] mx-auto text-center">
            <h2 className="text-[32px] font-medium tracking-[-.04em] text-[#12342b] mb-6">What is Rhinover?</h2>
            <p className="text-[16px] md:text-[18px] leading-[1.7] text-[#5d6b5d]">
              It helps teams manage leads, contacts, companies, deals, tasks, meetings, quotes and workflows in one connected system. Businesses have the option to configure Rhinover themselves by starting with our free tier, or they can engage our engineering team to have a bespoke custom CRM built exactly around their specific business process.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              { icon: Blocks, title: "Ready-to-use CRM", desc: "A free, flexible starting point for businesses moving beyond spreadsheets." },
              { icon: Workflow, title: "Custom CRM Implementation", desc: "Dedicated scoping and building of custom modules, pipelines, and workflows for complex processes." },
              { icon: Shield, title: "Uncompromising Quality", desc: "A system engineered to be fast, secure, and intuitive for everyday sales and operational work." },
            ].map((item, i) => (
              <div key={i} className="bg-[#fbfaf5] border border-[#e1e3d9] rounded-xl p-8 transition-shadow hover:shadow-sm">
                <span className="grid size-12 place-items-center rounded-lg bg-[#eaf0e3] text-[#43654b] mb-6">
                  <item.icon size={24} strokeWidth={1.5} />
                </span>
                <h3 className="text-[20px] font-semibold text-[#12342b] leading-[1.2] mb-3">{item.title}</h3>
                <p className="text-[15px] leading-[1.6] text-[#5d6b5d]">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-[#0b332d] text-white p-8 sm:p-12 md:p-16 rounded-xl border border-[#123d34] flex flex-col md:flex-row gap-12 items-center">
            <div className="flex-1">
              <h2 className="text-[32px] font-medium text-[#f8f5e8] leading-[1.1] mb-6">Why Rhinover Exists</h2>
              <p className="text-[16px] leading-[1.6] text-[#bdc9ba] mb-6">
                We saw that businesses outgrow spreadsheets quickly but often find traditional CRMs too rigid or expensive to customize. When you try to mold your unique operations into a generic CRM, adoption fails.
              </p>
              <p className="text-[16px] leading-[1.6] text-[#bdc9ba]">
                Rhinover solves this by offering a platform that adapts to your actual workflow—whether through simple configuration in the ready-to-use CRM, or a deeper custom build where our engineers map the software perfectly to your handoffs.
              </p>
            </div>
            <div className="w-full md:w-[350px] shrink-0 bg-[#082823] p-8 rounded-xl border border-white/10">
              <h3 className="text-[18px] font-medium text-white mb-4">Move past rigid software</h3>
              <p className="text-[14px] text-[#bdc9ba] mb-8">
                Most CRMs force businesses to adapt to the software. Rhinover adapts to the business.
              </p>
              <Link href="/register" className="group flex h-11 items-center justify-center gap-2 rounded-full bg-[#dbe9b7] px-6 text-[12px] font-semibold text-[#193a30] transition hover:bg-[#ebf4d4] w-full">
                Get started today <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

        </div>
      </section>
      
      <CTA />
      <Footer />
    </main>
  );
}
