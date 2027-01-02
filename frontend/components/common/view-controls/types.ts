import { SavedView } from "@/services/search/search-service";

export interface ColumnDefinition {
  id: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "boolean";
  options?: { label: string; value: string }[];
}

export interface EntityViewConfig {
  objectType: SavedView["objectType"];
  title: string;
  columns: ColumnDefinition[];
  defaultColumns: string[];
}

export const ENTITY_VIEW_CONFIGS: Record<SavedView["objectType"], EntityViewConfig> = {
  lead: {
    objectType: "lead",
    title: "Leads",
    defaultColumns: ["leadName", "companyName", "email", "status", "leadTemperature", "phone"],
    columns: [
      { id: "leadName", label: "Lead Name", type: "text" },
      { id: "companyName", label: "Company", type: "text" },
      { id: "email", label: "Email", type: "text" },
      { id: "phone", label: "Phone", type: "text" },
      {
        id: "status",
        label: "Status",
        type: "select",
        options: [
          { label: "New", value: "NEW" },
          { label: "Contacted", value: "CONTACTED" },
          { label: "In Progress", value: "IN_PROGRESS" },
          { label: "Qualified", value: "QUALIFIED" },
          { label: "Unqualified", value: "UNQUALIFIED" },
          { label: "Lost", value: "LOST" },
        ],
      },
      {
        id: "leadTemperature",
        label: "Temperature",
        type: "select",
        options: [
          { label: "Hot", value: "HOT" },
          { label: "Warm", value: "WARM" },
          { label: "Cold", value: "COLD" },
        ],
      },
      { id: "score", label: "Lead Score", type: "number" },
      { id: "industry", label: "Industry", type: "text" },
      { id: "source", label: "Source", type: "text" },
      { id: "territory", label: "Territory", type: "text" },
      {
        id: "converted",
        label: "Converted",
        type: "select",
        options: [
          { label: "Yes", value: "true" },
          { label: "No", value: "false" },
        ],
      },
      { id: "createdAt", label: "Created Date", type: "date" },
      { id: "updatedAt", label: "Last Updated", type: "date" },
    ],
  },
  deal: {
    objectType: "deal",
    title: "Deals",
    defaultColumns: ["name", "stage", "amount", "probability", "closeDate", "company", "contact", "owner"],
    columns: [
      { id: "name", label: "Deal Name", type: "text" },
      { id: "stage", label: "Stage", type: "text" },
      { id: "amount", label: "Amount", type: "number" },
      { id: "probability", label: "Probability / Expected", type: "number" },
      { id: "closeDate", label: "Close Date", type: "date" },
      { id: "company", label: "Company", type: "text" },
      { id: "contact", label: "Contact", type: "text" },
      { id: "owner", label: "Owner", type: "text" },
      {
        id: "priority",
        label: "Priority",
        type: "select",
        options: [
          { label: "Low", value: "LOW" },
          { label: "Medium", value: "MEDIUM" },
          { label: "High", value: "HIGH" },
          { label: "Urgent", value: "URGENT" },
        ],
      },
      { id: "type", label: "Deal Type", type: "text" },
      { id: "createdAt", label: "Created Date", type: "date" },
      { id: "updatedAt", label: "Last Updated", type: "date" },
    ],
  },
  contact: {
    objectType: "contact",
    title: "Contacts",
    defaultColumns: ["firstName", "lastName", "email", "contactNumber", "companyName"],
    columns: [
      { id: "firstName", label: "First Name", type: "text" },
      { id: "lastName", label: "Last Name", type: "text" },
      { id: "email", label: "Email", type: "text" },
      { id: "contactNumber", label: "Phone", type: "text" },
      { id: "companyName", label: "Company", type: "text" },
      { id: "createdAt", label: "Created Date", type: "date" },
      { id: "updatedAt", label: "Last Updated", type: "date" },
    ],
  },
  company: {
    objectType: "company",
    title: "Companies",
    defaultColumns: ["name", "domain", "industry", "createdAt"],
    columns: [
      { id: "name", label: "Company Name", type: "text" },
      { id: "domain", label: "Website Domain", type: "text" },
      { id: "industry", label: "Industry", type: "text" },
      { id: "createdAt", label: "Created Date", type: "date" },
      { id: "updatedAt", label: "Last Updated", type: "date" },
    ],
  },
  callLog: {
    objectType: "callLog",
    title: "Call Logs",
    defaultColumns: ["callerName", "receiverName", "type", "status", "duration", "createdAt"],
    columns: [
      { id: "callerName", label: "Caller", type: "text" },
      { id: "receiverName", label: "Receiver", type: "text" },
      { id: "fromNumber", label: "From Number", type: "text" },
      { id: "toNumber", label: "To Number", type: "text" },
      {
        id: "type",
        label: "Call Type",
        type: "select",
        options: [
          { label: "Inbound", value: "INBOUND" },
          { label: "Outbound", value: "OUTBOUND" },
        ],
      },
      {
        id: "status",
        label: "Status",
        type: "select",
        options: [
          { label: "Completed", value: "COMPLETED" },
          { label: "Missed", value: "MISSED" },
          { label: "Busy", value: "BUSY" },
          { label: "Failed", value: "FAILED" },
        ],
      },
      { id: "duration", label: "Duration (sec)", type: "number" },
      { id: "createdAt", label: "Call Date", type: "date" },
    ],
  },
};
