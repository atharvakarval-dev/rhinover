"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/landing/ui/button";
import { ArrowRight, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-cream-warm/95 backdrop-blur-md border-b border-charcoal-100 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300">
            <Image src="/logos/logo-4.png" alt="Rhinover Logo" width={48} height={48} className="object-contain" />
          </div>
          <span className="text-xl font-medium tracking-tight text-[#0b363b]">Rhinover</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {["Product", "Solutions", "How It Works", "Pricing", "Resources"].map((item) => (
            <Link
              key={item}
              href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              className="text-sm font-medium text-spruce-900 hover:text-spruce-500 transition-colors"
            >
              {item}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-spruce-900 hover:text-spruce-500 transition-colors">
            Sign in
          </Link>
          <Button onClick={() => window.location.href = '/onboarding'} className="bg-verdant-300 text-spruce-900 hover:bg-verdant-300 hover:ring-4 hover:ring-verdant-300 rounded-full px-5 h-9 font-medium shadow-none transition-all">
            Build Your CRM
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 text-zinc-600"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 bg-white border-b border-gray-100 shadow-xl py-6 px-6 flex flex-col gap-4 md:hidden"
          >
            {["Product", "Solutions", "How It Works", "Pricing", "Resources"].map((item) => (
              <Link
                key={item}
                href={`#${item.toLowerCase().replace(/ /g, "-")}`}
                className="text-lg font-medium text-zinc-800 py-2 border-b border-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item}
              </Link>
            ))}
            <div className="flex flex-col gap-3 mt-4">
              <Button onClick={() => window.location.href = '/login'} variant="outline" className="w-full justify-center text-spruce-900 border-charcoal-100">Sign in</Button>
              <Button onClick={() => window.location.href = '/onboarding'} className="w-full justify-center bg-verdant-300 text-spruce-900 font-medium">Build Your CRM</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Bottom CTA for Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-cream-warm/95 backdrop-blur-md border-t border-charcoal-100 z-50">
        <Button onClick={() => window.location.href = '/onboarding'} className="w-full bg-verdant-300 text-spruce-900 hover:bg-verdant-300 h-12 rounded-full font-medium shadow-none text-base">
          Build Your CRM &rarr;
        </Button>
      </div>
    </nav>
  );
};

export const Footer = () => {
  return (
    <footer className="bg-spruce-abyss border-t border-spruce-900 pt-20 pb-10 px-6 md:px-12 text-white">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-12 md:gap-8">
        <div className="col-span-1 md:col-span-2">
          <Link href="/" className="flex items-center gap-2 mb-4 group">
            <div className="flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300">
              <Image src="/logos/logo-3.png" alt="Rhinover Logo" width={48} height={48} className="object-contain" />
            </div>
            <span className="text-2xl font-medium tracking-tight text-white">Rhinover</span>
          </Link>
          <p className="text-spruce-200 font-medium mb-6">The System Behind Your Growth</p>
          <div className="flex gap-4">
            {/* Social Icons Placeholder */}
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center hover:bg-zinc-300 cursor-pointer transition-colors"></div>
            ))}
          </div>
        </div>
        
        <div>
          <h4 className="font-semibold text-white mb-4">Product</h4>
          <ul className="space-y-3">
            {["Overview", "Features", "Automations", "Integrations", "Pricing"].map(i => (
              <li key={i}><Link href="#" className="text-spruce-200 hover:text-white text-sm transition-colors">{i}</Link></li>
            ))}
          </ul>
        </div>
        
        <div>
          <h4 className="font-semibold text-white mb-4">Company</h4>
          <ul className="space-y-3">
            {["About Us", "Careers", "Blog", "Contact", "Partners"].map(i => (
              <li key={i}><Link href="#" className="text-spruce-200 hover:text-white text-sm transition-colors">{i}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">Legal</h4>
          <ul className="space-y-3">
            {["Privacy Policy", "Terms of Service", "Cookie Policy", "Security"].map(i => (
              <li key={i}><Link href="#" className="text-spruce-200 hover:text-white text-sm transition-colors">{i}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-spruce-900 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-spruce-500">
        <p>© {new Date().getFullYear()} Rhinover Inc. All rights reserved.</p>
        <p>Built for growing teams.</p>
      </div>
    </footer>
  );
};

export const CTA = () => {
  return (
    <section className="relative py-32 overflow-hidden bg-spruce-900 text-white">
      {/* Subtle Background Geometric Rhino Mark */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none transform scale-150 translate-x-1/4">
        <svg viewBox="0 0 24 24" fill="none" className="w-[800px] h-[800px] text-white">
          <path d="M4 14L8 6L14 18L20 10" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      
      <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
        <h2 className="text-4xl md:text-6xl font-medium tracking-tight mb-6">Build Your CRM. Build Your Growth.</h2>
        <p className="text-xl text-spruce-200 mb-10 max-w-2xl mx-auto">
          Stop adapting your business to software. Build a system around the way you actually work.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button onClick={() => window.location.href = '/onboarding'} size="lg" className="bg-verdant-300 text-spruce-900 hover:bg-verdant-300 hover:ring-4 hover:ring-verdant-300 rounded-full px-8 text-base font-medium h-14 transition-shadow">
            Build Your CRM &rarr;
          </Button>
          <Button size="lg" variant="outline" className="border-spruce-700 text-white hover:bg-transparent hover:ring-4 hover:ring-spruce-700 rounded-full px-8 text-base font-medium h-14 bg-transparent transition-shadow">
            See How It Works
          </Button>
        </div>
      </div>
    </section>
  );
};
