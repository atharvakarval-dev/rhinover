"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LayoutGroup, motion } from "framer-motion";
import { ArrowRight, CalendarDays, Check, ChevronRight, CircleDot, GripVertical, Search, SlidersHorizontal } from "lucide-react";

type SampleDeal = {
  id: string;
  name: string;
  amount: string;
  close: string;
  priority: "High" | "Medium";
  initials: string;
  tint: string;
  stageIndex: number;
};

const stages = ["Intro / Qualification", "Demo Call", "Proposal", "Closed Won"];

const sampleDeals: Omit<SampleDeal, "stageIndex">[] = [
  { id: "meridian", name: "Meridian Fleet", amount: "₹8,40,000", close: "22 Oct", priority: "High", initials: "MF", tint: "bg-[#e4e9df] text-[#385242]" },
  { id: "northstar", name: "Northstar Health", amount: "$12,400", close: "28 Oct", priority: "Medium", initials: "NH", tint: "bg-[#dce9e9] text-[#315c59]" },
  { id: "ivory", name: "Ivory Campus", amount: "₹6,20,000", close: "13 Nov", priority: "High", initials: "IC", tint: "bg-[#eee4d4] text-[#78623c]" },
  { id: "cedar", name: "Cedar & Stone", amount: "₹3,20,000", close: "04 Nov", priority: "Medium", initials: "CS", tint: "bg-[#f0e4d9] text-[#79533f]" },
  { id: "orbit", name: "Orbit Mobility", amount: "₹5,60,000", close: "19 Nov", priority: "High", initials: "OM", tint: "bg-[#e8e0ed] text-[#655073]" },
  { id: "harbor", name: "Harbor & Pine", amount: "$9,800", close: "26 Nov", priority: "Medium", initials: "HP", tint: "bg-[#e5e8d8] text-[#596341]" },
];

const startingDeals: SampleDeal[] = sampleDeals.slice(0, 3).map((deal, index) => ({
  ...deal,
  stageIndex: index,
}));

