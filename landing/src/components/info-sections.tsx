"use client";

import React, { useState, useEffect } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { Button } from "./ui/button";
import { Check, CheckCircle2, ChevronRight, BarChart3, Clock, Bell, Zap, Mail, Hand, Smartphone, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { faqItems } from "@/lib/faqs";
import Link from "next/link";

const triggerAvatars = [
  { text: 'A', bg: 'bg-purple-500 text-white' },
  { text: 'W', bg: 'bg-green-200 text-green-800' },
  { text: 'C', bg: 'bg-pink-600 text-white' },
  { text: 'D', bg: 'bg-slate-600 text-white' },
  { text: 'E', bg: 'bg-rose-500 text-white' },
  { text: 'G', bg: 'bg-blue-200 text-blue-800' },
  { text: 'S', bg: 'bg-orange-200 text-orange-800' },
];

export const AutomationSection = () => {
  return (
    <section className="py-24 bg-[#fffcf6] overflow-hidden font-sans">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl md:text-[56px] leading-[1.05] font-medium tracking-tight text-[#032125] mb-6">
              Let your business run itself.
            </h2>
            <p className="text-[18px] leading-[1.6] text-[#354d51] mb-8 max-w-lg font-medium">
              Build powerful automations that trigger actions, update records, and notify your team exactly when they need to know.
            </p>
            <Button className="rounded-full bg-[#abffae] hover:bg-[#abffae]/90 text-[#032125] px-6 py-2 shadow-[0_0_0_4px_rgba(171,255,174,0)] hover:shadow-[0_0_0_4px_rgba(171,255,174,0.3)] transition-all font-medium">
              Start automating
            </Button>
          </div>
          
          <div className="relative w-full max-w-[540px] mx-auto">
            <div className="bg-[#ffffff] border border-[#ebebeb] rounded-[2px] shadow-none flex flex-col overflow-hidden">
              
              {/* Chat / Command Input */}
              <div className="border-b border-[#ebebeb] bg-[#fafafa] p-5 flex items-start gap-4">
                <div className="w-8 h-8 rounded-[9999px] bg-[#0b363b] flex items-center justify-center shrink-0 mt-1">
                  <span className="text-white text-[12px] font-bold">U</span>
                </div>
                <div>
                  <div className="text-[#354d51] text-[12px] font-bold tracking-widest uppercase mb-1.5">Text to Workflow</div>
                  <div className="text-[#032125] text-[16px] font-medium leading-[1.5]">
                    "Create a workflow that detects high-intent leads and routes them to the enterprise team."
                  </div>
                </div>
              </div>
              
              {/* AI Processing & Flow */}
              <div className="p-6 bg-[#ffffff]">
                <div className="flex items-center gap-3 mb-8">
                  <motion.div 
                    animate={{ rotate: 360 }} 
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    className="w-6 h-6 flex items-center justify-center shrink-0 text-[#abffae] bg-[#032125] rounded-[2px]"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                  </motion.div>
                  <span className="text-[#354d51] text-[13px] font-bold tracking-[0.05em] uppercase">Rhinover AI building workflow...</span>
                </div>

                {/* Abstract Flow Visual */}
                <div className="flex items-center w-full">
                  
                  {/* Node 1: Trigger */}
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} className="w-[72px] h-[72px] bg-[#fafafa] border border-[#ebebeb] rounded-[2px] flex flex-col items-center justify-center gap-2 z-10 shrink-0">
                    <Zap className="w-5 h-5 text-[#032125]" />
                    <span className="text-[9px] font-bold tracking-wider text-[#354d51]">NEW LEAD</span>
                  </motion.div>

                  <div className="flex-1 h-px bg-[#ebebeb] z-0"></div>

                  {/* Node 2: AI Agent */}
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="w-[88px] h-[88px] bg-[#0b363b] rounded-[2px] flex flex-col items-center justify-center gap-2 z-10 shadow-[0_0_0_4px_rgba(171,255,174,0.15)] relative shrink-0">
                    <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-[#abffae] rounded-[9999px] shadow-[0_0_10px_rgba(171,255,174,0.8)]"></div>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#abffae" strokeWidth="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                    <span className="text-[10px] font-bold tracking-wider text-[#ffffff]">INTENT</span>
                  </motion.div>

                  {/* Branching Line */}
                  <div className="w-[24px] flex items-center relative shrink-0">
                     <div className="w-full h-px bg-[#ebebeb]"></div>
                     <div className="absolute right-0 w-px h-[68px] bg-[#ebebeb] top-1/2 -translate-y-1/2"></div>
                  </div>
                  
                  {/* Node 3: Actions */}
                  <div className="flex flex-col gap-[24px] z-10">
                    <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="flex items-center gap-3 bg-[#ffffff] border border-[#ebebeb] rounded-[2px] p-2 pr-4 shadow-none min-w-[130px] relative">
                      <div className="absolute -left-[12px] w-[12px] h-px bg-[#ebebeb]"></div>
                      <div className="w-7 h-7 bg-[#e2f4ff] flex items-center justify-center rounded-[2px] shrink-0"><Bell className="w-4 h-4 text-[#123a88]" /></div>
                      <span className="text-[12px] font-bold text-[#032125] truncate">Sales Alert</span>
                    </motion.div>
                    
                    <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="flex items-center gap-3 bg-[#ffffff] border border-[#ebebeb] rounded-[2px] p-2 pr-4 shadow-none min-w-[130px] relative">
                      <div className="absolute -left-[12px] w-[12px] h-px bg-[#ebebeb]"></div>
                      <div className="w-7 h-7 bg-[#fdf0e9] flex items-center justify-center rounded-[2px] shrink-0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#863d1c" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>
                      <span className="text-[12px] font-bold text-[#032125] truncate">CRM Update</span>
                    </motion.div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const aiMessages = [
  'Received: "Build a lead qualification workflow with AI scoring..."',
  "Chunking requirements â†’ 847 tokens â†’ generating schema",
  "Semantic search: found 3 similar CRM modules in repository",
  "Compiling UI blocks and injecting into Rhinover core (1,204 tokens)",
  "Agent inference: 3 module tools dispatched in parallel",
  "Tool: create_data_model â†’ 'Lead_Scoring' table deployed",
  "Tool: map_integration â†’ Salesforce & Stripe synced",
  "Tool: deploy_workflow â†’ automation 'Lead_Route' active",
  "Workflow complete. Custom CRM module ready in 842ms.",
  "Idle. Listening for next trigger event...",
];

function AnimatedDot({ path, duration, delay, size, opacity }: { path: string; duration: number; delay: number; size: number; opacity: number }) {
  return (
    <circle r={size} fill="#0052FF" opacity={opacity}>
      <animateMotion dur={`${duration}s`} repeatCount="indefinite" begin={`${delay}s`} path={path} />
    </circle>
  );
}

function PulsingDot({ cx, cy, color, duration, delay = 0 }: { cx: number; cy: number; color: string; duration: number; delay?: number }) {
  return (
    <motion.circle cx={cx} cy={cy} r={2.8} fill={color} animate={{ opacity: [0.15, 1, 0.15] }} transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }} />
  );
}

function StatusIndicator({ cx, cy, color, pulsing = false, duration = 1.9, delay = 0 }: { cx: number; cy: number; color: string; pulsing?: boolean; duration?: number; delay?: number }) {
  if (pulsing) {
    return (
      <motion.circle cx={cx} cy={cy} r={3} fill={color} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }} />
    );
  }
  return <circle cx={cx} cy={cy} r={3} fill={color} opacity={0.95} />
}

