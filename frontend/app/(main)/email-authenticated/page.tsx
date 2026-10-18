"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowRight, XCircle, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EmailAuthenticatedPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const status = searchParams.get("status") || "success";
  const errorMessage = searchParams.get("message") || "";
  const isSuccess = status === "success";

  const [countdown, setCountdown] = useState(3);
  const [isPopup, setIsPopup] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.opener) {
      setIsPopup(true);
      if (isSuccess) {
        window.opener.postMessage(
          { type: "RHINOVER_EMAIL_AUTH_SUCCESS", status },
          "*"
        );
        const timer = setTimeout(() => {
          window.close();
        }, 1200);
        return () => clearTimeout(timer);
      }
      return;
    }

    if (isSuccess) {
      // Auto redirect to settings after 3 seconds
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            router.push("/settings/integrations");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [router, status, isSuccess]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-[#00191c] border border-white/10 p-8 shadow-2xl text-white relative overflow-hidden">
        {/* Subtle verdant glow backdrop */}
        <div className="absolute -top-24 -right-24 size-48 rounded-full bg-[#abffae]/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 size-48 rounded-full bg-[#abffae]/5 blur-3xl pointer-events-none" />

        <div className="flex flex-col items-center text-center space-y-4 relative z-10">
          <div className="size-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center relative">
            {isSuccess ? (
              <>
                <CheckCircle2 className="size-8 text-[#abffae] drop-shadow-[0_0_12px_rgba(171,255,174,0.6)]" />
                <div className="absolute -top-1 -right-1 size-3 rounded-full bg-[#abffae] animate-ping" />
              </>
            ) : (
              <AlertCircle className="size-8 text-[#ff6b6b] drop-shadow-[0_0_12px_rgba(255,107,107,0.6)]" />
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white/5 text-[#abffae] border border-white/10">
            <Sparkles className="size-3 text-[#abffae]" />
            OAuth & Inbox Authentication
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-white">
            {isSuccess ? "Inbox Connected Successfully!" : "Authentication Not Completed"}
          </h1>

          <p className="text-xs text-spruce-200 leading-relaxed max-w-sm">
            {isSuccess
              ? "Your email account has been securely authenticated and connected to Rhinover. Autonomous outbound sequences and sync are now live."
              : errorMessage
              ? `Error: ${errorMessage}. Please check your credentials and try again.`
              : "Authentication was cancelled or interrupted. You can reconnect anytime from Integrations Settings."}
          </p>

          <div className="w-full pt-4 space-y-2">
            {isPopup ? (
              <Button
                variant="outline"
                className="w-full h-10 gap-2 font-medium text-xs rounded-lg border-white/20 text-white hover:bg-white/10"
                onClick={() => window.close()}
              >
                <XCircle className="size-4" />
                <span>Close Window</span>
              </Button>
            ) : (
              <Button
                variant="verdant"
                className="w-full h-10 gap-2 font-medium text-xs rounded-lg"
                onClick={() => router.push("/settings/integrations")}
              >
                <span>Continue to Settings</span>
                <ArrowRight className="size-4" />
              </Button>
            )}

            {isSuccess && (
              <p className="text-[11px] text-spruce-mist text-center">
                {isPopup ? "Closing popup automatically..." : `Auto-redirecting in ${countdown}s...`}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
