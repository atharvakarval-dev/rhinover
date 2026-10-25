"use client";

import * as React from "react";
import { Toaster as SonnerToaster, toast } from "sonner";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, Loader2 } from "lucide-react";

// Global deduplication and single-alert guarantee
if (typeof window !== "undefined") {
  const windowObj = window as any;
  if (!windowObj.__RHINOVER_TOAST_PATCHED__) {
    windowObj.__RHINOVER_TOAST_PATCHED__ = true;
    const recentToasts = new Map<string, number>();

    const origError = toast.error.bind(toast);
    toast.error = (message: any, data?: any) => {
      const text = typeof message === "string" ? message : String(message || "");
      if (!text || text === "deduped") return "deduped";
      const now = Date.now();
      const last = recentToasts.get(`err:${text}`);
      if (last && now - last < 3000) {
        return "deduped";
      }
      recentToasts.set(`err:${text}`, now);

      // Clean up older keys
      if (recentToasts.size > 50) {
        for (const [k, v] of recentToasts.entries()) {
          if (now - v > 5000) recentToasts.delete(k);
        }
      }

      // Dismiss any previously open error toast so only 1 clean error appears
      toast.dismiss("single-active-error");

      return origError(message, {
        id: data?.id || "single-active-error",
        duration: 3500,
        ...data,
      });
    };

    const origSuccess = toast.success.bind(toast);
    toast.success = (message: any, data?: any) => {
      const text = typeof message === "string" ? message : String(message || "");
      if (!text || text === "deduped") return "deduped";
      const now = Date.now();
      const last = recentToasts.get(`succ:${text}`);
      if (last && now - last < 2500) {
        return "deduped";
      }
      recentToasts.set(`succ:${text}`, now);

      toast.dismiss("single-active-success");

      return origSuccess(message, {
        id: data?.id || "single-active-success",
        duration: 3000,
        ...data,
      });
    };
  }
}

type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

export function Toaster({ ...props }: ToasterProps) {
  return (
    <SonnerToaster
      position="bottom-right"
      visibleToasts={1}
      expand={false}
      duration={3500}
      closeButton
      className="toaster group"
      icons={{
        success: <CheckCircle2 className="size-4 shrink-0 text-[#34d399]" strokeWidth={2} />,
        error: <AlertCircle className="size-4 shrink-0 text-[#fb7185]" strokeWidth={2} />,
        warning: <AlertTriangle className="size-4 shrink-0 text-[#fbbf24]" strokeWidth={2} />,
        info: <Info className="size-4 shrink-0 text-[#38bdf8]" strokeWidth={2} />,
        loading: <Loader2 className="size-4 shrink-0 animate-spin text-[#34d399]" strokeWidth={2} />,
      }}
      {...props}
    />
  );
}