export const AnalyticsSection = () => {
  const [messageIndex, setMessageIndex] = useState(0);
  const [workflows, setWorkflows] = useState(1247);

  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % aiMessages.length);
    }, 2700);

    const workflowInterval = setInterval(() => {
      setWorkflows((prev) => prev + 1);
    }, 7200);

    return () => {
      clearInterval(messageInterval);
      clearInterval(workflowInterval);
    };
  }, []);

  const paths = {
    p1: "M116,88 L158,88",
    p2: "M268,88 L306,88",
    p3: "M411,88 C425,88 435,50 448,50",
    p4: "M411,88 L448,88",
    p5: "M411,88 C425,88 435,126 448,126",
  };

  return (
    <section className="py-24 bg-[#fffcf6] overflow-hidden font-sans">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          <div className="flex flex-col items-start text-left">
            <h2 className="text-4xl md:text-[56px] leading-[1.05] font-medium tracking-tight mb-6 text-[#032125]">
              Generate complex CRM workflows with <span className="text-[#123a88]">AI</span>.
            </h2>
            <p className="text-[#354d51] text-[18px] leading-[1.6] mb-8 max-w-lg">
              Define your teams, pipeline, processes and data, and let our agents build the integrations and schemas automatically.
            </p>
            <div className="flex items-center gap-4">
              <Button className="rounded-full bg-[#abffae] hover:bg-[#abffae]/90 text-[#032125] px-6 py-2 shadow-[0_0_0_4px_rgba(171,255,174,0)] hover:shadow-[0_0_0_4px_rgba(171,255,174,0.3)] transition-all font-medium">
                Get started
              </Button>
              <Button variant="outline" className="rounded-full border-[#0b363b] text-[#032125] px-6 py-2 hover:shadow-[0_0_0_4px_rgba(255,255,255,1)] hover:bg-[#fafafa] font-medium">
                Book a demo
              </Button>
            </div>
          </div>

          <div className="bg-[#ffffff] border border-[#ebebeb] rounded-[2px] overflow-hidden w-full lg:w-[620px] max-w-full shadow-none">
          {/* Header */}
          <div className="px-[18px] py-[11px] border-b border-[#ebebeb] flex items-center justify-between bg-[#fafafa]">
            <div className="flex items-center gap-[7px]">
              <motion.span
                className="w-[6px] h-[6px] rounded-[9999px] bg-[#abffae] inline-block shadow-[0_0_0_2px_rgba(171,255,174,0.3)]"
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
              <span className="text-[10px] text-[#354d51] tracking-[0.1em] font-mono font-bold uppercase">
                RHINOVER AI Â· LIVE
              </span>
            </div>
            <span className="text-[10px] text-[#354d51] font-mono font-medium">
              3 agents Â· 0 errors
            </span>
          </div>

          {/* SVG Pipeline Visualization */}
          <svg width="100%" viewBox="0 0 580 172" className="block bg-[#ffffff]">
            <defs>
              <marker id="ma-spruce" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M2 1.5L7.5 5L2 8.5" fill="none" stroke="#a1c2c6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </marker>
            </defs>

            {/* Connection Paths */}
            <path d={paths.p1} fill="none" stroke="#a1c2c6" strokeWidth="1.5" strokeDasharray="3 5" markerEnd="url(#ma-spruce)" />
            <path d={paths.p2} fill="none" stroke="#a1c2c6" strokeWidth="1.5" strokeDasharray="3 5" markerEnd="url(#ma-spruce)" />
            <path d={paths.p3} fill="none" stroke="#a1c2c6" strokeWidth="1.5" strokeDasharray="3 5" opacity="0.6" />
            <path d={paths.p4} fill="none" stroke="#a1c2c6" strokeWidth="1.5" strokeDasharray="3 5" opacity="0.6" />
            <path d={paths.p5} fill="none" stroke="#a1c2c6" strokeWidth="1.5" strokeDasharray="3 5" opacity="0.6" />

            {/* Animated dots along paths */}
            <AnimatedDot path={paths.p1} duration={1.05} delay={0} size={2.5} opacity={1} />
            <AnimatedDot path={paths.p1} duration={1.05} delay={0.35} size={1.8} opacity={0.65} />
            <AnimatedDot path={paths.p1} duration={1.05} delay={0.7} size={1.3} opacity={0.35} />

            <AnimatedDot path={paths.p2} duration={0.88} delay={0.18} size={2.5} opacity={1} />
            <AnimatedDot path={paths.p2} duration={0.88} delay={0.62} size={1.8} opacity={0.65} />

            <AnimatedDot path={paths.p3} duration={1.3} delay={0.08} size={2.2} opacity={0.9} />
            <AnimatedDot path={paths.p3} duration={1.3} delay={0.65} size={1.5} opacity={0.55} />

            <AnimatedDot path={paths.p4} duration={1.15} delay={0.28} size={2.2} opacity={0.9} />
            <AnimatedDot path={paths.p4} duration={1.15} delay={0.85} size={1.5} opacity={0.55} />

            <AnimatedDot path={paths.p5} duration={1.4} delay={0.45} size={2.2} opacity={0.9} />
            <AnimatedDot path={paths.p5} duration={1.4} delay={1.0} size={1.5} opacity={0.55} />

            {/* Trigger Node */}
            <rect x="16" y="66" width="100" height="44" rx="2" fill="#fafafa" stroke="#ebebeb" strokeWidth="1" />
            <text x="66" y="83" textAnchor="middle" fontSize="9.5" fill="#354d51" letterSpacing=".07em">TRIGGER</text>
            <text x="66" y="100" textAnchor="middle" fontSize="12" fill="#032125" fontWeight="500">User Query</text>
            <text x="66" y="122" textAnchor="middle" fontSize="8.5" fill="#a1c2c6" fontFamily="monospace">node-01</text>

            {/* Schema Store Node */}
            <rect x="158" y="66" width="110" height="44" rx="2" fill="#fafafa" stroke="#ebebeb" strokeWidth="1" />
            <text x="213" y="83" textAnchor="middle" fontSize="9.5" fill="#354d51" letterSpacing=".07em">SCHEMA DB</text>
            <text x="213" y="100" textAnchor="middle" fontSize="12" fill="#032125" fontWeight="500">Semantic Search</text>
            <text x="213" y="122" textAnchor="middle" fontSize="8.5" fill="#a1c2c6" fontFamily="monospace">vector-store</text>

            {/* LLM Agent Node - Dark Section Card Style */}
            <rect x="306" y="53" width="105" height="70" rx="2" fill="#0b363b" stroke="#0b363b" strokeWidth="1.5" />
            <rect x="318" y="53.5" width="80" height="1" rx="0.5" fill="#437278" />
            <text x="358" y="78" textAnchor="middle" fontSize="9.5" fill="#a1c2c6" letterSpacing=".07em" fontWeight="600">RHINOVER AI</text>
            <text x="358" y="97" textAnchor="middle" fontSize="13" fill="#ffffff" fontWeight="500">Processing</text>
            <PulsingDot cx={346} cy={113} color="#abffae" duration={1.2} delay={0} />
            <PulsingDot cx={358} cy={113} color="#abffae" duration={1.2} delay={0.4} />
            <PulsingDot cx={370} cy={113} color="#abffae" duration={1.2} delay={0.8} />
            <text x="358" y="139" textAnchor="middle" fontSize="8.5" fill="#a1c2c6" fontFamily="monospace">claude-3-sonnet</text>

            {/* Output Nodes */}
            <rect x="448" y="35" width="116" height="30" rx="2" fill="#fafafa" stroke="#ebebeb" strokeWidth="1" />
            <text x="490" y="54" textAnchor="middle" fontSize="11" fill="#032125" fontWeight="400">Deploy Schema</text>
            <StatusIndicator cx={550} cy={43} color="#abffae" />

            <rect x="448" y="73" width="116" height="30" rx="2" fill="#fafafa" stroke="#ebebeb" strokeWidth="1" />
            <text x="490" y="92" textAnchor="middle" fontSize="11" fill="#032125" fontWeight="400">Integrations</text>
            <StatusIndicator cx={550} cy={81} color="#437278" pulsing duration={1.9} />

            <rect x="448" y="111" width="116" height="30" rx="2" fill="#fafafa" stroke="#ebebeb" strokeWidth="1" />
            <text x="490" y="130" textAnchor="middle" fontSize="11" fill="#032125" fontWeight="400">Build UI</text>
            <StatusIndicator cx={550} cy={119} color="#437278" pulsing duration={2.2} delay={0.35} />
          </svg>

          {/* Message Display */}
          <div className="border-t border-[#ebebeb] px-[18px] py-[9px] h-[52px] bg-[#fafafa]">
            <div className="flex gap-2 items-start h-full">
              <span className="text-[#0a6de6] font-mono text-[13px] leading-[1.5] shrink-0">â€º</span>
              <div className="relative flex-1 overflow-hidden h-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={messageIndex}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.25 }}
                    className="font-mono text-[11px] text-[#354d51] leading-[1.55] absolute inset-0"
                  >
                    {aiMessages[messageIndex]}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Stats Footer */}
          <div className="border-t border-[#ebebeb] bg-[#ffffff] px-[18px] py-[10px] flex gap-[22px] items-center">
            <div>
              <div className="text-[9px] text-[#354d51] tracking-[0.09em] mb-[3px] font-bold">WORKFLOWS</div>
              <motion.div key={workflows} initial={{ scale: 1.05 }} animate={{ scale: 1 }} className="text-[16px] text-[#032125] font-mono font-medium">{workflows.toLocaleString()}</motion.div>
            </div>
            <div>
              <div className="text-[9px] text-[#354d51] tracking-[0.09em] mb-[3px] font-bold">TOKENS</div>
              <div className="text-[16px] text-[#032125] font-mono font-medium">4.2M</div>
            </div>
            <div>
              <div className="text-[9px] text-[#354d51] tracking-[0.09em] mb-[3px] font-bold">AVG LATENCY</div>
              <div className="text-[16px] text-[#032125] font-mono font-medium">342ms</div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-[9px] text-[#354d51] tracking-[0.09em] mb-[3px] font-bold">STACK</div>
              <div className="text-[10px] text-[#0a6de6] font-mono font-medium">Claude Â· Pinecone</div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-[#fffcf6] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[.15em] text-[#6f8974]">A straightforward start</p>
          <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.03em] text-[#032125] sm:text-5xl">Start simple. Get specific when you’re ready.</h2>
          <p className="mt-4 text-base leading-7 text-[#63736a]">Choose a ready-to-use CRM, or tell us where your current process needs a better fit.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["01", "Show us how work moves", "Walk us through how a lead arrives, who follows up, and what happens next."],
            ["02", "Choose what to improve", "Together, identify the handoffs, information, and tasks that matter most to your team."],
            ["03", "Make a plan that fits", "Start with the free CRM or review a clear scope for a custom Rhinover setup."],
          ].map(([number, title, description]) => <article key={number} className="border-t border-[#cbd8cb] pt-5"><span className="text-xs font-semibold tracking-[.12em] text-[#6e8a73]">{number}</span><h3 className="mt-4 text-lg font-medium text-[#163e39]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#63736a]">{description}</p></article>)}
        </div>
      </div>
    </section>
  );
};

