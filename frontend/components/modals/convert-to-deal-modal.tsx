"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  Building2,
  Contact2,
  CircleDollarSign,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SearchableCompanySelect } from "@/components/common/searchable-company-select";
import { SearchableContactSelect } from "@/components/common/searchable-contact-select";
import { SearchablePipelineSelect } from "@/components/common/searchable-pipeline-select";
import { SelectOption } from "@/components/common/searchable-select";
import { useLeadConvertApi } from "@/hooks/http-api/leads/useLeadConvertApi";
import { LeadType } from "@/services/leads/ileads-service";
import { ROUTES } from "@/constants/routes";

export interface ConvertToDealModalProps {
  lead: LeadType;
  open: boolean;
  onClose: () => void;
}

export const ConvertToDealModal: React.FC<ConvertToDealModalProps> = ({
  lead,
  open,
  onClose,
}) => {
  const router = useRouter();

  // Company selection state
  const [useExistingCompany, setUseExistingCompany] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<SelectOption[]>([]);

  // Contact selection state
  const [useExistingContact, setUseExistingContact] = useState(false);
  const [selectedContact, setSelectedContact] = useState<SelectOption[]>([]);

  // Deal configuration state
  const [selectedPipeline, setSelectedPipeline] = useState<SelectOption[]>([]);
  const [selectedStageId, setSelectedStageId] = useState<number | null>(null);
  const [dealName, setDealName] = useState("");
  const [dealAmount, setDealAmount] = useState<number>(0);
  const [currency, setCurrency] = useState("USD");
  const [closeDate, setCloseDate] = useState("");

  useEffect(() => {
    if (lead) {
      const defaultOrgName = lead.companyName || lead.leadName || "Account";
      setDealName(`${defaultOrgName} - Enterprise Deal`);
      // Default close date 30 days out
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 30);
      setCloseDate(defaultDate.toISOString().split("T")[0]);
    }
  }, [lead]);

  // Update selected stage when pipeline changes
  const currentStages = (selectedPipeline[0]?.stages || []) as Array<{
    id: number;
    name: string;
  }>;

  useEffect(() => {
    if (currentStages.length > 0 && !selectedStageId) {
      setSelectedStageId(currentStages[0].id);
    }
  }, [currentStages, selectedStageId]);

  const { mutate: convertLead, isPending } = useLeadConvertApi((data) => {
    toast.success(`Successfully converted "${lead.leadName}" to Deal!`, {
      description: `Created deal "${data.deal.name}" in active pipeline.`,
    });
    onClose();
    router.push(`/deals/${data.deal.id}`);
  });

  const handleConvert = () => {
    if (!selectedPipeline[0]?.value) {
      toast.error("Please select a target pipeline");
      return;
    }
    if (!selectedStageId) {
      toast.error("Please select a target deal stage");
      return;
    }

    convertLead({
      leadId: lead.id,
      pipelineId: selectedPipeline[0].value as number,
      stageId: selectedStageId,
      dealName: dealName.trim(),
      amount: Number(dealAmount) || 0,
      currency,
      closeDate: closeDate ? new Date(closeDate).toISOString() : undefined,
      existingCompanyId: useExistingCompany
        ? (selectedCompany[0]?.value as number)
        : undefined,
      createCompany: !useExistingCompany,
      companyName: lead.companyName || lead.leadName,
      existingContactId: useExistingContact
        ? (selectedContact[0]?.value as number)
        : undefined,
      createContact: !useExistingContact,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="max-w-2xl bg-pure-white border border-charcoal-100 p-0 overflow-hidden rounded-[4px] shadow-2xl">
        {/* Modal Header */}
        <div className="bg-spruce-900 px-6 py-5 border-b border-spruce-700/60 shadow-[inset_0_-1px_0_rgba(161,194,198,0.08)]">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] uppercase text-verdant-300 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-verdant-300 drop-shadow-[0_0_6px_#abffae]" />
            Conversion Workflow
          </div>
          <DialogTitle className="text-xl font-medium text-pure-white tracking-[-0.01em]">
            Convert Lead to Deal
          </DialogTitle>
          <p className="text-xs text-spruce-200/80 mt-1">
            Seamlessly graduate prospect{" "}
            <span className="font-semibold text-pure-white">
              "{lead.leadName}"
            </span>{" "}
            into your revenue pipeline and establish verified Account and
            Contact records.
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {/* Section 1: Organization Linking */}
          <div className="rounded-[3px] border border-charcoal-100 p-4 bg-charcoal-mist/40">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-spruce-900 font-semibold text-xs">
                <Building2 className="w-4 h-4 text-spruce-600" />
                <span>Account & Organization</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-spruce-700">
                <span className="text-[11px] font-medium">Link Existing?</span>
                <Switch
                  checked={useExistingCompany}
                  onCheckedChange={setUseExistingCompany}
                />
              </div>
            </div>

            {useExistingCompany ? (
              <div>
                <SearchableCompanySelect
                  enabled
                  selected={selectedCompany}
                  onSelectionChange={setSelectedCompany}
                  placeholder="Search existing companies..."
                  className="w-full text-xs h-9 bg-pure-white"
                />
              </div>
            ) : (
              <div className="text-xs bg-pure-white p-3 rounded-[2px] border border-charcoal-100 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-spruce-900">
                    {lead.companyName || lead.leadName || "New Account"}
                  </div>
                  <div className="text-[11px] text-spruce-mist">
                    {lead.website || "Domain will be auto-derived"}
                  </div>
                </div>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-[2px] bg-verdant-400/10 text-verdant-400 border border-verdant-400/20">
                  Will Create
                </span>
              </div>
            )}
          </div>

          {/* Section 2: Contact Linking */}
          <div className="rounded-[3px] border border-charcoal-100 p-4 bg-charcoal-mist/40">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-spruce-900 font-semibold text-xs">
                <Contact2 className="w-4 h-4 text-spruce-600" />
                <span>Primary Contact Person</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-spruce-700">
                <span className="text-[11px] font-medium">Link Existing?</span>
                <Switch
                  checked={useExistingContact}
                  onCheckedChange={setUseExistingContact}
                />
              </div>
            </div>

            {useExistingContact ? (
              <div>
                <SearchableContactSelect
                  enabled
                  selected={selectedContact}
                  onSelectionChange={setSelectedContact}
                  placeholder="Search existing contacts..."
                  className="w-full text-xs h-9 bg-pure-white"
                />
              </div>
            ) : (
              <div className="text-xs bg-pure-white p-3 rounded-[2px] border border-charcoal-100 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-spruce-900">
                    {lead.firstName || lead.lastName
                      ? `${lead.firstName || ""} ${lead.lastName || ""}`.trim()
                      : lead.leadName}
                  </div>
                  <div className="text-[11px] text-spruce-mist">
                    {lead.email || "No email specified"} •{" "}
                    {lead.jobTitle || "Stakeholder"}
                  </div>
                </div>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-[2px] bg-verdant-400/10 text-verdant-400 border border-verdant-400/20">
                  Will Create
                </span>
              </div>
            )}
          </div>

          {/* Section 3: Target Deal Details */}
          <div className="rounded-[3px] border border-charcoal-100 p-4 bg-pure-white space-y-4">
            <div className="flex items-center gap-2 text-spruce-900 font-semibold text-xs mb-1">
              <CircleDollarSign className="w-4 h-4 text-emerald-600" />
              <span>Deal / Opportunity Parameters</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-spruce-900 mb-1">
                  Sales Pipeline <span className="text-red-500">*</span>
                </label>
                <SearchablePipelineSelect
                  enabled
                  enableDefaultSelect
                  selected={selectedPipeline}
                  onSelectionChange={(selected) => {
                    setSelectedPipeline(selected);
                    const stages = (selected[0]?.stages || []) as Array<{
                      id: number;
                    }>;
                    if (stages.length > 0) {
                      setSelectedStageId(stages[0].id);
                    }
                  }}
                  placeholder="Select Pipeline"
                  className="w-full text-xs h-9 bg-pure-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-spruce-900 mb-1">
                  Starting Stage <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedStageId || ""}
                  onChange={(e) => setSelectedStageId(Number(e.target.value))}
                  className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                >
                  {currentStages.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-spruce-900 mb-1">
                Opportunity Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={dealName}
                onChange={(e) => setDealName(e.target.value)}
                placeholder="Enterprise Opportunity Name"
                className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-spruce-900 mb-1">
                  Expected Value ({currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={dealAmount}
                  onChange={(e) => setDealAmount(Number(e.target.value))}
                  placeholder="50000"
                  className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-spruce-900 mb-1">
                  Target Close Date
                </label>
                <input
                  type="date"
                  value={closeDate}
                  onChange={(e) => setCloseDate(e.target.value)}
                  className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-charcoal-mist border-t border-charcoal-100 flex items-center justify-between">
          <div className="text-[11px] text-spruce-mist flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Lead status will update to Qualified upon conversion.
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
              className="rounded-[2px] h-9 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConvert}
              disabled={isPending}
              className="rounded-[2px] h-9 text-xs bg-emerald-600 hover:bg-emerald-700 text-pure-white font-medium px-5 cursor-pointer shadow-sm hover:shadow-[0_0_12px_rgba(16,185,129,0.3)] gap-1.5 transition-all"
            >
              {isPending ? "Converting..." : "Complete Conversion"}
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
