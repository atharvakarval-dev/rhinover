import { Metadata } from "next";
import { Navbar, Footer, CTA } from "@/components/layout-components";

export const metadata: Metadata = {
  title: "CRM for Recruitment Agencies | Rhinover",
  description: "Rhinover provides configurable pipelines, candidate management, and workflow automation for recruitment agencies.",
};

export default function RecruitmentCRMPage() {
  return (
    <main className="min-h-screen bg-[#fffcf6] text-[#354d51] font-sans">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-[#eafde8] border-b border-[#ebebeb] pt-32 pb-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto text-center">
          <h1 className="text-[48px] md:text-[96px] font-medium leading-[1] tracking-[0.19px] mb-8 text-[#032125]">
            CRM for <span className="text-[#123a88]">Recruitment</span> Agencies
          </h1>
          <p className="text-[20px] md:text-[24px] font-medium leading-[1.13] text-[#354d51] max-w-3xl mx-auto">
            Rhinover is a customizable CRM that helps recruitment agencies manage candidates, clients, and job pipelines in one unified system.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto grid gap-24">
          
          <div>
            <h2 className="text-[40px] font-medium text-[#032125] leading-[1.13] mb-12">Key Capabilities for Recruiters</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: "Candidate Management", desc: "Track applicant history, interview feedback, and availability." },
                { title: "Client Management", desc: "Manage hiring manager relationships, role requirements, and contract terms." },
                { title: "Job Pipeline", desc: "Visual deal boards specifically configured for the hiring stages (Sourcing, Screen, Interview, Offer)." },
                { title: "Automations", desc: "Trigger automatic follow-up emails to candidates or internal alerts for recruiter tasks." },
                { title: "Interview Tracking", desc: "Log interview scores and notes directly on the candidate record." }
              ].map((item, i) => (
                <div key={i} className="bg-[#ffffff] border border-[#ebebeb] p-8 rounded-[2px] shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-8 h-8 rounded-full bg-[#abffae] mb-6 flex items-center justify-center text-[#032125]">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                  </div>
                  <h3 className="text-[24px] font-medium text-[#032125] leading-[1.13] mb-4">{item.title}</h3>
                  <p className="text-[16px] leading-[1.38]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#032125] text-white p-8 md:p-16 rounded-[2px]">
            <h2 className="text-[30px] font-medium text-[#ffffff] leading-[1.13] mb-6">Implementation & Pricing</h2>
            <p className="text-[16px] leading-[1.38] text-[#a1c2c6] max-w-3xl">
              Agencies can start with the free standard CRM and configure custom properties for candidates and roles. For deep customizations—such as integrating with external job boards or automated resume parsing—we offer custom CRM implementations scoped to your specific requirements.
            </p>
          </div>
          
        </div>
      </section>

      <CTA />
      <Footer />
    </main>
  );
}
