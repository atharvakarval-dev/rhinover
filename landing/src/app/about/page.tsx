import { Metadata } from "next";
import { Navbar, Footer } from "@/components/layout-components";

export const metadata: Metadata = {
  title: "About Rhinover | Customizable CRM & Business Operating System",
  description: "Rhinover is a customizable CRM and business operating system built for growing businesses.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#354d51] font-sans">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-[#032125] text-white pt-32 pb-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto text-center">
          <h1 className="text-5xl md:text-[96px] font-medium leading-[1] tracking-[0.19px] mb-8 text-[#ffffff]">
            About Rhinover
          </h1>
          <p className="text-xl md:text-[24px] font-medium leading-[1.13] text-[#a1c2c6] max-w-3xl mx-auto">
            Rhinover is a customizable CRM and business operating system built for growing businesses.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto grid gap-24">
          
          <div className="max-w-3xl">
            <h2 className="text-[40px] font-medium text-[#032125] leading-[1.13] mb-6">What is Rhinover?</h2>
            <p className="text-[16px] leading-[1.38] mb-4">
              Rhinover is a customizable CRM and business operating system built for growing businesses. It helps teams manage leads, contacts, companies, deals, tasks, meetings, quotes and workflows in one connected system, with the option to configure Rhinover themselves or have a custom CRM built around their business process.
            </p>
          </div>

          <div className="bg-[#fdf0e9] -mx-6 md:mx-0 p-8 md:p-16 rounded-[2px]">
            <h2 className="text-[30px] font-medium text-[#032125] leading-[1.13] mb-10">Our Solutions</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: "Ready-to-use CRM", desc: "A free, flexible starting point for businesses moving beyond spreadsheets." },
                { title: "Custom CRM Implementation", desc: "Dedicated scoping and building of custom modules, pipelines, and workflows for complex processes." },
                { title: "Integrations", desc: "APIs, webhooks, and direct connections to the tools your team already uses." },
                { title: "Automation", desc: "Event-driven workflows that trigger actions, update records, and keep teams aligned." },
                { title: "AI Capabilities", desc: "Practical tools to turn plain language into functional workflows, without the hype." }
              ].map((item, i) => (
                <div key={i} className="bg-[#ffffff] border border-[#ebebeb] rounded-[2px] p-8">
                  <h3 className="text-[20px] font-semibold text-[#032125] leading-[1.13] mb-4">{item.title}</h3>
                  <p className="text-[16px] leading-[1.38]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-3xl">
            <h2 className="text-[40px] font-medium text-[#032125] leading-[1.13] mb-6">Why Rhinover Exists</h2>
            <p className="text-[16px] leading-[1.38] mb-4">
              We saw that businesses outgrow spreadsheets quickly but often find traditional CRMs too rigid or <span className="text-[#863d1c] font-medium">expensive</span> to customize. Rhinover solves this by offering a platform that adapts to your actual workflow—whether through simple configuration or a deeper custom build.
            </p>
          </div>

          <div className="bg-[#e2f4ff] p-8 md:p-16 rounded-[2px]">
            <h2 className="text-[30px] font-medium text-[#032125] leading-[1.13] mb-6">Company Information</h2>
            <p className="text-[16px] leading-[1.38] max-w-2xl">
              We operate globally to help businesses scale their operations securely and efficiently. For inquiries, partnerships, or support, please contact us.
            </p>
          </div>

        </div>
      </section>
      
      <Footer />
    </main>
  );
}
