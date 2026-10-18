"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Layers, RefreshCw } from "lucide-react";
import DemoPaper from "@/components/ui/demo";
import RhinoverTicketFooter from "@/components/rhinover-ticket-footer";

export default function DemoPage() {
  const [activeTheme, setActiveTheme] = React.useState<"rhinover" | "pilot">("rhinover");

  return (
    <div className="min-h-screen bg-[#071618] text-[#eafde8] flex flex-col font-sans">
      {/* Header Bar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#00191c]/90 backdrop-blur-md px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#abffae] transition hover:text-white"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Rhinover</span>
            </Link>
            <span className="hidden text-white/30 sm:inline">|</span>
            <span className="hidden items-center gap-1.5 text-xs font-medium text-white/70 sm:inline-flex">
              <Sparkles className="size-3.5 text-[#abffae]" />
              Ticket Stub Footer Interactive Showcase
            </span>
          </div>

          {/* Theme Switcher Tabs */}
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTheme("rhinover")}
              className={`rounded-full px-3 py-1 font-medium transition ${
                activeTheme === "rhinover"
                  ? "bg-[#abffae] text-[#00191c] shadow"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Rhinover Dark Ops
            </button>
            <button
              type="button"
              onClick={() => setActiveTheme("pilot")}
              className={`rounded-full px-3 py-1 font-medium transition ${
                activeTheme === "pilot"
                  ? "bg-[#3355e8] text-white shadow"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Pilot Cobalt Paper
            </button>
          </div>
        </div>
      </header>

      {/* Component Information Banner */}
      <section className="border-b border-white/5 bg-[#032125] px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-[#abffae] mb-1">
              <Layers className="size-3.5" /> Interactive UI Component
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              Ticket Stub Footer &mdash; {activeTheme === "rhinover" ? "Rhinover Speed-to-Lead Ops Theme" : "Pilot Support Co. Paper Theme"}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#a1c2c6] max-w-3xl">
              Features pure-math 3D meridian sphere rotation, punchable ticket stub with rotating mark &amp; flying packets, live-ticking odometer, typing typewriter eyebrow, decoding mono blurb, and interactive canvas halftone wordmark with pointer lens and click ripples.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
            <span className="text-[11px] font-mono text-white/50 bg-black/30 border border-white/10 px-2.5 py-1 rounded">
              @/components/ui/ticket-stub-footer.tsx
            </span>
          </div>
        </div>
      </section>

      {/* Component Display Canvas */}
      <main className="flex-1 w-full overflow-hidden">
        {activeTheme === "rhinover" ? (
          <div className="w-full">
            <RhinoverTicketFooter />
          </div>
        ) : (
          <div className="w-full">
            <DemoPaper />
          </div>
        )}
      </main>
    </div>
  );
}
