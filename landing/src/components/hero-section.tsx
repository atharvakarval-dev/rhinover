"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
  sla?: string;
  source?: string;
};

const stages = ["Intro / Qualification", "Demo Call", "Proposal", "Closed Won"];

const sampleDeals: Omit<SampleDeal, "stageIndex">[] = [
  { id: "meridian", name: "Meridian Fleet", amount: "₹8,40,000", close: "22 Oct", priority: "High", initials: "MF", tint: "bg-[#e4e9df] text-[#385242]", sla: "⚡ 02:45 SLA", source: "MagnetSDK" },
  { id: "northstar", name: "Northstar Health", amount: "$12,400", close: "28 Oct", priority: "Medium", initials: "NH", tint: "bg-[#dce9e9] text-[#315c59]", sla: "⚡ 04:12 SLA", source: "Website Inbound" },
  { id: "ivory", name: "Ivory Campus", amount: "₹6,20,000", close: "13 Nov", priority: "High", initials: "IC", tint: "bg-[#eee4d4] text-[#78623c]" },
  { id: "cedar", name: "Cedar & Stone", amount: "₹3,20,000", close: "04 Nov", priority: "Medium", initials: "CS", tint: "bg-[#f0e4d9] text-[#79533f]" },
  { id: "orbit", name: "Orbit Mobility", amount: "₹5,60,000", close: "19 Nov", priority: "High", initials: "OM", tint: "bg-[#e8e0ed] text-[#655073]" },
  { id: "harbor", name: "Harbor & Pine", amount: "$9,800", close: "26 Nov", priority: "Medium", initials: "HP", tint: "bg-[#e5e8d8] text-[#596341]" },
];

const startingDeals: SampleDeal[] = sampleDeals.slice(0, 3).map((deal, index) => ({
  ...deal,
  stageIndex: index,
}));

