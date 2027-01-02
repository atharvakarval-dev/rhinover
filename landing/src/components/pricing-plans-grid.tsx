"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";

const PLANS = [
  {
    key: "FREE",
    eyebrow: "Solopreneurs",
    name: "Free Starter",
    description:
      "Move beyond spreadsheets and organize core leads, contacts, and deals with no expiry.",
    monthlyPrice: "₹0",
    yearlyPrice: "₹0",
    monthlyCaption: "Free forever • No card required",
    yearlyCaption: "Free forever • No card required",
    ctaLabel: "Start Free Workspace",
    ctaHref: "/register",
    featured: false,
    limits: [
      "1 user seat included",
      "1 sales pipeline with Kanban board",
      "Up to 200 contacts & 50 deals",
    ],
    features: [
      "Unified activity timeline & notes",
      "Tasks, reminders & calendar view",
      "Standard search & basic filter presets",
    ],
  },
  {
    key: "PRO",
    eyebrow: "Active Sales Teams",
    name: "Pro Sales Team",
    description:
      "High-velocity closing with multiple pipelines, telephony dialing, email sync, and custom properties.",
    monthlyPrice: "₹999",
    yearlyPrice: "₹9,999",
    monthlyCaption: "Flat workspace fee / month",
    yearlyCaption: "Save ₹1,989 / year (2 months free)",
    ctaLabel: "Start with Pro",
    ctaHref: "/register?plan=PRO",
    featured: true,
    limits: [
      "Up to 5 user seats included",
      "3 sales pipelines with custom stages",
      "Up to 25,000 contacts & 10,000 deals",
    ],
    features: [
      "Custom properties & saved views with nested filters",
      "Nurture queue follow-up cadences & CSV import/export",
      "Twilio dialer, call logs & Gmail/Outlook email sync",
      "Goal tracking, forms & role-based permissions",
    ],
  },
  {
    key: "GROWTH",
    eyebrow: "Scaling Operations",
    name: "Growth Business OS",
    description:
      "Full revenue operations: unlimited pipelines, website lead capture, WhatsApp API, SLAs, and ERPNext sync.",
    monthlyPrice: "₹2,499",
    yearlyPrice: "₹24,999",
    monthlyCaption: "Flat workspace fee / month",
    yearlyCaption: "Save ₹4,989 / year (2 months free)",
    ctaLabel: "Start with Growth",
    ctaHref: "/register?plan=GROWTH",
    featured: false,
    limits: [
      "Up to 15 user seats included",
      "Unlimited sales pipelines",
      "Up to 100,000 contacts & 50,000 deals",
    ],
    features: [
      "Everything in Pro Sales Team",
      "RhinoSDK instant website lead capture",
      "ERPNext quotations & invoices two-way sync",
      "Speed-to-lead SLA timers, territories & WhatsApp API",
      "Custom verified sender domains (DKIM / SPF)",
    ],
  },
] as const;

export function PricingPlansGrid() {
  const [cycle, setCycle] = useState<"MONTHLY" | "YEARLY">("YEARLY");

  return (
    <div className="space-y-10">
      {/* Billing Toggle */}
      <div className="flex flex-col items-center gap-3">
        <div className="inline-flex items-center rounded-full border border-[#d5ddd3] bg-[#f4f6f2] p-1">
          <button
            type="button"
            onClick={() => setCycle("MONTHLY")}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              cycle === "MONTHLY"
                ? "bg-white text-[#0b363b] shadow-xs"
                : "text-[#4b5d56] hover:text-[#0b363b]"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle("YEARLY")}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              cycle === "YEARLY"
                ? "bg-white text-[#0b363b] shadow-xs"
                : "text-[#4b5d56] hover:text-[#0b363b]"
            }`}
          >
            <span>Annual</span>
            <span className="rounded-full bg-[#e6fce6] px-2 py-0.5 text-[10px] font-bold text-[#115e32] border border-[#b5f0ba]">
              2 months free
            </span>
          </button>
        </div>
        <p className="text-xs text-[#54645e]">
          Flat workspace pricing: one predictable bill covers every seat included in your tier.
        </p>
      </div>

      {/* 3-Column Plan Cards */}
      <div className="grid gap-6 lg:grid-cols-3 items-stretch">
        {PLANS.map((plan) => (
          <article
            key={plan.key}
            className={`flex flex-col rounded-2xl p-7 sm:p-8 transition-shadow ${
              plan.featured
                ? "border-2 border-[#0b363b] bg-[#fffdfa] shadow-[0_12px_40px_-14px_rgba(3,33,37,0.18)]"
                : "border border-[#d9e0d7] bg-white shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#4b5d56]">
                {plan.eyebrow}
              </span>
              {plan.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0b363b] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  <Sparkles className="size-3 text-[#abffae]" />
                  Most Popular
                </span>
              )}
            </div>

            <h2 className="font-newsreader text-3xl font-normal text-[#0b363b]">
              {plan.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4b5563] min-h-[44px]">
              {plan.description}
            </p>

            <div className="mt-6 pb-6 border-b border-[#e8ece6]">
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tracking-tight text-[#0b363b]">
                  {cycle === "YEARLY" ? plan.yearlyPrice : plan.monthlyPrice}
                </span>
                <span className="text-sm text-[#5b6964]">
                  / {cycle === "YEARLY" ? "year" : "month"}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-[#155e4d]">
                {cycle === "YEARLY" ? plan.yearlyCaption : plan.monthlyCaption}
              </p>
            </div>

            <div className="mt-6 flex-1 space-y-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0b363b] mb-2.5">
                  Included Limits
                </p>
                <ul className="space-y-2 text-sm font-medium text-[#0b363b]">
                  {plan.limits.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="size-4 text-[#15803d] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5b6964] mb-2.5">
                  Capabilities
                </p>
                <ul className="space-y-2 text-sm text-[#4b5563]">
                  {plan.features.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="size-4 text-[#4b6b5d] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href={plan.ctaHref}
                className={`group flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all ${
                  plan.featured
                    ? "bg-[#123e34] text-white hover:bg-[#1b5144] shadow-sm"
                    : "border border-[#b9c9bc] bg-white text-[#123e34] hover:bg-[#f4f7f3]"
                }`}
              >
                <span>{plan.ctaLabel}</span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Larger Teams Callout */}
      <div className="rounded-2xl border border-[#d9e0d7] bg-[#f7f9f5] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h3 className="font-newsreader text-2xl font-normal text-[#0b363b]">
            Need more than 15 seats or custom CRM modules?
          </h3>
          <p className="mt-1.5 text-sm text-[#4b5563] max-w-2xl">
            We scope dedicated workspaces, higher seat allocations, ERPNext workflows, and custom integrations directly with your operations team.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#0b363b] px-6 text-sm font-semibold text-white hover:bg-[#134e4a] transition-colors"
        >
          <span>Talk to us</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
