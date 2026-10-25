"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const AGENT_TABS = [
  { id: "instructions", label: "Instructions & Persona", icon: "/68116894c370ea3e44d835fa_ai-em.svg" },
  { id: "tools", label: "CRM Action Tools", icon: "/userinterviews/67feee67ce384b4caa8495fd_target.svg" },
  { id: "triggers", label: "Event Triggers", icon: "/userinterviews/67feefa7464b6bc0e77c9f53_Integrate.svg" },
  { id: "panel", label: "Record Copilot", icon: "/68116893a6520b2eb77fa2c9_p verify-em.svg" },
] as const;

const CRM_TOOLS_DEMO = [
  {
    name: "search_crm",
    label: "Cross-Record Semantic Search",
    desc: "Queries contacts, deals, past conversation notes, and company history.",
    icon: "/68116894be3ff874d944830d_search-em.svg",
  },
  {
    name: "draft_email",
    label: "Tailored Outbound Drafter",
    desc: "Drafts hyper-personalized emails based on visitor journey and past calls.",
    icon: "/userinterviews/67feee67ce384b4caa8495fd_target.svg",
  },
  {
    name: "post_slack",
    label: "Slack Channel Broadcast",
    desc: "Announces deal milestones, high-score leads, and SLA countdown alerts.",
    icon: "/68002cb2338df4458e19e599_trophy.svg",
  },
  {
    name: "enrich_company",
    label: "Instant Logo & Profile Lookup",
    desc: "Fetches company branding, LinkedIn profiles, and executive seniority.",
    icon: "/682e1791a330abb9e039ae4f_lock-em.svg",
  },
];

