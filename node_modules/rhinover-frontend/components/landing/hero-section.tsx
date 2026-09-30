"use client";

import React from "react";
import { Button } from "@/components/landing/ui/button";
import { motion } from "framer-motion";
import CrowdCanvas from "./CrowdCanvas";
import { ArrowRight, BarChart3, CheckCircle2, TrendingUp, Users } from "lucide-react";

export const Hero = () => {
  return (
    <section className="relative min-h-screen pt-32 pb-20 overflow-hidden bg-background">
      {/* Background Crowd Canvas */}
      <div className="absolute inset-x-0 bottom-0 h-[65vh] z-0 pointer-events-none [mask-image:linear-gradient(to_bottom,transparent_0%,black_40%)]">
        <CrowdCanvas src="https://cdn.21st.dev/assets/localized/abdb8990a7bef8c2f5af3e45f0a3c969c4b0603fba8be92e81347de4ea4e1ed7.png" />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 flex flex-col items-center">
        {/* Copy Section */}
        <div className="text-center max-w-4xl mx-auto mb-16 pt-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block py-1 px-3 rounded-[2px] bg-charcoal-mist text-spruce-mist text-xs font-semibold tracking-wider uppercase mb-6 border border-charcoal-100">
              The business system built around you
            </span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-[40px] md:text-7xl font-medium tracking-tight text-spruce-900 mb-6 leading-[1.1]"
          >
            The System Behind <br className="hidden md:block" /> Your Growth
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl md:text-2xl text-spruce-mist mb-4 font-medium"
          >
            A CRM that adapts to the way your business works — not the other way around.
          </motion.p>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-lg text-spruce-mist mb-10 max-w-2xl mx-auto"
          >
            Bring leads, customers, deals, workflows, and follow-ups into one intelligent system designed around your business.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button onClick={() => window.location.href = '/onboarding'} size="lg" className="bg-verdant-300 text-spruce-900 hover:bg-verdant-300 hover:ring-4 hover:ring-verdant-300 rounded-full px-8 text-base font-medium h-14 w-full sm:w-auto shadow-none transition-shadow">
              Build Your CRM &rarr;
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-spruce-900 text-spruce-900 hover:bg-transparent hover:ring-4 hover:ring-white rounded-full px-8 text-base font-medium h-14 w-full sm:w-auto shadow-none transition-shadow">
              See How It Works
            </Button>
          </motion.div>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="mt-6 text-sm text-spruce-mist font-medium"
          >
            Set up around your workflow. No generic CRM experience required.
          </motion.p>
        </div>

        {/* Dashboard Visual removed as requested */}
      </div>
    </section>
  );
};
