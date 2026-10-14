"use client";

import React, { useState } from "react";
import {
  Receipt,
  FileCheck,
  ExternalLink,
  Building2,
  Calendar,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/config/http-api/http-api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ErpnextExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  dealId: number;
  dealName: string;
  dealAmount?: number;
  currency?: string;
  defaultCustomerName?: string;
  onSuccess?: (result: { quotationUrl?: string; invoiceUrl?: string }) => void;
}

export function ErpnextExportModal({
  isOpen,
  onClose,
  dealId,
  dealName,
  dealAmount = 0,
  currency = "USD",
  defaultCustomerName = "",
  onSuccess,
}: ErpnextExportModalProps) {
  const [exportType, setExportType] = useState<"quotation" | "invoice">("quotation");
  const [customerName, setCustomerName] = useState(defaultCustomerName || dealName);
  const [dueDate, setDueDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);
  const [createdDoc, setCreatedDoc] = useState<{ name: string; url: string } | null>(null);

  const handleExport = async () => {
    setLoading(true);
    setCreatedDoc(null);
    try {
      if (exportType === "quotation") {
        const res = await api.post<{ quotationName: string; quotationUrl: string }>(
          `erpnext/deals/${dealId}/quotation`,
          {
            partyName: customerName.trim(),
            quotationTo: "Customer",
            validTill: dueDate,
          }
        );
        setCreatedDoc({ name: res.data.quotationName, url: res.data.quotationUrl });
        toast.success(`ERPNext Quotation ${res.data.quotationName} generated successfully!`);
        onSuccess?.({ quotationUrl: res.data.quotationUrl });
      } else {
        const res = await api.post<{ invoiceName: string; invoiceUrl: string }>(
          `erpnext/deals/${dealId}/invoice`,
          {
            customerName: customerName.trim(),
            dueDate,
          }
        );
        setCreatedDoc({ name: res.data.invoiceName, url: res.data.invoiceUrl });
        toast.success(`ERPNext Sales Invoice ${res.data.invoiceName} generated successfully!`);
        onSuccess?.({ invoiceUrl: res.data.invoiceUrl });
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || `Failed to export to ERPNext`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] p-6 bg-white border-charcoal-200">
        <DialogHeader className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[3px] text-[10px] font-semibold tracking-wider uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 w-fit mb-1">
            <Receipt className="size-3 text-emerald-700" />
            ERPNext Financial Gateway
          </div>
          <DialogTitle className="text-lg font-semibold text-spruce-900">
            Export Opportunity to ERPNext
          </DialogTitle>
          <DialogDescription className="text-xs text-spruce-600">
            Convert line items from <span className="font-semibold text-spruce-800">{dealName}</span> ({currency} {dealAmount}) into an official accounting document.
          </DialogDescription>
        </DialogHeader>

        {createdDoc ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm text-spruce-900">
                Document Created in ERPNext
              </h3>
              <p className="text-xs text-spruce-600">
                Document reference: <span className="font-mono font-bold text-emerald-800">{createdDoc.name}</span>
              </p>
            </div>
            <div className="pt-2">
              <a
                href={createdDoc.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-[3px] text-xs font-medium shadow-xs"
              >
                Open in ERPNext <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-3">
            {/* Document Type Selector */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-charcoal-50 rounded-[3px] border border-charcoal-200">
              <button
                type="button"
                onClick={() => setExportType("quotation")}
                className={`py-2 px-3 text-xs font-medium rounded-[2px] transition-all flex items-center justify-center gap-1.5 ${
                  exportType === "quotation"
                    ? "bg-white text-emerald-900 shadow-2xs font-semibold border border-charcoal-200"
                    : "text-spruce-600 hover:text-spruce-900"
                }`}
              >
                <FileCheck className="w-3.5 h-3.5 text-emerald-700" />
                Sales Quotation
              </button>
              <button
                type="button"
                onClick={() => setExportType("invoice")}
                className={`py-2 px-3 text-xs font-medium rounded-[2px] transition-all flex items-center justify-center gap-1.5 ${
                  exportType === "invoice"
                    ? "bg-white text-emerald-900 shadow-2xs font-semibold border border-charcoal-200"
                    : "text-spruce-600 hover:text-spruce-900"
                }`}
              >
                <Receipt className="w-3.5 h-3.5 text-emerald-700" />
                Sales Invoice
              </button>
            </div>

            {/* Customer / Party Name */}
            <div>
              <label className="block text-xs font-medium text-spruce-800 mb-1">
                ERPNext Customer / Party Name <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Acme Corporation"
                  className="h-9 text-xs pl-8 font-medium"
                />
                <Building2 className="w-4 h-4 text-spruce-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
              <p className="text-[11px] text-spruce-500 mt-1">
                If the Customer doesn&apos;t exist yet in ERPNext, it will automatically be created.
              </p>
            </div>

            {/* Date Field */}
            <div>
              <label className="block text-xs font-medium text-spruce-800 mb-1">
                {exportType === "quotation" ? "Valid Till Date" : "Invoice Due Date"}
              </label>
              <div className="relative">
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-9 text-xs pl-8 font-mono"
                />
                <Calendar className="w-4 h-4 text-spruce-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-charcoal-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={loading}
            className="h-8 text-xs border-charcoal-200"
          >
            {createdDoc ? "Close" : "Cancel"}
          </Button>
          {!createdDoc && (
            <Button
              type="button"
              size="sm"
              onClick={handleExport}
              disabled={loading || !customerName.trim()}
              className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
            >
              {loading
                ? "Generating in ERPNext..."
                : exportType === "quotation"
                ? "Generate Quotation"
                : "Create Sales Invoice"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
