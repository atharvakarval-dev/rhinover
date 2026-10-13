"use client";

import React, { useState, useMemo } from "react";
import {
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  Plus,
  Search,
  Filter,
  Clock,
  ExternalLink,
  Volume2,
  Calendar,
  Briefcase,
  User,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCallLogsListApi } from "@/hooks/http-api/call-logs/useCallLogsApi";
import {
  ICallLog,
  CallType,
  CallStatus,
} from "@/services/call-logs/icall-logs-service";
import {
  CallLogDetailModal,
  formatDuration,
  getStatusBadgeStyle,
} from "@/components/modals/call-log-detail-modal";
import { LogCallModal } from "@/components/modals/log-call-modal";
import Link from "next/link";

export const CallLogsContainer: React.FC = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedCallLog, setSelectedCallLog] = useState<ICallLog | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isLogCallModalOpen, setIsLogCallModalOpen] = useState(false);

  const queryParams = useMemo(() => {
    return {
      take: 100,
      skip: 0,
      search: search.trim() || undefined,
      type: typeFilter !== "ALL" ? (typeFilter as CallType) : undefined,
      status: statusFilter !== "ALL" ? (statusFilter as CallStatus) : undefined,
    };
  }, [search, typeFilter, statusFilter]);

  const { data: callLogsResponse, isLoading } = useCallLogsListApi(queryParams);
  const callLogs = callLogsResponse?.data || [];
  const totalCount = callLogsResponse?.totalCount || 0;

  const handleRowClick = (callLog: ICallLog) => {
    setSelectedCallLog(callLog);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="flex flex-col min-h-screen bg-charcoal-50/50">
      {/* Top Header */}
      <div className="bg-pure-white border-b border-charcoal-200 px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-[4px] bg-spruce-900 text-verdant-300 flex items-center justify-center font-bold">
              <PhoneCall className="size-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-spruce-950 tracking-tight">
                  Call Logs
                </h1>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-charcoal-100 text-spruce-700">
                  {totalCount}
                </span>
              </div>
              <p className="text-xs text-spruce-600">
                Track telephony history, inbound/outbound calls & recordings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsLogCallModalOpen(true)}
              className="h-8.5 px-3.5 text-xs font-medium bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[4px] shadow-xs flex items-center gap-1.5"
            >
              <Plus className="size-3.5" />
              Log Call
            </Button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-charcoal-100/80 mt-4">
          <div className="flex items-center gap-2.5 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="size-3.5 text-spruce-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                placeholder="Search phone, contact name, or notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 pl-8 text-xs rounded-[4px] border-charcoal-200 bg-pure-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Direction Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-8 text-xs bg-pure-white border border-charcoal-200 rounded-[4px] px-2.5 text-spruce-800 focus:outline-none focus:ring-1 focus:ring-spruce-700"
            >
              <option value="ALL">All Directions</option>
              <option value="Incoming">Inbound Calls</option>
              <option value="Outgoing">Outbound Calls</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 text-xs bg-pure-white border border-charcoal-200 rounded-[4px] px-2.5 text-spruce-800 focus:outline-none focus:ring-1 focus:ring-spruce-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="No Answer">Missed / No Answer</option>
              <option value="Busy">Declined / Busy</option>
              <option value="Failed">Failed</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table Area */}
      <div className="p-6">
        <div className="bg-pure-white rounded-[6px] border border-charcoal-200 shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-spruce-500">
              Loading call logs...
            </div>
          ) : callLogs.length === 0 ? (
            <div className="p-16 flex flex-col items-center justify-center text-center">
              <div className="size-12 rounded-full bg-charcoal-100 text-spruce-400 flex items-center justify-center mb-3">
                <PhoneCall className="size-6" />
              </div>
              <h3 className="text-sm font-semibold text-spruce-900 mb-1">
                No call logs found
              </h3>
              <p className="text-xs text-spruce-500 max-w-sm mb-4">
                Record your inbound and outbound calls or log manual interactions
                with leads and deals.
              </p>
              <Button
                size="sm"
                onClick={() => setIsLogCallModalOpen(true)}
                className="h-8 px-3 text-xs font-medium bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[4px]"
              >
                <Plus className="size-3.5 mr-1" />
                Log Your First Call
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-spruce-800">
                <thead className="bg-charcoal-50/70 border-b border-charcoal-200 text-spruce-600 font-semibold tracking-wider uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-4 w-12 text-center">Type</th>
                    <th className="py-2.5 px-4">Parties</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Duration</th>
                    <th className="py-2.5 px-4">Phone Numbers</th>
                    <th className="py-2.5 px-4">Associated Record</th>
                    <th className="py-2.5 px-4">Recording</th>
                    <th className="py-2.5 px-4 text-right">Date & Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {callLogs.map((log) => {
                    const isIncoming = log.type === "Incoming";
                    const statusInfo = getStatusBadgeStyle(log.status, log.type);

                    const caller =
                      log.callerName ||
                      (isIncoming
                        ? log.lead?.leadName || log.contact?.firstName || log.fromNumber || "Unknown"
                        : log.owner
                        ? `${log.owner.firstName} ${log.owner.lastName}`
                        : "Agent");

                    const receiver =
                      log.receiverName ||
                      (!isIncoming
                        ? log.lead?.leadName || log.contact?.firstName || log.toNumber || "Unknown"
                        : log.owner
                        ? `${log.owner.firstName} ${log.owner.lastName}`
                        : "Agent");

                    return (
                      <tr
                        key={log.id}
                        onClick={() => handleRowClick(log)}
                        className="hover:bg-cream-warm/40 cursor-pointer transition-colors"
                      >
                        {/* Type Icon */}
                        <td className="py-3 px-4 text-center">
                          <div
                            className={`size-7 rounded-full inline-flex items-center justify-center border ${
                              isIncoming
                                ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                                : "bg-blue-50 border-blue-200 text-blue-600"
                            }`}
                            title={isIncoming ? "Inbound Call" : "Outbound Call"}
                          >
                            {isIncoming ? (
                              <PhoneIncoming className="size-3.5" />
                            ) : (
                              <PhoneOutgoing className="size-3.5" />
                            )}
                          </div>
                        </td>

                        {/* Parties */}
                        <td className="py-3 px-4">
                          <div className="font-semibold text-spruce-950 truncate max-w-[180px]">
                            {caller}
                          </div>
                          <div className="text-[11px] text-spruce-500 truncate max-w-[180px]">
                            to {receiver}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${statusInfo.bg}`}
                          >
                            {statusInfo.label}
                          </span>
                        </td>

                        {/* Duration */}
                        <td className="py-3 px-4 font-mono font-medium text-spruce-900">
                          {formatDuration(log.duration)}
                        </td>

                        {/* Phone Numbers */}
                        <td className="py-3 px-4 font-mono text-[11px] text-spruce-700">
                          {log.toNumber || log.fromNumber || "—"}
                        </td>

                        {/* Associated Record */}
                        <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                          {log.deal ? (
                            <Link
                              href={`/deals/${log.deal.id}`}
                              className="inline-flex items-center gap-1 font-medium text-spruce-900 hover:text-spruce-950 hover:underline"
                            >
                              <Briefcase className="size-3 text-spruce-500" />
                              <span className="truncate max-w-[120px]">{log.deal.name}</span>
                            </Link>
                          ) : log.lead ? (
                            <Link
                              href={`/leads/${log.lead.id}`}
                              className="inline-flex items-center gap-1 font-medium text-spruce-900 hover:text-spruce-950 hover:underline"
                            >
                              <User className="size-3 text-spruce-500" />
                              <span className="truncate max-w-[120px]">{log.lead.leadName}</span>
                            </Link>
                          ) : log.contact ? (
                            <Link
                              href={`/contacts/${log.contact.id}`}
                              className="inline-flex items-center gap-1 font-medium text-spruce-900 hover:text-spruce-950 hover:underline"
                            >
                              <User className="size-3 text-spruce-500" />
                              <span className="truncate max-w-[120px]">
                                {log.contact.firstName} {log.contact.lastName}
                              </span>
                            </Link>
                          ) : (
                            <span className="text-spruce-400">—</span>
                          )}
                        </td>

                        {/* Recording */}
                        <td className="py-3 px-4">
                          {log.recordingUrl ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              <Volume2 className="size-3" />
                              Audio
                            </span>
                          ) : (
                            <span className="text-spruce-400">—</span>
                          )}
                        </td>

                        {/* Date & Time */}
                        <td className="py-3 px-4 text-right text-spruce-600 font-mono text-[11px]">
                          {new Date(log.startTime || log.createdAt).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CallLogDetailModal
        open={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        callLog={selectedCallLog}
      />

      <LogCallModal
        open={isLogCallModalOpen}
        onClose={() => setIsLogCallModalOpen(false)}
      />
    </div>
  );
};
