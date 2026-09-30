const fs = require('fs');
const file = 'a:/Rhinover/landing/src/components/info-sections.tsx';
let content = fs.readFileSync(file, 'utf8');

const analyticsRegex = /export const AnalyticsSection = \(\) => \{[\s\S]*?\};\n/;
const analyticsReplacement = `export const AnalyticsSection = () => {
  return (
    <section className="py-24 bg-[#fffcf6] overflow-hidden font-sans border-t border-[#ebebeb]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          <div className="flex flex-col items-start text-left">
            <h2 className="text-4xl md:text-[56px] leading-[1.05] font-medium tracking-tight mb-6 text-[#032125]">
              Build workflows in <span className="text-[#123a88]">plain language</span>.
            </h2>
            <p className="text-[#354d51] text-[18px] leading-[1.6] mb-8 max-w-lg">
              Find the customer, context and information your team needs instantly. Tell Rhinover what process you want to run, and watch it build the perfect workflow.
            </p>
            <div className="flex items-center gap-4">
              <Button onClick={() => window.location.href = '/onboarding'} className="rounded-[2px] bg-[#0b363b] hover:bg-[#0b363b]/90 text-white px-6 py-2 shadow-none transition-all font-medium h-12">
                Build a Custom CRM
              </Button>
            </div>
          </div>

          <div className="bg-[#ffffff] border border-[#ebebeb] rounded-xl p-8 shadow-sm flex flex-col items-center justify-center space-y-4">
            <div className="w-full flex justify-between items-center bg-[#fafafa] p-4 rounded-lg border border-[#ebebeb]">
              <span className="font-medium text-[#032125]">Describe what you want</span>
            </div>
            
            <div className="w-px h-6 bg-[#ebebeb]" />
            
            <div className="w-full flex justify-between items-center bg-[#fafafa] p-4 rounded-lg border border-[#ebebeb]">
              <span className="font-medium text-[#032125]">Rhinover understands it</span>
            </div>
            
            <div className="w-px h-6 bg-[#ebebeb]" />
            
            <div className="w-full flex justify-between items-center bg-[#fafafa] p-4 rounded-lg border border-[#ebebeb]">
              <span className="font-medium text-[#032125]">Workflow generated</span>
            </div>
            
            <div className="w-px h-6 bg-[#ebebeb]" />
            
            <div className="w-full flex justify-between items-center bg-[#fafafa] p-4 rounded-lg border border-[#ebebeb]">
              <span className="font-medium text-[#032125]">Review & Activate</span>
            </div>

            <p className="text-center text-[#437278] font-medium mt-6">
              From an idea to a working workflow in minutes.
            </p>
          </div>
          
        </div>
      </div>
    </section>
  );
};
`;

