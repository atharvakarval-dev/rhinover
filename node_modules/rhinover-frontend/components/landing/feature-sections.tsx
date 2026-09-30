import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// project-imports
import BaseUi from "@/components/landing/ui/block-feature-utils/baseui";
import FeatureBuild from "@/components/landing/ui/block-feature-utils/feature-build";
import FeatureMotion from "@/components/landing/ui/block-feature-utils/feature-motion";
import FigmaLogo from "@/components/landing/ui/block-feature-utils/figma-logo";
import FigmaOrbitRing from "@/components/landing/ui/block-feature-utils/figma-orbit-ring";

// assets
import { Sparkle } from "lucide-react";
import { SiGmail, SiNotion, SiZoom, SiStripe, SiMailchimp, SiZapier } from "react-icons/si";

// ------------------------------ | PRIMITIVES | ------------------------------ //

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "relative flex min-h-[288px] flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#111] shadow-xl",
        className,
      )}
    >
      {children}
    </article>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <h3 className="px-6 text-center text-[20px] leading-7 font-medium text-white/90">
      {children}
    </h3>
  );
}

// ------------------------------ | CARD 1 — BASE UI GRID | ------------------------------ //

function BaseUiGrid() {
  const cols = 5;
  const rows = 3;
  const highlight = 1 * cols + 2; // centre cell

  return (
    <div className="relative flex-1">
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <div
          className="grid [mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,#000_35%,transparent_88%)]"
          style={{
            gridTemplateColumns: `repeat(${cols}, 72px)`,
            gridTemplateRows: `repeat(${rows}, 72px)`,
          }}
        >
          {Array.from({ length: cols * rows }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex size-[72px] items-center justify-center border border-white/[0.05]",
                i === highlight && "bg-white/5",
              )}
            >
              {i === highlight && <BaseUi className="size-9 text-white" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ------------------------------ | CARD 3 — FIGMA MCP | ------------------------------ //

function AIOrbit() {
  return (
    <div className="relative flex-1 mt-6">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative h-[122px] w-[229px] shrink-0">
          <FigmaOrbitRing className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[109px] w-[229px]" />
          <FigmaLogo className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[64px] w-[64px]" />
          <Sparkle className="absolute top-[20px] left-[188px] size-[13px] fill-white text-white opacity-80" />
          <Sparkle className="absolute top-[90px] left-[32px] size-[11px] fill-white text-white opacity-80" />
        </div>
      </div>
    </div>
  );
}

// ------------------------------ | CARD 4 — CODE EDITOR | ------------------------------ //

function CodeEditor() {
  const lines: ReactNode[] = [
    <>
      <span className="text-violet-400">export async function</span>{" "}
      <span className="text-blue-400">createLead</span>
      {"(data) {"}
    </>,
    <>
      {"  "}
      <span className="text-violet-400">const</span>{" "}
      {"lead = "}
      <span className="text-violet-400">await</span>{" "}
      {"crm.leads."}
      <span className="text-blue-400">create</span>
      {"(data);"}
    </>,
    <>
      {"  "}
      <span className="text-violet-400">await</span>{" "}
      <span className="text-blue-400">triggerAutomation</span>
      {"("}
      <span className="text-emerald-400">&quot;new_lead&quot;</span>
      {");"}
    </>,
    <>
      {"  "}
      <span className="text-violet-400">return</span>
      {" lead;"}
    </>,
    <>
      {"}"}
    </>,
  ];

  return (
    <div className="relative flex-1">
      <div
        aria-hidden="true"
        className="absolute right-6 bottom-2 left-6 h-40 rounded-3xl bg-blue-500/10 blur-2xl"
      />

      <div className="absolute right-4 -bottom-6 left-[-14px] overflow-hidden rounded-2xl border border-b-0 border-white/10 bg-[#171717] shadow-[0_-8px_30px_rgba(0,0,0,0.5)]">
        <div className="flex items-center justify-between px-4 py-3 pl-6">
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-red-500" />
              <span className="size-2.5 rounded-full bg-amber-500" />
              <span className="size-2.5 rounded-full bg-green-500" />
            </div>
            <span className="text-xs text-neutral-400">
              crm-actions.ts
            </span>
          </div>
          <span className="text-xs text-neutral-500">Node + TS</span>
        </div>
        <div className="border-t border-white/10" />
        <pre className="overflow-hidden px-5 py-4 font-mono text-[13px] leading-6 text-neutral-200">
          {lines.map((line, i) => (
            <div key={i} className="whitespace-pre">
              {line}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

// ------------------------------ | CARD 5 — TECH BELT | ------------------------------ //

const TECH_BELT_PATH =
  "M-40 172C20 172 55 112 185.5 112C316 112 351 172 411 172";
const TECH_BELT_DURATION = 22;
const TECH_BELT_RIDERS = 6;

const techIcons = [
  {
    name: "gmail",
    node: <SiGmail className="size-7 text-white" />,
    bg: "bg-[#EA4335]",
  },
  {
    name: "notion",
    node: <SiNotion className="size-7 text-white" />,
    bg: "bg-neutral-900 border border-white/10",
  },
  {
    name: "zoom",
    node: <SiZoom className="size-7 text-white" />,
    bg: "bg-[#0B5CFF]",
  },
  {
    name: "stripe",
    node: <SiStripe className="size-7 text-white" />,
    bg: "bg-[#008CDD]",
  },
  {
    name: "mailchimp",
    node: <SiMailchimp className="size-7 text-white" />,
    bg: "bg-[#FFE01B]",
  },
  {
    name: "zapier",
    node: <SiZapier className="size-7 text-white" />,
    bg: "bg-[#FF4A00]",
  },
];

function TechBelt() {
  const step = TECH_BELT_DURATION / TECH_BELT_RIDERS;

  return (
    <div className="relative flex-1">
      <svg
        viewBox="0 0 371 258"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full motion-reduce:hidden"
      >
        {Array.from({ length: TECH_BELT_RIDERS }).map((_, i) => {
          const icon = techIcons[i % techIcons.length];
          return (
            <g key={`${icon.name}-${i}`}>
              <animateMotion
                dur={`${TECH_BELT_DURATION}s`}
                begin={`${-i * step}s`}
                repeatCount="indefinite"
                calcMode="linear"
                rotate="auto"
                path={TECH_BELT_PATH}
              />
              <foreignObject
                x="-30"
                y="-30"
                width="60"
                height="60"
                className="overflow-visible"
              >
                <div
                  className={cn(
                    "flex size-[56px] items-center justify-center rounded-[16px] shadow-[0_8px_16px_rgba(0,0,0,0.5)]",
                    icon.bg,
                  )}
                >
                  {icon.node}
                </div>
              </foreignObject>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ------------------------------ | AISECTION | ------------------------------ //

export function AISection() {
  return (
    <section className="bg-black px-4 py-24 sm:px-8 font-sans border-t border-white/10">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-4">Build your CRM exactly how you want it</h2>
          <p className="text-neutral-400 max-w-2xl mx-auto">Rhinover gives you the building blocks to design the perfect sales machine. No more fighting with rigid, pre-packaged software.</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr_1fr]">
          <Card className="pt-8">
            <Title>Pre-built modular CRM components</Title>
            <BaseUiGrid />
          </Card>

          <Card className="pt-8 flex flex-col justify-between">
            <div className="w-full flex justify-center mt-2">
              <FeatureBuild className="h-[180px] w-full" />
            </div>
            <div className="pb-6">
              <Title>Built for the way you build</Title>
            </div>
          </Card>

          <Card className="pb-7 flex flex-col justify-end">
            <AIOrbit />
            <div className="mt-8 mb-4">
               <Title>Generate custom modules with AI</Title>
            </div>
          </Card>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="min-h-[264px] pt-6">
            <Title>Full control to code your logic</Title>
            <CodeEditor />
          </Card>

          <Card className="min-h-[264px] pt-6">
             <Title>Syncs with your existing tools</Title>
            <TechBelt />
          </Card>

          <Card className="min-h-[264px] pt-6 flex flex-col">
            <div className="relative z-10">
              <Title>Automate your sales pipeline effortlessly</Title>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <FeatureMotion className="h-full w-full object-cover" />
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

// Placeholder exports for the other missing sections to resolve the build error
export function ProblemSection() { return null; }
export function ValuePropSection() { return null; }
export function ProductShowcase() { return null; }
export function CustomizationSection() { return null; }
export function IndustrySection() { return null; }
