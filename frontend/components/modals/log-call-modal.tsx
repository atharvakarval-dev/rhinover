"use client";

import React, { useState, useEffect } from "react";
import {
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  Clock,
  Mic,
  Calendar,
  X,
  FileText,
  Volume2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCallLogCreateApi } from "@/hooks/http-api/call-logs/useCallLogsApi";
import { CallType, CallStatus } from "@/services/call-logs/icall-logs-service";
import { toast } from "sonner";

export interface LogCallModalProps {
  open: boolean;
  onClose: () => void;
  defaultValues?: {
    dealId?: number;
    dealName?: string;
    leadId?: number;
    leadName?: string;
    contactId?: number;
    contactName?: string;
    companyId?: number;
    companyName?: string;
    phoneNumber?: string;
  };
  onSuccess?: () => void;
}

export const LogCallModal: React.FC<LogCallModalProps> = ({
  open,
  onClose,
  defaultValues,
  onSuccess,
}) => {
  const [type, setType] = useState<CallType>("Outgoing");
  const [status, setStatus] = useState<CallStatus>("Completed");
  const [targetNumber, setTargetNumber] = useState("");
  const [contactName, setContactName] = useState("");
  const [minutes, setMinutes] = useState("0");
  const [seconds, setSeconds] = useState("0");
  const [callDate, setCallDate] = useState("");
  const [recordingUrl, setRecordingUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [showAudioPreview, setShowAudioPreview] = useState(false);

  const { mutate: createCallLog, isPending } = useCallLogCreateApi();

  useEffect(() => {
    if (open) {
      setType("Outgoing");
      setStatus("Completed");
      setTargetNumber(defaultValues?.phoneNumber || "");
      setContactName(
        defaultValues?.leadName ||
        defaultValues?.contactName ||
        defaultValues?.dealName ||
        ""
      );
      setMinutes("0");
      setSeconds("0");
      setRecordingUrl("");
      setNotes("");
      setShowAudioPreview(false);

      // Local current ISO string without seconds
      const now = new Date();
      now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
      setCallDate(now.toISOString().slice(0, 16));
    }
  }, [open, defaultValues]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const durationSec =
      (parseInt(minutes, 10) || 0) * 60 + (parseInt(seconds, 10) || 0);

    createCallLog(
      {
        type,
        status,
        fromNumber: type === "Incoming" ? targetNumber : undefined,
        toNumber: type === "Outgoing" ? targetNumber : undefined,
        callerName: type === "Incoming" ? contactName : undefined,
        receiverName: type === "Outgoing" ? contactName : undefined,
        duration: durationSec,
        startTime: callDate ? new Date(callDate).toISOString() : new Date().toISOString(),
        recordingUrl: recordingUrl.trim() || undefined,
        notes: notes.trim() || undefined,
        dealId: defaultValues?.dealId,
        leadId: defaultValues?.leadId,
        contactId: defaultValues?.contactId,
        companyId: defaultValues?.companyId,
      },
      {
        onSuccess: () => {
          toast.success("Call log recorded successfully");
          onClose();
          onSuccess?.();
        },
        onError: () => {
          toast.error("Failed to save call log");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-w-md p-0 overflow-hidden border border-charcoal-200 shadow-xl rounded-[6px]"
      >
        {/* Header */}
        <div className="bg-spruce-900 text-pure-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-full bg-spruce-800 border border-spruce-700/60 flex items-center justify-center text-verdant-300">
              <PhoneCall className="size-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-semibold text-pure-white tracking-wide">
                Log a Call
              </DialogTitle>
              <p className="text-xs text-spruce-200/80">
                Record telephony outcome, duration & notes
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Associated Record Indicator (if linked) */}
          {(defaultValues?.dealName || defaultValues?.leadName || defaultValues?.contactName) && (
            <div className="bg-cream-warm border border-charcoal-200/70 rounded-[4px] px-3 py-2 flex items-center justify-between text-xs text-spruce-800">
              <span className="font-medium text-spruce-900">
                Linking to:{" "}
                <span className="font-semibold text-spruce-950">
                  {defaultValues.dealName || defaultValues.leadName || defaultValues.contactName}
                </span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-spruce-100 text-spruce-800">
                {defaultValues.dealId
                  ? "Deal"
                  : defaultValues.leadId
                  ? "Lead"
                  : "Contact"}
              </span>
            </div>
          )}

          {/* Call Direction Tabs */}
          <div>
            <label className="block text-xs font-semibold text-spruce-800 uppercase tracking-wider mb-1.5">
              Call Direction
            </label>
            <div className="grid grid-cols-2 gap-2 bg-charcoal-100/50 p-1 rounded-[4px] border border-charcoal-200">
              <button
                type="button"
                onClick={() => setType("Outgoing")}
                className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-[3px] transition-all ${
                  type === "Outgoing"
                    ? "bg-pure-white text-spruce-950 shadow-xs border border-charcoal-200/80"
                    : "text-spruce-600 hover:text-spruce-900"
                }`}
              >
                <PhoneOutgoing className="size-3.5 text-blue-600" />
                Outgoing
              </button>
              <button
                type="button"
                onClick={() => setType("Incoming")}
                className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-[3px] transition-all ${
                  type === "Incoming"
                    ? "bg-pure-white text-spruce-950 shadow-xs border border-charcoal-200/80"
                    : "text-spruce-600 hover:text-spruce-900"
                }`}
              >
                <PhoneIncoming className="size-3.5 text-emerald-600" />
                Incoming
              </button>
            </div>
          </div>

          {/* Contact Name & Phone Number */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-spruce-700 mb-1">
                {type === "Outgoing" ? "Contact / Recipient" : "Caller Name"}
              </label>
              <Input
                placeholder="e.g. John Doe"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="h-8 text-xs rounded-[4px] border-charcoal-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-spruce-700 mb-1">
                Phone Number
              </label>
              <Input
                placeholder="e.g. +1 555-0192"
                value={targetNumber}
                onChange={(e) => setTargetNumber(e.target.value)}
                className="h-8 text-xs rounded-[4px] border-charcoal-200"
              />
            </div>
          </div>

          {/* Status & Outcome */}
          <div>
            <label className="block text-xs font-medium text-spruce-700 mb-1">
              Call Status / Outcome
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CallStatus)}
              className="w-full h-8 text-xs bg-pure-white border border-charcoal-200 rounded-[4px] px-2 text-spruce-950 focus:outline-none focus:ring-1 focus:ring-spruce-700"
            >
              <option value="Completed">Completed / Connected</option>
              <option value="Busy">Busy / Declined</option>
              <option value="No Answer">
                {type === "Incoming" ? "Missed Call" : "No Answer"}
              </option>
              <option value="In Progress">In Progress</option>
              <option value="Failed">Failed / Dropped</option>
              <option value="Canceled">Canceled</option>
            </select>
          </div>

          {/* Duration & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-spruce-700 mb-1 flex items-center gap-1">
                <Clock className="size-3 text-spruce-500" />
                Duration
              </label>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 flex items-center">
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="h-8 text-xs rounded-[4px] text-center border-charcoal-200"
                  />
                  <span className="text-[11px] text-spruce-500 ml-1">m</span>
                </div>
                <div className="flex-1 flex items-center">
                  <Input
                    type="number"
                    min="0"
                    max="59"
                    placeholder="0"
                    value={seconds}
                    onChange={(e) => setSeconds(e.target.value)}
                    className="h-8 text-xs rounded-[4px] text-center border-charcoal-200"
                  />
                  <span className="text-[11px] text-spruce-500 ml-1">s</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-spruce-700 mb-1 flex items-center gap-1">
                <Calendar className="size-3 text-spruce-500" />
                Date & Time
              </label>
              <Input
                type="datetime-local"
                value={callDate}
                onChange={(e) => setCallDate(e.target.value)}
                className="h-8 text-xs rounded-[4px] border-charcoal-200"
              />
            </div>
          </div>

          {/* Optional Recording URL */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-spruce-700 flex items-center gap-1">
                <Mic className="size-3 text-spruce-500" />
                Recording URL (Optional)
              </label>
              {recordingUrl.trim() && (
                <button
                  type="button"
                  onClick={() => setShowAudioPreview(!showAudioPreview)}
                  className="text-[11px] font-medium text-spruce-700 hover:text-spruce-950 flex items-center gap-0.5"
                >
                  <Volume2 className="size-3 text-emerald-600" />
                  {showAudioPreview ? "Hide Preview" : "Test Play"}
                </button>
              )}
            </div>
            <Input
              placeholder="https://recordings.example.com/audio.mp3"
              value={recordingUrl}
              onChange={(e) => setRecordingUrl(e.target.value)}
              className="h-8 text-xs rounded-[4px] border-charcoal-200"
            />
            {showAudioPreview && recordingUrl.trim() && (
              <div className="mt-2 p-2 bg-charcoal-50 rounded border border-charcoal-200">
                <audio
                  controls
                  className="w-full h-8"
                  src={recordingUrl.trim()}
                />
              </div>
            )}
          </div>

          {/* Call Summary Notes */}
          <div>
            <label className="block text-xs font-medium text-spruce-700 mb-1 flex items-center gap-1">
              <FileText className="size-3 text-spruce-500" />
              Call Summary & Notes
            </label>
            <Textarea
              placeholder="Key discussion points, objections, next action items..."
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="text-xs rounded-[4px] border-charcoal-200 resize-none"
            />
          </div>

          {/* Action Footer */}
          <div className="pt-2 border-t border-charcoal-100 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isPending}
              className="h-8 text-xs rounded-[4px] border-charcoal-200"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              className="h-8 text-xs font-medium bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[4px] px-4"
            >
              {isPending ? "Saving..." : "Save Call Log"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