const howItWorksRegex = /const howItWorksItems: TimelineItem\[\] = \[[\s\S]*?export const HowItWorksSection = \(\) => \{[\s\S]*?\};\n/;
const howItWorksReplacement = `const howItWorksItems: TimelineItem[] = [
  {
    id: "step-1",
    label: "Phase 1",
    title: "01 — Tell us how you work",
    description: "Show us your teams, processes, tools and the way work moves through your business.",
    icon: <BarChart3 className="w-5 h-5 text-[#032125]" />
  },
  {
    id: "step-2",
    label: "Phase 2",
    title: "02 — Make Rhinover yours",
    description: "Configure your data, workflows, automations, permissions and integrations — or let our team build them for you.",
    icon: <Zap className="w-5 h-5 text-[#032125]" />
  },
  {
    id: "step-3",
    label: "Phase 3",
    title: "03 — Run your business",
    description: "Bring everything into one connected system and keep improving it as your business grows.",
    icon: <CheckCircle2 className="w-5 h-5 text-[#032125]" />
  }
];

export const HowItWorksSection = () => {
  return (
    <section className="py-24 bg-[#fffcf6] font-sans">
      <div className="max-w-4xl mx-auto px-6 md:px-12 text-center mb-16">
        <h2 className="text-4xl md:text-[52px] leading-[1.05] font-medium tracking-tight text-[#032125] mb-6">
          From your process to your system.
        </h2>
      </div>
      <div className="max-w-3xl mx-auto px-6 md:px-12">
        <Timeline items={howItWorksItems} />
      </div>
    </section>
  );
};
`;

const pricingRegex = /const defaultTiers: PricingTier\[\] = \[[\s\S]*?export const PricingSection = \([^)]*\)[^>]*=> \{[\s\S]*?\n\}\n/;
const pricingReplacement = `export const PricingSection = () => {
  return (
    <section className="py-24 bg-[#fafafa] font-sans border-y border-[#ebebeb]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h2 className="text-4xl md:text-[52px] leading-[1.05] font-medium tracking-tight text-[#032125]">
            Simple pricing.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          
          <div className="bg-[#ffffff] p-8 rounded-[2px] border border-[#ebebeb] flex flex-col">
            <h3 className="text-2xl font-medium text-[#032125] mb-2">Free</h3>
            <div className="text-3xl font-bold text-[#0b363b] mb-4">₹0<span className="text-lg text-[#354d51] font-normal">/mo</span></div>
            <p className="text-[#354d51] mb-8">For teams ready to move beyond spreadsheets.</p>
            <div className="mt-auto">
              <Button className="w-full bg-[#0b363b] hover:bg-[#0b363b]/90 text-white rounded-[2px] h-12 text-base">Start Free</Button>
            </div>
          </div>

          <div className="bg-[#fffcf6] p-8 rounded-[2px] border border-[#a1c2c6] flex flex-col relative shadow-sm">
            <div className="absolute top-0 right-8 -translate-y-1/2 bg-[#abffae] text-[#0b363b] text-xs font-bold px-3 py-1 rounded-full border border-[#abffae]/50 uppercase tracking-wide">
              Most Popular
            </div>
            <h3 className="text-2xl font-medium text-[#032125] mb-2">Growth</h3>
            <div className="text-3xl font-bold text-[#0b363b] mb-4">₹79<span className="text-lg text-[#354d51] font-normal">/mo</span></div>
            <p className="text-[#354d51] mb-8">For teams ready to automate and scale.</p>
            <div className="mt-auto">
              <Button className="w-full bg-[#abffae] hover:bg-[#abffae]/90 text-[#0b363b] rounded-[2px] h-12 text-base">Upgrade to Growth</Button>
            </div>
          </div>

          <div className="bg-[#032125] p-8 rounded-[2px] border border-[#0b363b] flex flex-col">
            <h3 className="text-2xl font-medium text-[#abffae] mb-2">Custom</h3>
            <div className="text-3xl font-bold text-white mb-4">Custom</div>
            <p className="text-[#a1c2c6] mb-4">For businesses that need Rhinover built around their process.</p>
            <p className="text-sm text-[#437278] italic mb-8">Need more than configuration? We'll design and build Rhinover around your business.</p>
            <div className="mt-auto">
              <Button onClick={() => window.location.href = '/onboarding'} className="w-full bg-[#fafafa] hover:bg-white text-[#032125] rounded-[2px] h-12 text-base">Build a Custom CRM</Button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
`;

const twoWaysReplacement = `export const TwoWaysSection = () => {
  return (
    <section className="py-24 bg-[#fffcf6] border-y border-[#ebebeb] font-sans">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        
        <div className="grid md:grid-cols-2 gap-6">
          {/* Option 1: Product */}
          <div className="bg-[#fafafa] border border-[#ebebeb] p-10 rounded-[2px] hover:border-[#a1c2c6] transition-colors group flex flex-col items-start text-left">
            <h3 className="text-3xl font-medium text-[#032125] mb-2">Use Rhinover</h3>
            <div className="text-xl text-[#0b363b] font-medium mb-4">A CRM that's ready when you are.</div>
            <p className="text-[#354d51] text-lg mb-8 leading-relaxed">
              Manage leads, contacts, accounts, deals, tasks, pipelines and automation without building anything from scratch.
            </p>
            <div className="mt-auto">
              <Button variant="outline" className="h-12 px-6 rounded-[2px] border-[#ebebeb] text-[#032125] group-hover:bg-[#032125] group-hover:text-white transition-all text-base">
                Start Free &rarr;
              </Button>
            </div>
          </div>

          {/* Option 2: Service */}
          <div className="bg-[#032125] border border-[#0b363b] p-10 rounded-[2px] hover:border-[#437278] transition-colors group flex flex-col items-start text-left">
            <h3 className="text-3xl font-medium text-[#abffae] mb-2">Build with Rhinover</h3>
            <div className="text-xl text-white font-medium mb-4">A CRM designed around your business.</div>
            <p className="text-[#a1c2c6] text-lg mb-8 leading-relaxed">
              We'll map your processes, configure the platform and build the workflows, integrations and modules your team actually needs.
            </p>
            <div className="mt-auto">
              <Button onClick={() => window.location.href = '/onboarding'} className="h-12 px-6 rounded-[2px] bg-[#abffae] text-[#032125] hover:bg-[#abffae]/90 transition-all text-base">
                Build a Custom CRM &rarr;
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
`;

content = content.replace(analyticsRegex, analyticsReplacement);
content = content.replace(howItWorksRegex, howItWorksReplacement);
content = content.replace(pricingRegex, pricingReplacement);
content += '\n' + twoWaysReplacement;

fs.writeFileSync(file, content, 'utf8');
console.log('Update complete.');
