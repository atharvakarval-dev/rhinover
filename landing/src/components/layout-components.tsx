"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TacticalNavbar } from "./tactical-navbar";
import { RhinoverTicketFooter } from "./rhinover-ticket-footer";

export const Navbar = TacticalNavbar;
export const Footer = RhinoverTicketFooter;

export const CTA = () => (
  <section className="relative overflow-hidden bg-[#00191c] px-5 py-20 text-center sm:px-8 sm:py-24 lg:px-12">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(171,255,174,.12),transparent_58%)]" />
    <div className="relative mx-auto max-w-[760px]">
      <p className="mb-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#abffae]">
        Made for the conversations that move work forward
      </p>
      <h2 className="font-newsreader text-3xl font-normal leading-tight tracking-[-0.02em] text-white sm:text-5xl">
        Keep the conversation going.
      </h2>
      <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#a1c2c6] sm:text-lg">
        Start with the people and deals you have today. Shape the rest around how your team works.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/register"
          className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#abffae] px-8 text-sm font-semibold text-[#00191c] transition hover:bg-[#95ed99] hover:shadow-[0_4px_14px_rgba(171,255,174,0.3)] hover:-translate-y-0.5"
        >
          <span>Start with the free CRM</span>
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          href="/onboarding"
          className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 px-8 text-sm font-medium text-white transition hover:bg-white/10"
        >
          Explore a custom build
        </Link>
      </div>
    </div>
  </section>
);

export { RhinoverTicketFooter } from "./rhinover-ticket-footer";
export { TacticalNavbar } from "./tactical-navbar";
