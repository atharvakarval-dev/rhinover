export const DEAL_DETAIL_TABS = {
  ACTIVITIES: "activities",
  AGENT: "agent",
  MEETINGS: "meetings",
  NOTES: "notes",
  EMAILS: "emails",
  TASKS: "tasks",
  PRODUCTS: "products",
  WHATSAPP: "whatsapp",
};

export enum DEAL_PRIORITIES {
  HIGH = "high",
  MEDIUM = "medium",
  LOW = "low",
}

export const DEAL_PRIORITY_LABELS = {
  [DEAL_PRIORITIES.HIGH]: "High",
  [DEAL_PRIORITIES.MEDIUM]: "Medium",
  [DEAL_PRIORITIES.LOW]: "Low",
};

export const DEAL_PRIORITY_LIST = [
  {
    label: DEAL_PRIORITY_LABELS[DEAL_PRIORITIES.HIGH],
    value: DEAL_PRIORITIES.HIGH,
  },
  {
    label: DEAL_PRIORITY_LABELS[DEAL_PRIORITIES.MEDIUM],
    value: DEAL_PRIORITIES.MEDIUM,
  },
  {
    label: DEAL_PRIORITY_LABELS[DEAL_PRIORITIES.LOW],
    value: DEAL_PRIORITIES.LOW,
  },
];

export const DEAL_TYPES = {
  NEW: "new",
  EXISTING: "existing",
};

export const DEAL_TYPE_LIST = [
  { label: "New", value: DEAL_TYPES.NEW },
  { label: "Existing", value: DEAL_TYPES.EXISTING },
];

export const AMOUNT_CURRENCY_TYPES = [
  { label: "INR", value: "INR" },
  { label: "USD", value: "USD" },
];

export enum DEAL_FORM_FIELDS {
  name = "name",
  pipeline = "pipeline",
  amount = "amount",
  dealType = "dealType",
  priority = "priority",
  closeDate = "closeDate",
  contacts = "contacts",
  companies = "companies",
  owner = "owner",
  nextStep = "nextStep",
}

export enum DEAL_CONTACT_ASSIGN_TAB_IDS {
  create = "create",
  assign = "assign",
}

export const DEAL_CONTACT_ASSIGN_TABS = [
  { label: "Create New", value: DEAL_CONTACT_ASSIGN_TAB_IDS.create },
  { label: "Assign Existing", value: DEAL_CONTACT_ASSIGN_TAB_IDS.assign },
];

export enum DEAL_COMPANY_ASSIGN_TAB_IDS {
  create = "create",
  assign = "assign",
}

export const DEAL_COMPANY_ASSIGN_TABS = [
  { label: "Create New", value: DEAL_COMPANY_ASSIGN_TAB_IDS.create },
  { label: "Assign Existing", value: DEAL_COMPANY_ASSIGN_TAB_IDS.assign },
];
