import { Navbar, Footer, CTA } from "@/components/layout-components";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Users, Briefcase, Search, Building2, Zap, ArrowRight, CircleUserRound, ChevronRight, CalendarDays, FileText, Clock3, MessageSquareText, Mail, Check } from "lucide-react";
import Link from "next/link";
import { TwoWaysSection } from "@/components/info-sections";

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
];

export default function RecruitmentCRMPage() {
  return (
    <main className="min-h-screen bg-[#f4f1e8] overflow-x-clip text-[#17372d] font-sans">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "Solutions", path: "/solutions" },
          { name: "Recruitment CRM", path: "/solutions/recruitment-crm" },
        ])} 
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-[120px] pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden bg-[#f4f1e8]">
        <div className="max-w-[1220px] mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div>
            <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.18em] text-[#74806e] sm:text-[11px] mb-6">
              <span className="h-px w-8 bg-[#a45a3c]" />
              Industry Solution
            </p>
            <h1 className="text-[clamp(2.5rem,6.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-.06em] text-[#12342b] mb-6 [text-wrap:balance]">
              CRM for Recruitment Agencies.
            </h1>
            <p className="text-[16px] md:text-[18px] leading-[1.7] text-[#5d6b5d] max-w-[600px]">
              Rhinover is a customizable CRM that helps recruitment agencies manage candidates, clients, and job pipelines in one unified system.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link href="/register" className="group inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#123e34] px-7 text-[13px] font-semibold text-white transition hover:bg-[#1b5144]">
                Start with the free CRM <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link href="/onboarding" className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-[#b8c2b4] bg-transparent px-6 text-[13px] font-medium text-[#284639] transition hover:bg-white/50">
                Discuss a custom build
              </Link>
            </div>
          </div>

          <div className="bg-white border border-[#e1e3d9] rounded-xl p-8 shadow-xl shadow-[#12342b]/[0.03]">
            <h3 className="text-[12px] font-semibold uppercase tracking-[.15em] text-[#74806e] mb-6">Key Capabilities for Recruiters</h3>
            <div className="grid gap-6">
              {capabilities.map((cap, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#eaf0e3] text-[#43654b]">
                    <cap.icon size={18} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-[#12342b] mb-1">{cap.title}</h4>
                    <p className="text-[13px] leading-[1.6] text-[#5d6b5d]">{cap.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Custom Candidate Context Section designed specifically for Recruitment */}
      <section className="bg-[#fbfaf5] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 border-y border-[#e1e3d9]">
        <div className="mx-auto grid max-w-[1220px] items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-20">
          <div className="order-2 lg:order-1">
            <div className="overflow-hidden rounded-sm border border-[#dde3d8] bg-white shadow-xl shadow-[#12342b]/[0.04]">
              <div className="flex items-center justify-between gap-3 border-b border-[#edf0ea] bg-[#fdfdf9] px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-[#e6eaf0] text-[#435265]">
                    <Users size={15}/>
                  </span>
                  <span className="truncate text-[10px] font-medium text-[#475760] sm:text-xs">CANDIDATE RECORD</span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#eef4e9] px-2.5 py-1 text-[9px] font-medium text-[#54704d]">
                  <span className="size-1.5 rounded-full bg-[#7f9d70]"/>Interviewing
                </span>
              </div>
              <div className="p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[9px] font-medium uppercase tracking-[.13em] text-[#939d91]">Frontend Engineer</p>
                    <h3 className="mt-1 text-base font-semibold leading-snug tracking-[-.025em] text-[#17372d] sm:text-xl">Arjun Mehta</h3>
                    <p className="mt-1 text-[10px] text-[#889287] sm:text-xs">Tech Placements <ChevronRight className="mx-0.5 inline size-3"/> Technical Round 2</p>
                  </div>
                  <div className="shrink-0 rounded-xl bg-[#f3f5ef] px-3 py-2.5 sm:px-4">
                    <p className="text-[8px] uppercase tracking-[.12em] text-[#8c9788]">Expected CTC</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#284837] sm:text-base">$125,000</p>
                  </div>
                </div>
                <div className="mt-5 flex items-center gap-1.5 sm:gap-2">
                  {["Sourced", "Screened", "Technical", "Final", "Offer"].map((stage,index)=>(
                    <div key={stage} className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
                      <span title={stage} className={`h-1.5 min-w-2 flex-1 rounded-full ${index < 3 ? "bg-[#6f9971]" : "bg-[#e7ebe3]"}`}/>
                    </div>
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                  {[["NOTICE PERIOD","4 Weeks"],["WILLING TO RELOCATE","Yes (Remote)"],["SOURCE","LinkedIn"],["RECRUITER","Sarah"]].map(([label,value])=>
                    <div key={label} className="min-w-0 rounded-sm border border-[#ecefe9] p-2.5 sm:p-3">
                      <p className="text-[8px] font-medium tracking-[.1em] text-[#98a095]">{label}</p>
                      <p className="mt-1 truncate text-[10px] font-medium text-[#3b5745] sm:text-[11px]">{value}</p>
                    </div>
                  )}
                </div>
                <div className="mt-4 rounded-sm border border-[#e5eade] bg-[#f7f8f2] p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[8px] font-semibold uppercase tracking-[.12em] text-[#778777]">Next step</p>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[8px] text-[#7e8d7c]"><CalendarDays size={10}/> Thursday, 2pm</span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-[#244334] sm:text-xs">System Design Interview w/ Hiring Manager</p>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#edf0ea] pt-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f0e4d9] text-[8px] font-semibold text-[#805b45]">AM</span>
                    <div className="min-w-0">
                      <p className="truncate text-[9px] font-medium text-[#435847]">arjun.m@example.com</p>
                      <p className="truncate text-[8px] text-[#939b91]">Attached Resume.pdf</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-[#879185]">
                    {[FileText,Clock3,MessageSquareText,Mail].map((Icon,index)=><span key={index} className="grid size-7 place-items-center rounded-sm bg-[#f4f6f1]"><Icon size={12}/></span>)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#71886e] sm:text-[11px]">More than a CRM</p>
            <h2 className="mt-4 max-w-[520px] text-[clamp(2.15rem,5vw,3.8rem)] font-medium leading-[1.03] tracking-[-.055em] text-[#12342b]">
              Your hiring data, perfectly structured.
            </h2>
            <p className="mt-5 max-w-[480px] text-[14px] leading-6 text-[#627064] sm:text-base sm:leading-7">
              Generic CRMs force you to treat candidates like "Sales Leads" and placements like "Deals". Rhinover lets you build custom properties and views that reflect your actual recruitment language.
            </p>
            <div className="mt-7 space-y-4">
              {[
                ["01","Custom Candidate Properties","Add fields for notice period, expected salary, and tech stack."],
                ["02","Recruitment Pipelines","Visual boards specifically for Sourcing, Screening, and Placements."],
                ["03","All Context in One Place","Keep resumes, interview feedback, and emails linked to the candidate."],
              ].map(([number,title,description])=>
                <div key={number} className="flex gap-3 border-t border-[#e3e7de] pt-3.5">
                  <span className="pt-0.5 text-[9px] font-semibold tracking-[.12em] text-[#93a08e]">{number}</span>
                  <div>
                    <h3 className="text-[12px] font-semibold text-[#294638] sm:text-[13px]">{title}</h3>
                    <p className="mt-1 max-w-[390px] text-[11px] leading-5 text-[#7b867b] sm:text-xs">{description}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Two Ways Section - This makes sense here since they can use standard or custom */}
      <TwoWaysSection />
      
      <CTA />
      <Footer />
    </main>
  );
}
