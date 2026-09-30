const fs = require('fs');
const file = 'a:/Rhinover/landing/src/components/feature-sections.tsx';
let content = fs.readFileSync(file, 'utf8');

// Add imports
if (!content.includes('framer-motion')) {
  content = content.replace('import type { ReactNode } from "react";', 'import React, { type ReactNode } from "react";\nimport { motion } from "framer-motion";');
}
content = content.replace(
  'import { Sparkle } from "lucide-react";',
  'import { Sparkle, ChevronRight, Users, Building2, GraduationCap, Globe, Briefcase, Factory, LayoutGrid, Activity, Settings } from "lucide-react";'
);

// Replace ProblemSection dummy
const problemDummyRegex = /export function ProblemSection\(\) \{ return null; \}/;
const problemSectionCode = `export function ProblemSection() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
    },
  };

  return (
    <section className="relative w-full bg-[#fafafa] py-[96px] px-6 md:px-12 border-b border-[#ebebeb] overflow-hidden selection:bg-[var(--color-verdant-300,#abffae)] selection:text-[var(--color-spruce-900,#032125)]">
      <div className="mx-auto max-w-[1200px] relative z-10 flex flex-col gap-[64px] md:gap-[96px]">
        
        <header className="flex flex-col gap-[20px] max-w-2xl mx-auto text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 16 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            viewport={{ once: true, margin: "-100px" }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-[40px] md:text-[48px] leading-[1.13] font-[475] tracking-[0.004em] text-[var(--color-spruce-900,#032125)] m-0"
          >
            The hidden cost of <span className="text-neutral-400">generic software.</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }} 
            whileInView={{ opacity: 1 }} 
            viewport={{ once: true }} 
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-[18px] leading-[1.38] font-[475] tracking-[0.011em] text-[#354d51] m-0"
          >
            You don't need another tool. You need a system that actually understands how your business operates.
          </motion.p>
        </header>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-[24px]"
        >
          {/* Bento 1 */}
          <motion.article 
            variants={itemVariants}
            className="group flex flex-col gap-[24px] bg-white border border-[#ebebeb] hover:border-[var(--color-spruce-300,#7a9b9f)] p-[32px] rounded-[2px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300"
          >
            <div className="w-[48px] h-[48px] rounded-[2px] bg-red-50 flex items-center justify-center">
              <LayoutGrid className="w-[24px] h-[24px] text-red-500" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-[24px] leading-[1.13] font-[475] tracking-[0.008em] text-[var(--color-spruce-900,#032125)] mb-[12px]">Scattered Context</h3>
              <p className="text-[16px] leading-[1.5] text-[#354d51] m-0">
                Your data is fragmented across WhatsApp, spreadsheets, and emails. Finding the truth takes hours.
              </p>
            </div>
          </motion.article>

          {/* Bento 2 */}
          <motion.article 
            variants={itemVariants}
            className="group flex flex-col gap-[24px] bg-white border border-[#ebebeb] hover:border-[var(--color-spruce-300,#7a9b9f)] p-[32px] rounded-[2px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300"
          >
            <div className="w-[48px] h-[48px] rounded-[2px] bg-orange-50 flex items-center justify-center">
              <Activity className="w-[24px] h-[24px] text-orange-500" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-[24px] leading-[1.13] font-[475] tracking-[0.008em] text-[var(--color-spruce-900,#032125)] mb-[12px]">Dropped Balls</h3>
              <p className="text-[16px] leading-[1.5] text-[#354d51] m-0">
                Without automated handoffs, tasks slip through the cracks. Growth is bottlenecked by manual follow-ups.
              </p>
            </div>
          </motion.article>

          {/* Bento 3 */}
          <motion.article 
            variants={itemVariants}
            className="group flex flex-col gap-[24px] bg-white border border-[#ebebeb] hover:border-[var(--color-spruce-300,#7a9b9f)] p-[32px] rounded-[2px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300"
          >
            <div className="w-[48px] h-[48px] rounded-[2px] bg-blue-50 flex items-center justify-center">
              <Settings className="w-[24px] h-[24px] text-blue-500" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-[24px] leading-[1.13] font-[475] tracking-[0.008em] text-[var(--color-spruce-900,#032125)] mb-[12px]">Rigid Processes</h3>
              <p className="text-[16px] leading-[1.5] text-[#354d51] m-0">
                You are forced to change your successful business processes to fit how the software wants you to work.
              </p>
            </div>
          </motion.article>

          {/* Hero Bento */}
          <motion.article 
            variants={itemVariants}
            className="md:col-span-3 bg-[var(--color-spruce-900,#032125)] rounded-[2px] p-[40px] md:p-[64px] text-center relative overflow-hidden flex flex-col items-center justify-center shadow-2xl"
          >
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[var(--color-verdant-300,#abffae)]/40 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(171,255,174,0.1),_transparent_70%)] pointer-events-none" />
            
            <div className="inline-flex items-center gap-[8px] px-[16px] py-[8px] rounded-[2px] bg-white/5 border border-white/10 text-[var(--color-verdant-300,#abffae)] text-[14px] font-[475] mb-[32px] relative z-10 backdrop-blur-md shadow-sm">
              <Sparkle className="w-[16px] h-[16px]" strokeWidth={1.5} /> The Solution
            </div>
            <h3 className="text-[32px] md:text-[44px] leading-[1.13] font-[475] text-white mb-[24px] relative z-10 tracking-[0.004em]">Rhinover brings it together.</h3>
            <p className="text-[var(--color-spruce-200,#a1c2c6)] text-[18px] md:text-[20px] relative z-10 max-w-2xl mx-auto font-[475] leading-[1.38]">One unified operating system designed to map perfectly to your people, your processes, and your growth.</p>
          </motion.article>
        </motion.div>
      </div>
    </section>
  );
}`;

