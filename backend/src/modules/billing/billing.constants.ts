export interface PlanLimits {
  maxUsers: number;
  maxPipelines: number;
  maxContacts: number;
  maxDeals: number;
}

export interface PlanPricing {
  rupees: string;
  paise: number;
  displayPrice: string;
  periodLabel: string;
  savingsBadge?: string;
}

export interface PlanConfig {
  key: 'FREE' | 'PRO' | 'GROWTH';
  name: string;
  tagline: string;
  badge?: string;
  popular?: boolean;
  pricing: {
    monthly: PlanPricing;
    yearly: PlanPricing;
  };
  limits: PlanLimits;
  featureHighlights: string[];
  features: Record<string, boolean>;
}

export const BILLING_PLANS: Record<'FREE' | 'PRO' | 'GROWTH', PlanConfig> = {
  FREE: {
    key: 'FREE',
    name: 'Free Starter',
    tagline: 'Move beyond spreadsheets and organize your core sales deals.',
    pricing: {
      monthly: { rupees: '0.00', paise: 0, displayPrice: '₹0', periodLabel: '/ month' },
      yearly: { rupees: '0.00', paise: 0, displayPrice: '₹0', periodLabel: '/ year' },
    },
    limits: {
      maxUsers: 1,
      maxPipelines: 1,
      maxContacts: 200,
      maxDeals: 50,
    },
    featureHighlights: [
      '1 User included',
      '1 Sales pipeline with Kanban board',
      '200 Contacts & 50 Deals',
      'Unified activity timeline & notes',
      'Task lists & completion reminders',
      'Standard search & basic filter presets',
    ],
    features: {
      coreCrm: true,
      kanbanPipelines: true,
      activityTimeline: true,
      notesAndTasks: true,
      customProperties: false,
      nurtureQueue: false,
      callLogsAndTwilio: false,
      emailSync: false,
      magnetSdk: false,
      erpnextSync: false,
      customDomains: false,
      whatsappIntegration: false,
      slaEngine: false,
      territories: false,
    },
  },
  PRO: {
    key: 'PRO',
    name: 'Pro Sales Team',
    tagline: 'For active teams closing deals daily with high-velocity collaboration.',
    popular: true,
    badge: 'Most Popular',
    pricing: {
      monthly: { rupees: '999.00', paise: 99900, displayPrice: '₹999', periodLabel: '/ month' },
      yearly: {
        rupees: '9999.00',
        paise: 999900,
        displayPrice: '₹9,999',
        periodLabel: '/ year',
        savingsBadge: 'Save ₹1,989 (2 Months Free)',
      },
    },
    limits: {
      maxUsers: 5,
      maxPipelines: 3,
      maxContacts: 25000,
      maxDeals: 10000,
    },
    featureHighlights: [
      'Up to 5 Team Members included (No per-seat fees!)',
      '3 Sales pipelines with custom stage win/loss tracking',
      'Custom Properties & JSONB schema extensions',
      'Nurture Queue automated follow-up cadences',
      'Twilio telephony dialer & call logs',
      'Connected Gmail & Outlook email tracking',
      'Saved views, advanced nested filters, & CSV export',
      'Instant 0% fee UPI payment via YOUPI PG',
    ],
    features: {
      coreCrm: true,
      kanbanPipelines: true,
      activityTimeline: true,
      notesAndTasks: true,
      customProperties: true,
      nurtureQueue: true,
      callLogsAndTwilio: true,
      emailSync: true,
      savedViewsAndFilters: true,
      csvExport: true,
      magnetSdk: false,
      erpnextSync: false,
      customDomains: false,
      whatsappIntegration: false,
      slaEngine: false,
      territories: false,
    },
  },
  GROWTH: {
    key: 'GROWTH',
    name: 'Growth & Business OS',
    tagline: 'For scaling companies needing integrations, website capture, and ERP syncing.',
    badge: 'Full Power',
    pricing: {
      monthly: { rupees: '2499.00', paise: 249900, displayPrice: '₹2,499', periodLabel: '/ month' },
      yearly: {
        rupees: '24999.00',
        paise: 2499900,
        displayPrice: '₹24,999',
        periodLabel: '/ year',
        savingsBadge: 'Save ₹4,989 (2 Months Free)',
      },
    },
    limits: {
      maxUsers: 15,
      maxPipelines: 999, // unlimited
      maxContacts: 100000,
      maxDeals: 50000,
    },
    featureHighlights: [
      'Up to 15 Team Members included',
      'Unlimited Sales Pipelines',
      'Rhinover MagnetSDK website lead capture widget',
      'ERPNext bi-directional sync (Deal ➔ Quotation ➔ Tax Invoice)',
      'Custom verified sender domains (DKIM/SPF inbox delivery)',
      'Meta WhatsApp Cloud API integration',
      'Speed-to-lead SLA countdown timers & escalation',
      'Geographic & Industry Territories with Round-Robin rep routing',
      'Strict RBAC & rep deal isolation permissions',
      'Priority WhatsApp onboarding & data migration assistance',
    ],
    features: {
      coreCrm: true,
      kanbanPipelines: true,
      activityTimeline: true,
      notesAndTasks: true,
      customProperties: true,
      nurtureQueue: true,
      callLogsAndTwilio: true,
      emailSync: true,
      savedViewsAndFilters: true,
      csvExport: true,
      magnetSdk: true,
      erpnextSync: true,
      customDomains: true,
      whatsappIntegration: true,
      slaEngine: true,
      territories: true,
      strictRbac: true,
      prioritySupport: true,
    },
  },
};