function DealCard({ deal, onMove, onStageChange }: { deal: SampleDeal; onMove: (dealId: string, pointerX: number) => void; onStageChange: (dealId: string, stageIndex: number) => void }) {
  const won = deal.stageIndex === stages.length - 1;

  return (
    <motion.article
      layout
      layoutId={`rhinover-deal-${deal.id}`}
      drag="x"
      dragMomentum={false}
      dragElastic={0.08}
      onDragEnd={(_, info) => onMove(deal.id, info.point.x)}
      role="button"
      tabIndex={0}
      aria-label={`${deal.name}, ${stages[deal.stageIndex]}. Drag to move, or use the left and right arrow keys to change stages.`}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          onStageChange(deal.id, Math.max(0, deal.stageIndex - 1));
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          onStageChange(deal.id, Math.min(stages.length - 1, deal.stageIndex + 1));
        }
      }}
      whileDrag={{ scale: 1.035, rotate: 1.2, zIndex: 20, boxShadow: "0 16px 34px rgba(4,30,24,.2)" }}
      transition={{ layout: { type: "spring", stiffness: 245, damping: 27, mass: 0.82 } }}
      className={`relative z-0 cursor-grab touch-pan-y rounded-[11px] border bg-white p-2.5 shadow-[0_2px_8px_rgba(4,30,24,.06)] active:cursor-grabbing sm:p-3 ${won ? "border-[#bad0a9] ring-1 ring-[#dbe8d0]" : "border-[#e8eae3]"}`}
    >
      <div className="flex items-start gap-2">
        <span className={`grid size-7 shrink-0 place-items-center rounded-[8px] text-[8px] font-semibold tracking-wide sm:size-8 sm:text-[9px] ${deal.tint}`}>{deal.initials}</span>
        <div className="min-w-0 flex-1 pt-0.5">
          <h4 className="truncate text-[10px] font-semibold tracking-[-.01em] text-[#19372f] sm:text-[11px]">{deal.name}</h4>
          <p className="mt-0.5 truncate text-[8px] text-[#929b91]">{won ? "Closed won" : "Sample opportunity"}</p>
        </div>
        {won ? <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#e6efe0] text-[#5d8157]"><Check size={11}/></span> : <span aria-hidden="true" className="-mr-1 -mt-1 grid size-5 shrink-0 place-items-center text-[#9aa39a]"><GripVertical size={13}/></span>}
      </div>
      <div className="mt-2.5 flex items-end justify-between gap-1.5 border-t border-[#f0f1ec] pt-2">
        <div className="min-w-0"><p className="text-[7px] uppercase tracking-[.1em] text-[#9aa198] sm:text-[8px]">Deal value</p><p className="mt-0.5 truncate text-[11px] font-semibold tracking-[-.02em] text-[#203d33] sm:text-xs">{deal.amount}</p></div>
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-1 text-[7px] font-medium sm:px-2 sm:text-[8px] ${deal.priority === "High" ? "bg-[#fff0e8] text-[#a95635]" : "bg-[#eef3e9] text-[#54704d]"}`}><span className={`size-1 rounded-full ${deal.priority === "High" ? "bg-[#ca704d]" : "bg-[#72906a]"}`}/>{deal.priority}</span>
      </div>
      <div className="mt-2 flex items-center gap-1 text-[8px] text-[#778279]"><CalendarDays size={10} className="shrink-0"/><span>Close {deal.close}</span></div>
    </motion.article>
  );
}

function PipelinePreview() {
  const [deals, setDeals] = useState(startingDeals);
  const stageRefs = useRef<Array<HTMLElement | null>>([]);

  const moveDealToPointerStage = (dealId: string, pointerX: number) => {
    const targetStage = stageRefs.current.findIndex((stage) => {
      if (!stage) return false;
      const bounds = stage.getBoundingClientRect();
      return pointerX >= bounds.left && pointerX <= bounds.right;
    });

    if (targetStage < 0) return;
    moveDealToStage(dealId, targetStage);
  };

  const moveDealToStage = (dealId: string, stageIndex: number) => {
    setDeals((currentDeals) => currentDeals.map((deal) =>
      deal.id === dealId ? { ...deal, stageIndex } : deal,
    ));
  };

  return (
    <div className="relative mx-auto w-full max-w-[790px]">
      <div aria-hidden="true" className="pointer-events-none absolute -inset-8 rounded-[34px] bg-[#b7c993]/10 blur-3xl"/>
      <div className="relative overflow-hidden rounded-[15px] border border-white/65 bg-[#f8f8f2] shadow-[0_26px_70px_rgba(0,0,0,.24)] ring-1 ring-black/10 sm:rounded-[18px]">
        <div className="flex h-9 items-center gap-1.5 border-b border-[#e7e9e1] bg-[#fcfcf9] px-3 sm:h-11 sm:px-4">
          <span className="size-2 rounded-full bg-[#db9a83]"/><span className="size-2 rounded-full bg-[#e5c66f]"/><span className="size-2 rounded-full bg-[#90ac83]"/>
          <div className="ml-2.5 flex h-6 min-w-0 flex-1 items-center gap-2 rounded-md border border-[#eaede6] bg-white px-2.5 text-[9px] text-[#879087] sm:ml-4 sm:h-7 sm:px-3 sm:text-[10px]"><span className="size-1.5 shrink-0 rounded-full bg-[#75a07c]"/><span className="truncate">app.rhinover.com / deals</span></div>
          <span className="ml-1 hidden text-[8px] font-medium tracking-[.12em] text-[#8c948b] sm:block">SAMPLE WORKSPACE</span>
        </div>

        <div className="px-2.5 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <div className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#103d34] text-white sm:size-8"><CircleDot size={14} strokeWidth={1.7}/></div>
              <div className="min-w-0"><p className="text-[8px] font-medium uppercase tracking-[.13em] text-[#8d978e] sm:text-[9px]">Sales workspace</p><h2 className="mt-0.5 truncate text-[12px] font-semibold tracking-[-.025em] text-[#17382e] sm:text-sm">The default pipeline</h2></div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span aria-hidden="true" className="grid size-6 place-items-center rounded-md border border-[#e7eae3] bg-white text-[#6f7b70] sm:size-7"><Search size={11}/></span>
              <span aria-hidden="true" className="hidden h-7 items-center gap-1 rounded-md border border-[#e7eae3] bg-white px-2 text-[8px] text-[#657168] sm:flex"><SlidersHorizontal size={10}/> Filter</span>
              <span className="grid size-6 place-items-center rounded-full border border-[#d8e0d4] bg-[#e8eee1] text-[8px] font-semibold text-[#3c5e44] sm:size-7">A</span>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[#e5e9df] bg-white px-2.5 py-1.5 sm:mt-3 sm:px-3 sm:py-2">
            <div className="min-w-0"><p className="text-[7px] uppercase tracking-[.12em] text-[#98a096] sm:text-[8px]">Pipeline</p><p className="mt-0.5 truncate text-[9px] font-medium text-[#314c3c] sm:text-[10px]">Default pipeline <ChevronRight className="ml-0.5 inline size-3 text-[#8d9b8d]"/></p></div>
            <span className="shrink-0 rounded-full bg-[#f0f3eb] px-2 py-1 text-[7px] font-medium text-[#657960] sm:text-[8px]">{deals.length} sample deals</span>
          </div>

          <div className="mt-2.5 overflow-hidden sm:mt-3">
            <LayoutGroup id="rhinover-deal-pipeline">
              <div className="flex snap-x snap-mandatory gap-1.5 overflow-x-auto pb-1.5 [scrollbar-color:#9ea995_transparent] [scrollbar-width:thin] sm:gap-2">
                {stages.map((stage, stageIndex) => {
                  const stageDeals = deals.filter((deal) => deal.stageIndex === stageIndex);

                  return (
                    <section ref={(node) => { stageRefs.current[stageIndex] = node; }} key={stage} className="w-[67%] min-w-[138px] max-w-[190px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:max-w-none sm:flex-1" aria-label={`${stage} stage`}>
                      <div className="mb-1.5 flex min-h-6 items-center justify-between gap-1 px-0.5 sm:mb-2">
                        <h3 className="min-w-0 break-words text-[8px] font-semibold leading-[1.1] text-[#5b695d] sm:text-[9px]">{stage}</h3>
                        <span className="grid size-4 shrink-0 place-items-center rounded-[5px] bg-[#eaeee6] text-[7px] font-medium text-[#6c796c] sm:size-[18px]">{stageDeals.length.toString().padStart(2,"0")}</span>
                      </div>
                      <div className="relative flex min-h-[151px] flex-col gap-1.5 rounded-[9px] bg-[#eef0e9] p-1.5 sm:min-h-[179px] sm:gap-2 sm:rounded-[10px] sm:p-2">
                        {stageDeals.map((deal) => <DealCard key={deal.id} deal={deal} onMove={moveDealToPointerStage} onStageChange={moveDealToStage}/>)}
                        {stageDeals.length === 0 && <div aria-hidden="true" className="grid min-h-[138px] place-items-center rounded-md border border-dashed border-[#d9ded4]"><span className="inline-flex items-center gap-1 text-[8px] text-[#a0a99d]"><ArrowRight size={10}/>Drop a deal here</span></div>}
                      </div>
                    </section>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2 border-t border-[#e8ebe4] pt-1.5 text-[7px] text-[#879187] sm:mt-1.5 sm:pt-2 sm:text-[8px]">
            <span className="inline-flex min-w-0 items-center gap-1"><span className="size-1.5 shrink-0 rounded-full bg-[#87a47c]"/>From first conversation to Closed Won</span>
            <span className="shrink-0">Drag a deal to change stages</span>
          </div>
        </div>
      </div>

    </div>
  );
}

export const Hero = () => (
  <section id="product" className="relative isolate overflow-hidden bg-[#082d29] pt-[68px] text-[#f8f5e9]">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_40%,rgba(161,181,125,.15),transparent_38%),linear-gradient(115deg,#092e29_0%,#0d3932_52%,#082b27_100%)]"/>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[.035]" style={{backgroundImage:"linear-gradient(rgba(255,255,255,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.22) 1px, transparent 1px)",backgroundSize:"48px 48px"}}/>
    <div aria-hidden="true" className="pointer-events-none absolute -right-[11rem] top-[5%] hidden size-[660px] rounded-full border border-[#dbe6be]/[.09] xl:block"/>
    <div aria-hidden="true" className="pointer-events-none absolute -right-[6.5rem] top-[12%] hidden size-[480px] rounded-full border border-[#dbe6be]/[.07] xl:block"/>
    <Image src="/logos/logo-4.png" alt="" width={620} height={280} className="pointer-events-none absolute -right-16 top-[12%] hidden w-[42%] max-w-[590px] opacity-[.055] brightness-0 invert lg:block"/>

    <div className="relative mx-auto grid max-w-[1500px] items-center gap-8 px-5 pb-12 pt-10 sm:px-9 sm:pb-14 sm:pt-12 md:px-12 lg:min-h-[640px] lg:grid-cols-[.9fr_1.1fr] lg:gap-8 lg:px-14 lg:py-20 xl:gap-12 xl:px-16">
      <div className="relative z-10 mx-auto w-full max-w-[540px] lg:mx-0 lg:max-w-none">
        <div className="group inline-flex max-w-full items-center gap-3 rounded-full border border-[#dce7b7]/30 bg-[#dce7b7]/[0.08] px-2 py-1.5 pr-4 shadow-[inset_0_1px_4px_rgba(255,255,255,0.1),0_4px_14px_rgba(0,0,0,0.15)] backdrop-blur-md transition-all hover:bg-[#dce7b7]/[0.12] sm:py-1.5 sm:pl-2 sm:pr-5">
          <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-[#dce7b7] shadow-[0_0_15px_rgba(220,231,183,0.3)] transition-transform group-hover:scale-105"><Image src="/logos/logo-4.png" alt="" width={45} height={21} className="absolute left-[-5px] top-1/2 w-[42px] max-w-none -translate-y-1/2"/></span>
          <span className="truncate text-[9px] font-bold uppercase tracking-[.2em] text-[#edf4d5] sm:text-[10px]">THE RHINOVER DEAL PIPELINE</span>
        </div>
        <h1 className="mt-5 max-w-[520px] text-[clamp(2.5rem,4.2vw,4.15rem)] font-medium leading-[1.01] tracking-[-.055em] text-[#fbf8ec] sm:mt-6">Every deal has<br className="hidden min-[520px]:block"/> a <span className="relative inline-block text-[#dce7b7]">next move<span aria-hidden="true" className="absolute -bottom-1 left-0 h-[3px] w-[84%] rounded-full bg-[#c6d59a]/65 sm:h-1"/></span>.</h1>
        <p className="mt-5 max-w-[455px] text-[13px] leading-6 text-[#cad6c9] sm:mt-6 sm:text-[15px] sm:leading-7">Stage, value, close date, owner and next action—all together in a pipeline made for the way your team sells.</p>
        <div className="mt-6 flex flex-col gap-2.5 min-[430px]:flex-row min-[430px]:flex-wrap sm:mt-7">
          <Link href="/onboarding" className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#dce7b7] px-5 text-[11px] font-semibold text-[#173a30] transition duration-200 hover:bg-[#edf4d5] focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#dce7b7]/40 min-[430px]:w-auto sm:h-12 sm:px-6 sm:text-[12px]">Build a custom CRM <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5"/></Link>
          <Link href="/register" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[.035] px-5 text-[11px] font-medium text-[#f8f5e9] transition hover:border-white/45 hover:bg-white/[.08] min-[430px]:w-auto sm:h-12 sm:px-6 sm:text-[12px]">Start with the free CRM <ChevronRight size={14}/></Link>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[9px] text-[#aec0ac] sm:gap-x-5 sm:text-[10px]"><span className="inline-flex items-center gap-1.5"><Check size={11} className="text-[#dce7b7]"/>Start free</span><span className="inline-flex items-center gap-1.5"><Check size={11} className="text-[#dce7b7]"/>Make it yours as you grow</span></div>
        <a href="#solutions" className="mt-6 inline-flex items-center gap-2 text-[9px] font-medium text-[#a8bcaa] transition hover:text-white sm:text-[10px]">See how Rhinover works <ArrowRight size={12}/></a>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[790px] lg:mx-0 lg:justify-self-end">
        <div className="mb-2.5 flex items-center justify-between gap-2 px-1 sm:mb-3 sm:px-2"><p className="text-[8px] font-semibold uppercase tracking-[.16em] text-[#c5d2bd] sm:text-[9px]">A pipeline you can follow</p><span className="inline-flex shrink-0 items-center gap-1.5 text-[7px] font-medium uppercase tracking-[.1em] text-[#b4c5ac] sm:text-[8px]"><span className="size-1.5 rounded-full bg-[#dce7b7]"/>Sample deals</span></div>
        <PipelinePreview/>
      </div>
    </div>
  </section>
);
