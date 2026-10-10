import React, { ReactNode } from "react";

import { Check, ShieldCheck, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useAuthLayout } from "@/hooks/components/common/useAuthLayout";
import { Spinner } from "../ui/spinner";

interface IProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  footerText?: string;
  footerLink: string;
  footerLinkLabel: string;
}

const valueProps = [
  {
    icon: Sparkles,
    title: "Quietly Authoritative",
    description: "Every deal, task, and lifecycle event structured into clear, uninterrupted focus.",
  },
  {
    icon: Zap,
    title: "Instant Velocity",
    description: "Built for speed with minimal friction, fast keyboards, and responsive real-time state.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Grade",
    description: "SOC2-ready security, granular permissioning, and durable data architecture.",
  },
];

const trustIndicators = [
  "14-day free trial",
  "No credit card needed",
  "SOC2 compliant",
];

export const AuthLayout = ({
  children,
  title,
  subtitle,
  footerText,
  footerLink,
  footerLinkLabel,
}: IProps) => {
  const { isLoading } = useAuthLayout();

  if (isLoading) {
    return (
      <div className="h-screen w-full bg-[#00191c] flex items-center justify-center">
        <Spinner variant="center" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#fffcf6]">
      {/* Left Pane — Deep Spruce Abyss Forest */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 bg-[#00191c] text-pure-white flex-col justify-between p-12 relative overflow-hidden border-r border-[#032125]">
        {/* Subtle architectural grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#abffae_1px,transparent_1px)] [background-size:24px_24px]" />
        
        {/* Brand Header */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="size-10 rounded-[2px] bg-[#0b363b] border border-[#a1c2c6]/20 flex items-center justify-center p-1.5 transition-transform group-hover:scale-105">
              <Image
                src="/logo-4.png"
                alt="Rhinover"
                width={28}
                height={28}
                className="object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-[475] tracking-[0.03em] text-pure-white">
                Rhinover
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#a1c2c6]">
                CRM Workspace
              </span>
            </div>
          </Link>

          {/* Operational Status Badge */}
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-[2px] bg-[#032125] border border-[#0b363b]">
            <span className="size-1.5 rounded-[2px] bg-[#abffae] animate-pulse" />
            <span className="text-[11px] font-[475] text-[#a1c2c6]">
              All systems online
            </span>
          </div>
        </div>

        {/* Center Editorial Value Narrative */}
        <div className="relative z-10 my-auto py-12 max-w-lg">
          <div className="mb-4">
            <span className="inline-block px-2.5 py-0.5 rounded-[2px] text-[11px] font-[475] uppercase tracking-wider text-[#abffae] bg-[#0b363b] border border-[#abffae]/30">
              The Architecture of Growth
            </span>
          </div>

          <h2 className="text-3xl xl:text-4xl font-[475] tracking-tight leading-[1.15] text-pure-white mb-6">
            A system that adapts to your <span className="text-[#abffae]">momentum</span>, not your <span className="text-[#a1c2c6]">patience</span>.
          </h2>

          <p className="text-sm font-[475] text-[#a1c2c6] leading-relaxed mb-10">
            Engineered like a quiet instrument. Deep spruce contrast, zero noise, and uninterrupted pipeline visibility.
          </p>

          <div className="space-y-4">
            {valueProps.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-4 p-4 rounded-[2px] bg-[#0b363b]/70 border border-[#0b363b] transition-all hover:border-[#a1c2c6]/40"
              >
                <div className="size-8 rounded-[2px] bg-[#032125] text-[#abffae] border border-[#abffae]/30 flex items-center justify-center shrink-0 mt-0.5">
                  <item.icon className="size-4" />
                </div>
                <div>
                  <h4 className="text-sm font-[475] text-pure-white mb-1">
                    {item.title}
                  </h4>
                  <p className="text-xs font-[475] text-[#a1c2c6] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Trust Row */}
        <div className="relative z-10 pt-6 border-t border-[#0b363b]/80">
          <div className="flex flex-wrap items-center gap-6">
            {trustIndicators.map((text) => (
              <div key={text} className="flex items-center gap-2">
                <div className="size-4 rounded-full bg-[#abffae]/15 text-[#abffae] flex items-center justify-center">
                  <Check className="size-2.5 stroke-[3]" />
                </div>
                <span className="text-xs text-[#a1c2c6] font-[475]">
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Pane — Warm Cream Paper Canvas with Pure White Card */}
      <div className="col-span-1 lg:col-span-7 xl:col-span-7 flex flex-col justify-center items-center px-6 py-12 sm:px-12 bg-[#fffcf6]">
        {/* Mobile Header */}
        <div className="w-full max-w-md flex lg:hidden items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Image
              src="/logo-4.png"
              alt="Rhinover"
              width={28}
              height={28}
              className="object-contain"
            />
            <span className="text-xl font-[475] text-[#032125]">Rhinover</span>
          </div>
          <span className="text-xs text-[#354d51] bg-[#fafafa] border border-[#ebebeb] px-2 py-0.5 rounded-[2px]">
            System Operational
          </span>
        </div>

        <div className="w-full max-w-md bg-pure-white border border-[#ebebeb] rounded-[2px] p-8 sm:p-10 shadow-none">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-[475] tracking-tight text-[#032125] mb-2 leading-tight">
              {title}
            </h1>
            <p className="text-sm font-[475] text-[#354d51] leading-relaxed">
              {subtitle}
            </p>
          </div>

          <div className="space-y-4">
            {children}
          </div>

          {(footerText || footerLinkLabel) && (
            <div className="flex items-center justify-center mt-8 pt-6 border-t border-[#ebebeb] text-xs font-[475] text-[#354d51]">
              <span>{footerText}</span>
              <Link
                href={footerLink}
                className="ml-1.5 font-medium text-[#0b363b] hover:text-[#032125] underline-offset-4 hover:underline transition-colors"
              >
                {footerLinkLabel}
              </Link>
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-xs text-[#354d51] font-[475]">
          <span>Protected by Rhinover Secure Session Architecture</span>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
