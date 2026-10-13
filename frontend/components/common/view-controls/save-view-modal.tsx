"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FilterGroup, SavedView, createSavedView, updateSavedView } from "@/services/search/search-service";
import { toast } from "sonner";
import { Bookmark, Lock, Users } from "lucide-react";

interface SaveViewModalProps {
  open: boolean;
  onClose: () => void;
  objectType: SavedView["objectType"];
  currentFilters: FilterGroup;
  currentColumns: string[];
  activeView?: SavedView | null;
  onSuccess: (view: SavedView) => void;
}

export function SaveViewModal({
  open,
  onClose,
  objectType,
  currentFilters,
  currentColumns,
  activeView,
  onSuccess,
}: SaveViewModalProps) {
  const [name, setName] = useState(activeView?.name ? `${activeView.name} (Copy)` : "");
  const [visibility, setVisibility] = useState<"private" | "shared">("shared");
  const [isDefault, setIsDefault] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a name for this view");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        name: name.trim(),
        objectType,
        visibility,
        isDefault,
        filters: currentFilters,
        columns: currentColumns,
        sort: [{ field: currentColumns[0] || "createdAt", direction: "DESC" as const }],
      };

      const saved = await createSavedView(payload);
      toast.success(`View "${saved.name}" saved successfully`);
      onSuccess(saved);
      onClose();
    } catch {
      toast.error("Failed to save view. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-[4px] border border-charcoal-100 bg-pure-white p-5 shadow-xl">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="size-7 rounded-[3px] bg-spruce-900/5 border border-charcoal-100 flex items-center justify-center text-spruce-700">
              <Bookmark className="size-3.5" />
            </div>
            <DialogTitle className="text-base font-semibold text-spruce-900">
              Save View
            </DialogTitle>
          </div>
          <p className="text-xs text-spruce-mist">
            Save current filters and column preferences for quick access by you and your team.
          </p>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-medium text-spruce-700 mb-1">
              View Name
            </label>
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Q4 High Value Deals"
              className="h-8.5 text-xs rounded-[3px] border-charcoal-100 focus:border-spruce-700"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-spruce-700 mb-1">
              Sharing & Visibility
            </label>
            <Select value={visibility} onValueChange={(val: "private" | "shared") => setVisibility(val)}>
              <SelectTrigger className="h-8.5 text-xs rounded-[3px] border-charcoal-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-[3px] border border-charcoal-100 bg-pure-white text-xs">
                <SelectItem value="shared" className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <Users className="size-3.5 text-spruce-600" />
                    <span>Shared with Workspace</span>
                  </div>
                </SelectItem>
                <SelectItem value="private">
                  <div className="flex items-center gap-1.5">
                    <Lock className="size-3.5 text-spruce-600" />
                    <span>Private (Only you)</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isDefault"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="size-3.5 rounded-[2px] border-charcoal-200 text-spruce-800 cursor-pointer"
            />
            <label htmlFor="isDefault" className="text-xs text-spruce-700 cursor-pointer select-none">
              Set as my default view for this page
            </label>
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-8 text-xs rounded-[3px] border-charcoal-200"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="h-8 text-xs rounded-[3px] bg-spruce-900 text-pure-white hover:bg-spruce-800"
            >
              {isSubmitting ? "Saving..." : "Save View"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