export const WorkflowBenefitsSection = () => {
  return (
    <section className="py-32 bg-[#fafafa] border-y border-[#ebebeb]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-24">
          <p className="text-[#354d51] font-medium tracking-wider uppercase text-sm mb-4">Built around real work</p>
          <h2 className="text-4xl md:text-[56px] leading-[1.05] font-medium tracking-tight text-[#032125]">
            Start with the work that matters.
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["01", "Bring your leads together", "Replace scattered spreadsheets and inbox searches with one clear view of every opportunity."],
            ["02", "Keep the next step visible", "Give your team a shared place to track ownership, progress, and follow-ups."],
            ["03", "Shape the system as you grow", "Start with the essentials and identify where a custom workflow will make the biggest difference."],
          ].map(([number, title, description]) => <article key={number} className="border border-[#e6ebe5] bg-white p-6 sm:p-8"><span className="text-xs font-semibold tracking-[.12em] text-[#6e8a73]">{number}</span><h3 className="mt-5 text-xl font-medium text-[#163e39]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#63736a]">{description}</p></article>)}
        </div>
      </div>
    </section>
  );
};

export const PricingSection = () => {
  return (
    <section className="scroll-mt-24 bg-[#f7f9f5] px-5 py-20 sm:px-8 sm:py-24 lg:px-12" id="pricing">
      <div className="mx-auto max-w-[1100px]">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[.15em] text-[#6f8974]">Getting started</p>
          <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.03em] text-[#032125] sm:text-5xl">Choose the right way in.</h2>
          <p className="mt-4 text-base leading-7 text-[#63736a]">Try the ready-to-use CRM at no cost, or talk with us about a system shaped around your business.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="flex flex-col border border-[#e2e9e1] bg-white p-7 sm:p-9">
            <span className="text-xs font-semibold uppercase tracking-[.13em] text-[#6f8974]">Self-serve</span><h3 className="mt-4 text-2xl font-medium text-[#163e39]">Start free</h3>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#63736a]">Get your leads and daily sales work organized in Rhinover. Explore the product at your own pace.</p>
            <ul className="mt-6 space-y-3 text-sm text-[#42584a]">{["A ready-to-use CRM workspace", "Keep leads, contacts, and deals together", "Start with the essentials"].map(item => <li key={item} className="flex items-center gap-2"><Check size={15} className="text-[#5a8b62]"/>{item}</li>)}</ul>
            <Link href="/login" className="mt-8 inline-flex h-11 items-center justify-center gap-2 self-start rounded-full border border-[#b9c9bc] px-5 text-sm font-medium text-[#173e38] transition hover:bg-[#f5f8f3]">Explore the free CRM <ArrowRight size={15}/></Link>
          </article>
          <article className="flex flex-col border border-[#17443e] bg-[#032125] p-7 text-white sm:p-9">
            <span className="text-xs font-semibold uppercase tracking-[.13em] text-[#abffae]">For a specific process</span><h3 className="mt-4 text-2xl font-medium">Build around your workflow</h3>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#b5c9c4]">Map how your team handles leads, handoffs, and follow-ups. We’ll help scope a Rhinover setup that fits.</p>
            <ul className="mt-6 space-y-3 text-sm text-[#e0ebe5]">{["A conversation about your current process", "A clear recommendation for your needs", "Custom implementation scoped with you"].map(item => <li key={item} className="flex items-center gap-2"><Check size={15} className="text-[#abffae]"/>{item}</li>)}</ul>
            <Link href="/onboarding" className="mt-8 inline-flex h-11 items-center justify-center gap-2 self-start rounded-full bg-[#abffae] px-5 text-sm font-semibold text-[#032125] transition hover:bg-[#95ed99]">Talk about a custom CRM <ArrowRight size={15}/></Link>
          </article>
        </div>
      </div>
    </section>
  )
}

export const FAQSection = () => {
  return (
    <section id="faqs" className="scroll-mt-20 border-t border-[#e3e7de] bg-[#fbfaf5] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto grid max-w-[1220px] gap-8 lg:grid-cols-[.7fr_1.3fr] lg:gap-16">
        <div><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#71886e] sm:text-[11px]">Good questions</p><h2 className="mt-4 max-w-[400px] text-[clamp(2rem,4.6vw,3.5rem)] font-medium leading-[1.03] tracking-[-.05em] text-[#12342b]">Before you move forward.</h2><p className="mt-4 max-w-[350px] text-[12px] leading-5 text-[#748073] sm:text-[13px] sm:leading-6">A few answers about starting with Rhinover and planning a custom setup.</p></div>
        
        <Accordion className="w-full">
          {faqItems.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-[#dfe5da]">
              <AccordionTrigger className="py-5 text-left text-[14px] font-medium text-[#1b3b30] hover:no-underline hover:text-[#a45a3c] sm:py-6 sm:text-base">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-[12px] leading-6 text-[#69776a] sm:pb-6 sm:text-[13px]">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export const TwoWaysSection = () => {
  return (
    <section id="solutions" className="scroll-mt-20 bg-[#f5f2e9] px-5 py-20 font-sans sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[1220px]">
        <div className="mb-9 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#71886e] sm:text-[11px]">Start where you are</p><h2 className="mt-3 max-w-[630px] text-[clamp(2rem,4.8vw,3.5rem)] font-medium leading-[1.03] tracking-[-.05em] text-[#12342b]">Start simple. Make it yours as you grow.</h2></div>
          <p className="max-w-[350px] text-[12px] leading-5 text-[#748073] sm:text-[13px] sm:leading-6">Start organizing your sales work today. Bring us in when your process calls for something more specific.</p>
        </div>
        <div className="grid gap-3 min-[620px]:grid-cols-2 sm:gap-4">
          <article className="flex min-w-0 flex-col rounded-sm border border-[#e1e3d9] bg-[#fbfaf5] p-5 sm:p-7 lg:p-9">
            <div className="flex items-center justify-between gap-2"><span className="rounded-full bg-[#eaf0e3] px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[.12em] text-[#63765b] sm:text-[9px]">Self-serve</span><span className="text-[9px] font-medium uppercase tracking-[.12em] text-[#9aa292]">01 / Start</span></div>
            <h3 className="mt-6 text-[22px] font-medium tracking-[-.035em] text-[#15372c] sm:mt-8 sm:text-[28px]">Get your deals in order.</h3>
            <p className="mt-3 max-w-[440px] text-[12px] leading-5 text-[#69776a] sm:text-[13px] sm:leading-6">Use Rhinover’s ready-to-go CRM to bring leads, deals and follow-ups into one shared view.</p>
            <ul className="mt-5 space-y-2.5 text-[10px] text-[#526651] sm:mt-6 sm:text-[11px]">{["One place for open deals and next steps","Stage, value, close date and priority","Start free, at your own pace"].map((item)=><li key={item} className="flex items-start gap-2"><span className="mt-0.5 grid size-3.5 shrink-0 place-items-center rounded-full bg-[#e5eddf] text-[#5d7b5b]"><Check size={9}/></span>{item}</li>)}</ul>
            <Link href="/register" className="group mt-7 inline-flex h-10 items-center justify-center gap-2 self-start rounded-full border border-[#bfcbbb] px-4 text-[10px] font-semibold text-[#315540] transition hover:bg-white sm:mt-8 sm:h-11 sm:px-5 sm:text-[11px]">Start with the free CRM <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5"/></Link>
          </article>
          <article className="relative flex min-w-0 flex-col overflow-hidden rounded-sm border border-[#123d34] bg-[#0b332d] p-5 text-[#f8f5e8] sm:p-7 lg:p-9">
            <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 size-44 rounded-full border border-white/[.08] sm:size-56"/><div aria-hidden="true" className="pointer-events-none absolute -right-1 -top-5 size-32 rounded-full border border-white/[.07] sm:size-40"/>
            <div className="relative flex items-center justify-between gap-2"><span className="rounded-full bg-[#d5dfbd]/15 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[.12em] text-[#d4ddbd] sm:text-[9px]">Built around your process</span><span className="text-[9px] font-medium uppercase tracking-[.12em] text-white/40">02 / Shape</span></div>
            <h3 className="relative mt-6 text-[22px] font-medium tracking-[-.035em] sm:mt-8 sm:text-[28px]">Make the system fit.</h3>
            <p className="relative mt-3 max-w-[440px] text-[12px] leading-5 text-[#c1cfc0] sm:text-[13px] sm:leading-6">Map your actual pipeline, handoffs and customer details. Then scope the Rhinover setup your team needs.</p>
            <ul className="relative mt-5 space-y-2.5 text-[10px] text-[#e0e6d8] sm:mt-6 sm:text-[11px]">{["Begin with your team’s current workflow","Prioritize the steps that slow deals down","Agree on a practical custom scope"].map((item)=><li key={item} className="flex items-start gap-2"><span className="mt-0.5 grid size-3.5 shrink-0 place-items-center rounded-full bg-white/10 text-[#d6e4c1]"><Check size={9}/></span>{item}</li>)}</ul>
            <Link href="/onboarding" className="group relative mt-7 inline-flex h-10 items-center justify-center gap-2 self-start rounded-full bg-[#dbe9b7] px-4 text-[10px] font-semibold text-[#193a30] transition hover:bg-[#ebf4d4] sm:mt-8 sm:h-11 sm:px-5 sm:text-[11px]">Explore a custom build <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5"/></Link>
          </article>
        </div>
      </div>
    </section>
  );
};
