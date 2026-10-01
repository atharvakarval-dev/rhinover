"use client";

import React, { useState, useEffect } from "react";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Bell, Zap, ArrowRight, Settings } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/landing/ui/accordion";
import { Button } from "@/components/landing/ui/button";
import {
  PricingCard,
  type PricingTier,
} from "@/components/landing/ui/pricing-card";
import { Tab } from "@/components/landing/ui/pricing-tab";
import { Timeline, type TimelineItem } from "@/components/landing/ui/timeline";

const triggerAvatars = [
  { text: "A", bg: "bg-purple-500 text-white" },
  { text: "W", bg: "bg-green-200 text-green-800" },
  { text: "C", bg: "bg-pink-600 text-white" },
  { text: "D", bg: "bg-slate-600 text-white" },
  { text: "E", bg: "bg-rose-500 text-white" },
  { text: "G", bg: "bg-blue-200 text-blue-800" },
  { text: "S", bg: "bg-orange-200 text-orange-800" },
];

export const AutomationSection = () => {
  return (
    <section className="py-24 bg-[#fffcf6] overflow-hidden font-sans">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl md:text-[56px] leading-[1.05] font-medium tracking-tight text-[#032125] mb-6">
              Automate the work that slows your team down.
            </h2>
            <p className="text-[18px] leading-[1.6] text-[#354d51] mb-8 max-w-lg font-medium">
              Build workflows that trigger actions, update records, assign work
              and notify your team at exactly the right moment.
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
                  <div className="text-[#354d51] text-[12px] font-bold tracking-widest uppercase mb-1.5">
                    Text to Workflow
                  </div>
                  <div className="text-[#032125] text-[16px] font-medium leading-[1.5]">
                    &quot;Create a workflow that detects high-intent leads and
                    routes them to the enterprise team.&quot;
                  </div>
                </div>
              </div>

              {/* AI Processing & Flow */}
              <div className="p-6 bg-[#ffffff]">
                <div className="flex items-center gap-3 mb-8">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-6 h-6 flex items-center justify-center shrink-0 text-[#abffae] bg-[#032125] rounded-[2px]"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                    </svg>
                  </motion.div>
                  <span className="text-[#354d51] text-[13px] font-bold tracking-[0.05em] uppercase">
                    Rhinover AI building workflow...
                  </span>
                </div>

                {/* Abstract Flow Visual */}
                <div className="flex items-center w-full">
                  {/* Node 1: Trigger */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    className="w-[72px] h-[72px] bg-[#fafafa] border border-[#ebebeb] rounded-[2px] flex flex-col items-center justify-center gap-2 z-10 shrink-0"
                  >
                    <Zap className="w-5 h-5 text-[#032125]" />
                    <span className="text-[9px] font-bold tracking-wider text-[#354d51]">
                      NEW LEAD
                    </span>
                  </motion.div>

                  <div className="flex-1 h-px bg-[#ebebeb] z-0" />

                  {/* Node 2: AI Agent */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="w-[88px] h-[88px] bg-[#0b363b] rounded-[2px] flex flex-col items-center justify-center gap-2 z-10 shadow-[0_0_0_4px_rgba(171,255,174,0.15)] relative shrink-0"
                  >
                    <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-[#abffae] rounded-[9999px] shadow-[0_0_10px_rgba(171,255,174,0.8)]" />
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#abffae"
                      strokeWidth="2"
                    >
                      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                    </svg>
                    <span className="text-[10px] font-bold tracking-wider text-[#ffffff]">
                      INTENT
                    </span>
                  </motion.div>

                  {/* Branching Line */}
                  <div className="w-[24px] flex items-center relative shrink-0">
                    <div className="w-full h-px bg-[#ebebeb]" />
                    <div className="absolute right-0 w-px h-[68px] bg-[#ebebeb] top-1/2 -translate-y-1/2" />
                  </div>

                  {/* Node 3: Actions */}
                  <div className="flex flex-col gap-[24px] z-10">
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                      className="flex items-center gap-3 bg-[#ffffff] border border-[#ebebeb] rounded-[2px] p-2 pr-4 shadow-none min-w-[130px] relative"
                    >
                      <div className="absolute -left-[12px] w-[12px] h-px bg-[#ebebeb]" />
                      <div className="w-7 h-7 bg-[#e2f4ff] flex items-center justify-center rounded-[2px] shrink-0">
                        <Bell className="w-4 h-4 text-[#123a88]" />
                      </div>
                      <span className="text-[12px] font-bold text-[#032125] truncate">
                        Sales Alert
                      </span>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 }}
                      className="flex items-center gap-3 bg-[#ffffff] border border-[#ebebeb] rounded-[2px] p-2 pr-4 shadow-none min-w-[130px] relative"
                    >
                      <div className="absolute -left-[12px] w-[12px] h-px bg-[#ebebeb]" />
                      <div className="w-7 h-7 bg-[#fdf0e9] flex items-center justify-center rounded-[2px] shrink-0">
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#863d1c"
                          strokeWidth="2"
                        >
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                      </div>
                      <span className="text-[12px] font-bold text-[#032125] truncate">
                        CRM Update
                      </span>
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
  "Chunking requirements → 847 tokens → generating schema",
  "Semantic search: found 3 similar CRM modules in repository",
  "Compiling UI blocks and injecting into Rhinover core (1,204 tokens)",
  "Agent inference: 3 module tools dispatched in parallel",
  "Tool: create_data_model → 'Lead_Scoring' table deployed",
  "Tool: map_integration → Salesforce & Stripe synced",
  "Tool: deploy_workflow → automation 'Lead_Route' active",
  "Workflow complete. Custom CRM module ready in 842ms.",
  "Idle. Listening for next trigger event...",
];

function AnimatedDot({
  path,
  duration,
  delay,
  size,
  opacity,
}: {
  path: string;
  duration: number;
  delay: number;
  size: number;
  opacity: number;
}) {
  return (
    <circle r={size} fill="#0052FF" opacity={opacity}>
      <animateMotion
        dur={`${duration}s`}
        repeatCount="indefinite"
        begin={`${delay}s`}
        path={path}
      />
    </circle>
  );
}

function PulsingDot({
  cx,
  cy,
  color,
  duration,
  delay = 0,
}: {
  cx: number;
  cy: number;
  color: string;
  duration: number;
  delay?: number;
}) {
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={2.8}
      fill={color}
      animate={{ opacity: [0.15, 1, 0.15] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function StatusIndicator({
  cx,
  cy,
  color,
  pulsing = false,
  duration = 1.9,
  delay = 0,
}: {
  cx: number;
  cy: number;
  color: string;
  pulsing?: boolean;
  duration?: number;
  delay?: number;
}) {
  if (pulsing) {
    return (
      <motion.circle
        cx={cx}
        cy={cy}
        r={3}
        fill={color}
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
      />
    );
  }
  return <circle cx={cx} cy={cy} r={3} fill={color} opacity={0.95} />;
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
              Turn your business process into a{" "}
              <span className="text-[#123a88]">workflow</span>.
            </h2>
            <p className="text-[#354d51] text-[18px] leading-[1.6] mb-8 max-w-lg">
              Describe what you want Rhinover to do in plain language. Rhinover
              turns the instruction into a structured workflow you can review,
              edit and activate.
            </p>
            <div className="flex items-center gap-4">
              <Button className="rounded-full bg-[#abffae] hover:bg-[#abffae]/90 text-[#032125] px-6 py-2 shadow-[0_0_0_4px_rgba(171,255,174,0)] hover:shadow-[0_0_0_4px_rgba(171,255,174,0.3)] transition-all font-medium">
                Get started
              </Button>
              <Button
                variant="outline"
                className="rounded-full border-[#0b363b] text-[#032125] px-6 py-2 hover:shadow-[0_0_0_4px_rgba(255,255,255,1)] hover:bg-[#fafafa] font-medium"
              >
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
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <span className="text-[10px] text-[#354d51] tracking-[0.1em] font-mono font-bold uppercase">
                  RHINOVER AI · LIVE
                </span>
              </div>
              <span className="text-[10px] text-[#354d51] font-mono font-medium">
                3 agents · 0 errors
              </span>
            </div>

            {/* SVG Pipeline Visualization */}
            <svg
              width="100%"
              viewBox="0 0 580 172"
              className="block bg-[#ffffff]"
            >
              <defs>
                <marker
                  id="ma-spruce"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto"
                >
                  <path
                    d="M2 1.5L7.5 5L2 8.5"
                    fill="none"
                    stroke="#a1c2c6"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </marker>
              </defs>

              {/* Connection Paths */}
              <path
                d={paths.p1}
                fill="none"
                stroke="#a1c2c6"
                strokeWidth="1.5"
                strokeDasharray="3 5"
                markerEnd="url(#ma-spruce)"
              />
              <path
                d={paths.p2}
                fill="none"
                stroke="#a1c2c6"
                strokeWidth="1.5"
                strokeDasharray="3 5"
                markerEnd="url(#ma-spruce)"
              />
              <path
                d={paths.p3}
                fill="none"
                stroke="#a1c2c6"
                strokeWidth="1.5"
                strokeDasharray="3 5"
                opacity="0.6"
              />
              <path
                d={paths.p4}
                fill="none"
                stroke="#a1c2c6"
                strokeWidth="1.5"
                strokeDasharray="3 5"
                opacity="0.6"
              />
              <path
                d={paths.p5}
                fill="none"
                stroke="#a1c2c6"
                strokeWidth="1.5"
                strokeDasharray="3 5"
                opacity="0.6"
              />

              {/* Animated dots along paths */}
              <AnimatedDot
                path={paths.p1}
                duration={1.05}
                delay={0}
                size={2.5}
                opacity={1}
              />
              <AnimatedDot
                path={paths.p1}
                duration={1.05}
                delay={0.35}
                size={1.8}
                opacity={0.65}
              />
              <AnimatedDot
                path={paths.p1}
                duration={1.05}
                delay={0.7}
                size={1.3}
                opacity={0.35}
              />

              <AnimatedDot
                path={paths.p2}
                duration={0.88}
                delay={0.18}
                size={2.5}
                opacity={1}
              />
              <AnimatedDot
                path={paths.p2}
                duration={0.88}
                delay={0.62}
                size={1.8}
                opacity={0.65}
              />

              <AnimatedDot
                path={paths.p3}
                duration={1.3}
                delay={0.08}
                size={2.2}
                opacity={0.9}
              />
              <AnimatedDot
                path={paths.p3}
                duration={1.3}
                delay={0.65}
                size={1.5}
                opacity={0.55}
              />

              <AnimatedDot
                path={paths.p4}
                duration={1.15}
                delay={0.28}
                size={2.2}
                opacity={0.9}
              />
              <AnimatedDot
                path={paths.p4}
                duration={1.15}
                delay={0.85}
                size={1.5}
                opacity={0.55}
              />

              <AnimatedDot
                path={paths.p5}
                duration={1.4}
                delay={0.45}
                size={2.2}
                opacity={0.9}
              />
              <AnimatedDot
                path={paths.p5}
                duration={1.4}
                delay={1.0}
                size={1.5}
                opacity={0.55}
              />

              {/* Trigger Node */}
              <rect
                x="16"
                y="66"
                width="100"
                height="44"
                rx="2"
                fill="#fafafa"
                stroke="#ebebeb"
                strokeWidth="1"
              />
              <text
                x="66"
                y="83"
                textAnchor="middle"
                fontSize="9.5"
                fill="#354d51"
                letterSpacing=".07em"
              >
                TRIGGER
              </text>
              <text
                x="66"
                y="100"
                textAnchor="middle"
                fontSize="12"
                fill="#032125"
                fontWeight="500"
              >
                User Query
              </text>
              <text
                x="66"
                y="122"
                textAnchor="middle"
                fontSize="8.5"
                fill="#a1c2c6"
                fontFamily="monospace"
              >
                node-01
              </text>

              {/* Schema Store Node */}
              <rect
                x="158"
                y="66"
                width="110"
                height="44"
                rx="2"
                fill="#fafafa"
                stroke="#ebebeb"
                strokeWidth="1"
              />
              <text
                x="213"
                y="83"
                textAnchor="middle"
                fontSize="9.5"
                fill="#354d51"
                letterSpacing=".07em"
              >
                SCHEMA DB
              </text>
              <text
                x="213"
                y="100"
                textAnchor="middle"
                fontSize="12"
                fill="#032125"
                fontWeight="500"
              >
                Semantic Search
              </text>
              <text
                x="213"
                y="122"
                textAnchor="middle"
                fontSize="8.5"
                fill="#a1c2c6"
                fontFamily="monospace"
              >
                vector-store
              </text>

              {/* LLM Agent Node - Dark Section Card Style */}
              <rect
                x="306"
                y="53"
                width="105"
                height="70"
                rx="2"
                fill="#0b363b"
                stroke="#0b363b"
                strokeWidth="1.5"
              />
              <rect
                x="318"
                y="53.5"
                width="80"
                height="1"
                rx="0.5"
                fill="#437278"
              />
              <text
                x="358"
                y="78"
                textAnchor="middle"
                fontSize="9.5"
                fill="#a1c2c6"
                letterSpacing=".07em"
                fontWeight="600"
              >
                RHINOVER AI
              </text>
              <text
                x="358"
                y="97"
                textAnchor="middle"
                fontSize="13"
                fill="#ffffff"
                fontWeight="500"
              >
                Processing
              </text>
              <PulsingDot
                cx={346}
                cy={113}
                color="#abffae"
                duration={1.2}
                delay={0}
              />
              <PulsingDot
                cx={358}
                cy={113}
                color="#abffae"
                duration={1.2}
                delay={0.4}
              />
              <PulsingDot
                cx={370}
                cy={113}
                color="#abffae"
                duration={1.2}
                delay={0.8}
              />
              <text
                x="358"
                y="139"
                textAnchor="middle"
                fontSize="8.5"
                fill="#a1c2c6"
                fontFamily="monospace"
              >
                claude-3-sonnet
              </text>

              {/* Output Nodes */}
              <rect
                x="448"
                y="35"
                width="116"
                height="30"
                rx="2"
                fill="#fafafa"
                stroke="#ebebeb"
                strokeWidth="1"
              />
              <text
                x="490"
                y="54"
                textAnchor="middle"
                fontSize="11"
                fill="#032125"
                fontWeight="400"
              >
                Deploy Schema
              </text>
              <StatusIndicator cx={550} cy={43} color="#abffae" />

              <rect
                x="448"
                y="73"
                width="116"
                height="30"
                rx="2"
                fill="#fafafa"
                stroke="#ebebeb"
                strokeWidth="1"
              />
              <text
                x="490"
                y="92"
                textAnchor="middle"
                fontSize="11"
                fill="#032125"
                fontWeight="400"
              >
                Integrations
              </text>
              <StatusIndicator
                cx={550}
                cy={81}
                color="#437278"
                pulsing
                duration={1.9}
              />

              <rect
                x="448"
                y="111"
                width="116"
                height="30"
                rx="2"
                fill="#fafafa"
                stroke="#ebebeb"
                strokeWidth="1"
              />
              <text
                x="490"
                y="130"
                textAnchor="middle"
                fontSize="11"
                fill="#032125"
                fontWeight="400"
              >
                Build UI
              </text>
              <StatusIndicator
                cx={550}
                cy={119}
                color="#437278"
                pulsing
                duration={2.2}
                delay={0.35}
              />
            </svg>

            {/* Message Display */}
            <div className="border-t border-[#ebebeb] px-[18px] py-[9px] h-[52px] bg-[#fafafa]">
              <div className="flex gap-2 items-start h-full">
                <span className="text-[#0a6de6] font-mono text-[13px] leading-[1.5] shrink-0">
                  ›
                </span>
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

            {/* Stats Footer -> AI Capabilities */}
            <div className="border-t border-[#ebebeb] bg-[#ffffff] px-[24px] py-[24px] grid grid-cols-2 gap-y-4 gap-x-8">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#abffae] mt-0.5 shrink-0" />
                <span className="text-[14px] text-[#032125] font-medium">
                  Summarize customer history
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#abffae] mt-0.5 shrink-0" />
                <span className="text-[14px] text-[#032125] font-medium">
                  Extract info from documents
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#abffae] mt-0.5 shrink-0" />
                <span className="text-[14px] text-[#032125] font-medium">
                  Draft follow-ups
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#abffae] mt-0.5 shrink-0" />
                <span className="text-[14px] text-[#032125] font-medium">
                  Recommend next actions
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const howItWorksItems: TimelineItem[] = [
  {
    id: "step-1",
    label: "Phase 1",
    title: "Tell us how you work",
    content:
      "Define your teams, pipeline, processes and data to establish your foundation.",
    isTop: true,
  },
  {
    id: "step-2",
    label: "Phase 2",
    title: "Make Rhinover yours",
    content:
      "Configure custom fields, workflows, automations, and third-party integrations.",
    isTop: false,
  },
  {
    id: "step-3",
    label: "Phase 3",
    title: "Launch your workspace",
    content:
      "Bring your team into one connected system designed to manage rapid growth.",
    isTop: true,
  },
  {
    id: "step-4",
    label: "Phase 4",
    title: "Automate the busywork",
    content:
      "Activate intelligent routing and hands-free data enrichment in the background.",
    isTop: false,
  },
  {
    id: "step-5",
    label: "Phase 5",
    title: "Uncover insights",
    content:
      "Use real-time analytics and predictive modeling to spot trends instantly.",
    isTop: true,
  },
  {
    id: "step-6",
    label: "Phase 6",
    title: "Scale effortlessly",
    content:
      "Expand to new markets without your operating system breaking a sweat.",
    isTop: false,
  },
];

export const HowItWorksSection = () => {
  return (
    <Timeline
      title="From setup to your system."
      periodLabel="The Rhinover Way"
      backgroundColor="#fffcf6"
      textColor="#032125"
      mutedTextColor="#354d51"
      activeColor="#0a6de6"
      imageUrl="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=2850&q=80"
      imageAlt="Team collaborating at work"
      duration={1.2}
      items={howItWorksItems}
    />
  );
};

export const SocialProofSection = () => {
  return (
    <section className="py-32 bg-[#fafafa] border-y border-[#ebebeb]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-16 max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-[52px] leading-[1.05] font-medium tracking-tight text-[#032125]">
            Built for businesses that don&apos;t fit the standard CRM template.
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div className="bg-white p-8 rounded-2xl border border-[#ebebeb] flex flex-col items-center justify-center">
            <div className="text-[#0a6de6] font-semibold text-lg mb-2">
              Custom workflow examples
            </div>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-[#ebebeb] flex flex-col items-center justify-center">
            <div className="text-[#0a6de6] font-semibold text-lg mb-2">
              Real product screenshots
            </div>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-[#ebebeb] flex flex-col items-center justify-center">
            <div className="text-[#0a6de6] font-semibold text-lg mb-2">
              Before &rarr; After
            </div>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-[#ebebeb] flex flex-col items-center justify-center">
            <div className="text-[#0a6de6] font-semibold text-lg mb-2">
              Integration examples
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const defaultTiers: PricingTier[] = [
  {
    name: "Free",
    description: "For teams ready to move beyond spreadsheets.",
    price: { monthly: 0, yearly: 0 },
    features: [
      "Core CRM",
      "Leads",
      "Contacts",
      "Deals",
      "Tasks",
      "Basic pipelines",
      "Basic reporting",
    ],
    ctaText: "Start Free",
  },
  {
    name: "Growth",
    description: "For teams building a repeatable sales process.",
    price: { monthly: 79, yearly: 79 },
    features: [
      "Advanced pipelines",
      "Custom workflows",
      "Automations",
      "Custom dashboards",
      "Integrations",
      "Team permissions",
      "Advanced reporting",
    ],
    ctaText: "Build Your CRM",
    popular: true,
  },
  {
    name: "Custom",
    description:
      "For companies that need a CRM designed around their exact processes.",
    price: { monthly: "Custom", yearly: "Custom" },
    features: [
      "Custom modules",
      "Custom workflows",
      "Custom integrations",
      "Data migration",
      "Custom dashboards",
      "AI-powered workflows",
      "Implementation",
      "Ongoing support",
    ],
    ctaText: "Build Custom",
  },
];

interface PricingSectionProps {
  title?: string;
  subtitle?: string;
  tiers?: PricingTier[];
  frequencies?: string[];
}

export const PricingSection = ({
  title = "Start with the system you need. Grow from there.",
  subtitle = "Simple, transparent pricing that scales with your team.",
  tiers = defaultTiers,
  frequencies = ["monthly", "yearly"],
}: PricingSectionProps = {}) => {
  const [selectedFrequency, setSelectedFrequency] = React.useState(
    frequencies[0],
  );

  return (
    <section
      className="flex flex-col items-center gap-10 py-32 bg-[#fffcf6]"
      id="pricing"
    >
      <div className="space-y-7 text-center">
        <div className="space-y-4">
          <h2 className="text-4xl md:text-[56px] leading-[1.05] font-medium tracking-tight text-[#032125] max-w-2xl mx-auto">
            {title}
          </h2>
          <p className="text-[#354d51] text-lg">{subtitle}</p>
        </div>
        <div className="mx-auto flex w-fit rounded-full bg-[#ebebeb] p-1">
          {frequencies.map((freq) => (
            <Tab
              key={freq}
              text={freq}
              selected={selectedFrequency === freq}
              setSelected={setSelectedFrequency}
              discount={freq === "yearly"}
            />
          ))}
        </div>
      </div>

      <div className="grid w-full max-w-5xl gap-6 sm:grid-cols-2 xl:grid-cols-3 px-6 mx-auto">
        {tiers.map((tier) => (
          <PricingCard
            key={tier.name}
            tier={tier}
            paymentFrequency={selectedFrequency}
          />
        ))}
      </div>
    </section>
  );
};

export const FAQSection = () => {
  const faqs = [
    {
      q: "What makes Rhinover different from a traditional CRM?",
      a: "Rhinover is designed around your business instead of forcing your business into a fixed CRM structure.",
    },
    {
      q: "Can I use Rhinover without paying for a custom CRM?",
      a: "Yes. Start with the ready-to-use Rhinover CRM and upgrade as your business grows.",
    },
    {
      q: "Can I customize the CRM myself?",
      a: "Yes. Rhinover provides configurable pipelines, fields, workflows and automation.",
    },
    {
      q: "What happens if I need something more advanced?",
      a: "Our custom implementation team can design and build a CRM around your exact processes.",
    },
    {
      q: "Can you migrate my existing data?",
      a: "Yes. Existing CRM, spreadsheet and business data can be migrated as part of a custom implementation.",
    },
    {
      q: "Can Rhinover integrate with our existing tools?",
      a: "Yes. Rhinover is designed to work alongside the tools your team already uses.",
    },
    {
      q: "Is Rhinover suitable for small businesses?",
      a: "Yes. Start with the free CRM and expand only when your business needs more.",
    },
  ];

  return (
    <section className="py-32 bg-[#fffcf6] border-t border-[#ebebeb]">
      <div className="max-w-3xl mx-auto px-6 md:px-12">
        <h2 className="text-4xl md:text-[56px] leading-[1.05] font-medium tracking-tight text-[#032125] mb-16 text-center">
          Frequently Asked Questions
        </h2>

        <Accordion className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="border-[#ebebeb]"
            >
              <AccordionTrigger className="text-left text-[20px] text-[#032125] font-medium hover:no-underline hover:text-[#437278] py-6">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-[#354d51] text-[16px] leading-[1.6] pb-6">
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
    <section className="py-32 bg-white font-sans relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-spruce-50/50 via-white to-white pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="text-center mb-20 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl md:text-6xl font-medium tracking-tight text-spruce-900 mb-6">
              Your business.
              <br className="hidden md:block" /> Your choice.
            </h2>
            <p className="text-xl text-spruce-mist">
              Not every business needs a custom CRM. That&apos;s why Rhinover
              gives you two ways to get started.
            </p>
          </motion.div>
        </div>
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -5 }}
            className="group bg-white border border-charcoal-100 rounded-3xl p-8 lg:p-12 shadow-sm hover:shadow-xl hover:border-spruce-200 transition-all flex flex-col relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-verdant-100/50 rounded-full blur-3xl -mr-20 -mt-20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="inline-flex px-4 py-1.5 bg-spruce-50 text-spruce-900 rounded-full text-sm font-semibold mb-8 w-fit tracking-wide border border-spruce-100">
              Use Rhinover
            </div>
            <h3 className="text-3xl font-medium text-spruce-900 mb-4 tracking-tight">
              A powerful CRM, ready to go.
            </h3>
            <p className="text-spruce-mist text-lg leading-relaxed mb-10 flex-1">
              Start with a flexible CRM for leads, contacts, deals, tasks,
              pipelines, activities and automation. Configure it yourself as
              your business grows.
            </p>
            <div className="space-y-4 mb-12 flex-1">
              {[
                "Immediate setup",
                "Core CRM features",
                "Self-serve customization",
                "Free to start",
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3 text-spruce-700 font-medium"
                >
                  <CheckCircle2 className="w-5 h-5 text-verdant-400" />{" "}
                  {feature}
                </div>
              ))}
            </div>
            <a
              href="/onboarding"
              className="inline-flex items-center justify-center rounded-full bg-spruce-900 hover:bg-spruce-800 text-white px-8 py-5 font-medium w-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              Start Free{" "}
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ y: -5 }}
            className="group bg-spruce-900 border border-spruce-800 rounded-3xl p-8 lg:p-12 shadow-2xl hover:shadow-[0_20px_50px_rgba(182,240,154,0.15)] hover:border-spruce-700 transition-all flex flex-col relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-verdant-400/20 rounded-full blur-3xl -mr-20 -mt-20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="inline-flex px-4 py-1.5 bg-verdant-400/10 text-verdant-300 rounded-full text-sm font-semibold mb-8 w-fit tracking-wide border border-verdant-400/20">
              Build with Rhinover
            </div>
            <h3 className="text-3xl font-medium text-white mb-4 tracking-tight">
              A CRM built around your business.
            </h3>
            <p className="text-spruce-200 text-lg leading-relaxed mb-10 flex-1">
              Tell us how your business works and we&apos;ll design, configure
              and build Rhinover around your workflows, teams, integrations and
              processes.
            </p>
            <div className="space-y-4 mb-12 flex-1">
              {[
                "Custom data models",
                "Bespoke workflows",
                "Dedicated onboarding",
                "API & integrations built for you",
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3 text-spruce-200 font-medium"
                >
                  <Settings className="w-5 h-5 text-verdant-300" /> {feature}
                </div>
              ))}
            </div>
            <a
              href="/onboarding"
              className="inline-flex items-center justify-center rounded-full bg-verdant-300 hover:bg-verdant-400 text-spruce-900 px-8 py-5 font-medium w-full shadow-[0_0_20px_rgba(182,240,154,0.3)] hover:shadow-[0_0_30px_rgba(182,240,154,0.4)] hover:-translate-y-0.5 transition-all"
            >
              Build Custom{" "}
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
