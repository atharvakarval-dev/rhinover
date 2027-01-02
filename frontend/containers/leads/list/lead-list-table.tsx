"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Flame,
  Sun,
  Snowflake,
  ArrowRight,
  MoreHorizontal,
  Trash2,
  Edit,
  CheckCircle2,
  Building2,
} from "lucide-react";

import {
  LeadType,
  LeadStatus,
  LeadTemperature,
} from "@/services/leads/ileads-service";
import { SlaBadge } from "@/components/common/sla-badge";
import { ConvertToDealModal } from "@/components/modals/convert-to-deal-modal";
import { LeadForm } from "@/components/forms/lead-form";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLeadArchiveApi } from "@/hooks/http-api/leads/useLeadArchiveApi";


class LeadRowBoundary extends React.Component<
  React.PropsWithChildren<{ lead: LeadType; archive: (id: number) => void }>
> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(previous: Readonly<typeof this.props>) {
    if (this.state.failed && previous.lead !== this.props.lead) this.setState({ failed: false });
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const id = this.props.lead?.id;
    return <tr><td colSpan={11} className="p-3">
      Incomplete lead {id != null && <>
        <Link href={"/leads/" + id}>Open #{id}</Link>
        <button className="ml-4" onClick={() => this.props.archive(id)}>Archive</button>
      </>}
    </td></tr>;
  }
}

export interface LeadListTableProps {
  leads: LeadType[];
  isLoading?: boolean;
  visibleColumns?: string[];
}

const statusColors: Record<LeadStatus, string> = {
  NEW: "bg-blue-50 text-blue-700 border-blue-200",
  CONTACTED: "bg-amber-50 text-amber-700 border-amber-200",
  IN_PROGRESS: "bg-purple-50 text-purple-700 border-purple-200",
  QUALIFIED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  UNQUALIFIED: "bg-gray-50 text-gray-700 border-gray-200",
  LOST: "bg-red-50 text-red-700 border-red-200",
};

