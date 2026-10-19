"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { SocialCloud } from "@/components/ui/footer-section-4-utils/social-cloud";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

export function RhinoverTicketFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
    }
  };

  const footerLinks = [
    {
      title: "Platform",
      links: [
        { label: "Speed-to-Lead SLAs", href: "/solutions/speed-to-lead" },
        { label: "MagnetSDK Lead Capture", href: "/#capabilities" },
        { label: "1-Click Cellular Bridge", href: "/solutions/speed-to-lead" },
        { label: "Automated WhatsApp", href: "/#capabilities" },
        { label: "Zero Per-Seat CRM", href: "/affordable-customizable-crm" },
      ],
    },
    {
      title: "Solutions",
      links: [
        { label: "Inbound Lead Response", href: "/solutions/speed-to-lead" },
        { label: "B2B Sales Pipelines", href: "/#product" },
        { label: "Custom CRM Architecture", href: "/custom-crm" },
        { label: "Recruitment & Staffing", href: "/solutions/recruitment-crm" },
        { label: "Rhinover vs HubSpot", href: "/compare/rhinover-vs-hubspot" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Platform Overview", href: "/#product" },
        { label: "Qualification Matrix", href: "/#qualification-matrix" },
        { label: "How It Works (3 Steps)", href: "/#how-it-works" },
        { label: "FAQs & Tech Specs", href: "/faqs" },
        { label: "AI Documentation", href: "/llms.txt" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Rhinover", href: "/about" },
        { label: "Explore Custom Setup", href: "/onboarding" },
        { label: "Start Free Workspace", href: "/register" },
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
  ];

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.08,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  return (
    <footer className="relative bg-[#fffcf6] pt-10 sm:pt-14 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 border-t border-[#e8ece3]">
      <motion.div
        className="mx-auto max-w-7xl"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={containerVariants}
      >
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-stretch">
          {/* ================================================================= */}
          {/* LEFT CARD: Brand, Social Proof & Core Mission (Deep Spruce)     */}
          {/* ================================================================= */}
          <motion.div
            className="relative w-full lg:w-[34%] shrink-0 overflow-hidden rounded-[24px] sm:rounded-[28px] bg-gradient-to-b from-[#032327] via-[#011a1d] to-[#001315] flex flex-col justify-between p-6 sm:p-8 lg:p-9 text-white shadow-xl border border-[#0e3b40]"
            variants={itemVariants}
          >
            {/* Subtle SVG Noise & Gradient Overlay */}
            <svg
              className="absolute inset-0 w-full h-full opacity-30 pointer-events-none mix-blend-overlay z-0"
              xmlns="http://www.w3.org/2000/svg"
            >
              <filter id="rhinoverNoise">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.75"
                  numOctaves="4"
                  stitchTiles="stitch"
                />
              </filter>
              <rect width="100%" height="100%" filter="url(#rhinoverNoise)" />
            </svg>

            {/* Ambient emerald back-glow */}
            <div className="absolute -top-20 -left-20 size-72 rounded-full bg-[#134e4a]/25 blur-3xl pointer-events-none" />

            {/* TOP: Brand Wordmark + Live SLA Indicator */}
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <Link href="/" className="inline-flex items-center gap-2.5 group">
                  <Image
                    src="/logos/logo-3.png"
                    alt="Rhinover"
                    width={48}
                    height={26}
                    className="h-7 sm:h-8 w-auto object-contain brightness-0 invert transition-transform group-hover:scale-105"
                    priority
                  />
                  <span className="font-newsreader text-2xl sm:text-[26px] font-medium tracking-tight text-white group-hover:text-[#abffae] transition-colors">
                    Rhinover
                  </span>
                </Link>
              </div>
            </div>

            {/* BOTTOM: Mission Pitch, Social Cloud & Copyright */}
            <div className="relative z-10 space-y-6 pt-6">
              <div>
                <h3 className="font-newsreader text-[26px] sm:text-[30px] lg:text-[32px] font-normal leading-[1.15] text-white">
                  The system behind your growth.
                </h3>
                <p className="mt-2.5 text-xs sm:text-[13px] text-[#a1c2c6] leading-relaxed max-w-sm">
                  Connect inbound website buyers with sales reps before competitors even open their inbox.
                </p>
              </div>

              <div>
                <SocialCloud className="text-white/80 gap-3" />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pt-4 text-[11px] text-[#719195] border-t border-white/10">
                <p>&copy; {new Date().getFullYear()} Rhinover Technologies Inc.</p>
                <p className="font-mono text-[10.5px] text-[#86a6aa]">A little more human, by design.</p>
              </div>
            </div>
          </motion.div>

          {/* ================================================================= */}
          {/* RIGHT CARD: Navigation, Trust Highlights & Newsletter Card       */}
          {/* ================================================================= */}
          <motion.div
            className="w-full lg:w-[66%] flex-1 rounded-[24px] sm:rounded-[28px] bg-white border border-[#e5e9df] p-6 sm:p-9 lg:p-11 flex flex-col justify-between shadow-xs"
            variants={itemVariants}
          >
            {/* TOP: Categorized Navigation Columns (Full Width Balanced Grid) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 sm:gap-x-8 gap-y-7 sm:gap-y-8 w-full">
              {footerLinks.map((section, idx) => (
                <div key={idx} className="flex flex-col space-y-3.5">
                  <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#111827] pb-1.5 border-b border-[#f0f3ec]">
                    {section.title}
                  </h4>
                  <ul className="flex flex-col space-y-2 text-[13px] sm:text-[13.5px] font-medium text-[#4b5563]">
                    {section.links.map((link, linkIdx) => (
                      <li key={linkIdx}>
                        <Link
                          href={link.href}
                          className="hover:text-[#134e4a] transition-all inline-block hover:translate-x-1 duration-150 py-0.5 leading-snug"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* MIDDLE: Refined Platform Trust Highlights Strip */}
            <div className="my-6 sm:my-8 py-3.5 sm:py-4 px-4 sm:px-6 rounded-2xl bg-[#f9faf7] border border-[#e8ece3] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5 sm:gap-4">
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-lg bg-[#eaf3ea] flex items-center justify-center shrink-0">
                  <Image
                    src="/68002cb2338df4458e19e599_trophy.svg"
                    alt="Trophy Benchmark"
                    width={18}
                    height={18}
                    className="shrink-0"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111827]">#1 Speed-to-Lead Benchmark</p>
                  <p className="text-[11px] text-[#6b7280]">Sub-2-min automated dialer bridge</p>
                </div>
              </div>

              <div className="hidden sm:block h-7 w-px bg-[#e5e9df]" />

              <div className="flex items-center gap-3">
                <div className="size-8 rounded-lg bg-[#edf5fd] flex items-center justify-center shrink-0">
                  <Image
                    src="/68116893a6520b2eb77fa2c9_p verify-em.svg"
                    alt="Verified Telephony"
                    width={18}
                    height={18}
                    className="shrink-0"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111827]">Verified Telephony Engine</p>
                  <p className="text-[11px] text-[#6b7280]">Direct Exotel &amp; Twilio integration</p>
                </div>
              </div>

              <div className="hidden sm:block h-7 w-px bg-[#e5e9df]" />

              <div className="flex items-center gap-3">
                <div className="size-8 rounded-lg bg-[#fef7ee] flex items-center justify-center shrink-0">
                  <Image
                    src="/682e1791a330abb9e039ae4f_lock-em.svg"
                    alt="Zero Per-Seat Lock"
                    width={18}
                    height={18}
                    className="shrink-0"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111827]">Zero Per-Seat Fee Trap</p>
                  <p className="text-[11px] text-[#6b7280]">Unlimited team members</p>
                </div>
              </div>
            </div>

            {/* BOTTOM: Dedicated Newsletter & Playbook Box */}
            <div className="rounded-2xl bg-[#f7f9f5] border border-[#e5e9df] p-5 sm:p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
              <div className="max-w-md">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] border border-[#a7f3d0] px-2.5 py-0.5 text-[11px] font-semibold text-[#065f46]">
                  <span className="size-1.5 rounded-full bg-[#10b981]" />
                  Weekly Revenue Tactics
                </span>
                <div className="flex items-center gap-3 mt-1.5">
                  <div className="relative size-11 sm:size-12 shrink-0 hidden sm:flex items-center justify-center rounded-xl bg-[#eaf3ea] p-1 border border-[#cfe2cf]">
                    <Image
                      src="/689e1b2b77488696c497062f_explore pricing 1.svg"
                      alt="Speed-to-lead playbook"
                      width={44}
                      height={44}
                      className="object-contain"
                    />
                  </div>
                  <h4 className="font-newsreader text-xl sm:text-2xl font-normal text-[#111827] leading-tight">
                    Get the Speed-to-Lead Playbook
                  </h4>
                </div>
                <p className="mt-1.5 text-xs sm:text-[13px] text-[#6b7280] leading-relaxed">
                  Real conversion breakdowns, sub-2-minute SLA setups, and custom pipeline templates delivered bi-weekly.
                </p>
              </div>

              <div className="w-full lg:w-auto lg:min-w-[360px]">
                {subscribed ? (
                  <div className="rounded-xl bg-[#ecfdf5] border border-[#6ee7b7] px-4 py-3 text-center text-xs sm:text-sm font-semibold text-[#065f46] flex items-center justify-center gap-2">
                    <CheckCircle2 size={16} className="text-[#059669] shrink-0" />
                    <span>You&apos;re subscribed! The latest playbook is on its way.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 w-full">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="work@company.com"
                      required
                      aria-label="Work Email Address"
                      className="flex-1 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#134e4a] bg-white text-[#111827] border border-[#d6dcd1] placeholder:text-[#9ca3af] shadow-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#134e4a] hover:bg-[#0f3f3c] text-white px-5 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold transition-all shadow-xs hover:shadow-md inline-flex items-center justify-center gap-1.5 shrink-0 active:scale-[0.98]"
                    >
                      <span>Get Playbook</span>
                      <ArrowRight size={15} />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </footer>
  );
}

export default RhinoverTicketFooter;