// Replace IndustrySection dummy
const industryDummyRegex = /export function IndustrySection\(\) \{ return null; \}/;
const industrySectionCode = `export function IndustrySection() {
  const industries = [
    { name: "Recruitment", icon: Users, flow: ["Candidate", "Screening", "Interview", "Offer", "Joined"] },
    { name: "Real Estate", icon: Building2, flow: ["Lead", "Site Visit", "Negotiation", "Booking", "Closed"] },
    { name: "Education", icon: GraduationCap, flow: ["Enquiry", "Counselling", "Application", "Admission", "Enrolled"] },
    { name: "Immigration", icon: Globe, flow: ["Lead", "Consultation", "Documents", "Application", "Decision"] },
    { name: "Professional Services", icon: Briefcase, flow: ["Lead", "Discovery", "Proposal", "Negotiation", "Closed"] },
    { name: "Manufacturing", icon: Factory, flow: ["RFQ", "Quotation", "Negotiation", "Order", "Delivery"] },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
    },
  };

  return (
    <section className="relative w-full bg-[var(--color-spruce-900,#032125)] py-[96px] px-6 md:px-12 overflow-hidden selection:bg-[var(--color-verdant-300,#abffae)] selection:text-[var(--color-spruce-900,#032125)]">
      <div 
        className="absolute top-0 right-0 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,_rgba(67,114,120,0.08),_transparent_70%)] pointer-events-none transform translate-x-1/3 -translate-y-1/3" 
        aria-hidden="true"
      />

      <div className="mx-auto max-w-[1200px] relative z-10 flex flex-col gap-[64px] md:gap-[96px]">
        
        <header className="flex flex-col gap-[20px] max-w-2xl">
          <motion.h2 
            initial={{ opacity: 0, y: 16 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            viewport={{ once: true, margin: "-100px" }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-[40px] md:text-[48px] leading-[1.13] font-[475] tracking-[0.004em] text-[var(--color-pure-white,#ffffff)] m-0"
          >
            One platform.<br />
            Built for how you <span className="text-[var(--color-verdant-300,#abffae)]">work.</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }} 
            whileInView={{ opacity: 1 }} 
            viewport={{ once: true }} 
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-[18px] leading-[1.38] font-[475] tracking-[0.011em] text-[var(--color-spruce-200,#a1c2c6)] m-0"
          >
            Every business has a unique pipeline. Rhinover adapts to yours.
          </motion.p>
        </header>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[24px]"
        >
          {industries.map((ind) => {
            const Icon = ind.icon;
            return (
              <motion.article
                key={ind.name}
                variants={itemVariants}
                tabIndex={0}
                className="group flex flex-col gap-[24px] bg-[var(--color-spruce-700,#0b363b)] border border-[var(--color-spruce-700,#0b363b)] hover:border-[var(--color-spruce-500,#437278)] p-[32px] rounded-[2px] transition-colors duration-300 outline-none focus-visible:ring-[4px] focus-visible:ring-[var(--color-spruce-500,#437278)]/40 cursor-default"
              >
                <div className="flex items-center gap-[12px]">
                  {/* Styled with Spruce 200 for icon outlines on dark surfaces and a thin 1.5 stroke */}
                  <Icon 
                    className="w-[24px] h-[24px] text-[var(--color-spruce-200,#a1c2c6)] shrink-0" 
                    strokeWidth={1.5} 
                    aria-hidden="true" 
                  />
                  <h3 className="text-[24px] leading-[1.13] font-[475] tracking-[0.008em] text-[var(--color-pure-white,#ffffff)] m-0">
                    {ind.name}
                  </h3>
                </div>
                
                <ul 
                  className="flex flex-wrap items-center gap-[8px] m-0 p-0 list-none" 
                  aria-label={\`Pipeline steps for \${ind.name}\`}
                >
                  {ind.flow.map((step, stepIdx) => (
                    <li key={step} className="flex items-center gap-[8px]">
                      <span className="px-[8px] py-[4px] bg-[var(--color-spruce-900,#032125)] text-[var(--color-spruce-200,#a1c2c6)] text-[14px] leading-[1.38] font-[475] tracking-[0.014em] rounded-[2px] border border-[var(--color-spruce-900,#032125)] group-hover:border-[var(--color-spruce-500,#437278)]/30 transition-colors duration-300">
                        {step}
                      </span>
                      
                      {stepIdx < ind.flow.length - 1 && (
                        <ChevronRight 
                          className="w-[14px] h-[14px] text-[var(--color-spruce-500,#437278)] shrink-0" 
                          strokeWidth={2}
                          aria-hidden="true" 
                        />
                      )}
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}`;

content = content.replace(problemDummyRegex, problemSectionCode);
content = content.replace(industryDummyRegex, industrySectionCode);

fs.writeFileSync(file, content, 'utf8');
console.log('Update complete.');
