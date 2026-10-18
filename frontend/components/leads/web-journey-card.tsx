"use client";

import React, { useState } from "react";
import {
  Globe,
  Clock,
  Compass,
  Sparkles,
  MousePointerClick,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Navigation,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { useLeadJourneyApi } from "@/hooks/http-api/leads/useLeadJourneyApi";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";

export interface WebJourneyCardProps {
  leadId: number;
}

export const WebJourneyCard: React.FC<WebJourneyCardProps> = ({ leadId }) => {
  const { data: journey, isLoading, error } = useLeadJourneyApi(leadId);
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center gap-2">
        <Spinner />
        <span className="text-xs text-spruce-mist">
          Reconstructing visitor web journey…
        </span>
      </div>
    );
  }

  if (error || !journey || journey.events.length === 0) {
    return (
      <div className="p-8 text-center rounded-[3px] border border-charcoal-100 bg-charcoal-mist/30">
        <div className="size-10 rounded-full bg-charcoal-mist flex items-center justify-center mx-auto mb-3 text-spruce-mist">
          <Globe className="size-5" />
        </div>
        <h3 className="text-sm font-semibold text-spruce-900">
          No Prior Web Journey Recorded
        </h3>
        <p className="text-xs text-spruce-mist max-w-sm mx-auto mt-1 mb-4">
          This lead was either created manually or submitted before the Rhinover
          Web Tracking SDK was embedded on your marketing website.
        </p>
        <div className="text-[11px] text-spruce-mist/80 bg-pure-white p-3 rounded-[2px] border border-charcoal-100 max-w-md mx-auto text-left font-mono">
          &lt;script src=&quot;/sdk/tracker.js&quot; data-api-key=&quot;rsk_...&quot; async defer&gt;&lt;/script&gt;
        </div>
      </div>
    );
  }

  // Find top dwell page
  const pageViews = journey.events.filter((e) => e.eventType === "page_view" || e.eventType === "dwell_time");
  const topDwellEvent = [...journey.events]
    .filter((e) => e.dwellTimeMs > 0)
    .sort((a, b) => b.dwellTimeMs - a.dwellTimeMs)[0];

  const handleCopySummary = () => {
    try {
      const summary = [
        `🌐 Pre-Conversion Journey for Lead #${leadId}:`,
        `• Acquisition Source: ${journey.initialSource || "Direct / Organic"}`,
        journey.initialCampaign ? `• Campaign: ${journey.initialCampaign}` : null,
        journey.initialReferrer ? `• Referrer: ${journey.initialReferrer}` : null,
        `• Pages Explored: ${journey.totalPageViews} views (${journey.totalDwellTimeFormatted} dwell)`,
        topDwellEvent ? `• Highest Interest Page: ${topDwellEvent.path} (${topDwellEvent.dwellTimeFormatted})` : null,
        `• Conversion Point: ${journey.conversionPath || "/sdk/deals"}`,
        ``,
        `Page Sequence:`,
        ...journey.events.map(
          (e, i) => `${i + 1}. [${e.eventType.toUpperCase()}] ${e.path}${e.dwellTimeMs ? ` (${e.dwellTimeFormatted})` : ""}`
        ),
      ]
        .filter(Boolean)
        .join("\n");

      navigator.clipboard.writeText(summary);
      setCopied(true);
      toast.success("Journey summary copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy summary");
    }
  };

  return (
    <div className="space-y-4">
      {/* Sales Rep Fast Dossier */}
      <div className="p-3.5 rounded-[3px] bg-gradient-to-r from-emerald-50/80 via-emerald-50/40 to-pure-white border border-emerald-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="size-7 rounded-full bg-emerald-600 text-pure-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="size-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                Prospect Speed-to-Lead Dossier
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-[2px] bg-emerald-100 text-emerald-800 border border-emerald-300">
                Verified First-Party Data
              </span>
            </div>
            <p className="text-xs text-emerald-900 mt-1">
              Arrived via{" "}
              <strong className="font-semibold text-emerald-950">
                {journey.initialSource || "Direct / Organic"}
              </strong>
              {journey.initialCampaign && (
                <span>
                  {" "}
                  (Campaign:{" "}
                  <code className="px-1 py-0.5 rounded bg-emerald-100/80 text-emerald-900 font-mono text-[11px]">
                    {journey.initialCampaign}
                  </code>
                  )
                </span>
              )}
              {topDwellEvent && (
                <span>
                  . Spent the most dwell time exploring{" "}
                  <strong className="font-semibold text-emerald-950 font-mono">
                    {topDwellEvent.path}
                  </strong>{" "}
                  ({topDwellEvent.dwellTimeFormatted}).
                </span>
              )}
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleCopySummary}
          className="rounded-[2px] h-8 text-xs border-emerald-300 text-emerald-900 bg-pure-white hover:bg-emerald-50 gap-1.5 shrink-0"
        >
          {copied ? (
            <Check className="size-3.5 text-emerald-600" />
          ) : (
            <Copy className="size-3.5 text-emerald-700" />
          )}
          {copied ? "Copied" : "Copy for Rep Call"}
        </Button>
      </div>

      {/* KPI Highlights Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-[3px] bg-pure-white border border-charcoal-100 shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-spruce-mist mb-1">
            <Globe className="size-3.5 text-spruce-700" />
            <span>Pages Explored</span>
          </div>
          <div className="text-lg font-bold text-spruce-900 font-mono">
            {journey.totalPageViews}
          </div>
          <span className="text-[10.5px] text-spruce-mist">
            {pageViews.length} total hits
          </span>
        </div>

        <div className="p-3 rounded-[3px] bg-pure-white border border-charcoal-100 shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-spruce-mist mb-1">
            <Clock className="size-3.5 text-emerald-600" />
            <span>Total Dwell Time</span>
          </div>
          <div className="text-lg font-bold text-spruce-900 font-mono">
            {journey.totalDwellTimeFormatted || "—"}
          </div>
          <span className="text-[10.5px] text-spruce-mist">
            pre-conversion intent
          </span>
        </div>

        <div className="p-3 rounded-[3px] bg-pure-white border border-charcoal-100 shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-spruce-mist mb-1">
            <Compass className="size-3.5 text-blue-600" />
            <span>Acquisition Source</span>
          </div>
          <div className="text-xs font-bold text-spruce-900 truncate">
            {journey.initialSource || "Direct / Organic"}
          </div>
          <span className="text-[10.5px] text-spruce-mist truncate block">
            {journey.initialMedium ? `${journey.initialMedium} medium` : "First touch"}
          </span>
        </div>

        <div className="p-3 rounded-[3px] bg-pure-white border border-charcoal-100 shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-spruce-mist mb-1">
            <CheckCircle2 className="size-3.5 text-emerald-600" />
            <span>Conversion Point</span>
          </div>
          <div className="text-xs font-bold text-spruce-900 truncate font-mono">
            {journey.conversionPath || "/sdk/deals"}
          </div>
          <span className="text-[10.5px] text-spruce-mist">
            Form Submission
          </span>
        </div>
      </div>

      {/* Sequential Journey Timeline */}
      <div className="border border-charcoal-100 rounded-[3px] bg-pure-white p-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-charcoal-100 mb-4">
          <div className="flex items-center gap-2">
            <Navigation className="size-4 text-emerald-600" />
            <h4 className="text-xs font-bold text-spruce-900 uppercase tracking-wider">
              Chronological Browsing Journey
            </h4>
          </div>
          <span className="text-[11px] text-spruce-mist font-mono">
            Visitor ID: {journey.visitorId?.slice(0, 12)}…
          </span>
        </div>

        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-charcoal-100">
          {journey.events.map((evt, idx) => {
            const isConversion = evt.eventType === "form_submit";
            const isClick = evt.eventType === "click";
            const isDwell = evt.eventType === "dwell_time";

            return (
              <div key={evt.id || idx} className="relative group">
                {/* Node icon */}
                <div
                  className={`absolute -left-6 top-0.5 size-5 rounded-full border-2 flex items-center justify-center transition-transform group-hover:scale-110 ${
                    isConversion
                      ? "bg-emerald-600 border-pure-white text-pure-white shadow-xs"
                      : isClick
                      ? "bg-blue-500 border-pure-white text-pure-white"
                      : isDwell
                      ? "bg-amber-400 border-pure-white text-spruce-900"
                      : "bg-charcoal-200 border-pure-white text-spruce-700"
                  }`}
                >
                  {isConversion ? (
                    <CheckCircle2 className="size-3 stroke-[3]" />
                  ) : isClick ? (
                    <MousePointerClick className="size-2.5" />
                  ) : (
                    <span className="text-[9px] font-bold">{idx + 1}</span>
                  )}
                </div>

                {/* Event Card */}
                <div
                  className={`p-3 rounded-[3px] border transition-all ${
                    isConversion
                      ? "bg-emerald-50/70 border-emerald-300 shadow-2xs"
                      : "bg-pure-white border-charcoal-100 hover:border-spruce-300 hover:shadow-xs"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] uppercase ${
                          isConversion
                            ? "bg-emerald-600 text-pure-white"
                            : isClick
                            ? "bg-blue-100 text-blue-800"
                            : isDwell
                            ? "bg-amber-100 text-amber-800"
                            : "bg-charcoal-mist text-spruce-800"
                        }`}
                      >
                        {isConversion
                          ? "Form Submit • Deal Created"
                          : isClick
                          ? "User Action"
                          : isDwell
                          ? "Dwell Pulse"
                          : "Page View"}
                      </span>
                      <span className="font-mono text-xs font-semibold text-spruce-900">
                        {evt.path}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-spruce-mist font-mono">
                      {evt.dwellTimeMs > 0 && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded-[2px] border border-emerald-200">
                          <Clock className="size-2.5" />
                          {evt.dwellTimeFormatted}
                        </span>
                      )}
                      <span>
                        {new Date(evt.occurredAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  {evt.title && (
                    <p className="text-xs text-spruce-700 font-medium mb-1.5">
                      {evt.title}
                    </p>
                  )}

                  {/* Metadata Chips (UTMs, Referrer, Clicks) */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                    {evt.referrer && (
                      <span className="px-1.5 py-0.5 rounded-[2px] bg-charcoal-mist/60 text-spruce-700 border border-charcoal-100">
                        via {evt.referrer}
                      </span>
                    )}
                    {evt.utmSource && (
                      <span className="px-1.5 py-0.5 rounded-[2px] bg-blue-50 text-blue-700 border border-blue-200">
                        src: {evt.utmSource}
                      </span>
                    )}
                    {evt.utmMedium && (
                      <span className="px-1.5 py-0.5 rounded-[2px] bg-purple-50 text-purple-700 border border-purple-200">
                        med: {evt.utmMedium}
                      </span>
                    )}
                    {evt.utmCampaign && (
                      <span className="px-1.5 py-0.5 rounded-[2px] bg-amber-50 text-amber-700 border border-amber-200">
                        cmp: {evt.utmCampaign}
                      </span>
                    )}
                    {evt.metadata?.label && (
                      <span className="px-1.5 py-0.5 rounded-[2px] bg-blue-50 text-blue-800 border border-blue-200 font-mono">
                        Clicked: &quot;{evt.metadata.label}&quot;
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