export const LeadListTable: React.FC<LeadListTableProps> = ({
  leads,
  isLoading,
  visibleColumns,
}) => {
  const [activeConvertLead, setActiveConvertLead] = useState<LeadType | null>(
    null,
  );
  const [activeEditLeadId, setActiveEditLeadId] = useState<number | null>(null);

  const shouldShow = (col: string) => !visibleColumns || visibleColumns.includes(col);

  const { mutate } = useLeadArchiveApi();
  const archiveLead = (id: number) => {
    if (window.confirm("Archive this lead?")) mutate(id);
  };

  if (leads.length === 0 && !isLoading) {
    return (
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-12 text-center">
        <h3 className="text-sm font-semibold text-spruce-900 mb-1">
          No Leads Found
        </h3>
        <p className="text-xs text-spruce-mist max-w-sm mx-auto mb-4">
          Add your first prospective sales lead or sync inbound web inquiries to
          start your sales funnel.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-pure-white border border-charcoal-100 rounded-[2px] overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-charcoal-mist border-b border-charcoal-100 text-[11px] font-semibold text-spruce-mist uppercase tracking-wider">
              <th className="py-2.5 px-3">Lead Name</th>
              {shouldShow("companyName") && <th className="py-2.5 px-3">Company</th>}
              {shouldShow("status") && <th className="py-2.5 px-3">Status</th>}
              {shouldShow("leadTemperature") && <th className="py-2.5 px-3">Temperature</th>}
              {shouldShow("sla") && <th className="py-2.5 px-3">SLA Response</th>}
              {shouldShow("score") && <th className="py-2.5 px-3">Score</th>}
              {shouldShow("email") && <th className="py-2.5 px-3">Email</th>}
              {shouldShow("phone") && <th className="py-2.5 px-3">Phone</th>}
              {shouldShow("source") && <th className="py-2.5 px-3">Source</th>}
              {shouldShow("ownerId") && <th className="py-2.5 px-3">Owner</th>}
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-100">
            {leads.map((lead, index) => (
              <LeadRowBoundary key={lead?.id ?? "missing-" + index} lead={lead} archive={archiveLead}>
              <tr
                className="hover:bg-charcoal-mist/40 transition-colors group"
              >
                {/* Lead Name */}
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <div className="size-7 rounded-full bg-spruce-100 text-spruce-900 font-semibold flex items-center justify-center text-[11px] shrink-0 border border-spruce-200">
                      {lead.leadName?.charAt(0).toUpperCase() || "?"}
                    </div>
                    <div>
                      <Link
                        href={`/leads/${lead.id}`}
                        className="font-semibold text-spruce-900 hover:text-emerald-700 hover:underline block"
                      >
                        {lead.leadName?.trim() || lead.email || lead.phone || "Unnamed lead #" + lead.id}
                      </Link>
                      {lead.jobTitle && (
                        <span className="text-[10.5px] text-spruce-mist">
                          {lead.jobTitle}
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                {/* Company */}
                {shouldShow("companyName") && (
                  <td className="py-3 px-3 text-spruce-800">
                    {lead.companyName ? (
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3 h-3 text-spruce-mist shrink-0" />
                        <span className="font-medium truncate max-w-[140px]">
                          {lead.companyName}
                        </span>
                      </div>
                    ) : (
                      <span className="text-spruce-mist">—</span>
                    )}
                  </td>
                )}

                {/* Status */}
                {shouldShow("status") && (
                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-[2px] border text-[10px] font-bold uppercase tracking-wider ${
                        statusColors[lead.status] || statusColors.NEW
                      }`}
                    >
                      {lead.status?.replace("_", " ") || "Unknown"}
                    </span>
                  </td>
                )}

                {/* Temperature */}
                {shouldShow("leadTemperature") && (
                  <td className="py-3 px-3">
                    {lead.leadTemperature === "HOT" && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-red-600">
                        <Flame className="w-3 h-3 fill-red-500 text-red-500" />
                        Hot
                      </span>
                    )}
                    {lead.leadTemperature === "WARM" && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-amber-600">
                        <Sun className="w-3 h-3 text-amber-500" />
                        Warm
                      </span>
                    )}
                    {lead.leadTemperature === "COLD" && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-blue-600">
                        <Snowflake className="w-3 h-3 text-blue-500" />
                        Cold
                      </span>
                    )}
                  </td>
                )}

                {/* SLA Response */}
                {shouldShow("sla") && (
                  <td className="py-3 px-3">
                    <SlaBadge
                      status={lead.slaStatus}
                      dueAt={lead.slaDueAt}
                      firstResponseAt={lead.firstResponseAt}
                      createdAt={lead.createdAt}
                      compact
                    />
                  </td>
                )}

                {/* Score */}
                {shouldShow("score") && (
                  <td className="py-3 px-3 font-mono font-bold text-spruce-900">
                    {lead.leadScore ?? "—"}
                  </td>
                )}

                {/* Email */}
                {shouldShow("email") && (
                  <td className="py-3 px-3 text-spruce-700 truncate max-w-[160px]">
                    {lead.email || <span className="text-spruce-mist">—</span>}
                  </td>
                )}

                {/* Phone */}
                {shouldShow("phone") && (
                  <td className="py-3 px-3 text-spruce-700 truncate max-w-[140px]">
                    {lead.phone || <span className="text-spruce-mist">—</span>}
                  </td>
                )}

                {/* Source */}
                {shouldShow("source") && (
                  <td className="py-3 px-3 text-spruce-600">
                    {lead.source || <span className="text-spruce-mist">—</span>}
                  </td>
                )}

                {/* Owner */}
                {shouldShow("ownerId") && (
                  <td className="py-3 px-3 text-spruce-800">
                    {lead.owner
                      ? `${lead.owner.firstName} ${lead.owner.lastName || ""}`.trim()
                      : <span className="text-spruce-mist">Unassigned</span>}
                  </td>
                )}

                {/* Action CTA */}
                <td className="py-3 px-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {lead.converted ? (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-[2px] border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Converted
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setActiveConvertLead(lead)}
                        className="h-7 text-[11px] font-semibold text-emerald-700 border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 rounded-[2px] gap-1 cursor-pointer"
                      >
                        Convert
                        <ArrowRight className="w-3 h-3" />
                      </Button>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="size-7 p-0 rounded-[2px] hover:bg-charcoal-mist text-spruce-600 cursor-pointer"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="bg-pure-white border border-charcoal-100 rounded-[2px] text-xs shadow-md p-1 min-w-[130px]"
                      >
                        <DropdownMenuItem
                          onClick={() => setActiveEditLeadId(lead.id)}
                          className="flex items-center gap-2 px-2 py-1.5 cursor-pointer text-spruce-900 hover:bg-charcoal-mist"
                        >
                          <Edit className="w-3.5 h-3.5 text-spruce-mist" />
                          Edit Lead
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => archiveLead(lead.id)}
                          className="flex items-center gap-2 px-2 py-1.5 cursor-pointer text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          Archive
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
              </LeadRowBoundary>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {activeConvertLead && (
        <ConvertToDealModal
          lead={activeConvertLead}
          open={true}
          onClose={() => setActiveConvertLead(null)}
        />
      )}

      {activeEditLeadId && (
        <LeadForm
          id={activeEditLeadId}
          open={true}
          onClose={() => setActiveEditLeadId(null)}
          triggerButton={false}
        />
      )}
    </div>
  );
};
