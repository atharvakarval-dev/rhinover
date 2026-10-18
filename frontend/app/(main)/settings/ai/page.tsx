"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Shield, Cpu, Zap, CheckCircle2, Bot } from "lucide-react";
import { AiSettingsCard } from "@/components/agent/ai-settings-card";

export default function AiSettingsPage() {
  return (
    <div className="w-full max-w-5xl space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-charcoal-100">
        <Link
          href="/settings"
          className="inline-flex items-center gap-1.5 text-xs text-spruce-mist hover:text-spruce-900 transition-colors mb-3 group"
        >
          <ArrowLeft className="size-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Back to System Settings
        </Link>
        <div className="flex items-center gap-2 mb-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Sparkles className="size-3.5 text-emerald-600" />
            Autonomous Intelligence &amp; LLM
          </div>
          <span className="text-[11px] font-medium text-spruce-mist">Tenant BYOK Vault</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
          AI Copilot &amp; Bring Your Own Key (BYOK)
        </h1>
        <p className="text-sm text-spruce-600 mt-1 max-w-3xl font-normal leading-relaxed">
          Provide your organization&apos;s own API key for OpenAI, Google Gemini, Anthropic Claude, or OpenRouter.
          Your credentials remain strictly tenant-isolated, powering autonomous prospect research, web journey intelligence, and CRM task execution.
        </p>
      </div>

      {/* Main Settings Card */}
      <AiSettingsCard />

      {/* Architectural Explainer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-xl border border-charcoal-100 bg-pure-white shadow-2xs space-y-2">
          <div className="size-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Cpu className="size-4" />
          </div>
          <h3 className="text-xs font-semibold text-spruce-900">100% Zero Markup (BYOK)</h3>
          <p className="text-[11.5px] text-spruce-mist leading-relaxed">
            Run intelligence on your own provider billing. You only pay provider wholesale rates with zero seat markups or query caps from Rhinover.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-charcoal-100 bg-pure-white shadow-2xs space-y-2">
          <div className="size-8 rounded-lg bg-spruce-50 text-spruce-800 flex items-center justify-center">
            <Bot className="size-4" />
          </div>
          <h3 className="text-xs font-semibold text-spruce-900">Web Journey Context</h3>
          <p className="text-[11.5px] text-spruce-mist leading-relaxed">
            The AI automatically synthesizes what pages, features, and dwell time the prospect spent before submitting their form to craft high-conversion outreach.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-charcoal-100 bg-pure-white shadow-2xs space-y-2">
          <div className="size-8 rounded-lg bg-charcoal-50 text-spruce-700 flex items-center justify-center">
            <Zap className="size-4" />
          </div>
          <h3 className="text-xs font-semibold text-spruce-900">Action Execution Tools</h3>
          <p className="text-[11.5px] text-spruce-mist leading-relaxed">
            Beyond chat, the agent can draft &amp; send WhatsApp templates, schedule 5-minute SLA follow-ups, and qualify leads with 1-click approvals.
          </p>
        </div>
      </div>
    </div>
  );
}
