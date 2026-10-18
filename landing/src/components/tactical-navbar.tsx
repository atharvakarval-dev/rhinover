"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Menu, X } from "lucide-react";

const navItems = [
  { label: "Product", href: "/#product" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Speed-to-Lead", href: "/solutions/speed-to-lead" },
  { label: "Custom CRM", href: "/custom-crm" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQs", href: "/faqs" },
];

export function TacticalNavbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 font-sans ${
        scrolled
          ? "bg-[#fffcf6]/95 backdrop-blur-md border-b border-[#ebebeb] py-3.5 shadow-xs"
          : "bg-[#fffcf6]/80 backdrop-blur-sm border-b border-[#ebebeb]/60 py-4"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 md:px-12">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="Rhinover home">
          <div className="flex items-center justify-center transform group-hover:rotate-6 transition-transform duration-300">
            <Image
              src="/logos/logo-4.png"
              alt="Rhinover Logo"
              width={36}
              height={36}
              className="h-8 w-auto object-contain"
              priority
            />
          </div>
          <span className="text-xl font-medium tracking-tight text-[#0b363b]">
            Rhinover
          </span>
        </Link>

        {/* Clean, Non-crowded Navigation Links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main Navigation">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-[#032125] hover:text-[#437278] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-5 shrink-0">
          <Link
            href="/login"
            className="text-sm font-medium text-[#032125] hover:text-[#437278] transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/onboarding"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium bg-[#abffae] text-[#032125] hover:bg-[#abffae] hover:ring-4 hover:ring-[#abffae]/50 transition-all shadow-none"
          >
            <span>Build Your CRM</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="rounded p-2 text-[#032125] hover:bg-[#ebebeb]/50 md:hidden transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#ebebeb] bg-[#fffcf6] px-6 py-6 md:hidden shadow-lg animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col divide-y divide-[#ebebeb]/60">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="py-3 text-base font-medium text-[#032125] hover:text-[#437278]"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-3 pt-2">
            <Link
              href="/login"
              className="flex h-11 items-center justify-center rounded-full border border-[#ebebeb] bg-white text-sm font-medium text-[#032125] hover:bg-[#fafafa]"
              onClick={() => setMobileOpen(false)}
            >
              Sign in
            </Link>
            <Link
              href="/onboarding"
              className="flex h-11 items-center justify-center rounded-full bg-[#abffae] text-sm font-medium text-[#032125] hover:ring-4 hover:ring-[#abffae]/50"
              onClick={() => setMobileOpen(false)}
            >
              Build Your CRM &rarr;
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default TacticalNavbar;
