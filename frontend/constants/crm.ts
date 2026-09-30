/**
 * CRM vocabularies for the frontend. Values MUST match the backend enums in
 * `rhinover-backend/src/common/enums/crm.enum.ts` exactly — they are stored
 * as strings on the entities.
 */

export const CONTACT_STATUS_LIST = [
  { label: 'New', value: 'New' },
  { label: 'Intro Scheduled', value: 'Intro Scheduled' },
  { label: 'Engaged', value: 'Engaged' },
  { label: 'Nurture', value: 'Nurture' },
  { label: 'Disqualified', value: 'Disqualified' },
  { label: 'Customer / Partner Contact', value: 'Customer / Partner Contact' },
] as const;

export const CONTACT_STATUS = {
  NEW: 'New',
  INTRO_SCHEDULED: 'Intro Scheduled',
  ENGAGED: 'Engaged',
  NURTURE: 'Nurture',
  DISQUALIFIED: 'Disqualified',
  CUSTOMER_PARTNER_CONTACT: 'Customer / Partner Contact',
} as const;

export const BUYING_ROLE_LIST = [
  { label: 'Champion', value: 'Champion' },
  { label: 'Economic Buyer', value: 'Economic Buyer' },
  { label: 'Decision Maker', value: 'Decision Maker' },
  { label: 'Technical Stakeholder', value: 'Technical Stakeholder' },
  { label: 'Influencer', value: 'Influencer' },
] as const;

export const ACCOUNT_STATUS_LIST = [
  { label: 'Prospect', value: 'Prospect' },
  { label: 'Active Opportunity', value: 'Active Opportunity' },
  { label: 'Customer', value: 'Customer' },
  { label: 'Nurture', value: 'Nurture' },
] as const;

export const ACCOUNT_TIER_LIST = [
  { label: 'Tier 1', value: 'Tier 1' },
  { label: 'Tier 2', value: 'Tier 2' },
  { label: 'Tier 3', value: 'Tier 3' },
] as const;

export const TARGET_SEGMENT_LIST = [
  { label: 'Mobility Provider', value: 'Mobility Provider' },
  { label: 'Staffing Agency', value: 'Staffing Agency' },
  { label: 'Enterprise', value: 'Enterprise' },
  { label: 'RMC', value: 'RMC' },
] as const;

export const ENGAGEMENT_TYPE_LIST = [
  { label: 'Standard', value: 'Standard' },
  { label: 'Custom', value: 'Custom' },
  { label: 'Pilot', value: 'Pilot' },
] as const;

export const LEAD_SOURCE_LIST = [
  { label: 'Calendly', value: 'Calendly' },
  { label: 'LinkedIn', value: 'LinkedIn' },
  { label: 'Webinar', value: 'Webinar' },
  { label: 'Referral', value: 'Referral' },
  { label: 'Website', value: 'Website' },
  { label: 'Email Campaign', value: 'Email Campaign' },
  { label: 'Other', value: 'Other' },
] as const;

export const CLOSED_LOST_REASON_LIST = [
  { label: 'No Budget', value: 'No Budget' },
  { label: 'No Decision', value: 'No Decision' },
  { label: 'Lost to Competitor', value: 'Lost to Competitor' },
  { label: 'Bad Fit', value: 'Bad Fit' },
  { label: 'Timing', value: 'Timing' },
  { label: 'Other', value: 'Other' },
] as const;

export const URGENCY_LIST = [
  { label: 'Low', value: 'Low' },
  { label: 'Medium', value: 'Medium' },
  { label: 'High', value: 'High' },
  { label: 'Critical', value: 'Critical' },
] as const;

export const DEAL_STAGE_NAMES = {
  INTRO_SCHEDULED: 'Intro Scheduled',
  CLOSED_WON: 'Closed Won',
  CLOSED_LOST: 'Closed Lost',
} as const;

/** Tailwind classes per contact status for the status badge. */
export const CONTACT_STATUS_BADGE_CLASS: Record<string, string> = {
  [CONTACT_STATUS.NEW]: 'bg-blue-100 text-blue-700',
  [CONTACT_STATUS.INTRO_SCHEDULED]: 'bg-indigo-100 text-indigo-700',
  [CONTACT_STATUS.ENGAGED]: 'bg-amber-100 text-amber-700',
  [CONTACT_STATUS.NURTURE]: 'bg-purple-100 text-purple-700',
  [CONTACT_STATUS.DISQUALIFIED]: 'bg-red-100 text-red-700',
  [CONTACT_STATUS.CUSTOMER_PARTNER_CONTACT]: 'bg-emerald-100 text-emerald-700',
};

export const YES_NO_LIST = [
  { label: 'Yes', value: 'yes' },
  { label: 'No', value: 'no' },
] as const;
