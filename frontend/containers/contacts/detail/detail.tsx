"use client";

import React from "react";

import { useParams } from "next/navigation";

import { CustomPropertyEditor } from "@/components/common/custom-property-editor";
import { LabelValue } from "@/components/common/label-value";
import SearchableSelectPanel, {
  SelectPanenlOption,
} from "@/components/common/searchable-select-panel";
import { Text } from "@/components/common/text";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  CONTACT_STATUS_LIST,
  CONTACT_STATUS_BADGE_CLASS,
} from "@/constants/crm";
import ActivitiesTab from "@/containers/deals/activities/activities-tab";
import { useContactDetail } from "@/hooks/containers/contacts/useContactDetail";
import { useContactUpdateApi } from "@/hooks/http-api/contacts/useContactUpdateApi";
import { formatDateAndTime } from "@/utils/date";
import { NurtureEnrollmentModal } from "@/components/nurture/NurtureEnrollmentModal";
import { Button } from "@/components/ui/button";

const ContactDetail = () => {
  const params = useParams<{ id: string }>();
  const { data, isLoading } = useContactDetail();
  const { mutate: updateContact } = useContactUpdateApi();
  const [isNurtureModalOpen, setIsNurtureModalOpen] = React.useState(false);

  const handleStatusChange = (
  values: SelectPanenlOption[],
  ) => {
    const status = values[0];
    if (status && typeof status.value === "string") {
      updateContact({ id: Number(params.id), contactStatus: status.value });
    }
  };

  if (isLoading) {
    return <Spinner variant="center" />;
  }

  if (!data) {
    return <div className="p-4">Contact not found</div>;
  }

  const statusOptions = CONTACT_STATUS_LIST.map((s) => ({
    label: s.label,
    value: s.value,
  }));
  const selectedStatus = data.contactStatus
    ? [{ label: data.contactStatus, value: data.contactStatus }]
    : [];

  return (
    <div className="w-full h-full p-4">
      <Card className="mb-4">
        <div className="flex justify-between items-center mb-4">
          <Text weight="medium" size="lg">
            {data.firstName} {data.lastName || ""}
          </Text>
          <span
            className={`text-xs px-2 py-1 rounded-md ${data.contactStatus ? CONTACT_STATUS_BADGE_CLASS[data.contactStatus] : "bg-muted text-muted-foreground"}`}
          >
            {data.contactStatus || "No status"}
          </span>
          <Button variant="outline" size="sm" onClick={() => setIsNurtureModalOpen(true)}>
            Enroll in Nurture
          </Button>
        </div>
        <hr className="my-4" />
        <div className="flex">
          <div className="flex-1 mr-4">
            <div className="flex justify-between items-center mb-2">
              <Text weight="medium">Basic Information</Text>
            </div>
            <hr className="my-2" />
            <LabelValue
              label="Email"
              value={data.email || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Phone"
              value={data.contactNumber || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Job Title"
              value={data.jobTitle || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Department"
              value={data.department || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Company"
              value={data.companyName || "--"}
              className="mb-2"
            />
            <LabelValue
              label="City"
              value={data.city || "--"}
              className="mb-2"
            />
            <LabelValue
              label="State"
              value={data.state || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Country"
              value={data.country || "--"}
              className="mb-2"
            />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-center mb-2">
              <Text weight="medium">Lead Management</Text>
            </div>
            <hr className="my-2" />
            <div className="mb-2">
              <Text size="sm" color="muted">
                Status
              </Text>
              <div className="mt-1">
                <SearchableSelectPanel
                  options={statusOptions}
                  selected={selectedStatus}
                  onSelectionChange={handleStatusChange}
                  cardLayout={false}
                />
              </div>
            </div>
            <LabelValue
              label="Nurture Reason"
              value={data.nurtureReason || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Re-engagement Date"
              value={
                data.reEngagementDate
                  ? formatDateAndTime(data.reEngagementDate)
                  : "--"
              }
              className="mb-2"
            />
            <LabelValue
              label="Disqualification Reason"
              value={data.disqualificationReason || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Disqualification Notes"
              value={data.disqualificationNotes || "--"}
              className="mb-2"
            />
          </div>
        </div>
        <hr className="my-4" />
        <div className="flex">
          <div className="flex-1 mr-4">
            <div className="flex justify-between items-center mb-2">
              <Text weight="medium">Attribution</Text>
            </div>
            <hr className="my-2" />
            <LabelValue
              label="Original Source"
              value={data.originalSource || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Original Source Detail"
              value={data.originalSourceDetail || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Latest Source"
              value={data.latestSource || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Latest Source Detail"
              value={data.latestSourceDetail || "--"}
              className="mb-2"
            />
            <LabelValue
              label="First Touch Campaign"
              value={data.firstTouchCampaign || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Latest Touch Campaign"
              value={data.latestTouchCampaign || "--"}
              className="mb-2"
            />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-center mb-2">
              <Text weight="medium">Activity Rollups</Text>
            </div>
            <hr className="my-2" />
            <LabelValue
              label="Marketing Touch Count"
              value={String(data.marketingTouchCount || 0)}
              className="mb-2"
            />
            <LabelValue
              label="Last Marketing Activity"
              value={data.lastMarketingActivityType || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Last Marketing Activity Date"
              value={
                data.lastMarketingActivityDate
                  ? formatDateAndTime(data.lastMarketingActivityDate)
                  : "--"
              }
              className="mb-2"
            />
            <LabelValue
              label="Last Sales Activity Date"
              value={
                data.lastSalesActivityDate
                  ? formatDateAndTime(data.lastSalesActivityDate)
                  : "--"
              }
              className="mb-2"
            />
            <LabelValue
              label="Next Activity Date"
              value={
                data.nextActivityDate
                  ? formatDateAndTime(data.nextActivityDate)
                  : "--"
              }
              className="mb-2"
            />
          </div>
        </div>
        <hr className="my-4" />
        <div className="flex justify-between items-center mb-2">
          <Text weight="medium">Owner</Text>
        </div>
        <hr className="my-2" />
        <LabelValue
          label="Deal Owner"
          value={`${data.owner?.firstName} ${data.owner?.lastName || ""}`}
          className="mb-2"
        />
        <LabelValue
          label="Created On"
          value={data.createdAt ? formatDateAndTime(data.createdAt) : "--"}
          className="mb-2"
        />
      </Card>
      <CustomPropertyEditor objectType="contact" recordId={Number(params.id)} />
      <ActivitiesTab trackableType="Contact" recordId={Number(params.id)} />
      
      <NurtureEnrollmentModal 
        isOpen={isNurtureModalOpen} 
        onClose={() => setIsNurtureModalOpen(false)} 
        contactId={Number(params.id)} 
        defaultName={`${data.firstName} ${data.lastName || ""}`.trim()} 
      />
    </div>
  );
};

export default ContactDetail;
