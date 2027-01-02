"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Flame,
  Sun,
  Snowflake,
  Building2,
  Mail,
  Phone,
  ArrowRight,
  MoreVertical,
  CheckCircle2,
} from "lucide-react";

import { LeadType, LeadTemperature } from "@/services/leads/ileads-service";
import { ConvertToDealModal } from "@/components/modals/convert-to-deal-modal";
import { Button } from "@/components/ui/button";
import { SlaBadge } from "@/components/common/sla-badge";

export interface LeadCardProps {
  lead: LeadType;
  onEdit?: (lead: LeadType) => void;
}

const TemperatureBadge: React.FC<{ temp: LeadTemperature }> = ({ temp }) => {
  if (temp === "HOT") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-red-50 text-red-700 border border-red-200">
        <Flame className="w-2.5 h-2.5 text-red-500 fill-red-500" />
        Hot
      </span>
    );
  }
  if (temp === "COLD") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-blue-50 text-blue-700 border border-blue-200">
        <Snowflake className="w-2.5 h-2.5 text-blue-500" />
        Cold
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-amber-50 text-amber-700 border border-amber-200">
      <Sun className="w-2.5 h-2.5 text-amber-500" />
      Warm
    </span>
  );
};

export const LeadCard: React.FC<LeadCardProps> = ({ lead, onEdit }) => {
  const [convertModalOpen, setConvertModalOpen] = useState(false);

  return (
    <>
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-3 shadow-xs hover:shadow-sm hover:border-spruce-400 transition-all group flex flex-col justify-between gap-2.5">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="truncate flex-1">
            <Link
              href={`/leads/${lead.id}`}
              className="text-xs font-semibold text-spruce-900 hover:text-emerald-700 hover:underline transition-colors block truncate"
            >
              {lead.leadName?.trim() || lead.email || lead.phone || "Unnamed lead #" + lead.id}
            </Link>
            {lead.jobTitle && (
              <p className="text-[11px] text-spruce-mist truncate">
                {lead.jobTitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            <TemperatureBadge temp={lead.leadTemperature} />
          </div>
        </div>

        {/* Company & Details */}
        <div className="space-y-1 text-[11px] text-spruce-700">
          {lead.companyName && (
            <div className="flex items-center gap-1.5 text-spruce-900 font-medium truncate">
              <Building2 className="w-3 h-3 text-spruce-mist shrink-0" />
              <span className="truncate">{lead.companyName}</span>
            </div>
          )}

          {lead.email && (
            <div className="flex items-center gap-1.5 text-spruce-mist truncate">
              <Mail className="w-3 h-3 shrink-0" />
              <span className="truncate">{lead.email}</span>
            </div>
          )}

          {lead.phone && (
            <div className="flex items-center gap-1.5 text-spruce-mist truncate">
              <Phone className="w-3 h-3 shrink-0" />
              <span>{lead.phone}</span>
            </div>
          )}
        </div>

        {/* SLA Response Timer */}
        {lead.slaStatus && lead.slaStatus !== "NOT_APPLICABLE" && (
          <div className="pt-0.5">
            <SlaBadge
              status={lead.slaStatus}
              dueAt={lead.slaDueAt}
              firstResponseAt={lead.firstResponseAt}
              createdAt={lead.createdAt}
              compact
            />
          </div>
        )}

        {/* Footer Score & CTA */}
        <div className="pt-2 border-t border-charcoal-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-spruce-mist font-medium">Score</span>
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-[2px] bg-charcoal-mist border border-charcoal-100 text-spruce-900">
              {lead.leadScore ?? "—"}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {lead.converted ? (
              <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-[2px] border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Converted
              </span>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  setConvertModalOpen(true);
                }}
                className="h-6 text-[10.5px] font-semibold text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 px-2 rounded-[2px] gap-1 cursor-pointer"
              >
                Convert
                <ArrowRight className="w-2.5 h-2.5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Convert to Deal Modal */}
      <ConvertToDealModal
        lead={lead}
        open={convertModalOpen}
        onClose={() => setConvertModalOpen(false)}
      />
    </>
  );
};
