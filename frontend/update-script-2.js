const fs = require('fs');
const file = 'a:/Rhinover/landing/src/components/feature-sections.tsx';
let content = fs.readFileSync(file, 'utf8');

const problemRegex = /const chaosTools = \[[\s\S]*?export function ProblemSection\(\) \{[\s\S]*?<\/section>\n  \);\n\}\n/m;
const problemReplacement = `export function ProblemSection() {
  return (
    <section className="bg-[#fafafa] px-6 md:px-12 py-28 md:py-36 font-sans border-b border-[#ebebeb]">
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-4xl md:text-[56px] leading-[1.08] font-medium tracking-tight text-[#032125] mb-6">
            The hidden cost of <span className="text-neutral-400">generic software</span>.
          </h2>
          <p className="text-[#354d51] text-xl leading-relaxed">
            You don't need another tool. You need a system that actually understands how your business operates.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Bento 1 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl p-8 border border-[#ebebeb] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col items-start"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mb-6">
              <LayoutGrid className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-xl font-semibold text-[#032125] mb-3">Scattered Context</h3>
            <p className="text-[#354d51] leading-relaxed">
              Your data is fragmented across WhatsApp, spreadsheets, and emails. Finding the truth takes hours.
            </p>
          </motion.div>

          {/* Bento 2 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-3xl p-8 border border-[#ebebeb] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col items-start"
          >
            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center mb-6">
              <Activity className="w-6 h-6 text-orange-500" />
            </div>
            <h3 className="text-xl font-semibold text-[#032125] mb-3">Dropped Balls</h3>
            <p className="text-[#354d51] leading-relaxed">
              Without automated handoffs, tasks slip through the cracks. Growth is bottlenecked by manual follow-ups.
            </p>
          </motion.div>

          {/* Bento 3 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl p-8 border border-[#ebebeb] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col items-start"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-6">
              <Settings className="w-6 h-6 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold text-[#032125] mb-3">Rigid Processes</h3>
            <p className="text-[#354d51] leading-relaxed">
              You are forced to change your successful business processes to fit how the software wants you to work.
            </p>
          </motion.div>

          {/* Hero Bento */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="md:col-span-3 mt-4 bg-[#032125] rounded-3xl p-10 md:p-16 text-center relative overflow-hidden flex flex-col items-center justify-center shadow-2xl"
          >
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#abffae]/40 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(171,255,174,0.1),_transparent_70%)] pointer-events-none" />
            
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[#abffae] text-sm font-medium mb-8 relative z-10 backdrop-blur-md shadow-sm">
              <Sparkle className="w-4 h-4" /> The Solution
            </div>
            <h3 className="text-3xl md:text-[44px] leading-tight font-medium text-white mb-6 relative z-10 tracking-tight">Rhinover brings it together.</h3>
            <p className="text-[#a1c2c6] text-lg md:text-xl relative z-10 max-w-2xl mx-auto font-light leading-relaxed">One unified operating system designed to map perfectly to your people, your processes, and your growth.</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
`;

const industryRegex = /export function IndustrySection\(\) \{[\s\S]*?<\/section>\n  \);\n\}\n/m;
const industryReplacement = `export function IndustrySection() {
  const industries = [
    { name: "Recruitment", emoji: "🎯", flow: ["Candidate", "Screening", "Interview", "Offer", "Joined"] },
    { name: "Real Estate", emoji: "🏠", flow: ["Lead", "Site Visit", "Negotiation", "Booking", "Closed"] },
    { name: "Education", emoji: "🎓", flow: ["Enquiry", "Counselling", "Application", "Admission", "Enrolled"] },
    { name: "Immigration", emoji: "✈️", flow: ["Lead", "Consultation", "Documents", "Application", "Decision"] },
    { name: "Professional Services", emoji: "💼", flow: ["Lead", "Discovery", "Proposal", "Negotiation", "Closed"] },
    { name: "Manufacturing", emoji: "🏭", flow: ["RFQ", "Quotation", "Negotiation", "Order", "Delivery"] },
  ];

  return (
    <section className="bg-[#021518] px-6 md:px-12 py-28 md:py-36 font-sans relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#abffae]/20 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(171,255,174,0.03),_transparent_60%)] pointer-events-none" />
      
      <div className="mx-auto max-w-6xl relative z-10">
        <div className="text-center mb-20">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <h2 className="text-4xl md:text-[56px] leading-[1.08] font-medium tracking-tight text-white mb-6">
              One platform.<br />Built for <span className="text-[#abffae]">how you work.</span>
            </h2>
            <p className="text-[#a1c2c6] text-xl max-w-2xl mx-auto font-light leading-relaxed">
              Every business has a unique pipeline. Rhinover adapts to yours without forcing you to write a single line of code.
            </p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {industries.map((ind, idx) => (
            <motion.div
              key={ind.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="group relative bg-[#051c20] rounded-[24px] p-8 border border-white/5 hover:border-[#abffae]/30 transition-all duration-300 hover:shadow-[0_0_30px_rgba(171,255,174,0.05)] overflow-hidden"
            >
              {/* Subtle hover glow inside card */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#abffae]/0 to-[#abffae]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl shadow-inner">
                    {ind.emoji}
                  </div>
                  <h3 className="text-xl font-medium text-white">{ind.name}</h3>
                </div>
                
                {/* Visual Pipeline Track */}
                <div className="space-y-0.5">
                  {ind.flow.map((step, stepIdx) => (
                    <div key={stepIdx} className="flex items-start gap-4">
                      <div className="flex flex-col items-center mt-1">
                        <div className={cn(
                          "w-3 h-3 rounded-full border-2",
                          stepIdx === 0 ? "bg-[#abffae] border-[#abffae] shadow-[0_0_10px_rgba(171,255,174,0.5)]" : "bg-transparent border-[#1a4a4f]"
                        )} />
                        {stepIdx < ind.flow.length - 1 && (
                          <div className="w-px h-8 bg-[#1a4a4f] my-1" />
                        )}
                      </div>
                      <span className={cn(
                        "text-[15px] font-medium leading-5 mt-[2px]",
                        stepIdx === 0 ? "text-white" : "text-[#7a9b9f]"
                      )}>
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
`;

content = content.replace(problemRegex, problemReplacement);
content = content.replace(industryRegex, industryReplacement);

fs.writeFileSync(file, content, 'utf8');
console.log('Update complete.');
