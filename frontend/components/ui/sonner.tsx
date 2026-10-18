"use client";

import * as React from "react";
import { Toaster as SonnerToaster } from "sonner";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, Loader2 } from "lucide-react";

type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

export function Toaster({ ...props }: ToasterProps) {
  return (
    <SonnerToaster
      position="bottom-left"
      visibleToasts={1}
      duration={3500}
      closeButton
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-[#00191c] group-[.toaster]:text-white group-[.toaster]:border-white/10 group-[.toaster]:shadow-2xl group-[.toaster]:rounded-lg group-[.toaster]:py-3 group-[.toaster]:px-4 group-[.toaster]:font-sans group-[.toaster]:tracking-[0.01em]",
          description: "group-[.toast]:text-spruce-200 group-[.toast]:text-xs",
          actionButton:
            "group-[.toast]:bg-[#abffae] group-[.toast]:text-[#032125] group-[.toast]:font-semibold group-[.toast]:rounded-full",
          cancelButton:
            "group-[.toast]:bg-white/10 group-[.toast]:text-white group-[.toast]:rounded-full",
          closeButton:
            "group-[.toast]:bg-white/10 group-[.toast]:hover:bg-white/20 group-[.toast]:text-white/70 group-[.toast]:hover:text-white group-[.toast]:border-white/10 group-[.toast]:rounded-full",
          success:
            "group-[.toaster]:!border-emerald-500/40 group-[.toaster]:!shadow-[0_12px_32px_-4px_rgba(0,25,28,0.7),0_0_16px_-2px_rgba(171,255,174,0.2)]",
          error:
            "group-[.toaster]:!border-red-500/40 group-[.toaster]:!shadow-[0_12px_32px_-4px_rgba(0,25,28,0.7),0_0_16px_-2px_rgba(255,107,107,0.2)]",
          warning:
            "group-[.toaster]:!border-amber-500/40 group-[.toaster]:!shadow-[0_12px_32px_-4px_rgba(0,25,28,0.7),0_0_16px_-2px_rgba(255,209,102,0.2)]",
          info:
            "group-[.toaster]:!border-blue-500/40 group-[.toaster]:!shadow-[0_12px_32px_-4px_rgba(0,25,28,0.7),0_0_16px_-2px_rgba(112,181,255,0.2)]",
        },
      }}
      icons={{
        success: (
          <CheckCircle2 className="size-4.5 text-[#abffae] shrink-0 drop-shadow-[0_0_6px_rgba(171,255,174,0.5)]" />
        ),
        error: (
          <AlertCircle className="size-4.5 text-[#ff6b6b] shrink-0 drop-shadow-[0_0_6px_rgba(255,107,107,0.5)]" />
        ),
        warning: <AlertTriangle className="size-4.5 text-[#ffd166] shrink-0" />,
        info: <Info className="size-4.5 text-[#70b5ff] shrink-0" />,
        loading: <Loader2 className="size-4.5 animate-spin text-[#abffae] shrink-0" />,
      }}
      {...props}
    />
  );
}
