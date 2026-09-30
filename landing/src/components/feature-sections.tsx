"use client";

import React, { type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// project-imports
import BaseUi from "./ui/block-feature-utils/baseui";
import FeatureBuild from "./ui/block-feature-utils/feature-build";
import FeatureMotion from "./ui/block-feature-utils/feature-motion";
import FigmaLogo from "./ui/block-feature-utils/figma-logo";
import FigmaOrbitRing from "./ui/block-feature-utils/figma-orbit-ring";

// assets
import { Sparkle, ChevronRight, Users, Building2, GraduationCap, Globe, Briefcase, Factory, LayoutGrid, Activity, Settings } from "lucide-react";
import { SiGmail, SiNotion, SiZoom, SiStripe, SiMailchimp, SiZapier } from "react-icons/si";

// ------------------------------ | PRIMITIVES | ------------------------------ //

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "relative flex min-h-[288px] flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#111] shadow-xl",
        className,
      )}
    >
      {children}
    </article>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <h3 className="px-6 text-center text-[20px] leading-7 font-medium text-white/90">
      {children}
    </h3>
  );
}

// ------------------------------ | CARD 1 — BASE UI GRID | ------------------------------ //

function BaseUiGrid() {
  const cols = 5;
  const rows = 3;
  const highlight = 1 * cols + 2; // centre cell

  return (
    <div className="relative flex-1">
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <div
          className="grid [mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,#000_35%,transparent_88%)]"
          style={{
            gridTemplateColumns: `repeat(${cols}, 72px)`,
            gridTemplateRows: `repeat(${rows}, 72px)`,
          }}
        >
          {Array.from({ length: cols * rows }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex size-[72px] items-center justify-center border border-white/[0.05]",
                i === highlight && "bg-white/5",
              )}
            >
              {i === highlight && <BaseUi className="size-9 text-white" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ------------------------------ | CARD 3 — FIGMA MCP | ------------------------------ //

function AIOrbit() {
  return (
    <div className="relative flex-1 mt-6">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative h-[122px] w-[229px] shrink-0">
          <FigmaOrbitRing className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[109px] w-[229px]" />
          <FigmaLogo className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[64px] w-[64px]" />
          <Sparkle className="absolute top-[20px] left-[188px] size-[13px] fill-white text-white opacity-80" />
          <Sparkle className="absolute top-[90px] left-[32px] size-[11px] fill-white text-white opacity-80" />
        </div>
      </div>
    </div>
  );
}

// ------------------------------ | CARD 4 — CODE EDITOR | ------------------------------ //

function CodeEditor() {
  const lines: ReactNode[] = [
    <>
      <span className="text-violet-400">export async function</span>{" "}
      <span className="text-blue-400">createLead</span>
      {"(data) {"}
    </>,
    <>
      {"  "}
      <span className="text-violet-400">const</span>{" "}
      {"lead = "}
      <span className="text-violet-400">await</span>{" "}
      {"crm.leads."}
      <span className="text-blue-400">create</span>
      {"(data);"}
    </>,
    <>
      {"  "}
      <span className="text-violet-400">await</span>{" "}
      <span className="text-blue-400">triggerAutomation</span>
      {"("}
      <span className="text-emerald-400">&quot;new_lead&quot;</span>
      {");"}
    </>,
    <>
      {"  "}
      <span className="text-violet-400">return</span>
      {" lead;"}
    </>,
    <>
      {"}"}
    </>,
  ];

  return (
    <div className="relative flex-1">
      <div
        aria-hidden="true"
        className="absolute right-6 bottom-2 left-6 h-40 rounded-3xl bg-blue-500/10 blur-2xl"
      />

      <div className="absolute right-4 -bottom-6 left-[-14px] overflow-hidden rounded-2xl border border-b-0 border-white/10 bg-[#171717] shadow-[0_-8px_30px_rgba(0,0,0,0.5)]">
        <div className="flex items-center justify-between px-4 py-3 pl-6">
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-red-500" />
              <span className="size-2.5 rounded-full bg-amber-500" />
              <span className="size-2.5 rounded-full bg-green-500" />
            </div>
            <span className="text-xs text-neutral-400">
              crm-actions.ts
            </span>
          </div>
          <span className="text-xs text-neutral-500">Node + TS</span>
        </div>
        <div className="border-t border-white/10" />
        <pre className="overflow-hidden px-5 py-4 font-mono text-[13px] leading-6 text-neutral-200">
          {lines.map((line, i) => (
            <div key={i} className="whitespace-pre">
              {line}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

// ------------------------------ | CARD 5 — TECH BELT | ------------------------------ //

const TECH_BELT_PATH =
  "M-40 172C20 172 55 112 185.5 112C316 112 351 172 411 172";
const TECH_BELT_DURATION = 22;
const TECH_BELT_RIDERS = 6;

const techIcons = [
  {
    name: "gmail",
    node: <SiGmail className="size-7 text-white" />,
    bg: "bg-[#EA4335]",
  },
  {
    name: "notion",
    node: <SiNotion className="size-7 text-white" />,
    bg: "bg-neutral-900 border border-white/10",
  },
  {
    name: "zoom",
    node: <SiZoom className="size-7 text-white" />,
    bg: "bg-[#0B5CFF]",
  },
  {
    name: "stripe",
    node: <SiStripe className="size-7 text-white" />,
    bg: "bg-[#008CDD]",
  },
  {
    name: "mailchimp",
    node: <SiMailchimp className="size-7 text-white" />,
    bg: "bg-[#FFE01B]",
  },
  {
    name: "zapier",
    node: <SiZapier className="size-7 text-white" />,
    bg: "bg-[#FF4A00]",
  },
];

function TechBelt() {
  const step = TECH_BELT_DURATION / TECH_BELT_RIDERS;

  return (
    <div className="relative flex-1">
      <svg
        viewBox="0 0 371 258"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full motion-reduce:hidden"
      >
        {Array.from({ length: TECH_BELT_RIDERS }).map((_, i) => {
          const icon = techIcons[i % techIcons.length];
          return (
            <g key={`${icon.name}-${i}`}>
              <animateMotion
                dur={`${TECH_BELT_DURATION}s`}
                begin={`${-i * step}s`}
                repeatCount="indefinite"
                calcMode="linear"
                rotate="auto"
                path={TECH_BELT_PATH}
              />
              <foreignObject
                x="-30"
                y="-30"
                width="60"
                height="60"
                className="overflow-visible"
              >
                <div
                  className={cn(
                    "flex size-[56px] items-center justify-center rounded-[16px] shadow-[0_8px_16px_rgba(0,0,0,0.5)]",
                    icon.bg,
                  )}
                >
                  {icon.node}
                </div>
              </foreignObject>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ------------------------------ | AISECTION | ------------------------------ //

export function AISection() {
  return (
    <section className="bg-black px-4 py-24 sm:px-8 font-sans border-t border-white/10">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-4">Build your CRM exactly how you want it</h2>
          <p className="text-neutral-400 max-w-2xl mx-auto">Rhinover gives you the building blocks to design the perfect sales machine. No more fighting with rigid, pre-packaged software.</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr_1fr]">
          <Card className="pt-8">
            <Title>Pre-built modular CRM components</Title>
            <BaseUiGrid />
          </Card>

          <Card className="pt-8 flex flex-col justify-between">
            <div className="w-full flex justify-center mt-2">
              <FeatureBuild className="h-[180px] w-full" />
            </div>
            <div className="pb-6">
              <Title>Built for the way you build</Title>
            </div>
          </Card>

          <Card className="pb-7 flex flex-col justify-end">
            <AIOrbit />
            <div className="mt-8 mb-4">
               <Title>Generate custom modules with AI</Title>
            </div>
          </Card>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="min-h-[264px] pt-6">
            <Title>Full control to code your logic</Title>
            <CodeEditor />
          </Card>

          <Card className="min-h-[264px] pt-6">
             <Title>Syncs with your existing tools</Title>
            <TechBelt />
          </Card>

          <Card className="min-h-[264px] pt-6 flex flex-col">
            <div className="relative z-10">
              <Title>Automate your sales pipeline effortlessly</Title>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <FeatureMotion className="h-full w-full object-cover" />
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

// Placeholder exports for the other missing sections to resolve the build error
export function ProblemSection() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const }
    },
  };

  return (
    <section className="relative w-full bg-[#fafafa] py-[96px] px-6 md:px-12 border-b border-[#ebebeb] overflow-hidden selection:bg-[var(--color-verdant-300,#abffae)] selection:text-[var(--color-spruce-900,#032125)]">
      <div className="mx-auto max-w-[1200px] relative z-10 flex flex-col gap-[64px] md:gap-[96px]">
        
        <header className="flex flex-col gap-[20px] max-w-2xl mx-auto text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 16 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            viewport={{ once: true, margin: "-100px" }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as const }}
            className="text-[40px] md:text-[48px] leading-[1.13] font-[475] tracking-[0.004em] text-[var(--color-spruce-900,#032125)] m-0"
          >
            The hidden cost of <span className="text-neutral-400">generic software.</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }} 
            whileInView={{ opacity: 1 }} 
            viewport={{ once: true }} 
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-[18px] leading-[1.38] font-[475] tracking-[0.011em] text-[#354d51] m-0"
          >
            You don't need another tool. You need a system that actually understands how your business operates.
          </motion.p>
        </header>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-[24px]"
        >
          {/* Bento 1 */}
          <motion.article 
            variants={itemVariants}
            className="group flex flex-col gap-[24px] bg-white border border-[#ebebeb] hover:border-[var(--color-spruce-300,#7a9b9f)] p-[32px] rounded-[2px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300"
          >
            <div className="w-[48px] h-[48px] rounded-[2px] bg-red-50 flex items-center justify-center">
              <LayoutGrid className="w-[24px] h-[24px] text-red-500" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-[24px] leading-[1.13] font-[475] tracking-[0.008em] text-[var(--color-spruce-900,#032125)] mb-[12px]">Scattered Context</h3>
              <p className="text-[16px] leading-[1.5] text-[#354d51] m-0">
                Your data is fragmented across WhatsApp, spreadsheets, and emails. Finding the truth takes hours.
              </p>
            </div>
          </motion.article>

          {/* Bento 2 */}
          <motion.article 
            variants={itemVariants}
            className="group flex flex-col gap-[24px] bg-white border border-[#ebebeb] hover:border-[var(--color-spruce-300,#7a9b9f)] p-[32px] rounded-[2px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300"
          >
            <div className="w-[48px] h-[48px] rounded-[2px] bg-orange-50 flex items-center justify-center">
              <Activity className="w-[24px] h-[24px] text-orange-500" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-[24px] leading-[1.13] font-[475] tracking-[0.008em] text-[var(--color-spruce-900,#032125)] mb-[12px]">Dropped Balls</h3>
              <p className="text-[16px] leading-[1.5] text-[#354d51] m-0">
                Without automated handoffs, tasks slip through the cracks. Growth is bottlenecked by manual follow-ups.
              </p>
            </div>
          </motion.article>

          {/* Bento 3 */}
          <motion.article 
            variants={itemVariants}
            className="group flex flex-col gap-[24px] bg-white border border-[#ebebeb] hover:border-[var(--color-spruce-300,#7a9b9f)] p-[32px] rounded-[2px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300"
          >
            <div className="w-[48px] h-[48px] rounded-[2px] bg-blue-50 flex items-center justify-center">
              <Settings className="w-[24px] h-[24px] text-blue-500" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-[24px] leading-[1.13] font-[475] tracking-[0.008em] text-[var(--color-spruce-900,#032125)] mb-[12px]">Rigid Processes</h3>
              <p className="text-[16px] leading-[1.5] text-[#354d51] m-0">
                You are forced to change your successful business processes to fit how the software wants you to work.
              </p>
            </div>
          </motion.article>

          {/* Hero Bento */}
          <motion.article 
            variants={itemVariants}
            className="md:col-span-3 bg-[var(--color-spruce-900,#032125)] rounded-[2px] p-[40px] md:p-[64px] text-center relative overflow-hidden flex flex-col items-center justify-center shadow-2xl"
          >
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[var(--color-verdant-300,#abffae)]/40 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(171,255,174,0.1),_transparent_70%)] pointer-events-none" />
            
            <div className="inline-flex items-center gap-[8px] px-[16px] py-[8px] rounded-[2px] bg-white/5 border border-white/10 text-[var(--color-verdant-300,#abffae)] text-[14px] font-[475] mb-[32px] relative z-10 backdrop-blur-md shadow-sm">
              <Sparkle className="w-[16px] h-[16px]" strokeWidth={1.5} /> The Solution
            </div>
            <h3 className="text-[32px] md:text-[44px] leading-[1.13] font-[475] text-white mb-[24px] relative z-10 tracking-[0.004em]">Rhinover brings it together.</h3>
            <p className="text-[var(--color-spruce-200,#a1c2c6)] text-[18px] md:text-[20px] relative z-10 max-w-2xl mx-auto font-[475] leading-[1.38]">One unified operating system designed to map perfectly to your people, your processes, and your growth.</p>
          </motion.article>
        </motion.div>
      </div>
    </section>
  );
}
export function ValuePropSection() { return null; }
export function ProductShowcase() { return null; }
export function CustomizationSection() { return null; }
export function IndustrySection() {
  const industries = [
    { name: "Recruitment", icon: Users, flow: ["Candidate", "Screening", "Interview", "Offer", "Joined"] },
    { name: "Real Estate", icon: Building2, flow: ["Lead", "Site Visit", "Negotiation", "Booking", "Closed"] },
    { name: "Education", icon: GraduationCap, flow: ["Enquiry", "Counselling", "Application", "Admission", "Enrolled"] },
    { name: "Immigration", icon: Globe, flow: ["Lead", "Consultation", "Documents", "Application", "Decision"] },
    { name: "Professional Services", icon: Briefcase, flow: ["Lead", "Discovery", "Proposal", "Negotiation", "Closed"] },
    { name: "Manufacturing", icon: Factory, flow: ["RFQ", "Quotation", "Negotiation", "Order", "Delivery"] },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const }
    },
  };

  return (
    <section className="relative w-full bg-[var(--color-spruce-900,#032125)] py-[96px] px-6 md:px-12 overflow-hidden selection:bg-[var(--color-verdant-300,#abffae)] selection:text-[var(--color-spruce-900,#032125)]">
      <div 
        className="absolute top-0 right-0 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,_rgba(67,114,120,0.08),_transparent_70%)] pointer-events-none transform translate-x-1/3 -translate-y-1/3" 
        aria-hidden="true"
      />

      <div className="mx-auto max-w-[1200px] relative z-10 flex flex-col gap-[64px] md:gap-[96px]">
        
        <header className="flex flex-col gap-[20px] max-w-2xl">
          <motion.h2 
            initial={{ opacity: 0, y: 16 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            viewport={{ once: true, margin: "-100px" }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as const }}
            className="text-[40px] md:text-[48px] leading-[1.13] font-[475] tracking-[0.004em] text-[var(--color-pure-white,#ffffff)] m-0"
          >
            One platform.<br />
            Built for how you <span className="text-[var(--color-verdant-300,#abffae)]">work.</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }} 
            whileInView={{ opacity: 1 }} 
            viewport={{ once: true }} 
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-[18px] leading-[1.38] font-[475] tracking-[0.011em] text-[var(--color-spruce-200,#a1c2c6)] m-0"
          >
            Every business has a unique pipeline. Rhinover adapts to yours.
          </motion.p>
        </header>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[24px]"
        >
          {industries.map((ind) => {
            const Icon = ind.icon;
            return (
              <motion.article
                key={ind.name}
                variants={itemVariants}
                tabIndex={0}
                className="group flex flex-col gap-[24px] bg-[var(--color-spruce-700,#0b363b)] border border-[var(--color-spruce-700,#0b363b)] hover:border-[var(--color-spruce-500,#437278)] p-[32px] rounded-[2px] transition-colors duration-300 outline-none focus-visible:ring-[4px] focus-visible:ring-[var(--color-spruce-500,#437278)]/40 cursor-default"
              >
                <div className="flex items-center gap-[12px]">
                  {/* Styled with Spruce 200 for icon outlines on dark surfaces and a thin 1.5 stroke */}
                  <Icon 
                    className="w-[24px] h-[24px] text-[var(--color-spruce-200,#a1c2c6)] shrink-0" 
                    strokeWidth={1.5} 
                    aria-hidden="true" 
                  />
                  <h3 className="text-[24px] leading-[1.13] font-[475] tracking-[0.008em] text-[var(--color-pure-white,#ffffff)] m-0">
                    {ind.name}
                  </h3>
                </div>
                
                <ul 
                  className="flex flex-wrap items-center gap-[8px] m-0 p-0 list-none" 
                  aria-label={`Pipeline steps for ${ind.name}`}
                >
                  {ind.flow.map((step, stepIdx) => (
                    <li key={step} className="flex items-center gap-[8px]">
                      <span className="px-[8px] py-[4px] bg-[var(--color-spruce-900,#032125)] text-[var(--color-spruce-200,#a1c2c6)] text-[14px] leading-[1.38] font-[475] tracking-[0.014em] rounded-[2px] border border-[var(--color-spruce-900,#032125)] group-hover:border-[var(--color-spruce-500,#437278)]/30 transition-colors duration-300">
                        {step}
                      </span>
                      
                      {stepIdx < ind.flow.length - 1 && (
                        <ChevronRight 
                          className="w-[14px] h-[14px] text-[var(--color-spruce-500,#437278)] shrink-0" 
                          strokeWidth={2}
                          aria-hidden="true" 
                        />
                      )}
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
