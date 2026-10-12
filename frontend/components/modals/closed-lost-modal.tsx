"use client";

import React, { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface ClosedLostModalProps {
  open: boolean;
  dealName?: string;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: (data: { closedLostReason: string; closedLostNotes?: string }) => void;
}

const LOST_REASONS = [
  "Price too high / Budget constraints",
  "Competitor selected",
  "Missing required features",
  "Poor product / market fit",
  "Project postponed / Timing",
  "Project cancelled",
  "Lost internal champion / Authority",
  "Unresponsive / Ghosted",
  "Other",
];

export const ClosedLostModal: React.FC<ClosedLostModalProps> = ({
  open,
  dealName,
  isSubmitting = false,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleSave = () => {
    if (!reason) {
      setError("Please select a lost reason.");
      return;
    }
    if (reason === "Other" && !notes.trim()) {
      setError("Please enter notes explaining the reason when 'Other' is selected.");
      return;
    }

    setError("");
    onConfirm({
      closedLostReason: reason,
      closedLostNotes: notes.trim() || undefined,
    });
  };

  const handleClose = () => {
    setError("");
    setReason("");
    setNotes("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && handleClose()}>
      <DialogContent className="max-w-md bg-pure-white border border-charcoal-100 rounded-[4px] p-6 shadow-xl">
        <DialogHeader className="space-y-1 pb-3 border-b border-charcoal-100">
          <div className="flex items-center gap-2 text-rose-600">
            <div className="size-8 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center">
              <AlertTriangle className="size-4 text-rose-600" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-spruce-950">
                Mark Deal as Lost
              </DialogTitle>
              <p className="text-xs text-spruce-mist mt-0.5">
                {dealName ? `Record why "${dealName}" was lost` : "Capture loss analytics to improve deal velocity"}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-4 text-xs">
          {error && (
            <div className="p-2.5 rounded-[3px] bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-spruce-900 mb-1.5">
              Lost Reason <span className="text-rose-500">*</span>
            </label>
            <select
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError("");
              }}
              className="w-full h-9 rounded-[3px] border border-charcoal-200 bg-pure-white px-3 text-xs text-spruce-950 focus:border-spruce-700 focus:outline-none"
            >
              <option value="">-- Select a reason --</option>
              {LOST_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-spruce-900 mb-1.5">
              Lost Notes {reason === "Other" && <span className="text-rose-500">*</span>}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (error) setError("");
              }}
              placeholder="Provide context or competitor specifics for revenue retrospectives..."
              className="w-full rounded-[3px] border border-charcoal-200 bg-pure-white p-2.5 text-xs text-spruce-950 focus:border-spruce-700 focus:outline-none placeholder:text-spruce-mist"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-charcoal-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isSubmitting}
            className="rounded-[3px] text-xs border-charcoal-200"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={isSubmitting}
            className="rounded-[3px] text-xs bg-rose-600 hover:bg-rose-700 text-pure-white font-medium"
          >
            {isSubmitting ? "Saving..." : "Confirm Closed Lost"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
