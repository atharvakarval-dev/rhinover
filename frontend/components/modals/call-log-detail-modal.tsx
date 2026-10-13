"use client";

import React, { useState } from "react";
import {
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  Clock,
  Calendar,
  X,
  FileText,
  User,
  ArrowRight,
  ExternalLink,
  Volume2,
  Building2,
  Briefcase,
  UserPlus,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ICallLog } from "@/services/call-logs/icall-logs-service";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { useRouter } from "next/navigation";

export interface CallLogDetailModalProps {
  open: boolean;
  onClose: () => void;
  callLog?: ICallLog | null;
  onOpenCreateLead?: (callLog: ICallLog) => void;
}

export const formatDuration = (seconds?: number): string => {
  if (!seconds || seconds <= 0) return "0s";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
};

export const getStatusBadgeStyle = (status: string, type: string) => {
  if (status === "Completed") {
    return {
      bg: "bg-emerald-50 border-emerald-200 text-emerald-700",
      label: "Completed",
    };
  }
  if (status === "Busy") {
    return {
      bg: "bg-amber-50 border-amber-200 text-amber-700",
      label: "Declined / Busy",
    };
  }
  if (status === "No Answer") {
    return {
      bg: "bg-rose-50 border-rose-200 text-rose-700",
      label: type === "Incoming" ? "Missed Call" : "No Answer",
    };
  }
  if (status === "Failed") {
    return {
      bg: "bg-rose-50 border-rose-200 text-rose-700",
      label: "Failed",
    };
  }
  if (status === "In Progress") {
    return {
      bg: "bg-blue-50 border-blue-200 text-blue-700",
      label: "In Progress",
    };
  }
  return {
    bg: "bg-charcoal-100 border-charcoal-200 text-spruce-700",
    label: status,
  };
};

