"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, X, UserCheck, Flame, Sun, Snowflake } from "lucide-react";

import { CustomPropertyEditor } from "@/components/common/custom-property-editor";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useLeadCreateApi } from "@/hooks/http-api/leads/useLeadCreateApi";
import { useLeadUpdateApi } from "@/hooks/http-api/leads/useLeadUpdateApi";
import { useLeadDetailApi } from "@/hooks/http-api/leads/useLeadDetailApi";
import {
  CreateLeadRequestType,
  LeadStatus,
  LeadTemperature,
} from "@/services/leads/ileads-service";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { useCurrentUserDetailsApi } from "@/hooks/http-api/users/useCurrentUserDetailsFetchApi";

export interface LeadFormProps {
  id?: number | null;
  open?: boolean;
  onClose?: () => void;
  triggerButton?: boolean;
  defaultStatus?: LeadStatus;
}

export const LeadForm: React.FC<LeadFormProps> = ({
  id,
  open: controlledOpen,
  onClose,
  triggerButton = true,
  defaultStatus = "NEW",
}) => {
  const [customValues, setCustomValues] = React.useState<Record<string, unknown>>({});
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const handleOpen = (val: boolean) => {
    if (controlledOpen === undefined) {
      setInternalOpen(val);
    }
    if (!val) setCustomValues({});
    if (!val && onClose) {
      onClose();
    }
  };

  const { data: currentUserDetail } = useCurrentUserDetailsApi();
  const [selectedOwnerLabel, setSelectedOwnerLabel] = React.useState<string>("");

  const { data: leadDetail, isLoading: isLoadingDetail } = useLeadDetailApi(
    id || 0,
  );

  const {
    register,
    handleSubmit,
    setError,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateLeadRequestType>({
    defaultValues: {
      status: defaultStatus,
      leadTemperature: "WARM",
      leadScore: 50,
    },
  });

  const selectedOwner = watch("ownerId");
  const selectedTemp = watch("leadTemperature");
  const selectedStatus = watch("status");

  useEffect(() => {
    if (leadDetail && id) {
      if (leadDetail.owner) {
        const ownerName = `${leadDetail.owner.firstName || ""} ${leadDetail.owner.lastName || ""}`.trim();
        setSelectedOwnerLabel(ownerName);
      }
      reset({
        firstName: leadDetail.firstName || "",
        lastName: leadDetail.lastName || "",
        email: leadDetail.email || "",
        phone: leadDetail.phone || "",
        companyName: leadDetail.companyName || "",
        jobTitle: leadDetail.jobTitle || "",
        website: leadDetail.website || "",
        industry: leadDetail.industry || "",
        territory: leadDetail.territory || "",
        source: leadDetail.source || "",
        status: leadDetail.status || "NEW",
        leadTemperature: leadDetail.leadTemperature || "WARM",
        leadScore: leadDetail.leadScore ?? 50,
        annualRevenue: leadDetail.annualRevenue || "",
        noOfEmployees: leadDetail.noOfEmployees || "",
        ownerId: leadDetail.ownerId || undefined,
      });
    } else if (!id) {
      const currentUserName = currentUserDetail
        ? `${currentUserDetail.firstName || ""} ${currentUserDetail.lastName || ""}`.trim()
        : "";
      if (currentUserName) {
        setSelectedOwnerLabel(currentUserName);
      }
      reset({
        status: defaultStatus,
        leadTemperature: "WARM",
        leadScore: 50,
        ownerId: currentUserDetail?.id,
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        companyName: "",
        jobTitle: "",
        website: "",
        industry: "",
        territory: "",
        source: "",
      });
    }
  }, [leadDetail, id, defaultStatus, reset, currentUserDetail]);

  useEffect(() => {
    if (!id && !selectedOwnerLabel && currentUserDetail) {
      const name = `${currentUserDetail.firstName || ""} ${currentUserDetail.lastName || ""}`.trim();
      if (name) {
        setSelectedOwnerLabel(name);
      }
      if (!selectedOwner) {
        setValue("ownerId", currentUserDetail.id);
      }
    }
  }, [currentUserDetail, id, selectedOwner, selectedOwnerLabel, setValue]);

  const { mutate: createLead, isPending: isCreating } = useLeadCreateApi(() => {
    toast.success("Lead created successfully");
    handleOpen(false);
  });

  const { mutate: updateLead, isPending: isUpdating } = useLeadUpdateApi(() => {
    toast.success("Lead updated successfully");
    handleOpen(false);
  });

  const onSubmit = (formData: CreateLeadRequestType) => {
    if (![formData.firstName, formData.lastName, formData.companyName, formData.email, formData.phone]
      .some(value => value?.trim())) {
      setError("firstName", { message: "Enter a name, company, email or phone number." }, { shouldFocus: true });
      return;
    }
    if (id) {
      updateLead({ id, ...formData });
    } else {
      createLead({ ...formData, customValues });
    }
  };

  return (
    <>
      {triggerButton && !id && (
        <Button
          onClick={() => handleOpen(true)}
          className="h-8.5 px-3.5 text-xs font-medium bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[4px] shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="size-3.5" />
          Add Lead
        </Button>
      )}

      <Drawer open={isOpen} onClose={() => handleOpen(false)} direction="right">
        <DrawerContent className="bg-pure-white border-l border-charcoal-100 max-w-xl w-full">
          <DrawerTitle hidden />
          {/* Header */}
          <div className="bg-spruce-900 px-6 py-4 flex items-center justify-between border-b border-spruce-700/60 shadow-[inset_0_-1px_0_rgba(161,194,198,0.08)]">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-verdant-300">
                <span className="size-1.5 rounded-full bg-verdant-300 shadow-[0_0_6px_#abffae]" />
                Inbound & Qualification
              </div>
              <h2 className="text-base font-semibold text-pure-white tracking-[-0.01em]">
                {id ? "Edit Lead Profile" : "Capture New Sales Lead"}
              </h2>
            </div>
            <button
              type="button"
              className="size-8 rounded-[4px] border border-spruce-700/80 bg-spruce-800 text-pure-white hover:bg-spruce-700 hover:border-verdant-400/50 transition-all flex items-center justify-center cursor-pointer shadow-xs"
              onClick={() => handleOpen(false)}
              aria-label="Close"
            >
              <X className="size-4 text-pure-white stroke-[2.5]" />
            </button>
          </div>

          {/* Form Body */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col h-[calc(100vh-65px)] overflow-hidden"
          >
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Temperature Selector */}
              <div className="bg-charcoal-mist border border-charcoal-100 rounded-[2px] p-3">
                <label className="block text-xs font-semibold text-spruce-900 mb-2">
                  Prospect Temperature
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {
                        key: "HOT",
                        label: "Hot",
                        icon: Flame,
                        color: "border-red-400 bg-red-50 text-red-700",
                      },
                      {
                        key: "WARM",
                        label: "Warm",
                        icon: Sun,
                        color: "border-amber-400 bg-amber-50 text-amber-700",
                      },
                      {
                        key: "COLD",
                        label: "Cold",
                        icon: Snowflake,
                        color: "border-blue-400 bg-blue-50 text-blue-700",
                      },
                    ] as const
                  ).map((item) => {
                    const isSelected = selectedTemp === item.key;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setValue("leadTemperature", item.key)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-[2px] border transition-all cursor-pointer ${
                          isSelected
                            ? `${item.color} font-semibold ring-1 ring-current`
                            : "border-charcoal-100 bg-pure-white text-spruce-700 hover:bg-charcoal-mist"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status & Score */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-spruce-900 mb-1">
                    Pipeline Status
                  </label>
                  <select
                    {...register("status")}
                    className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="QUALIFIED">Qualified</option>
                    <option value="UNQUALIFIED">Unqualified</option>
                    <option value="LOST">Lost</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-spruce-900 mb-1">
                    Qualification Score (0-100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    {...register("leadScore", { valueAsNumber: true })}
                    className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                  />
                </div>
              </div>

              {/* Person Details */}
              <div className="border-t border-charcoal-100 pt-4">
                <h3 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-3">
                  Individual Contact
                </h3>
                <p className="mb-2 text-xs">* Enter at least one name, company, email or phone number.</p>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      aria-invalid={!!errors.firstName}
                      {...register("firstName")}
                      placeholder="Jane"
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    />
                    {errors.firstName && <p role="alert" className="text-xs text-red-600">{errors.firstName.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      {...register("lastName")}
                      placeholder="Doe"
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      Work Email
                    </label>
                    <input
                      type="email"
                      {...register("email")}
                      placeholder="jane@company.com"
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      {...register("phone")}
                      placeholder="+1 (555) 000-0000"
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    />
                  </div>
                </div>
              </div>

              {/* Organization Details */}
              <div className="border-t border-charcoal-100 pt-4">
                <h3 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-3">
                  Company / Organization
                </h3>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      {...register("companyName")}
                      placeholder="Acme Corp"
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      Job Title
                    </label>
                    <input
                      type="text"
                      {...register("jobTitle")}
                      placeholder="Head of Growth"
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      Website
                    </label>
                    <input
                      type="text"
                      {...register("website")}
                      placeholder="https://acme.com"
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      Industry
                    </label>
                    <input
                      type="text"
                      {...register("industry")}
                      placeholder="SaaS / Technology"
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    />
                  </div>
                </div>
              </div>

              {/* Lead Source & Territory */}
              <div className="border-t border-charcoal-100 pt-4">
                <h3 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-3">
                  Attribution & Assignment
                </h3>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      Acquisition Source
                    </label>
                    <select
                      {...register("source")}
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    >
                      <option value="">Select source</option>
                      <option value="Website Form">Website Form</option>
                      <option value="Inbound Email">Inbound Email</option>
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Referral">Referral</option>
                      <option value="Outbound Call">Outbound Call</option>
                      <option value="Event / Conference">Event / Conference</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-spruce-mist mb-1">
                      Territory
                    </label>
                    <input
                      type="text"
                      {...register("territory")}
                      placeholder="North America / EMEA"
                      className="w-full text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-spruce-mist mb-1">
                    Lead Owner
                  </label>
                  <SearchableUsereSelect
                    enabled
                    selected={
                      selectedOwner
                        ? [
                            {
                              label:
                                selectedOwnerLabel ||
                                (leadDetail?.owner?.firstName
                                  ? `${leadDetail.owner.firstName} ${leadDetail.owner.lastName || ""}`.trim()
                                  : currentUserDetail?.id === selectedOwner
                                  ? `${currentUserDetail.firstName || ""} ${currentUserDetail.lastName || ""}`.trim()
                                  : "Assigned Team Member"),
                              value: selectedOwner,
                            },
                          ]
                        : []
                    }
                    onSelectionChange={(selected) => {
                      const first = selected[0];
                      if (first) {
                        setValue("ownerId", first.value as number);
                        setSelectedOwnerLabel(first.label || "Assigned Team Member");
                      } else {
                        setValue("ownerId", undefined);
                        setSelectedOwnerLabel("");
                      }
                    }}
                    placeholder="Assign to team member..."
                    className="w-full rounded-[2px] text-xs h-9"
                  />
                </div>
              </div>
              {isOpen && !id && <CustomPropertyEditor objectType="lead" onDraft={setCustomValues} />}
            </div>

            {/* Footer */}
            <div className="p-4 bg-charcoal-mist border-t border-charcoal-100 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpen(false)}
                className="rounded-[2px] h-9 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isCreating || isUpdating}
                className="rounded-[2px] h-9 text-xs bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium px-5 cursor-pointer"
              >
                {isCreating || isUpdating
                  ? "Saving..."
                  : id
                  ? "Update Lead"
                  : "Save Lead"}
              </Button>
            </div>
          </form>
        </DrawerContent>
      </Drawer>
    </>
  );
};
