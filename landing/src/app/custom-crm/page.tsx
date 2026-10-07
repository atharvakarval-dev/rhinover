import { Navbar, Footer, CTA } from "@/components/layout-components";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Check, Settings2, Blocks, Zap, Network, ArrowRight } from "lucide-react";
import Link from "next/link";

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
    <main className="min-h-screen bg-white overflow-x-clip text-[#17372d] font-sans">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "Solutions", path: "/solutions" },
          { name: "Custom CRM", path: "/custom-crm" },
        ])} 
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-[#0b332d] pt-[120px] pb-24 px-5 sm:px-8 lg:px-12 relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 size-[400px] rounded-full border border-white/[.07] sm:size-[600px]"/>
        <div className="max-w-[1000px] mx-auto relative z-10">
          <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.18em] text-[#bbca98] sm:text-[11px] mb-6">
            <span className="h-px w-8 bg-[#bbca98]" />
            Direct Service
          </p>
          <h1 className="text-[clamp(2.5rem,6.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-.06em] text-[#f8f5e8] mb-6 max-w-[800px]">
            Custom CRM Development & Implementation.
          </h1>
          <p className="text-[16px] md:text-[20px] leading-[1.6] text-[#bdc9ba] max-w-[700px]">
            When off-the-shelf software doesn't fit, Rhinover provides the foundation to build a system shaped exactly around your business process.
          </p>
          <div className="mt-10">
            <Link href="/onboarding" className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#dbe9b7] px-6 text-[12px] font-semibold text-[#193a30] transition hover:bg-[#ebf4d4]">
              Discuss your custom build <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 px-5 sm:px-8 lg:px-12 bg-white">
        <div className="max-w-[1100px] mx-auto grid gap-24">
          
          <div className="max-w-[800px]">
            <h2 className="text-[32px] font-medium tracking-[-.04em] text-[#12342b] mb-6">Why build a custom CRM?</h2>
            <p className="text-[16px] leading-[1.7] text-[#5d6b5d] mb-6">
              Most businesses start with a generic CRM and spend months trying to force their unique operations into it. They compromise on terminology, use messy workarounds for data they can't natively track, and rely on fragile Zapier connections to keep data moving.
            </p>
            <p className="text-[16px] leading-[1.7] text-[#5d6b5d]">
              With Rhinover's Custom CRM implementations, you get a system engineered for your specific reality. We build custom objects to represent your actual business entities, configure pipelines that reflect your real-world stages, and write integrations that talk directly to your other software.
            </p>
          </div>

          <div>
            <h2 className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#74806e] sm:text-[11px] mb-8">What's included in a custom build</h2>
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              {capabilities.map((cap, i) => (
                <article key={i} className="flex gap-4 border border-[#e1e3d9] bg-[#fbfaf5] p-6 sm:p-8 rounded-xl">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#eaf0e3] text-[#43654b]">
                    <cap.icon size={20} strokeWidth={1.5} />
                  </span>
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#163e39] mb-2">{cap.title}</h3>
                    <p className="text-[14px] leading-6 text-[#69776a]">{cap.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="bg-[#f4f1e8] rounded-xl p-8 sm:p-12 lg:p-16 border border-[#e1e3d9]">
            <h2 className="text-[32px] font-medium tracking-[-.04em] text-[#12342b] mb-12 max-w-[500px]">How does Rhinover custom CRM development work?</h2>
            
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12 relative">
              <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-[#e1e3d9] -translate-x-1/2" />
              {[
                { step: "01", title: "Map your process", desc: "We start by documenting your current workflow, handoffs, and data needs. We don't write a single line of code until we understand exactly how you close deals and manage relationships." },
                { step: "02", title: "Scope the build", desc: "We identify which custom objects, pipelines, and automations are required. You get a clear, transparent scope of work with timelines and deliverables." },
                { step: "03", title: "Develop and integrate", desc: "Our engineering team builds the custom modules within the Rhinover framework and connects your existing tools via secure APIs." },
                { step: "04", title: "Train and deploy", desc: "We help onboard your team onto a system that finally makes sense for their daily work, and we stick around to ensure adoption." }
              ].map((item, i) => (
                <div key={i} className="relative z-10 bg-white border border-[#e1e3d9] p-8 rounded-xl shadow-sm">
                  <span className="text-[#a45a3c] font-semibold tracking-[.12em] text-[12px] uppercase block mb-3">Phase {item.step}</span>
                  <h3 className="text-[20px] font-medium text-[#12342b] leading-[1.2] mb-3">{item.title}</h3>
                  <p className="text-[14px] leading-[1.6] text-[#5d6b5d]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
          
        </div>
      </section>

      <CTA />
      <Footer />
    </main>
  );
}