export function AgentStudioSection() {
  const [activeTab, setActiveTab] = useState<typeof AGENT_TABS[number]["id"]>("instructions");
  const [selectedModel, setSelectedModel] = useState("gemini-2.0-flash");

  return (
    <section
      id="ai-agents"
      className="relative overflow-hidden bg-[#00191c] text-[#fffcf6] px-4 py-16 sm:px-8 sm:py-24 lg:px-12 lg:py-28 border-t border-[#0b363b]"
    >
      {/* Background Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 size-[320px] sm:size-[500px] rounded-full bg-[#abffae]/5 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-1/4 size-[280px] sm:size-[450px] rounded-full bg-[#1b4d47]/20 blur-[90px]"
      />

      <div className="relative mx-auto max-w-[1240px] w-full min-w-0">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto px-1 sm:px-4">
          <div className="flex items-center justify-center mb-3 sm:mb-4">
            <div className="relative inline-flex items-center">
              <span className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#abffae] relative z-10 flex items-center gap-2">
                <Image
                  src="/68116894c370ea3e44d835fa_ai-em.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="size-4 object-contain"
                />
                CUSTOM AGENT STUDIO &bull; BUILT INTO RHINOVER
              </span>
            </div>
          </div>

          <h2 className="font-newsreader text-[30px] sm:text-[44px] lg:text-[54px] font-normal leading-[1.08] tracking-[-0.02em] text-[#fffcf6]">
            Build autonomous agents that run your revenue playbook.
          </h2>

          <p className="mt-3.5 sm:mt-4 text-sm sm:text-base lg:text-[17px] text-[#a1c2c6] leading-relaxed max-w-[620px]">
            Stop stitching third-party automation tools with fragile webhooks. Rhinover includes a native Agent Studio: define instructions, assign CRM tools, hook into lifecycle triggers, and deploy versioned AI copilots across every deal.
          </p>
        </div>

        {/* Studio Interactive Mockup */}
        <div className="mt-10 sm:mt-16 rounded-2xl sm:rounded-3xl border border-white/10 bg-[#032125]/90 backdrop-blur-xl p-4 sm:p-7 lg:p-9 shadow-[0_20px_50px_rgba(0,0,0,0.4)] w-full min-w-0">
          {/* Top Bar: Title, Model, Version & Status */}
          <div className="flex flex-col gap-4 pb-5 border-b border-white/10 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex size-10 sm:size-11 items-center justify-center rounded-xl bg-white/5 border border-white/10 shrink-0">
                <Image
                  src="/68116894c370ea3e44d835fa_ai-em.svg"
                  alt="AI Agent Emblem"
                  width={28}
                  height={28}
                  className="size-6 sm:size-7 object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-sans text-base sm:text-lg font-bold text-white truncate">
                    Deal Executive Copilot
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#abffae]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#abffae] border border-[#abffae]/30 uppercase tracking-wider">
                    <span className="size-1.5 rounded-full bg-[#abffae] animate-pulse" />
                    LIVE &bull; v2.4
                  </span>
                </div>
                <p className="text-xs text-[#a1c2c6] truncate">
                  Autonomous account qualification &bull; Triggered on High-Score Inbound
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <div className="grid grid-cols-3 sm:flex items-center rounded-lg border border-white/10 bg-white/5 p-1 text-xs">
                {(["gemini-2.0-flash", "claude-3-5-sonnet", "gpt-4o"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedModel(m)}
                    className={cn(
                      "px-2 sm:px-2.5 py-1 rounded-md transition-all font-mono text-[11px] text-center",
                      selectedModel === m
                        ? "bg-[#abffae] text-[#032125] font-bold shadow-xs"
                        : "text-[#a1c2c6] hover:text-white"
                    )}
                  >
                    {m === "gemini-2.0-flash" ? "Gemini 2.0" : m === "claude-3-5-sonnet" ? "Claude 3.5" : "GPT-4o"}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#abffae]/30 bg-[#abffae]/10 px-3 py-1.5 text-xs font-semibold text-[#abffae] shrink-0">
                <span className="size-1.5 rounded-full bg-[#abffae]" />
                Sandbox Ready
              </div>
            </div>
          </div>

          {/* Studio Tab Navigation: Responsive 2x2 on mobile, 4-col on desktop */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 my-5">
            {AGENT_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center justify-center sm:justify-start gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-[13px] font-medium transition-all text-center sm:text-left",
                    isActive
                      ? "bg-white/10 text-[#abffae] font-semibold border border-[#abffae]/40 shadow-xs"
                      : "text-[#a1c2c6] hover:text-white hover:bg-white/5 border border-white/5"
                  )}
                >
                  <Image
                    src={tab.icon}
                    alt=""
                    width={18}
                    height={18}
                    className="size-4 object-contain shrink-0"
                  />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content 1: Instructions & Persona */}
          {activeTab === "instructions" && (
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4 sm:gap-6 min-w-0">
              <div className="rounded-xl border border-white/10 bg-[#001417] p-3.5 sm:p-5 font-mono text-[11px] sm:text-xs text-[#a1c2c6] leading-relaxed break-words min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10 text-[10.5px] sm:text-[11px] text-[#719296]">
                  <span>// SYSTEM PROMPT &amp; REASONING POLICY</span>
                  <span className="text-[#abffae] font-semibold">Version 2.4 (Active)</span>
                </div>
                <p className="text-white font-medium">
                  You are an autonomous Revenue Operations Agent for Rhinover CRM.
                </p>
                <p className="mt-2.5 text-[#a1c2c6]">
                  When a new high-intent lead triggers via <span className="text-[#abffae]">RhinoSDK</span>:
                </p>
                <ol className="list-decimal pl-4 sm:pl-5 mt-2 space-y-1.5 text-[#e5f0f0]">
                  <li>
                    Execute <span className="text-[#abffae]">search_crm</span> to detect matching accounts or previous conversations.
                  </li>
                  <li>
                    Invoke <span className="text-[#abffae]">enrich_company</span> to pull domain logo, industry, and decision-maker seniority.
                  </li>
                  <li>
                    Check calendar availability via 2-way <span className="text-[#abffae]">Google/Microsoft Sync</span> and formulate a tailored intro email.
                  </li>
                  <li>
                    Broadcast the qualified dossier to <span className="text-[#abffae]">#sales-pipeline</span> in Slack with one-click dial buttons.
                  </li>
                </ol>
                <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10.5px] sm:text-[11px] text-[#719296]">
                  <span>Temp: 0.2 &bull; Max Tokens: 2,048</span>
                  <span className="text-[#abffae] flex items-center gap-1 font-semibold">
                    <span className="size-1.5 rounded-full bg-[#abffae]" /> Ready for Autonomous Execution
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 min-w-0">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                      Model BYOK Support
                    </span>
                    <Image
                      src="/682e1791a330abb9e039ae4f_lock-em.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="size-4 object-contain"
                    />
                  </div>
                  <p className="text-xs text-[#a1c2c6] leading-relaxed">
                    Plug in your own Google Gemini, Anthropic Claude, or OpenAI API key with zero per-run markup, or use Rhinover managed tokens out of the box.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="font-mono text-xs font-bold text-white uppercase tracking-wider block mb-2">
                      Live Telemetry &amp; Logs
                    </span>
                    <p className="text-xs text-[#a1c2c6] leading-relaxed">
                      Every thought, tool call, token count, and execution latency is streamed directly into an inspectable run drawer.
                    </p>
                  </div>
                  <div className="mt-3 p-2.5 rounded-lg bg-[#001417] border border-white/5 font-mono text-[10px] text-[#abffae] break-words">
                    &bull; [thought] Analyzing company domain...<br />
                    &bull; [tool_call] search_crm(&quot;Acme Corp&quot;)<br />
                    &bull; [result] 0 prior deals. Flagged net-new enterprise.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content 2: CRM Action Tools */}
          {activeTab === "tools" && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 min-w-0">
              {CRM_TOOLS_DEMO.map((tool) => (
                <div
                  key={tool.name}
                  className="flex items-start gap-3 p-3.5 sm:p-4 rounded-xl border border-white/10 bg-white/[0.03] hover:border-[#abffae]/40 transition-colors min-w-0"
                >
                  <div className="size-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Image
                      src={tool.icon}
                      alt=""
                      width={22}
                      height={22}
                      className="size-5 object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-sans text-xs sm:text-sm font-bold text-white truncate">
                        {tool.label}
                      </h4>
                      <span className="size-2 rounded-full bg-[#abffae] shrink-0" />
                    </div>
                    <p className="mt-1 text-xs text-[#a1c2c6] leading-relaxed break-words">
                      {tool.desc}
                    </p>
                    <span className="mt-1.5 inline-block font-mono text-[10px] text-[#719296] truncate max-w-full">
                      tool_fn: {tool.name}()
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab Content 3: Event Triggers */}
          {activeTab === "triggers" && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 min-w-0">
              <div className="p-4 rounded-xl border border-[#abffae]/30 bg-[#abffae]/5 min-w-0">
                <span className="font-mono text-[10px] uppercase font-bold text-[#abffae] tracking-wider block">
                  EVENT TRIGGER &bull; LIFECYCLE
                </span>
                <h4 className="font-sans text-sm font-bold text-white mt-1">deal.won</h4>
                <p className="mt-1.5 text-xs text-[#a1c2c6] leading-relaxed">
                  Triggers celebratory Slack alerts, generates customer onboarding briefings, and logs celebration activities.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03] min-w-0">
                <span className="font-mono text-[10px] uppercase font-bold text-[#719296] tracking-wider block">
                  EVENT TRIGGER &bull; SPEED-TO-LEAD
                </span>
                <h4 className="font-sans text-sm font-bold text-white mt-1">lead.score_high</h4>
                <p className="mt-1.5 text-xs text-[#a1c2c6] leading-relaxed">
                  Fires sub-2-minute company enrichment, prepares intro email drafts, and assigns high-priority call tasks.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03] min-w-0">
                <span className="font-mono text-[10px] uppercase font-bold text-[#719296] tracking-wider block">
                  CRON SCHEDULE
                </span>
                <h4 className="font-sans text-sm font-bold text-white mt-1">0 9 * * 1-5</h4>
                <p className="mt-1.5 text-xs text-[#a1c2c6] leading-relaxed">
                  Evaluates stalled deals every weekday morning at 9:00 AM and alerts account executives on dwell-time risks.
                </p>
              </div>
            </div>
          )}

          {/* Tab Content 4: Record Copilot */}
          {activeTab === "panel" && (
            <div className="mt-4 rounded-xl border border-white/10 bg-[#001417] p-4 sm:p-5 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 border-b border-white/10">
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Polymorphic Agent Copilot on Every Record
                  </h4>
                  <p className="text-xs text-[#a1c2c6]">
                    Mounted directly on Deals, Companies, Contacts, and Leads with continuous context.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#abffae] shrink-0">
                  <span className="size-1.5 rounded-full bg-[#abffae] animate-pulse" />
                  Synced with Facts Ledger
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs min-w-0">
                <div className="p-3 rounded-lg border border-white/5 bg-white/[0.02]">
                  <span className="text-[#abffae] font-bold block mb-1">1. Contextual Brief</span>
                  <p className="text-[#a1c2c6] leading-relaxed text-xs">
                    Synthesizes past calls, emails, SLA dwell times, and decision-maker roles into an executive summary.
                  </p>
                </div>
                <div className="p-3 rounded-lg border border-white/5 bg-white/[0.02]">
                  <span className="text-[#abffae] font-bold block mb-1">2. Facts Ledger</span>
                  <p className="text-[#a1c2c6] leading-relaxed text-xs">
                    Extracts verified details: budget constraints, tech stack dependencies, and timeline milestones.
                  </p>
                </div>
                <div className="p-3 rounded-lg border border-white/5 bg-white/[0.02]">
                  <span className="text-[#abffae] font-bold block mb-1">3. Proposed Actions</span>
                  <p className="text-[#a1c2c6] leading-relaxed text-xs">
                    Generates next-best-action pills: &quot;Schedule followup&quot;, &quot;Send pricing scope&quot;, &quot;Bridge cellular call&quot;.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer Callout */}
          <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#a1c2c6] text-center sm:text-left">
              Includes pre-configured CRM agents, plus complete freedom to create and version your own custom agents.
            </p>
            <Link
              href="/custom-crm"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#abffae] px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#032125] transition-all hover:bg-[#95ed99] hover:shadow-[0_4px_14px_rgba(171,255,174,0.3)] active:scale-[0.98] shrink-0"
            >
              <span>Explore Custom Agent Capabilities</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
