"use client";

import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { ArrowRight, Menu, X, Sparkle } from "lucide-react";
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
          <a href="/login" className="text-sm font-medium text-spruce-900 hover:text-spruce-500 transition-colors">
            Sign in
          </a>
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
    <section className="relative py-32 md:py-48 overflow-hidden bg-[var(--color-spruce-900,#032125)] text-white border-y border-[var(--color-spruce-700,#0b363b)] selection:bg-[var(--color-verdant-300,#abffae)] selection:text-[var(--color-spruce-900,#032125)]">
      {/* Subtle Background Rhino Logo from the left */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none transform -translate-x-1/3 scale-[2.5] md:scale-[3] w-[400px] h-[400px]">
        <Image 
          src="/logos/logo-3.png" 
          alt="Rhinover Background Logo" 
          fill
          className="object-contain"
        />
      </div>
      
      {/* Background gradients for premium feel */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,_rgba(67,114,120,0.15),_transparent_60%)] pointer-events-none transform translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-1/4 w-[800px] h-[400px] bg-[radial-gradient(ellipse_at_bottom,_rgba(171,255,174,0.05),_transparent_60%)] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 text-center relative z-10 flex flex-col items-center">
        <div className="inline-flex items-center gap-[8px] px-[16px] py-[8px] rounded-[2px] bg-white/5 border border-white/10 text-[var(--color-verdant-300,#abffae)] text-[14px] font-[475] mb-[32px] backdrop-blur-md shadow-sm">
          <Sparkle className="w-[16px] h-[16px]" strokeWidth={1.5} /> Ready to scale?
        </div>
        
        <h2 className="text-4xl md:text-[64px] leading-[1.05] font-[475] tracking-[0.004em] mb-8 text-[var(--color-pure-white,#ffffff)]">
          Build the system behind your growth.
        </h2>
        
        <p className="text-[18px] md:text-[22px] text-[var(--color-spruce-200,#a1c2c6)] mb-12 max-w-3xl mx-auto leading-[1.4] font-[475]">
          Start with Rhinover for free, or let us build a CRM around the exact way your business operates.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-[16px] justify-center items-center w-full sm:w-auto">
          <Button 
            onClick={() => window.location.href = '/onboarding'} 
            size="lg" 
            className="w-full sm:w-auto bg-[var(--color-verdant-300,#abffae)] text-[var(--color-spruce-900,#032125)] hover:bg-[var(--color-verdant-300,#abffae)] hover:ring-4 hover:ring-[var(--color-verdant-300,#abffae)]/30 rounded-[2px] px-10 text-[16px] font-[500] h-[56px] transition-all shadow-[0_0_20px_rgba(171,255,174,0.2)]"
          >
            Build a Custom CRM <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <Button 
            onClick={() => window.location.href = '/onboarding'} 
            size="lg" 
            variant="outline" 
            className="w-full sm:w-auto border-[var(--color-spruce-700,#0b363b)] text-white hover:bg-white/5 hover:ring-4 hover:ring-[var(--color-spruce-700,#0b363b)]/50 rounded-[2px] px-10 text-[16px] font-[500] h-[56px] bg-[var(--color-spruce-800,#072b2f)] transition-all"
          >
            Start Free
          </Button>
        </div>
      </div>
    </section>
  );
};
