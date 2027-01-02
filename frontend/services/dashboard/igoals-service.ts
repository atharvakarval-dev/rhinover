export type GoalObject =
  | 'DEAL'
  | 'DEAL_COUNT'
  | 'LEAD'
  | 'CONTACT'
  | 'COMPANY'
  | 'CALL_LOG';

export type GoalCadence = 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

export type GoalStatus = 'ACTIVE' | 'PAUSED' | 'ARCHIVED';

export type GoalPaceStatus = 'ACHIEVED' | 'ON_TRACK' | 'AT_RISK' | 'BEHIND';

export interface GoalItem {
  id: number;
  name: string;
  goalObject: GoalObject;
  targetAmount: number;
  currentAmount: number;
  remainingAmount: number;
  progressPct: number;
  elapsedPct: number;
  paceStatus: GoalPaceStatus;
  cadence: GoalCadence;
  status: GoalStatus;
  currency: string | null;
  periodStart: string;
  periodEnd: string;
  ownerId: number | null;
  ownerName: string | null;
  pipelineId: number | null;
  pipelineName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GoalsListResponse {
  items: GoalItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface GoalsSummaryResponse {
  goals: GoalItem[];
  stats: {
    total: number;
    achieved: number;
    onTrack: number;
    atRisk: number;
    behind: number;
  };
}

export interface ListGoalsQuery {
  page?: number;
  limit?: number;
  status?: GoalStatus;
  goalObject?: GoalObject;
  cadence?: GoalCadence;
  ownerId?: number;
  pipelineId?: number;
  search?: string;
}

export interface CreateGoalPayload {
  name: string;
  goalObject: GoalObject;
  targetAmount: number;
  cadence: GoalCadence;
  status?: GoalStatus;
  currency?: string;
  ownerId?: number | null;
  pipelineId?: number | null;
}

export type UpdateGoalPayload = Partial<CreateGoalPayload>;

export const GOAL_OBJECT_LABELS: Record<GoalObject, string> = {
  DEAL: 'Deal Revenue',
  DEAL_COUNT: 'Won Deals (Count)',
  LEAD: 'Leads Created',
  CONTACT: 'Contacts Created',
  COMPANY: 'Companies Created',
  CALL_LOG: 'Calls Logged',
};

export const GOAL_CADENCE_LABELS: Record<GoalCadence, string> = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  QUARTERLY: 'Quarterly',
  YEARLY: 'Yearly',
};

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  ARCHIVED: 'Archived',
};

export const isCurrencyGoal = (goalObject: GoalObject) => goalObject === 'DEAL';
