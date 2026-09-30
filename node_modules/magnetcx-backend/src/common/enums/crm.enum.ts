/**
 * Controlled vocabularies for the Meritmap CRM.
 *
 * These enums are the single source of truth for every status/role/segment
 * dropdown, automation branch, and seed constant. Columns in entities are
 * stored as strings so that historic rows keep rendering even if a value
 * is later renamed — always compare against these enums in code.
 */

// --- Deal pipeline stages (9-stage sales process) -------------------------
export enum DealStageName {
    INTRO_SCHEDULED = 'Intro Scheduled',
    INTRO_QUALIFICATION = 'Intro / Qualification',
    DEMO_CALL = 'Demo Call',
    TECHNICAL_DISCUSSION = 'Technical Discussion',
    INTERNAL_SCOPING = 'Internal Scoping',
    COMMERCIAL_DISCUSSION = 'Commercial Discussion',
    PROPOSAL = 'Proposal',
    CONTRACT = 'Contract',
    CLOSED_WON = 'Closed Won',
    CLOSED_LOST = 'Closed Lost',
}

/**
 * Stage probabilities used when seeding a pipeline. Closed Lost stays at 0
 * by convention so that open-pipeline math never counts it.
 */
export const DEAL_STAGE_SEQUENCE: Array<{
    name: DealStageName;
    probability: number;
}> = [
    { name: DealStageName.INTRO_SCHEDULED, probability: 10 },
    { name: DealStageName.INTRO_QUALIFICATION, probability: 20 },
    { name: DealStageName.DEMO_CALL, probability: 35 },
    { name: DealStageName.TECHNICAL_DISCUSSION, probability: 50 },
    { name: DealStageName.INTERNAL_SCOPING, probability: 60 },
    { name: DealStageName.COMMERCIAL_DISCUSSION, probability: 70 },
    { name: DealStageName.PROPOSAL, probability: 80 },
    { name: DealStageName.CONTRACT, probability: 90 },
    { name: DealStageName.CLOSED_WON, probability: 100 },
    { name: DealStageName.CLOSED_LOST, probability: 0 },
];

// --- Contact lifecycle -----------------------------------------------------
export enum ContactStatus {
    NEW = 'New',
    INTRO_SCHEDULED = 'Intro Scheduled',
    ENGAGED = 'Engaged',
    NURTURE = 'Nurture',
    DISQUALIFIED = 'Disqualified',
    CUSTOMER_PARTNER_CONTACT = 'Customer / Partner Contact',
}

// --- Buying committee roles (deal <-> contact) -----------------------------
export enum BuyingRole {
    CHAMPION = 'Champion',
    ECONOMIC_BUYER = 'Economic Buyer',
    DECISION_MAKER = 'Decision Maker',
    TECHNICAL_STAKEHOLDER = 'Technical Stakeholder',
    INFLUENCER = 'Influencer',
}

// --- Account (company) fields ----------------------------------------------
export enum AccountStatus {
    PROSPECT = 'Prospect',
    ACTIVE_OPPORTUNITY = 'Active Opportunity',
    CUSTOMER = 'Customer',
    NURTURE = 'Nurture',
}

export enum AccountTier {
    TIER_1 = 'Tier 1',
    TIER_2 = 'Tier 2',
    TIER_3 = 'Tier 3',
}

export enum TargetSegment {
    MOBILITY_PROVIDER = 'Mobility Provider',
    STAFFING_AGENCY = 'Staffing Agency',
    ENTERPRISE = 'Enterprise',
    RMC = 'RMC',
}

// --- Deal qualification / technical ----------------------------------------
export enum EngagementType {
    STANDARD = 'Standard',
    CUSTOM = 'Custom',
    PILOT = 'Pilot',
}

export enum ClosedLostReason {
    NO_BUDGET = 'No Budget',
    NO_DECISION = 'No Decision',
    LOST_TO_COMPETITOR = 'Lost to Competitor',
    BAD_FIT = 'Bad Fit',
    TIMING = 'Timing',
    OTHER = 'Other',
}

// --- Lead attribution -------------------------------------------------------
export enum LeadSource {
    CALENDLY = 'Calendly',
    LINKEDIN = 'LinkedIn',
    WEBINAR = 'Webinar',
    REFERRAL = 'Referral',
    WEBSITE = 'Website',
    EMAIL_CAMPAIGN = 'Email Campaign',
    OTHER = 'Other',
}
