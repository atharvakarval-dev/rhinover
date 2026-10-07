import { Metadata } from "next";
import { Navbar, Footer, CTA } from "@/components/layout-components";

export const metadata: Metadata = {
  title: "Custom CRM Implementation | Rhinover",
  description: "Map your workflow and build a custom CRM with Rhinover. Custom properties, pipelines, and integrations tailored to your business.",
};

export default function CustomCRMPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#354d51] font-sans">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-[#0b363b] text-[#ffffff] pt-32 pb-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto">
          <h1 className="text-[48px] md:text-[96px] font-medium leading-[1] tracking-[0.19px] mb-8 max-w-4xl text-[#ffffff]">
            Custom CRM Development
          </h1>
          <p className="text-[20px] md:text-[24px] font-medium leading-[1.13] text-[#a1c2c6] max-w-2xl">
            When off-the-shelf software doesn't fit, Rhinover provides the foundation to build a system shaped exactly around your business process.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto grid gap-24">
          
          <div className="bg-[#fafafa] border border-[#ebebeb] p-8 md:p-16 rounded-[2px]">
            <h2 className="text-[40px] font-medium text-[#032125] leading-[1.13] mb-12">How does Rhinover custom CRM development work?</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              {[
                { step: "01", title: "Map your process", desc: "We start by documenting your current workflow, handoffs, and data needs." },
                { step: "02", title: "Scope the build", desc: "We identify which custom objects, pipelines, and automations are required." },
                { step: "03", title: "Develop and integrate", desc: "Our team builds the custom modules and connects your existing tools." },
                { step: "04", title: "Train and deploy", desc: "We help onboard your team onto a system that finally makes sense for their daily work." }
              ].map((item, i) => (
                <div key={i} className="bg-[#ffffff] border border-[#ebebeb] p-8 rounded-[2px]">
                  <span className="text-[#a1c2c6] font-semibold tracking-wider text-[14px] uppercase block mb-4">{item.step}</span>
                  <h3 className="text-[24px] font-medium text-[#032125] leading-[1.13] mb-4">{item.title}</h3>
                  <p className="text-[16px] leading-[1.38]">{item.desc}</p>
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
