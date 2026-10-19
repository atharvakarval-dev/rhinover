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
            <div className="relative z-10 space-y-5">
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

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1b4d48] bg-[#052d2f]/90 px-3 py-1 text-[11px] font-mono tracking-wider text-[#a1c2c6] shadow-xs">
                  <span className="size-1.5 rounded-full bg-[#abffae] animate-pulse" />
                  SLA ENGINE v2.4
                </span>
              </div>

              {/* Cohesive Proof & Performance Card */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-4.5 backdrop-blur-md space-y-3.5 shadow-sm">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="size-8 rounded-lg bg-[#abffae]/10 border border-[#abffae]/20 flex items-center justify-center shrink-0">
                      <Image
                        src="/userinterviews/67feea900fe3c0b37907f19d_stars-white.svg"
                        alt="5 Stars"
                        width={20}
                        height={20}
                        className="object-contain"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white tracking-tight">4.9 / 5.0</span>
                        <span className="text-[11px] text-[#abffae] font-medium">• 1,400+ Teams</span>
                      </div>
                      <p className="text-[11px] text-[#a1c2c6]">Speed-to-lead benchmark</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[9.5px] font-mono text-white/70">
                    VERIFIED
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-2.5">
                    <p className="text-[9.5px] uppercase font-mono tracking-wider text-[#a1c2c6]">Median Response</p>
                    <p className="text-xs sm:text-sm font-bold text-[#abffae] font-mono mt-0.5">1 min 42 sec</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-2.5">
                    <p className="text-[9.5px] uppercase font-mono tracking-wider text-[#a1c2c6]">Seat Pricing</p>
                    <p className="text-xs sm:text-sm font-bold text-white font-mono mt-0.5">₹0 / seat</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-0.5 text-[11px] text-[#cadfdc]">
                  <Image
                    src="/userinterviews/67feea9151a787e40d33779c_badge-white.svg"
                    alt="Badge"
                    width={16}
                    height={16}
                    className="shrink-0 opacity-80"
                  />
                  <span>Pay for outcomes, not seats. Unlimited team access.</span>
                </div>
              </div>
            </div>

            {/* MIDDLE: Feature Illustration Showcase (Fills void space with ReOps Hero SVG & workflow target/integrate badges) */}
            <div className="relative z-10 my-4 sm:my-5 rounded-2xl bg-gradient-to-b from-white/[0.08] to-white/[0.03] border border-white/10 p-4 sm:p-5 backdrop-blur-md overflow-hidden group shadow-lg">
              {/* Subtle ambient light */}
              <div className="absolute -right-6 -bottom-6 size-32 rounded-full bg-[#abffae]/10 blur-xl pointer-events-none" />

              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#abffae]/15 border border-[#abffae]/30 px-2 py-0.5 text-[10px] font-mono text-[#abffae]">
                    <span className="size-1.5 rounded-full bg-[#abffae] animate-pulse" />
                    REVENUE OPS
                  </div>
                  <h4 className="font-newsreader text-[17px] sm:text-[19px] font-normal text-white leading-snug">
                    Zero dropped leads. Instant routing.
                  </h4>
                  <p className="text-[11.5px] text-[#a1c2c6] leading-relaxed">
                    MagnetSDK capture bridges directly to sales reps in &lt; 2 minutes.
                  </p>
                </div>

                <div className="relative size-24 sm:size-28 shrink-0 flex items-center justify-center transition-transform group-hover:scale-105 duration-200">
                  <Image
                    src="/689a648c14639c6e566902ca_ffaae869fcf3206ab69ccc6eadb95d37_ReOps-heri.svg"
                    alt="Revenue Operations Engine"
                    width={130}
                    height={130}
                    className="w-full h-full object-contain drop-shadow-md"
                  />
                </div>
              </div>

              {/* Two mini integration pills inside this card */}
              <div className="grid grid-cols-2 gap-2 pt-3 mt-3 border-t border-white/10 text-xs">
                <div className="flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/5 px-2.5 py-1.5 text-[#cadfdc]">
                  <div className="relative size-5 shrink-0 flex items-center justify-center">
                    <Image
                      src="/userinterviews/67feee67ce384b4caa8495fd_target.svg"
                      alt="Target"
                      width={18}
                      height={18}
                      className="object-contain"
                    />
                  </div>
                  <span className="text-[11px] truncate font-medium">100% Inbound Aim</span>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/5 px-2.5 py-1.5 text-[#cadfdc]">
                  <div className="relative size-5 shrink-0 flex items-center justify-center">
                    <Image
                      src="/userinterviews/67feefa7464b6bc0e77c9f53_Integrate.svg"
                      alt="Integration"
                      width={18}
                      height={18}
                      className="object-contain"
                    />
                  </div>
                  <span className="text-[11px] truncate font-medium">Telephony Bridge</span>
                </div>
              </div>
            </div>

            {/* BOTTOM: Mission Pitch, Social Cloud & Copyright */}
            <div className="relative z-10 space-y-4 pt-5 border-t border-white/10 mt-2 sm:mt-3">
              <div>
                <h3 className="font-newsreader text-[25px] sm:text-[28px] font-normal leading-[1.14] text-white">
                  The system behind your growth.
                </h3>
                <p className="mt-2 text-xs sm:text-[13px] text-[#a1c2c6] leading-relaxed">
                  Connect inbound website buyers with sales reps before competitors even open their inbox.
                </p>
              </div>

              <div className="pt-1">
                <SocialCloud className="text-white/80 gap-2.5" />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pt-3 text-[11px] text-[#719195] border-t border-white/5">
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