function DealCard({ deal, onMove, onStageChange, canDrag }: { deal: SampleDeal; onMove: (dealId: string, pointerX: number) => void; onStageChange: (dealId: string, stageIndex: number) => void; canDrag: boolean }) {
  const won = deal.stageIndex === stages.length - 1;

  return (
    <motion.div
      layout
      layoutId={`rhinover-deal-${deal.id}`}
      drag={canDrag ? "x" : false}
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
      className={`relative z-0 rounded-sm border bg-white p-2.5 sm:p-3 ${canDrag ? "cursor-grab touch-pan-y active:cursor-grabbing" : "touch-auto"} ${won ? "border-[#bad0a9] ring-1 ring-[#dbe8d0]" : "border-[#e8eae3]"}`}
    >
      <div className="flex items-start gap-2">
        <span className={`grid size-7 shrink-0 place-items-center rounded-sm text-[8px] font-semibold tracking-wide sm:size-8 sm:text-[9px] ${deal.tint}`}>{deal.initials}</span>
        <div className="min-w-0 flex-1 pt-0.5">
          <h4 className="truncate text-[10px] font-semibold tracking-[-.01em] text-[#19372f] sm:text-[11px]">{deal.name}</h4>
          <p className="mt-0.5 truncate text-[8px] text-[#505f52]">{won ? "Closed won" : "Sample opportunity"}</p>
        </div>
        {won ? <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#e6efe0] text-[#5d8157]"><Check size={11} /></span> : <span aria-hidden="true" className="-mr-1 -mt-1 grid size-5 shrink-0 place-items-center text-[#9aa39a]"><GripVertical size={13} /></span>}
      </div>
      {deal.sla && (
        <div className="mt-2 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#edf7ed] border border-[#c4e3c4] px-1.5 py-0.5 text-[7px] font-semibold text-[#276437]">
            <span className="size-1 rounded-full bg-[#35874a] animate-ping" />
            {deal.sla}
          </span>
          {deal.source && (
            <span className="text-[7.5px] font-medium text-[#505f52] truncate">{deal.source}</span>
          )}
        </div>
      )}
      <div className="mt-2 flex items-end justify-between gap-1.5 border-t border-[#f0f1ec] pt-2">
        <div className="min-w-0"><p className="text-[7px] uppercase tracking-[.1em] text-[#505f52] sm:text-[8px]">Deal value</p><p className="mt-0.5 truncate text-[11px] font-semibold tracking-[-.02em] text-[#203d33] sm:text-xs">{deal.amount}</p></div>
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-1 text-[7px] font-medium sm:px-2 sm:text-[8px] ${deal.priority === "High" ? "bg-[#fff0e8] text-[#a95635]" : "bg-[#eef3e9] text-[#54704d]"}`}><span className={`size-1 rounded-full ${deal.priority === "High" ? "bg-[#ca704d]" : "bg-[#72906a]"}`} />{deal.priority}</span>
      </div>
      <div className="mt-2 flex items-center gap-1 text-[8px] text-[#505f52]"><CalendarDays size={10} className="shrink-0" /><span>Close {deal.close}</span></div>
    </motion.div>
  );
}

function PipelinePreview() {
  const [deals, setDeals] = useState(startingDeals);
  const [canDrag, setCanDrag] = useState(false);
  const stageRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const updatePointer = () => setCanDrag(finePointer.matches);
    updatePointer();
    finePointer.addEventListener("change", updatePointer);
    return () => finePointer.removeEventListener("change", updatePointer);
  }, []);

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
    <div className="relative mx-auto min-w-0 w-full max-w-[790px]">
      <div className="relative min-w-0 overflow-hidden rounded-sm border border-[#dfe3da] bg-[#f8f8f2]">
        <div className="flex h-9 items-center gap-1.5 border-b border-[#e7e9e1] bg-[#fcfcf9] px-3 sm:h-11 sm:px-4">
          <span className="size-2 rounded-full bg-[#db9a83]" /><span className="size-2 rounded-full bg-[#e5c66f]" /><span className="size-2 rounded-full bg-[#90ac83]" />
          <div className="ml-2.5 flex h-6 min-w-0 flex-1 items-center gap-2 rounded-sm border border-[#eaede6] bg-white px-2.5 text-[9px] text-[#879087] sm:ml-4 sm:h-7 sm:px-3 sm:text-[10px]"><span className="size-1.5 shrink-0 rounded-full bg-[#75a07c]" /><span className="truncate">app.rhinover.com / deals</span></div>
          <span className="ml-1 hidden text-[8px] font-medium tracking-[.12em] text-[#8c948b] sm:block">SAMPLE WORKSPACE</span>
        </div>

        <div className="px-2.5 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <div className="grid size-7 shrink-0 place-items-center rounded-sm bg-[#103d34] text-white sm:size-8"><CircleDot size={14} strokeWidth={1.7} /></div>
              <div className="min-w-0"><p className="text-[8px] font-medium uppercase tracking-[.13em] text-[#505f52] sm:text-[9px]">Sales workspace</p><h2 className="mt-0.5 truncate text-[12px] font-semibold tracking-[-.025em] text-[#17382e] sm:text-sm">The default pipeline</h2></div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span aria-hidden="true" className="grid size-6 place-items-center rounded-sm border border-[#e7eae3] bg-white text-[#6f7b70] sm:size-7"><Search size={11} /></span>
              <span aria-hidden="true" className="hidden h-7 items-center gap-1 rounded-sm border border-[#e7eae3] bg-white px-2 text-[8px] text-[#657168] sm:flex"><SlidersHorizontal size={10} /> Filter</span>
              <span className="grid size-6 place-items-center rounded-full border border-[#d8e0d4] bg-[#e8eee1] text-[8px] font-semibold text-[#3c5e44] sm:size-7">A</span>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-sm border border-[#e5e9df] bg-white px-2.5 py-1.5 sm:mt-3 sm:px-3 sm:py-2">
            <div className="min-w-0"><p className="text-[7px] uppercase tracking-[.12em] text-[#505f52] sm:text-[8px]">Pipeline</p><p className="mt-0.5 truncate text-[9px] font-medium text-[#314c3c] sm:text-[10px]">Default pipeline <ChevronRight className="ml-0.5 inline size-3 text-[#8d9b8d]" /></p></div>
            <span className="shrink-0 rounded-full bg-[#f0f3eb] px-2 py-1 text-[7px] font-medium text-[#657960] sm:text-[8px]">{deals.length} sample deals</span>
          </div>

          <div className="mt-2.5 overflow-hidden sm:mt-3">
            <LayoutGroup id="rhinover-deal-pipeline">
              <div aria-label="Pipeline stages; scroll horizontally to see more" role="region" className="flex snap-x snap-mandatory gap-1.5 overflow-x-auto overscroll-x-contain pb-1.5 [scrollbar-color:#9ea995_transparent] [scrollbar-width:thin] sm:gap-2">
                {stages.map((stage, stageIndex) => {
                  const stageDeals = deals.filter((deal) => deal.stageIndex === stageIndex);

                  return (
                    <section ref={(node) => { stageRefs.current[stageIndex] = node; }} key={stage} className="w-[67%] min-w-[138px] max-w-[190px] shrink-0 snap-start min-[850px]:w-auto min-[850px]:min-w-0 min-[850px]:max-w-none min-[850px]:flex-1" aria-label={`${stage} stage`}>
                      <div className="mb-1.5 flex min-h-6 items-center justify-between gap-1 px-0.5 sm:mb-2">
                        <h3 className="min-w-0 break-words text-[8px] font-semibold leading-[1.1] text-[#5b695d] sm:text-[9px]">{stage}</h3>
                        <span className="grid size-4 shrink-0 place-items-center rounded-sm bg-[#eaeee6] text-[7px] font-medium text-[#6c796c] sm:size-[18px]">{stageDeals.length.toString().padStart(2, "0")}</span>
                      </div>
                      <div className="relative flex min-h-[151px] flex-col gap-1.5 rounded-sm bg-[#eef0e9] p-1.5 sm:min-h-[179px] sm:gap-2 sm:rounded-sm sm:p-2">
                        {stageDeals.map((deal) => <DealCard key={deal.id} deal={deal} onMove={moveDealToPointerStage} onStageChange={moveDealToStage} canDrag={canDrag} />)}
                        {stageDeals.length === 0 && <div aria-hidden="true" className="grid min-h-[138px] place-items-center rounded-sm border border-dashed border-[#d9ded4]"><span className="inline-flex items-center gap-1 text-[8px] text-[#a0a99d]"><ArrowRight size={10} />Drop a deal here</span></div>}
                      </div>
                    </section>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2 border-t border-[#e8ebe4] pt-1.5 text-[7px] text-[#879187] sm:mt-1.5 sm:pt-2 sm:text-[8px]">
            <span className="inline-flex min-w-0 items-center gap-1"><span className="size-1.5 shrink-0 rounded-full bg-[#87a47c]" />From first conversation to Closed Won</span>
            <span className="shrink-0">Drag a deal to change stages</span>
          </div>
        </div>
      </div>

    </div>
  );
}

export const Hero = () => {
  useEffect(() => {
    if (typeof window !== "undefined" && !customElements.get("dotlottie-player")) {
      const s = document.createElement("script");
      s.src = "https://unpkg.com/@dotlottie/player-component@latest/dist/dotlottie-player.mjs";
      s.type = "module";
      document.head.appendChild(s);
    }
  }, []);

  return (
    <section className="hero-sectionn">
      <div className="home-hero-container">
        <div data-w-id="0257db2f-5073-e7a3-3821-72e8501faa00" className="home-hero-h1-wrap">
          <h1 className="h1">
            The CRM that turns <br className="hidden sm:inline" />
            website leads into <br className="hidden sm:inline" />
            closed deals
          </h1>
          <p className="para-new _24 center">
            Respond to new leads in under 2 minutes, automate follow-ups, and close more deals with zero per-seat fees.
          </p>
          <Link href="/register" className="primary-button w-button">
            Sign up free
          </Link>
        </div>
        {/* Desktop / Large Screen: Full Lottie Animation */}
        <div
          className="hero-abs-illo"
          data-w-id="0257db2f-5073-e7a3-3821-72e8501faa0a"
          data-animation-type="lottie"
          data-src="https://cdn.prod.website-files.com/59ace8427353c50001765cbd/68003ced8ed6cb4d5f2a9e50_hero-fade-in.lottie"
          data-loop="0"
          data-direction="1"
          data-autoplay="1"
          data-is-ix2-target="0"
          data-renderer="svg"
          data-default-duration="0"
          data-duration="0"
          data-loading="eager"
        >
          {React.createElement("dotlottie-player", {
            src: "https://cdn.prod.website-files.com/59ace8427353c50001765cbd/68003ced8ed6cb4d5f2a9e50_hero-fade-in.lottie",
            background: "transparent",
            speed: "1",
            style: { width: "100%", height: "100%", maxWidth: "1520px" },
            autoplay: true,
            loop: true,
          })}
        </div>

        {/* Mobile / Short Screen Display: Dedicated Mobile Illustration */}
        <div className="hero-mobile-illo">
          <div className="relative w-full max-w-[320px] sm:max-w-[380px] mx-auto px-2">
            <Image
              src="/6806c661aaf6dc339fa4b18b_home-hero-mobile.png"
              alt="Rhinover speed-to-lead sales CRM illustration"
              width={905}
              height={755}
              priority
              className="w-full h-auto object-contain mx-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export const PipelineSection = () => (
  <section id="product" className="relative bg-[#fffcf6] py-20 border-t border-[#ebebeb] overflow-hidden">
    <div className="max-w-7xl mx-auto px-6 md:px-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="inline-block py-1 px-3 rounded-[2px] bg-[#fafafa] text-[#354d51] text-xs font-semibold tracking-wider uppercase mb-4 border border-[#ebebeb]">
          Interactive Pipeline Demo
        </span>
        <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-[#032125] mb-4">
          Speed-to-lead you can test right now
        </h2>
        <p className="text-base sm:text-lg text-[#354d51] leading-relaxed">
          Drag any opportunity across stages to test automated SLA countdowns,
          instant telephony dispatch, and real-time deal telemetry.
        </p>
      </div>

      {/* Interactive Deal Board Visual */}
      <div className="relative mx-auto max-w-5xl">
        <div className="relative">
          <div className="mb-3 flex items-center justify-between gap-3 px-1 relative z-10">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#354d51]">
              <span className="size-2 rounded-full bg-[#abffae] animate-ping" />
              Live Sales Pipeline // MagnetSDK &amp; SLAs
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.1em] text-[#437278]">
              Drag to move deals
            </span>
          </div>

          <div className="relative z-10 shadow-xl shadow-[#032125]/[0.04] rounded-[2px] border border-[#ebebeb] bg-white overflow-hidden">
            <PipelinePreview />
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#354d51] relative z-10">
            <span>Drag any deal across stages to test the workflow.</span>
            <a href="#automations" className="inline-flex items-center gap-1 font-medium text-[#0b363b] hover:text-[#437278] transition-colors">
              See automations in action <ArrowRight size={12} />
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
);
