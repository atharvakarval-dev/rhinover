import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Users, Briefcase, Search, Building2, ArrowRight, ChevronRight, CalendarDays, FileText, Clock3, MessageSquareText, Mail, Sparkles } from "lucide-react";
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
    <main className="min-h-screen bg-[#fffcf6] overflow-x-clip text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125]">
      <JsonLd 
        data={breadcrumbJsonLd([
          { name: "Solutions", path: "/solutions" },
          { name: "Recruitment CRM", path: "/solutions/recruitment-crm" },
        ])} 
      />
      <TacticalNavbar />
      
      {/* Hero Section */}
      <section className="pt-32 sm:pt-36 pb-20 px-5 sm:px-8 lg:px-12 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div>
            <div className="relative inline-flex items-center mb-6">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10 flex items-center gap-2">
                <Sparkles className="size-3.5 text-[#103d34]" />
                INDUSTRY SOLUTION &bull; HIGH-VELOCITY STAFFING
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>

            <h1 className="font-newsreader text-[38px] sm:text-[54px] lg:text-[64px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827] mb-6 [text-wrap:balance]">
              CRM for Recruitment Agencies.
            </h1>
            <p className="text-[17px] sm:text-[19px] leading-[1.7] text-[#4b5563] max-w-[600px]">
              Rhinover is a customizable CRM that helps recruitment agencies manage candidates, clients, and job pipelines in one unified system.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link href="/register" className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1b5144] hover:shadow-md hover:-translate-y-0.5">
                <span>Start with the free CRM</span>
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link href="/onboarding" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#cbd5c4] bg-white px-7 text-sm font-medium text-[#294838] shadow-xs transition hover:bg-[#f7f8f4]">
                Discuss a custom build
              </Link>
            </div>
          </div>

          <div className="bg-white border border-[#e5e7eb] rounded-[24px] p-8 shadow-xs">
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#111827] mb-6">Key Capabilities for Recruiters</h3>
            <div className="grid gap-6">
              {capabilities.map((cap, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#edf7ed] text-[#103d34] border border-[#c4e3c4]">
                    <cap.icon size={20} strokeWidth={1.75} />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-semibold text-[#0b363b] mb-1">{cap.title}</h4>
                    <p className="text-[13.5px] leading-[1.6] text-[#4b5563]">{cap.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Custom Candidate Context Section designed specifically for Recruitment */}
      <section className="bg-white px-5 py-20 sm:px-8 sm:py-28 lg:px-12 border-y border-[#e9eee8]">
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-20">
          <div className="order-2 lg:order-1">
            <div className="overflow-hidden rounded-[20px] border border-[#e5e7eb] bg-[#fffcf6] shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-[#e9eee8] bg-white px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#e2f4ff] text-[#123a88]">
                    <Users size={15}/>
                  </span>
                  <span className="truncate text-xs font-mono font-bold tracking-wider text-[#111827]">CANDIDATE RECORD</span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#edf7ed] border border-[#c4e3c4] px-2.5 py-1 text-[10px] font-semibold text-[#103d34]">
                  <span className="size-1.5 rounded-full bg-[#276437] animate-pulse"/>Interviewing
                </span>
              </div>
              <div className="p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#4b5563]">Frontend Engineer</p>
                    <h3 className="mt-1 text-lg font-semibold leading-snug tracking-[-0.02em] text-[#0b363b] sm:text-2xl">Arjun Mehta</h3>
                    <p className="mt-1 text-xs text-[#4b5563]">Tech Placements <ChevronRight className="mx-0.5 inline size-3"/> Technical Round 2</p>
                  </div>
                  <div className="shrink-0 rounded-xl bg-white border border-[#e5e7eb] px-3.5 py-2.5 shadow-xs">
                    <p className="text-[9px] font-mono uppercase tracking-[0.12em] text-[#4b5563]">Expected CTC</p>
                    <p className="mt-0.5 text-base font-bold text-[#103d34] sm:text-lg">$125,000</p>
                  </div>
                </div>
                <div className="mt-6 flex items-center gap-1.5 sm:gap-2">
                  {["Sourced", "Screened", "Technical", "Final", "Offer"].map((stage,index)=>(
                    <div key={stage} className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
                      <span title={stage} className={`h-2 min-w-2 flex-1 rounded-full ${index < 3 ? "bg-[#103d34]" : "bg-[#e5e7eb]"}`}/>
                    </div>
                  ))}
                </div>
                <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                  {[["NOTICE PERIOD","4 Weeks"],["RELOCATION","Remote"],["SOURCE","LinkedIn Inbound"],["RECRUITER","Sarah"]].map(([label,value])=>
                    <div key={label} className="min-w-0 rounded-xl border border-[#e5e7eb] bg-white p-3 shadow-xs">
                      <p className="text-[9px] font-mono font-bold tracking-[0.1em] text-[#4b5563]">{label}</p>
                      <p className="mt-1 truncate text-xs font-semibold text-[#0b363b]">{value}</p>
                    </div>
                  )}
                </div>
                <div className="mt-5 rounded-xl border border-[#c4e3c4] bg-[#edf7ed] p-3.5 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-[#103d34]">Next step</p>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#103d34]"><CalendarDays size={12}/> Thursday, 2pm</span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-[#0b363b] sm:text-sm">System Design Interview w/ Engineering Director</p>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#e9eee8] pt-3.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#fdf0e9] text-[9px] font-bold text-[#863d1c]">AM</span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#0b363b]">arjun.m@example.com</p>
                      <p className="truncate text-[10px] text-[#4b5563]">Attached Resume.pdf</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-[#4b5563]">
                    {[FileText,Clock3,MessageSquareText,Mail].map((Icon,index)=><span key={index} className="grid size-7 place-items-center rounded-lg bg-white border border-[#e5e7eb]"><Icon size={13}/></span>)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative inline-flex items-center mb-3">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
                MORE THAN A GENERIC CRM
              </span>
              <span className="absolute inset-x-0 h-[6px] sm:h-[7px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
            </div>
            <h2 className="font-newsreader text-[32px] sm:text-[46px] font-normal leading-[1.05] tracking-[-0.02em] text-[#111827]">
              Your hiring data, perfectly structured.
            </h2>
            <p className="mt-5 text-[15px] sm:text-[16px] leading-relaxed text-[#4b5563]">
              Generic CRMs force you to treat candidates like &quot;Sales Leads&quot; and placements like &quot;Deals&quot;. Rhinover lets you build custom properties and views that reflect your actual recruitment language.
            </p>
            <div className="mt-8 space-y-4">
              {[
                ["01","Custom Candidate Properties","Add fields for notice period, expected salary, and tech stack."],
                ["02","Recruitment Pipelines","Visual boards specifically for Sourcing, Screening, and Placements."],
                ["03","All Context in One Place","Keep resumes, interview feedback, and emails linked to the candidate."],
              ].map(([number,title,description])=>
                <div key={number} className="flex gap-4 border-t border-[#e9eee8] pt-4">
                  <span className="pt-0.5 text-xs font-mono font-bold tracking-[0.12em] text-[#103d34] bg-[#edf7ed] px-2 py-0.5 rounded-[4px] h-fit">{number}</span>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#0b363b]">{title}</h3>
                    <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[#4b5563]">{description}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Two Ways Section */}
      <TwoWaysSection />
      
      <RhinoverTicketFooter />
    </main>
  );
}
