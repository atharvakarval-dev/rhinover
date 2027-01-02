"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";

const navItems = [
  { label: "AI Agents", href: "/#ai-agents" },
  { label: "Pipeline", href: "/#pipeline" },
  { label: "Integrations", href: "/#integrations" },
  { label: "Speed-to-Lead", href: "/solutions/speed-to-lead" },
  { label: "Custom CRM", href: "/custom-crm" },
  { label: "Pricing", href: "/affordable-customizable-crm" },
];

export function TacticalNavbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 15);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Automatically close mobile menu when navigating
  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-200 font-sans ${
        scrolled || mobileOpen
          ? "bg-[#fffcf6]/95 backdrop-blur-md border-b border-[#e5ebe4] shadow-[0_4px_20px_-4px_rgba(3,33,37,0.06)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 transition-opacity hover:opacity-90"
          aria-label="Rhinover home"
        >
          <Image
            src="/logos/logo-4.png"
            alt="Rhinover Logo"
            width={48}
            height={24}
            className="h-6 w-auto object-contain"
            priority
          />
          <span className="text-[19px] font-semibold tracking-tight text-[#0b363b]">
            Rhinover
          </span>
        </Link>

        {/* Clean Desktop Navigation Links */}
        <nav
          className="hidden lg:flex items-center gap-6 xl:gap-8"
          aria-label="Main Navigation"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-[13px] xl:text-[14px] font-medium text-[#42584a] hover:text-[#0b363b] transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link
            href="/login"
            className="hidden md:inline-flex text-[13px] font-medium text-[#42584a] hover:text-[#0b363b] transition-colors whitespace-nowrap"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="group hidden sm:inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#123e34] px-5 text-[13px] font-semibold text-white transition-all duration-200 hover:bg-[#1b5144] hover:shadow-[0_4px_14px_rgba(18,62,52,0.22)] active:scale-[0.98] whitespace-nowrap"
          >
            <span>Start free</span>
            <ArrowRight
              size={13}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>

          {/* Mobile Menu Button - visible below lg breakpoint (1024px) */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="rounded-lg p-2 text-[#17382e] hover:bg-[#e9eee8] lg:hidden transition-colors focus:outline-none"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer with smooth Framer Motion animation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute left-0 right-0 top-full border-b border-[#e5ebe4] bg-[#fffcf6] px-5 py-5 shadow-xl shadow-[#032125]/5 lg:hidden"
          >
            <div className="flex flex-col divide-y divide-[#edf0ea]">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="py-3 text-[15px] font-medium text-[#25483d] hover:text-[#0b363b] transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 pt-2">
              <Link
                href="/login"
                className="flex h-11 items-center justify-center rounded-full border border-[#b9c9bc] bg-white text-[13px] font-medium text-[#25483d] hover:bg-[#f6f8f5] transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#123e34] text-[13px] font-semibold text-white hover:bg-[#1b5144] shadow-xs transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                <span>Start free</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="mt-3.5 text-center">
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-1 text-xs text-[#505f52] hover:text-[#0b363b] underline underline-offset-4"
                onClick={() => setMobileOpen(false)}
              >
                Need a custom build? Explore custom CRM &rarr;
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default TacticalNavbar;
