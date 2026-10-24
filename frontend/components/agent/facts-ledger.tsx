"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, ShieldCheck, Check, X } from "lucide-react";
import { useLeadFactsApi } from "@/hooks/http-api/agent/useLeadFactsApi";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { CrmRecordType } from "@/services/agent/agent-service";

interface FactsLedgerProps {
  leadId?: number;
  recordId?: number;
  recordType?: CrmRecordType;
}

export const FactsLedger: React.FC<FactsLedgerProps> = ({
  leadId,
  recordId,
  recordType = 'lead',
}) => {
  const targetId = recordId ?? leadId ?? 0;
  const { data, isLoading, decideFact, isDeciding } = useLeadFactsApi(targetId, recordType);

  if (isLoading) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl border border-charcoal-100 bg-white p-6">
        <Spinner className="size-5 text-spruce-600" />
      </div>
    );
  }

  const accepted = data?.accepted || [];
  const pending = data?.pending || [];

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-charcoal-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-charcoal-50 pb-3">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-md bg-emerald-50 text-emerald-700">
            <ShieldCheck className="size-4" />
          </span>
          <div>
            <h4 className="text-sm font-semibold text-spruce-900">
              Grounded Facts &amp; Evidence Ledger
            </h4>
            <p className="text-[11px] text-spruce-mist">
              Zero-guess verification. Strong evidence locks into the record; suggestions await review.
            </p>
          </div>
        </div>
      </div>

      {/* Pending conflict suggestions */}
      {pending.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50/60 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
            <AlertTriangle className="size-3.5 text-amber-600" />
            <span>Pending Evidence Suggestions ({pending.length})</span>
          </div>
          <div className="flex flex-col gap-2 mt-1">
            {pending.map((fact) => (
              <div
                key={fact.id}
                className="flex items-center justify-between gap-3 rounded-md bg-white p-2.5 border border-amber-200/80 shadow-xs"
              >
                <div className="flex flex-col">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-spruce-mist">
                    {fact.field}
                  </span>
                  <span className="text-xs font-semibold text-spruce-900">
                    {fact.value}
                  </span>
                  <span className="text-[10px] text-amber-800">
                    Observed via: <span className="font-mono">{fact.source}</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => decideFact({ factId: fact.id, status: "accepted" })}
                    disabled={isDeciding}
                    className="h-7 gap-1 border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs px-2.5"
                  >
                    <Check className="size-3 text-emerald-600" />
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => decideFact({ factId: fact.id, status: "rejected" })}
                    disabled={isDeciding}
                    className="h-7 text-xs text-charcoal-500 hover:bg-charcoal-50 px-2"
                  >
                    <X className="size-3 text-charcoal-400" />
                    Dismiss
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Verified accepted facts grid */}
      <div className="flex flex-col gap-2">
        <h5 className="text-xs font-semibold text-spruce-800">
          Verified Observed Facts ({accepted.length})
        </h5>
        {accepted.length === 0 ? (
          <p className="text-xs text-spruce-mist">No verified facts recorded yet.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {accepted.map((fact) => (
              <div
                key={fact.id}
                className="flex items-start gap-2.5 rounded-lg border border-charcoal-100 bg-[#fdfdfb] p-2.5 transition-colors hover:border-spruce-200"
              >
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] uppercase font-semibold text-spruce-mist tracking-wider">
                    {fact.field}
                  </span>
                  <span className="text-xs font-semibold text-spruce-950 truncate">
                    {fact.value}
                  </span>
                  <span className="text-[10px] text-spruce-600 font-mono mt-0.5">
                    {fact.source}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
