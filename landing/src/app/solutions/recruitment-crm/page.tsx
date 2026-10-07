import { Navbar, Footer, CTA } from "@/components/layout-components";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Users, Building2, Briefcase, Zap, Search, ArrowRight } from "lucide-react";
import Link from "next/link";

export const metadata = pageMetadata({
  title: "CRM for Recruitment Agencies",
  description: "Manage candidates, clients, and active placements in one connected system. Start with the free CRM or let us build a custom recruitment workflow.",
  path: "/solutions/recruitment-crm",
});

const capabilities = [
  { title: "Candidate & Client Records", desc: "Keep a unified history of applicant interactions, interview feedback, and hiring manager relationships using linked records.", icon: Users },
  { title: "Placement Pipelines", desc: "Create configurable pipelines with stages specifically for your hiring process, such as Sourcing, Screening, Interviewing, and Offer.", icon: Briefcase },
  { title: "Custom Properties", desc: "Track exact candidate requirements, salary expectations, and notice periods using custom field types and property groups.", icon: Search },
  { title: "Scheduled Follow-ups", desc: "Never let a candidate go cold. Use the nurture queue to schedule follow-up sequences and reminders.", icon: Building2 },
  { title: "Custom Automation (via Custom Build)", desc: "Need automated resume parsing or external job board integrations? We can scope and build a custom CRM implementation.", icon: Zap }
];

export default function RecruitmentCRMPage() {
  return (
    <main className="min-h-screen bg-white overflow-x-clip text-[#17372d] font-sans">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "Solutions", path: "/solutions" },
          { name: "Recruitment CRM", path: "/solutions/recruitment-crm" },
        ])} 
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-[#f4f1e8] pt-[120px] pb-24 px-5 sm:px-8 lg:px-12 border-b border-[#e1e3d9]">
        <div className="max-w-[1000px] mx-auto text-center">
          <p className="flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[.18em] text-[#74806e] sm:text-[11px] mb-6">
            <span className="h-px w-8 bg-[#a45a3c]" />
            Industry Solution
            <span className="h-px w-8 bg-[#a45a3c]" />
          </p>
          <h1 className="text-[clamp(2.5rem,6.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-.06em] text-[#12342b] mb-6">
            CRM for Recruitment Agencies.
          </h1>
          <p className="text-[16px] md:text-[20px] leading-[1.6] text-[#5d6b5d] max-w-[700px] mx-auto">
            Rhinover is a customizable CRM that helps recruitment agencies manage candidates, clients, and job pipelines in one unified system.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-6 text-[12px] font-semibold text-white transition hover:bg-[#1b5144]">
              Start with the free CRM <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/onboarding" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#b8c2b4] px-6 text-[12px] font-medium text-[#284639] transition hover:bg-white/70">
              Discuss a custom build
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 px-5 sm:px-8 lg:px-12 bg-white">
        <div className="max-w-[1100px] mx-auto grid gap-24">
          
          <div>
            <h2 className="text-[32px] font-medium tracking-[-.04em] text-[#12342b] mb-12 text-center">Key Capabilities for Recruiters</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {capabilities.map((item, i) => (
                <div key={i} className="bg-[#fbfaf5] border border-[#e1e3d9] p-8 rounded-xl transition-shadow hover:shadow-sm flex flex-col">
                  <div className="w-12 h-12 rounded-lg bg-[#eaf0e3] text-[#43654b] mb-6 flex items-center justify-center">
                    <item.icon size={24} strokeWidth={1.5}/>
                  </div>
                  <h3 className="text-[20px] font-medium text-[#12342b] leading-[1.2] mb-4">{item.title}</h3>
                  <p className="text-[15px] leading-[1.6] text-[#5d6b5d]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0b332d] text-white p-8 sm:p-12 md:p-16 rounded-xl border border-[#123d34] flex flex-col md:flex-row gap-12 items-center">
            <div className="flex-1">
              <h2 className="text-[32px] font-medium text-[#f8f5e8] leading-[1.1] mb-6">Start free. Customize as you grow.</h2>
              <p className="text-[16px] leading-[1.6] text-[#bdc9ba] mb-6">
                Recruitment agencies can start with the free ready-to-use CRM to organize their candidate pipelines, track emails, and capture custom properties for roles.
              </p>
              <p className="text-[16px] leading-[1.6] text-[#bdc9ba]">
                If your agency relies on deep integrations with applicant tracking systems (ATS), external job boards, or requires bespoke resume parsing workflows, our team can scope and build a custom CRM implementation engineered for your exact operational model.
              </p>
            </div>
            <div className="w-full md:w-[350px] shrink-0 bg-[#082823] p-8 rounded-xl border border-white/10">
              <h3 className="text-[18px] font-medium text-white mb-4">Implementation Paths</h3>
              <ul className="space-y-4">
                <li className="flex items-center justify-between text-[14px] text-[#bdc9ba]">
                  <span>Ready-to-use CRM</span>
                  <span className="text-white font-medium">Free forever</span>
                </li>
                <li className="h-px bg-white/10" />
                <li className="flex items-center justify-between text-[14px] text-[#bdc9ba]">
                  <span>Custom CRM Build</span>
                  <span className="text-white font-medium">Scoped on request</span>
                </li>
              </ul>
              <Link href="/onboarding" className="mt-8 group flex h-11 items-center justify-center gap-2 rounded-full bg-[#dbe9b7] px-6 text-[12px] font-semibold text-[#193a30] transition hover:bg-[#ebf4d4] w-full">
                Talk to our team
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
