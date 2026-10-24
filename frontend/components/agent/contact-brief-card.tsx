"use client";

import React, { useState } from "react";
import {
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Building2,
  Target,
  AlertCircle,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useLeadBriefApi } from "@/hooks/http-api/agent/useLeadBriefApi";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { CrmRecordType } from "@/services/agent/agent-service";

interface ContactBriefCardProps {
  leadId?: number;
  recordId?: number;
  recordType?: CrmRecordType;
}

export const ContactBriefCard: React.FC<ContactBriefCardProps> = ({
  leadId,
  recordId,
  recordType = 'lead',
}) => {
  const targetId = recordId ?? leadId ?? 0;
  const { data: brief, isLoading, regenerateBrief, isRegenerating } =
    useLeadBriefApi(targetId, recordType);
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-charcoal-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center gap-2">
          <Spinner className="size-6 text-spruce-600" />
          <p className="text-xs text-spruce-mist">Synthesizing executive brief...</p>
        </div>
      </div>
    );
  }

  if (!brief) {
    return (
      <div className="rounded-xl border border-charcoal-100 bg-white p-6 text-center shadow-sm">
        <p className="text-xs text-spruce-mist mb-3">No executive dossier generated yet.</p>
        <Button
          size="sm"
          onClick={() => regenerateBrief()}
          disabled={isRegenerating}
          className="bg-spruce-800 hover:bg-spruce-900 text-white gap-2"
        >
          <Sparkles className="size-3.5" />
          Generate Brief
        </Button>
      </div>
    );
  }

  const handleCopyTalkingPoints = () => {
    if (!brief.talkingPoints?.length) return;
    const text = brief.talkingPoints.map((pt, i) => `${i + 1}. ${pt}`).join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Talking points copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-charcoal-100 bg-white p-5 shadow-sm">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-charcoal-50 pb-3">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-md bg-spruce-50 text-spruce-700">
            <Sparkles className="size-4 text-spruce-600" />
          </span>
          <div>
            <h4 className="text-sm font-semibold text-spruce-900">
              Executive Brief Dossier
            </h4>
            <p className="text-[11px] text-spruce-mist">
              Grounded intelligence synthesized by {brief.generatedByModel}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopyTalkingPoints}
            className="h-8 gap-1.5 text-xs text-spruce-700 hover:bg-spruce-50"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-600" />
            ) : (
              <Copy className="size-3.5" />
            )}
            {copied ? "Copied" : "Copy Points"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => regenerateBrief()}
            disabled={isRegenerating}
            className="h-8 gap-1.5 text-xs text-spruce-700 hover:bg-spruce-50"
          >
            <RefreshCw
              className={`size-3.5 ${isRegenerating ? "animate-spin" : ""}`}
            />
            {isRegenerating ? "Synthesizing..." : "Regenerate"}
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="rounded-lg bg-spruce-50/50 p-3.5 text-xs leading-relaxed text-spruce-900 border border-spruce-100/60">
        <span className="font-semibold text-spruce-800">Overview: </span>
        {brief.summary}
      </div>

      {/* Company Overview */}
      {brief.companyOverview && (
        <div className="flex items-start gap-2.5 rounded-lg border border-charcoal-100 bg-[#fbfcfb] p-3">
          <Building2 className="size-4 shrink-0 mt-0.5 text-spruce-600" />
          <div className="text-xs text-charcoal-700 leading-relaxed">
            <span className="font-medium text-spruce-900">Company Intelligence: </span>
            {brief.companyOverview}
          </div>
        </div>
      )}

      {/* Recommended Action / Speed-to-lead hook */}
      {brief.recommendedAction && (
        <div className="flex items-start gap-2.5 rounded-lg border border-emerald-100 bg-emerald-50/60 p-3">
          <Zap className="size-4 shrink-0 mt-0.5 text-emerald-700" />
          <div className="text-xs text-emerald-900 leading-relaxed">
            <span className="font-semibold text-emerald-950">Recommended Next Move: </span>
            {brief.recommendedAction}
          </div>
        </div>
      )}

      {/* 2-Column: Talking Points & Potential Pain Points */}
      <div className="grid gap-4 md:grid-cols-2 pt-1">
        {/* Talking Points */}
        <div className="flex flex-col gap-2 rounded-lg border border-charcoal-100 p-3.5 bg-white">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-spruce-900">
            <Target className="size-3.5 text-spruce-700" />
            Talking Points for Outreach
          </div>
          <ul className="flex flex-col gap-2 mt-1">
            {brief.talkingPoints?.map((pt, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-[12px] text-charcoal-700 leading-normal"
              >
                <span className="grid size-4 shrink-0 place-items-center rounded-full bg-spruce-100 text-[10px] font-medium text-spruce-800 mt-0.5">
                  {idx + 1}
                </span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pain Points */}
        <div className="flex flex-col gap-2 rounded-lg border border-charcoal-100 p-3.5 bg-white">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-spruce-900">
            <AlertCircle className="size-3.5 text-amber-600" />
            Anticipated Buyer Pain Points
          </div>
          <ul className="flex flex-col gap-2 mt-1">
            {brief.painPoints?.map((pt, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-[12px] text-charcoal-700 leading-normal"
              >
                <span className="size-1.5 shrink-0 rounded-full bg-amber-500 mt-1.5" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
