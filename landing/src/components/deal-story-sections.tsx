import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronRight, CircleUserRound, Clock3, FileText, Mail, MessageSquareText } from "lucide-react";

const stages = ["Intro scheduled", "Qualification", "Demo", "Proposal", "Contract"];

export function DealContextSection() {
  return (
    <section className="bg-[#fbfaf5] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto grid max-w-[1220px] items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-20">
        <div className="order-2 lg:order-1">
          <div className="overflow-hidden rounded-sm border border-[#dde3d8] bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-[#edf0ea] bg-[#fdfdf9] px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2"><span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-[#e9eee5] text-[#43654b]"><CircleUserRound size={15}/></span><span className="truncate text-[10px] font-medium text-[#476052] sm:text-xs">SAMPLE DEAL RECORD</span></div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#eef4e9] px-2.5 py-1 text-[9px] font-medium text-[#54704d]"><span className="size-1.5 rounded-full bg-[#7f9d70]"/>In progress</span>
            </div>
            <div className="p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0"><p className="text-[9px] font-medium uppercase tracking-[.13em] text-[#939d91]">Meridian Fleet</p><h3 className="mt-1 text-base font-semibold leading-snug tracking-[-.025em] text-[#17372d] sm:text-xl">Fleet management rollout</h3><p className="mt-1 text-[10px] text-[#889287] sm:text-xs">Default pipeline <ChevronRight className="mx-0.5 inline size-3"/> Intro / Qualification</p></div>
                <div className="shrink-0 rounded-xl bg-[#f3f5ef] px-3 py-2.5 sm:px-4"><p className="text-[8px] uppercase tracking-[.12em] text-[#8c9788]">Deal value</p><p className="mt-0.5 text-sm font-semibold text-[#284837] sm:text-base">₹8,40,000</p></div>
              </div>
              <div className="mt-5 flex items-center gap-1.5 sm:gap-2">{stages.map((stage,index)=><div key={stage} className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2"><span title={stage} className={`h-1.5 min-w-2 flex-1 rounded-full ${index < 2 ? "bg-[#6f9971]" : "bg-[#e7ebe3]"}`}/>{index===1 && <span className="sr-only">Current stage: {stage}</span>}</div>)}</div>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                {[["CLOSE DATE","22 Oct"],["PRIORITY","High"],["OWNER","Atharva"],["TYPE","New deal"]].map(([label,value])=><div key={label} className="min-w-0 rounded-sm border border-[#ecefe9] p-2.5 sm:p-3"><p className="text-[8px] font-medium tracking-[.1em] text-[#98a095]">{label}</p><p className="mt-1 truncate text-[10px] font-medium text-[#3b5745] sm:text-[11px]">{value}</p></div>)}
              </div>
              <div className="mt-4 rounded-sm border border-[#e5eade] bg-[#f7f8f2] p-3 sm:p-4">
                <div className="flex items-center justify-between gap-2"><p className="text-[8px] font-semibold uppercase tracking-[.12em] text-[#778777]">Next step</p><span className="inline-flex shrink-0 items-center gap-1 text-[8px] text-[#7e8d7c]"><CalendarDays size={10}/> Oct 09</span></div>
                <p className="mt-1.5 text-[11px] font-medium text-[#244334] sm:text-xs">Schedule a solution walkthrough</p>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#edf0ea] pt-3">
                <div className="flex min-w-0 items-center gap-2"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f0e4d9] text-[8px] font-semibold text-[#805b45]">MS</span><div className="min-w-0"><p className="truncate text-[9px] font-medium text-[#435847]">Maya Shah <span className="font-normal text-[#9aa195]">· Champion</span></p><p className="truncate text-[8px] text-[#939b91]">Meridian Fleet</p></div></div>
                <div className="flex shrink-0 items-center gap-1.5 text-[#879185]">{[FileText,Clock3,MessageSquareText,Mail].map((Icon,index)=><span key={index} className="grid size-7 place-items-center rounded-sm bg-[#f4f6f1]"><Icon size={12}/></span>)}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#71886e] sm:text-[11px]">A deal is more than a row</p>
          <h2 className="mt-4 max-w-[520px] text-[clamp(2.15rem,5vw,3.8rem)] font-medium leading-[1.03] tracking-[-.055em] text-[#12342b]">Keep the whole story close.</h2>
          <p className="mt-5 max-w-[480px] text-[14px] leading-6 text-[#627064] sm:text-base sm:leading-7">Value and stage tell you where a deal stands. The owner, decision makers, notes, tasks and next step tell your team what to do about it.</p>
          <div className="mt-7 space-y-4">
            {[
              ["01","Know what’s at stake","Amount, currency, close date and priority stay attached to the opportunity."],
              ["02","Know who’s involved","Keep the company, contacts, owner and buying role with the deal."],
              ["03","Know what happens next","Keep next steps, notes, emails, tasks and activity within reach."],
            ].map(([number,title,description])=><div key={number} className="flex gap-3 border-t border-[#e3e7de] pt-3.5"><span className="pt-0.5 text-[9px] font-semibold tracking-[.12em] text-[#93a08e]">{number}</span><div><h3 className="text-[12px] font-semibold text-[#294638] sm:text-[13px]">{title}</h3><p className="mt-1 max-w-[390px] text-[11px] leading-5 text-[#7b867b] sm:text-xs">{description}</p></div></div>)}
          </div>
          <a href="#solutions" className="mt-7 inline-flex items-center gap-2 text-[11px] font-semibold text-[#315c42] transition hover:text-[#a45a3c]">Find the right way to start <ArrowRight size={14}/></a>
        </div>
      </div>
    </section>
  );
}

const workflowExamples = [
  { sector:"RECRUITMENT", steps:["New candidate","Screen","Interview","Placement"], color:"#d9ead7", number:"01" },
  { sector:"REAL ESTATE", steps:["New enquiry","Qualify","Site visit","Booking"], color:"#f3dfcf", number:"02" },
  { sector:"PROFESSIONAL SERVICES", steps:["Intro","Discovery","Proposal","Contract"], color:"#dce7ed", number:"03" },
];

export function WorkflowExamplesSection() {
  return (
    <section className="relative overflow-hidden bg-[#082d29] px-5 py-20 text-[#f7f4e9] sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-8 size-[350px] rounded-full border border-white/[.07] sm:size-[520px]"/><div aria-hidden="true" className="pointer-events-none absolute -right-8 top-20 size-[270px] rounded-full border border-white/[.05] sm:size-[420px]"/>
      <div className="relative mx-auto max-w-[1220px]">
        <div className="grid gap-5 md:grid-cols-[.85fr_1.15fr] md:items-end md:gap-10">
          <div><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#bbca98] sm:text-[11px]">Your process has its own shape</p><h2 className="mt-4 max-w-[520px] text-[clamp(2.15rem,5vw,3.8rem)] font-medium leading-[1.02] tracking-[-.055em]">Make the stages make sense to you.</h2></div>
          <p className="max-w-[510px] pb-1 text-[13px] leading-6 text-[#bdc9ba] sm:text-[15px] sm:leading-7">A recruitment team and a property team don’t move work in the same way. Start with Rhinover, then scope a pipeline around the steps your team actually follows.</p>
        </div>
        <div className="mt-9 grid gap-3 md:grid-cols-3 sm:mt-12 sm:gap-4">
          {workflowExamples.map((workflow)=><article key={workflow.number} className="group min-w-0 rounded-sm border border-white/[.12] bg-white/[.045] p-4 transition-colors hover:border-[#bbca98]/50 hover:bg-white/[.075] sm:p-5">
            <div className="flex items-center justify-between"><span className="text-[8px] font-semibold tracking-[.16em] text-[#adbaa9] sm:text-[9px]">{workflow.sector}</span><span className="text-[9px] text-white/35">{workflow.number}</span></div>
            <div className="mt-5 flex min-w-0 items-center gap-1.5 overflow-hidden sm:mt-6 sm:gap-2">
              {workflow.steps.map((step,index)=><div key={step} className="flex min-w-0 flex-1 items-center gap-1 sm:gap-1.5"><span className="grid size-7 min-w-7 place-items-center rounded-full text-[8px] font-semibold sm:size-8 sm:min-w-8 sm:text-[9px]" style={{backgroundColor:index===0?workflow.color:"rgba(255,255,255,.08)",color:index===0?"#18372e":"#e8ebdf"}}>{index===0?<Check size={12}/>:String(index+1).padStart(2,"0")}</span>{index < workflow.steps.length-1 && <span className="h-px min-w-1 flex-1 bg-white/20"/>}</div>)}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1 text-center">{workflow.steps.map((step)=><span key={step} className="min-w-0 truncate text-[8px] leading-4 text-[#bdc8b7] sm:text-[9px]">{step}</span>)}</div>
          </article>)}
        </div>
        <p className="mt-4 text-[9px] text-[#9cae9d]">Illustrative workflows. Your stages can be scoped to your team’s process.</p>
      </div>
    </section>
  );
}

export function CustomBuildSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-[#eaece1] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto grid max-w-[1220px] gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-16">
        <div><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#71866d] sm:text-[11px]">A custom build, without the guesswork</p><h2 className="mt-4 max-w-[510px] text-[clamp(2.15rem,5vw,3.8rem)] font-medium leading-[1.02] tracking-[-.055em] text-[#12342b]">First understand the work. Then shape your CRM.</h2><p className="mt-5 max-w-[470px] text-[14px] leading-6 text-[#5c6c5e] sm:text-base sm:leading-7">Bring us the messy handoffs, missed follow-ups or spreadsheets that have outgrown their job. We’ll map the process with you and agree on what a useful CRM should do.</p><Link href="/onboarding" className="group mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#123e34] px-5 text-[11px] font-semibold text-white transition hover:bg-[#1b5144] sm:h-12 sm:px-6 sm:text-xs">Talk through your workflow <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/></Link></div>
        <div className="grid gap-2.5 sm:gap-3">
          {[
            ["01","Listen","See how new work comes in, who owns it and where it gets stuck."],
            ["02","Map","Agree on stages, deal details, handoffs and the next step."],
            ["03","Scope","Decide what to configure or build first, based on your needs."],
          ].map(([number,title,description],index)=><article key={number} className={`relative overflow-hidden rounded-sm border p-4 sm:p-5 ${index===1?"border-[#cdd5c4] bg-[#f7f6ef]":"border-[#d9ded2] bg-[#f1f2e9]"}`}><span className="absolute right-4 top-3 text-[30px] font-medium tracking-[-.06em] text-[#d7ddd0] sm:right-5 sm:top-2 sm:text-[38px]">{number}</span><div className="relative flex items-start gap-3"><span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-[#dde7d6] text-[#56744f]"><Check size={13}/></span><div className="min-w-0"><h3 className="text-[13px] font-semibold text-[#284738] sm:text-sm">{title}</h3><p className="mt-1 max-w-[390px] text-[11px] leading-5 text-[#768174] sm:text-xs sm:leading-6">{description}</p></div></div></article>)}
        </div>
      </div>
    </section>
  );
}
