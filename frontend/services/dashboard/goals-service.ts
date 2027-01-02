import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';
import {
  CreateGoalPayload,
  GoalItem,
  GoalsListResponse,
  GoalsSummaryResponse,
  ListGoalsQuery,
  UpdateGoalPayload,
} from './igoals-service';

export const fetchGoalsService = (
  params?: ListGoalsQuery,
): Promise<GoalsListResponse> =>
  handleRequest('get', apiEndpoints.dashboardGoals, params);

export const fetchGoalsSummaryService = (params?: {
  ownerId?: number;
  pipelineId?: number;
}): Promise<GoalsSummaryResponse> =>
  handleRequest('get', apiEndpoints.dashboardGoalsSummary, params);

export const fetchGoalByIdService = (id: number): Promise<GoalItem> =>
  handleRequest('get', apiEndpoints.dashboardGoalById(id));

export const createGoalService = (
  payload: CreateGoalPayload,
): Promise<GoalItem> =>
  handleRequest('post', apiEndpoints.dashboardGoals, payload);

export const updateGoalService = (
  id: number,
  payload: UpdateGoalPayload,
): Promise<GoalItem> =>
  handleRequest('patch', apiEndpoints.dashboardGoalById(id), payload);

export const deleteGoalService = (
  id: number,
): Promise<{ deleted: true; id: number }> =>
  handleRequest('delete', apiEndpoints.dashboardGoalById(id));
