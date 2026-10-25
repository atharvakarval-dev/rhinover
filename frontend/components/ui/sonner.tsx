"use client";

import * as React from "react";
import { Toaster as SonnerToaster } from "sonner";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, Loader2 } from "lucide-react";

type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

export function Toaster({ ...props }: ToasterProps) {
  return (
    <SonnerToaster
      position="bottom-right"
      visibleToasts={1}
      duration={3500}
      closeButton
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-[#00191c]/95 group-[.toaster]:backdrop-blur-xl group-[.toaster]:text-white group-[.toaster]:border group-[.toaster]:border-white/10 group-[.toaster]:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.05)_inset] group-[.toaster]:rounded-xl group-[.toaster]:py-2.5 group-[.toaster]:pl-3 group-[.toaster]:pr-8 group-[.toaster]:font-sans group-[.toaster]:min-h-[44px] group-[.toaster]:gap-2.5 group-[.toaster]:items-center group-[.toaster]:transition-all",
          title:
            "group-[.toast]:text-xs group-[.toast]:font-medium group-[.toast]:tracking-tight group-[.toast]:text-white/95 group-[.toast]:leading-snug",
          description:
            "group-[.toast]:text-[11px] group-[.toast]:text-spruce-200/80 group-[.toast]:leading-relaxed group-[.toast]:mt-0.5",
          actionButton:
            "group-[.toast]:!bg-[#abffae] group-[.toast]:!text-[#032125] group-[.toast]:!font-semibold group-[.toast]:!text-xs group-[.toast]:!rounded-lg group-[.toast]:!px-2.5 group-[.toast]:!py-1 group-[.toast]:hover:!bg-[#8ef892] group-[.toast]:!transition-colors",
          cancelButton:
            "group-[.toast]:!bg-white/10 group-[.toast]:!text-white/90 group-[.toast]:!font-medium group-[.toast]:!text-xs group-[.toast]:!rounded-lg group-[.toast]:!px-2.5 group-[.toast]:!py-1 group-[.toast]:hover:!bg-white/20 group-[.toast]:!transition-colors",
          closeButton:
            "group-[.toast]:!left-auto group-[.toast]:!right-2 group-[.toast]:!top-1/2 group-[.toast]:!-translate-y-1/2 group-[.toast]:!size-5.5 group-[.toast]:!rounded-full group-[.toast]:!border-0 group-[.toast]:!bg-transparent group-[.toast]:hover:!bg-white/10 group-[.toast]:!text-white/40 group-[.toast]:hover:!text-white group-[.toast]:!flex group-[.toast]:!items-center group-[.toast]:!justify-center group-[.toast]:!cursor-pointer group-[.toast]:!transition-colors",
          success:
            "group-[.toaster]:!border-emerald-500/25 group-[.toaster]:!bg-gradient-to-r group-[.toaster]:!from-emerald-950/20 group-[.toaster]:!to-[#00191c]/95 group-[.toaster]:!shadow-[0_12px_36px_-6px_rgba(0,0,0,0.65),0_0_16px_-4px_rgba(16,185,129,0.15)]",
          error:
            "group-[.toaster]:!border-rose-500/25 group-[.toaster]:!bg-gradient-to-r group-[.toaster]:!from-rose-950/20 group-[.toaster]:!to-[#00191c]/95 group-[.toaster]:!shadow-[0_12px_36px_-6px_rgba(0,0,0,0.65),0_0_16px_-4px_rgba(244,63,94,0.15)]",
          warning:
            "group-[.toaster]:!border-amber-500/25 group-[.toaster]:!bg-gradient-to-r group-[.toaster]:!from-amber-950/20 group-[.toaster]:!to-[#00191c]/95 group-[.toaster]:!shadow-[0_12px_36px_-6px_rgba(0,0,0,0.65),0_0_16px_-4px_rgba(245,158,11,0.15)]",
          info:
            "group-[.toaster]:!border-sky-500/25 group-[.toaster]:!bg-gradient-to-r group-[.toaster]:!from-sky-950/20 group-[.toaster]:!to-[#00191c]/95 group-[.toaster]:!shadow-[0_12px_36px_-6px_rgba(0,0,0,0.65),0_0_16px_-4px_rgba(14,165,233,0.15)]",
        },
      }}
      icons={{
        success: (
          <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-[#abffae]">
            <CheckCircle2 className="size-3.5" strokeWidth={2.2} />
          </div>
        ),
        error: (
          <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-rose-500/10 text-rose-400">
            <AlertCircle className="size-3.5" strokeWidth={2.2} />
          </div>
        ),
        warning: (
          <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-300">
            <AlertTriangle className="size-3.5" strokeWidth={2.2} />
          </div>
        ),
        info: (
          <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sky-500/10 text-sky-400">
            <Info className="size-3.5" strokeWidth={2.2} />
          </div>
        ),
        loading: (
          <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-[#abffae]">
            <Loader2 className="size-3.5 animate-spin" strokeWidth={2.2} />
          </div>
        ),
      }}
      {...props}
    />
  );
}
