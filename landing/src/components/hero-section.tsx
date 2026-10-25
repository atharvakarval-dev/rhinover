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
  { id: "meridian", name: "Meridian Fleet", amount: "₹8,40,000", close: "22 Oct", priority: "High", initials: "MF", tint: "bg-[#e4e9df] text-[#385242]", sla: "⚡ 02:45 SLA", source: "RhinoSDK" },
  { id: "northstar", name: "Northstar Health", amount: "$12,400", close: "28 Oct", priority: "Medium", initials: "NH", tint: "bg-[#dce9e9] text-[#315c59]", sla: "🤖 AI Qualified", source: "Website Inbound" },
  { id: "ivory", name: "Ivory Campus", amount: "€9,200", close: "13 Nov", priority: "High", initials: "IC", tint: "bg-[#eee4d4] text-[#78623c]", sla: "📅 Google Meet" },
  { id: "cedar", name: "Cedar & Stone", amount: "£6,800", close: "04 Nov", priority: "Medium", initials: "CS", tint: "bg-[#f0e4d9] text-[#79533f]", sla: "💬 Slack Alert" },
  { id: "orbit", name: "Orbit Mobility", amount: "₹5,60,000", close: "19 Nov", priority: "High", initials: "OM", tint: "bg-[#e8e0ed] text-[#655073]", sla: "🔍 Enriched" },
  { id: "harbor", name: "Harbor & Pine", amount: "$9,800", close: "26 Nov", priority: "Medium", initials: "HP", tint: "bg-[#e5e8d8] text-[#596341]", sla: "⚡ 03:15 SLA" },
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
  const playerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && !customElements.get("dotlottie-player")) {
      const s = document.createElement("script");
      s.src = "https://unpkg.com/@dotlottie/player-component@latest/dist/dotlottie-player.mjs";
      s.type = "module";
      document.head.appendChild(s);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const el = playerRef.current as any;
    if (!el) return;

    const LOTTIE_SRC =
      "https://cdn.prod.website-files.com/59ace8427353c50001765cbd/68003ced8ed6cb4d5f2a9e50_hero-fade-in.lottie";

    const loadAndPlay = async () => {
      try {
        if (!isMounted || !el) return;
        if (typeof el.load === "function") {
          await el.load(LOTTIE_SRC);
          if (isMounted && typeof el.play === "function") {
            el.play();
          }
        }
      } catch (err) {
        console.warn("DotLottie load/play failed:", err);
      }
    };

    if (typeof window !== "undefined" && window.customElements) {
      if (window.customElements.get("dotlottie-player")) {
        loadAndPlay();
      } else {
        window.customElements.whenDefined("dotlottie-player").then(() => {
          if (isMounted) loadAndPlay();
        });
      }
    }

    const handleComplete = () => {
      try {
        if (typeof el.pause === "function") {
          el.pause();
        }
      } catch {
        // no-op
      }
    };

    el.addEventListener("complete", handleComplete);
    return () => {
      isMounted = false;
      el.removeEventListener("complete", handleComplete);
    };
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
            ref: playerRef,
            src: "https://cdn.prod.website-files.com/59ace8427353c50001765cbd/68003ced8ed6cb4d5f2a9e50_hero-fade-in.lottie",
            background: "transparent",
            speed: "1",
            style: { width: "100%", height: "100%", maxWidth: "1520px" },
            autoplay: true,
            loop: false,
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

export const PipelineSection = () => {
  return (
    <section id="product" className="relative scroll-mt-24 bg-[#fffcf6] py-14 sm:py-24 border-t border-[#ebebeb] overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Header matching User Interviews layout */}
        <div className="mb-6 sm:mb-12 text-center max-w-4xl mx-auto">
          <h2 className="font-newsreader text-[30px] sm:text-[44px] lg:text-[54px] font-normal leading-[1.1] tracking-[-0.02em] text-[#111827]">
            The speed-to-lead and sales execution platform
          </h2>
          <p className="mt-3 text-sm sm:text-lg text-[#4b5563] max-w-[620px] mx-auto leading-relaxed">
            Run deals through our ready-to-use workspace, your custom workflow, or both.
          </p>

          {/* Filter pills - formatted neatly for mobile & desktop */}
          <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-2.5 text-xs sm:text-sm text-[#4b5563] max-w-[340px] sm:max-w-none mx-auto">
            <span className="font-normal mr-0.5">For</span>
            <Link
              href="/solutions/speed-to-lead"
              className="inline-flex items-center rounded-full border border-[#111827] bg-white px-3.5 sm:px-4 py-1 text-xs sm:text-[13.5px] font-medium text-[#111827] transition hover:bg-[#f3f4f6]"
            >
              <span className="sm:hidden">inbound leads</span>
              <span className="hidden sm:inline">inbound lead response</span>
            </Link>
            <Link
              href="/#capabilities"
              className="inline-flex items-center rounded-full border border-[#111827] bg-white px-3.5 sm:px-4 py-1 text-xs sm:text-[13.5px] font-medium text-[#111827] transition hover:bg-[#f3f4f6]"
            >
              <span className="sm:hidden">B2B pipelines</span>
              <span className="hidden sm:inline">B2B sales pipelines</span>
            </Link>
            <span className="font-normal mx-0.5">or</span>
            <Link
              href="/custom-crm"
              className="inline-flex items-center rounded-full border border-[#d8d2ea] bg-[#ede9fe] px-3.5 sm:px-4 py-1 text-xs sm:text-[13.5px] font-medium text-[#4338ca] transition hover:bg-[#e4ddfc]"
            >
              <span className="sm:hidden">custom CRM</span>
              <span className="hidden sm:inline">custom CRM architecture</span>
            </Link>
          </div>
        </div>

        {/* Two Parallel Columns matching User Interviews */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-stretch mt-16 sm:mt-24">
          {/* COLUMN 1: CRM Setup Criteria / Custom Architecture */}
          <div className="group relative flex flex-col justify-between rounded-[20px] bg-[#edf7f4] p-5 sm:p-8 lg:p-10 transition-all duration-300 hover:shadow-lg">
            {/* Walking mascot perched directly on the top-left edge of this column */}
            <div className="absolute -top-[62px] sm:-top-[82px] lg:-top-[92px] left-3 sm:left-6 lg:left-8 w-[95px] sm:w-[130px] lg:w-[155px] pointer-events-none select-none z-10">
              <Image
                src="/67fee959d7ab3afccd68933c_ui-icon-decorative.svg"
                alt="Rhinover decorative walking character"
                width={166}
                height={106}
                priority
                className="w-full h-auto object-contain"
              />
            </div>

            {/* Top Dashboard Visual - Natural transparent floating image */}
            <div className="relative mb-5 sm:mb-8 flex items-center justify-center pt-1 sm:pt-2">
              <Image
                src="/CRM_Setup_Criteria_Dashboard-removebg-preview.png"
                alt="Rhinover CRM setup criteria and custom pipeline architecture"
                width={637}
                height={391}
                priority
                className="w-full h-auto max-w-full sm:max-w-[490px] object-contain transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </div>

            {/* Text & Action Content */}
            <div className="flex flex-1 flex-col justify-between">
              <div>
                {/* Product tag with matching User Interviews emblem layout */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#111827]">
                    <span className="inline-block size-2 rounded-full bg-[#15803d]" />
                    <span>setup criteria</span>
                  </div>
                  <span className="text-[#9ca3af] font-light">|</span>
                  <span className="rounded-[3px] bg-[#d7f2e6] px-2 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#166534]">
                    CUSTOM CRM ARCHITECTURE
                  </span>
                </div>

                <h3 className="font-newsreader text-[24px] sm:text-[32px] lg:text-[36px] font-normal leading-[1.15] tracking-[-0.015em] text-[#111827] mt-3 sm:mt-3.5 mb-3.5 sm:mb-4">
                  Build a CRM that fits your exact sales process
                </h3>

                <ul className="space-y-2.5 sm:space-y-3 text-[13.5px] sm:text-[15px] text-[#374151] mb-6 sm:mb-8">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-bold text-[#15803d] text-base leading-none">✓</span>
                    <span>Autonomous AI Agent Studio with custom instructions &amp; CRM action tools</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-bold text-[#15803d] text-base leading-none">✓</span>
                    <span>Multi-Currency FX engine, automated company enrichment &amp; Slack alerts</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-bold text-[#15803d] text-base leading-none">✓</span>
                    <span>2-Way Google &amp; Microsoft Calendar sync with zero per-seat taxes</span>
                  </li>
                </ul>
              </div>

              <div className="pt-1 sm:pt-2">
                <Link
                  href="/onboarding"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-[#134e4a] px-8 py-3 sm:py-3.5 text-sm sm:text-[15px] font-semibold text-white shadow-md transition-all duration-200 hover:bg-[#0f3f3c] hover:shadow-lg hover:-translate-y-0.5 self-start"
                >
                  Explore Custom Setup
                </Link>
              </div>
            </div>
          </div>

          {/* COLUMN 2: Speed-to-Lead Sales Workspace */}
          <div className="group relative flex flex-col justify-between rounded-[20px] bg-[#f1f6fb] p-5 sm:p-8 lg:p-10 transition-all duration-300 hover:shadow-lg">
            {/* Top Dashboard Visual - Natural transparent floating image */}
            <div className="relative mb-5 sm:mb-8 flex items-center justify-center pt-1 sm:pt-2">
              <Image
                src="/Rhinover_Sales_Workspace_Dashboard-removebg-preview.png"
                alt="Rhinover speed-to-lead sales workspace and pipeline CRM"
                width={639}
                height={391}
                priority
                className="w-full h-auto max-w-full sm:max-w-[490px] object-contain transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </div>

            {/* Text & Action Content */}
            <div className="flex flex-1 flex-col justify-between">
              <div>
                {/* Product tag with matching User Interviews emblem layout */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#111827]">
                    <span className="inline-block size-2 rounded-full bg-[#1d4ed8]" />
                    <span>sales workspace</span>
                  </div>
                  <span className="text-[#9ca3af] font-light">|</span>
                  <span className="rounded-[3px] bg-[#dbeafe] px-2 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#1e40af]">
                    SPEED-TO-LEAD CRM
                  </span>
                </div>

                <h3 className="font-newsreader text-[24px] sm:text-[32px] lg:text-[36px] font-normal leading-[1.15] tracking-[-0.015em] text-[#111827] mt-3 sm:mt-3.5 mb-3.5 sm:mb-4">
                  Turn website leads into closed revenue, fast
                </h3>

                <ul className="space-y-2.5 sm:space-y-3 text-[13.5px] sm:text-[15px] text-[#374151] mb-6 sm:mb-8">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-bold text-[#1d4ed8] text-base leading-none">✓</span>
                    <span>Instant RhinoSDK visitor capture &amp; sub-2-minute SLA countdowns</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-bold text-[#1d4ed8] text-base leading-none">✓</span>
                    <span>1-click Exotel cellular bridging, Twilio dialer &amp; call recordings</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-bold text-[#1d4ed8] text-base leading-none">✓</span>
                    <span>Universal AI record copilot, facts ledger &amp; automated WhatsApp outreach</span>
                  </li>
                </ul>
              </div>

              <div className="pt-1 sm:pt-2">
                <Link
                  href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-[#0b363b] px-8 py-3 sm:py-3.5 text-sm sm:text-[15px] font-semibold text-white shadow-md transition-all duration-200 hover:bg-[#072428] hover:shadow-lg hover:-translate-y-0.5 self-start"
                >
                  Explore Sales Workspace
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