export const CallLogDetailModal: React.FC<CallLogDetailModalProps> = ({
  open,
  onClose,
  callLog,
  onOpenCreateLead,
}) => {
  const router = useRouter();
  const [audioError, setAudioError] = useState(false);

  if (!callLog) return null;

  const isIncoming = callLog.type === "Incoming";
  const statusInfo = getStatusBadgeStyle(callLog.status, callLog.type);

  const callerDisplay =
    callLog.callerName ||
    (isIncoming
      ? callLog.lead?.leadName || callLog.contact?.firstName || callLog.fromNumber || "Unknown Caller"
      : callLog.owner
      ? `${callLog.owner.firstName} ${callLog.owner.lastName}`
      : "Agent");

  const receiverDisplay =
    callLog.receiverName ||
    (!isIncoming
      ? callLog.lead?.leadName || callLog.contact?.firstName || callLog.toNumber || "Unknown Contact"
      : callLog.owner
      ? `${callLog.owner.firstName} ${callLog.owner.lastName}`
      : "Agent");

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-w-md p-0 overflow-hidden border border-charcoal-200 shadow-xl rounded-[6px]"
      >
        {/* Header */}
        <div className="bg-spruce-900 text-pure-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`size-8 rounded-full border flex items-center justify-center ${
                isIncoming
                  ? "bg-emerald-950/80 border-emerald-500/50 text-emerald-400"
                  : "bg-blue-950/80 border-blue-500/50 text-blue-400"
              }`}
            >
              {isIncoming ? (
                <PhoneIncoming className="size-4" />
              ) : (
                <PhoneOutgoing className="size-4" />
              )}
            </div>
            <div>
              <DialogTitle className="text-sm font-semibold text-pure-white tracking-wide">
                Call Details
              </DialogTitle>
              <p className="text-xs text-spruce-200/80">
                {isIncoming ? "Inbound Telephony" : "Outbound Telephony"} •{" "}
                {new Date(callLog.startTime || callLog.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-spruce-300 hover:text-pure-white hover:bg-spruce-800 transition-colors p-1.5 rounded-[4px]"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Caller -> Receiver Flow */}
          <div className="bg-charcoal-50/70 border border-charcoal-100 rounded-[5px] p-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="size-6 rounded-full bg-spruce-100 text-spruce-800 flex items-center justify-center font-bold text-[10px] shrink-0">
                {callerDisplay.charAt(0).toUpperCase()}
              </div>
              <div className="truncate">
                <span className="block text-[10px] text-spruce-500 uppercase font-semibold">Caller</span>
                <span className="font-medium text-spruce-950 truncate">{callerDisplay}</span>
              </div>
            </div>

            <ArrowRight className="size-3.5 text-charcoal-300 mx-2 shrink-0" />

            <div className="flex items-center gap-2 min-w-0 flex-1 justify-end text-right">
              <div className="truncate">
                <span className="block text-[10px] text-spruce-500 uppercase font-semibold">Receiver</span>
                <span className="font-medium text-spruce-950 truncate">{receiverDisplay}</span>
              </div>
              <div className="size-6 rounded-full bg-spruce-100 text-spruce-800 flex items-center justify-center font-bold text-[10px] shrink-0">
                {receiverDisplay.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            {/* Status */}
            <div className="border border-charcoal-100 rounded-[4px] p-2.5 bg-pure-white">
              <span className="text-[10px] text-spruce-500 uppercase font-semibold block mb-1">
                Status
              </span>
              <span
                className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${statusInfo.bg}`}
              >
                {statusInfo.label}
              </span>
            </div>

            {/* Duration */}
            <div className="border border-charcoal-100 rounded-[4px] p-2.5 bg-pure-white">
              <span className="text-[10px] text-spruce-500 uppercase font-semibold block mb-1">
                Duration
              </span>
              <div className="flex items-center gap-1 font-semibold text-spruce-900">
                <Clock className="size-3 text-spruce-500" />
                {formatDuration(callLog.duration)}
              </div>
            </div>
          </div>

          {/* Numbers Grid */}
          {(callLog.fromNumber || callLog.toNumber) && (
            <div className="border border-charcoal-100 rounded-[4px] p-2.5 bg-pure-white text-xs space-y-1.5">
              {callLog.fromNumber && (
                <div className="flex items-center justify-between">
                  <span className="text-spruce-500 font-medium">From Number:</span>
                  <span className="font-mono text-spruce-900">{callLog.fromNumber}</span>
                </div>
              )}
              {callLog.toNumber && (
                <div className="flex items-center justify-between">
                  <span className="text-spruce-500 font-medium">To Number:</span>
                  <span className="font-mono text-spruce-900">{callLog.toNumber}</span>
                </div>
              )}
            </div>
          )}

          {/* Recording Player */}
          {callLog.recordingUrl && (
            <div className="border border-charcoal-200 rounded-[4px] p-3 bg-cream-warm/50 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-spruce-900 mb-2">
                <Volume2 className="size-3.5 text-emerald-600" />
                Call Recording
              </div>
              {!audioError ? (
                <audio
                  controls
                  className="w-full h-8"
                  src={callLog.recordingUrl}
                  onError={() => setAudioError(true)}
                />
              ) : (
                <p className="text-[11px] text-spruce-500 italic">
                  Recording audio unavailable or expired.
                </p>
              )}
            </div>
          )}

          {/* Linked Record Links */}
          {(callLog.deal || callLog.lead || callLog.contact || callLog.company) && (
            <div className="border border-charcoal-100 rounded-[4px] p-2.5 bg-pure-white text-xs space-y-2">
              <span className="text-[10px] text-spruce-500 uppercase font-semibold block">
                Associated Record
              </span>

              {callLog.deal && (
                <Link
                  href={`/deals/${callLog.deal.id}`}
                  className="flex items-center justify-between p-1.5 rounded hover:bg-charcoal-50 text-spruce-800 hover:text-spruce-950 font-medium transition-colors"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Briefcase className="size-3.5 text-spruce-600" />
                    <span className="truncate">{callLog.deal.name}</span>
                  </div>
                  <ExternalLink className="size-3 text-spruce-400" />
                </Link>
              )}

              {callLog.lead && (
                <Link
                  href={`/leads/${callLog.lead.id}`}
                  className="flex items-center justify-between p-1.5 rounded hover:bg-charcoal-50 text-spruce-800 hover:text-spruce-950 font-medium transition-colors"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="size-3.5 text-spruce-600" />
                    <span className="truncate">{callLog.lead.leadName}</span>
                  </div>
                  <ExternalLink className="size-3 text-spruce-400" />
                </Link>
              )}

              {callLog.contact && (
                <Link
                  href={`/contacts/${callLog.contact.id}`}
                  className="flex items-center justify-between p-1.5 rounded hover:bg-charcoal-50 text-spruce-800 hover:text-spruce-950 font-medium transition-colors"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="size-3.5 text-spruce-600" />
                    <span className="truncate">
                      {callLog.contact.firstName} {callLog.contact.lastName}
                    </span>
                  </div>
                  <ExternalLink className="size-3 text-spruce-400" />
                </Link>
              )}

              {callLog.company && (
                <Link
                  href={`/companies/${callLog.company.id}`}
                  className="flex items-center justify-between p-1.5 rounded hover:bg-charcoal-50 text-spruce-800 hover:text-spruce-950 font-medium transition-colors"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Building2 className="size-3.5 text-spruce-600" />
                    <span className="truncate">{callLog.company.name}</span>
                  </div>
                  <ExternalLink className="size-3 text-spruce-400" />
                </Link>
              )}
            </div>
          )}

          {/* Notes */}
          {callLog.notes && (
            <div className="border border-charcoal-100 rounded-[4px] p-3 bg-pure-white text-xs">
              <span className="text-[10px] text-spruce-500 uppercase font-semibold flex items-center gap-1 mb-1.5">
                <FileText className="size-3" />
                Call Summary & Notes
              </span>
              <p className="text-spruce-800 whitespace-pre-wrap leading-relaxed">
                {callLog.notes}
              </p>
            </div>
          )}

          {/* One-click "Create Lead" if unassociated */}
          {!callLog.lead && !callLog.deal && (
            <div className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-xs font-semibold text-spruce-900 border-charcoal-200 hover:bg-cream-warm flex items-center justify-center gap-1.5"
                onClick={() => {
                  onClose();
                  if (onOpenCreateLead) {
                    onOpenCreateLead(callLog);
                  } else {
                    router.push(`/leads?create=true&phone=${encodeURIComponent(callLog.fromNumber || callLog.toNumber || "")}&name=${encodeURIComponent(callLog.callerName || callLog.receiverName || "")}`);
                  }
                }}
              >
                <UserPlus className="size-3.5 text-spruce-700" />
                Create Lead from this Call
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
