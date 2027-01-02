export enum GoalObject {
  DEAL = 'DEAL',
  DEAL_COUNT = 'DEAL_COUNT',
  LEAD = 'LEAD',
  CONTACT = 'CONTACT',
  COMPANY = 'COMPANY',
  CALL_LOG = 'CALL_LOG',
}

export enum GoalCadence {
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY',
}

export enum GoalStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  ARCHIVED = 'ARCHIVED',
}

export enum GoalPaceStatus {
  ACHIEVED = 'ACHIEVED',
  ON_TRACK = 'ON_TRACK',
  AT_RISK = 'AT_RISK',
  BEHIND = 'BEHIND',
}
