"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "./ui/button";

const navItems = [
  { label: "Product", href: "/#product" },
  { label: "Affordable CRM", href: "/affordable-customizable-crm" },
  { label: "Speed-to-Lead", href: "/solutions/speed-to-lead" },
  { label: "Custom CRM", href: "/custom-crm" },
  { label: "Compare", href: "/compare/rhinover-vs-hubspot" },
  { label: "FAQs", href: "/#faqs" },
];

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-[#e9eee8] bg-[#fffcf6]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-2" aria-label="Rhinover home">
          <Image src="/logos/logo-4.png" alt="" width={48} height={22} className="h-[22px] w-12 object-contain" />
          <span className="text-lg font-semibold tracking-tight text-[#0b363b]">Rhinover</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-[13px] font-medium text-[#42584a] transition-colors hover:text-[#032125]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <Link href="/login" className="text-[13px] font-medium text-[#42584a] transition-colors hover:text-[#032125]">Sign in</Link>
          <Link href="/register" className="inline-flex h-10 items-center gap-1 rounded-full bg-[#123e34] px-5 text-[12px] font-semibold text-white transition hover:bg-[#1b5144]">Start free <ArrowRight size={14}/></Link>
        </div>

        <button aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileMenuOpen} className="rounded-md p-2 text-[#25483d] hover:bg-[#eef3ed] md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="size-5"/> : <Menu className="size-5"/>}
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="absolute left-0 right-0 top-full flex flex-col gap-1 border-b border-[#e5ebe4] bg-[#fffcf6] px-5 py-4 shadow-lg md:hidden">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="border-b border-[#edf0ea] py-3 text-sm font-medium text-[#25483d]"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-11 rounded-full border-[#b9c9bc] text-[#25483d]" onClick={() => { window.location.href = "/login"; setMobileMenuOpen(false); }}>Sign in</Button>
            <Button className="h-11 rounded-full bg-[#123e34] text-white" onClick={() => { window.location.href = "/register"; setMobileMenuOpen(false); }}>Start free</Button>
          </div>
        </motion.div>}
      </AnimatePresence>
    </nav>
  );
};

export const Footer = () => (
  <footer className="bg-[#00191c] px-5 pb-8 pt-16 text-white sm:px-8 lg:px-12">
    <div className="mx-auto grid max-w-[1200px] gap-10 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <Link href="/" className="mb-4 inline-flex items-center gap-2">
          <Image src="/logos/logo-3.png" alt="" width={48} height={22} className="h-[22px] w-12 object-contain" />
          <span className="text-xl font-semibold tracking-tight">Rhinover</span>
        </Link>
        <p className="max-w-sm text-sm leading-6 text-[#a1c2c6]">Keep the details close. Make the next step clear.</p>
      </div>
      <div>
        <h2 className="mb-4 text-sm font-semibold">Product & Solutions</h2>
        <div className="flex flex-col items-start gap-3 text-sm text-[#a1c2c6]">
          <Link href="/affordable-customizable-crm" className="hover:text-white">Affordable Customizable CRM</Link>
          <Link href="/solutions/speed-to-lead" className="hover:text-white">Speed-to-Lead System</Link>
          <Link href="/custom-crm" className="hover:text-white">Custom CRM</Link>
          <Link href="/solutions/recruitment-crm" className="hover:text-white">Recruitment CRM</Link>
          <Link href="/compare/rhinover-vs-hubspot" className="hover:text-white">Rhinover vs HubSpot</Link>
          <Link href="/llms.txt" className="hover:text-white text-xs opacity-80">AI Documentation (llms.txt)</Link>
        </div>
      </div>
      <div>
        <h2 className="mb-4 text-sm font-semibold">Company</h2>
        <div className="flex flex-col items-start gap-3 text-sm text-[#a1c2c6]">
          <Link href="/about" className="hover:text-white">About Rhinover</Link>
          <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white">Terms of Service</Link>
          <Link href="/#how-it-works" className="hover:text-white">How it works</Link>
          <Link href="/#faqs" className="hover:text-white">FAQs</Link>
        </div>
      </div>
      <div>
        <h2 className="mb-4 text-sm font-semibold">Get started</h2>
        <div className="flex flex-col items-start gap-3 text-sm text-[#a1c2c6]">
          <Link href="/register" className="hover:text-white">Start with the free CRM</Link>
          <Link href="/onboarding" className="hover:text-white">Build a custom CRM</Link>
          <Link href="/login" className="hover:text-white">Sign in</Link>
        </div>
      </div>
    </div>
    <div className="mx-auto mt-12 flex max-w-[1200px] flex-col gap-3 border-t border-[#173b3d] pt-5 text-xs text-[#779194] sm:flex-row sm:items-center sm:justify-between">
      <p>© {new Date().getFullYear()} Rhinover. All rights reserved.</p>
      <div className="flex items-center gap-4">
        <Link href="/privacy" className="hover:text-[#a1c2c6]">Privacy Policy</Link>
        <span>•</span>
        <Link href="/terms" className="hover:text-[#a1c2c6]">Terms of Service</Link>
        <span>•</span>
        <span>A little more human, by design.</span>
      </div>
    </div>
  </footer>
);

export const CTA = () => (
  <section className="relative overflow-hidden bg-[#032125] px-5 py-20 text-center sm:px-8 sm:py-24 lg:px-12">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(171,255,174,.12),transparent_58%)]" />
    <div className="relative mx-auto max-w-[760px]">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[.16em] text-[#abffae]">Made for the conversations that move work forward</p>
      <h2 className="text-3xl font-medium leading-tight tracking-[-.03em] text-white sm:text-5xl">Keep the conversation going.</h2>
      <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#b5c9c4] sm:text-lg">Start with the people and deals you have today. Shape the rest around how your team works.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#abffae] px-6 text-sm font-semibold text-[#032125] transition hover:bg-[#95ed99]">Start with the free CRM <ArrowRight size={16}/></Link>
        <Link href="/onboarding" className="inline-flex h-12 items-center justify-center rounded-full border border-[#668280] px-6 text-sm font-medium text-white transition hover:bg-white/10">Explore a custom build</Link>
      </div>
    </div>
  </section>
);

export { RhinoverTicketFooter } from "./rhinover-ticket-footer";

