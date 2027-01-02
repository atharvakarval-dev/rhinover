import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createGoalService,
  deleteGoalService,
  fetchGoalsService,
  fetchGoalsSummaryService,
  updateGoalService,
} from '@/services/dashboard/goals-service';
import {
  CreateGoalPayload,
  ListGoalsQuery,
  UpdateGoalPayload,
} from '@/services/dashboard/igoals-service';

export const GOALS_QUERY_KEY = ['dashboard-goals'] as const;
export const GOALS_SUMMARY_QUERY_KEY = ['dashboard-goals-summary'] as const;

export const useGoalsListApi = (query: ListGoalsQuery) => {
  return useQuery({
    queryKey: [...GOALS_QUERY_KEY, query],
    queryFn: () => fetchGoalsService(query),
  });
};

export const useGoalsSummaryApi = (filters?: {
  ownerId?: number;
  pipelineId?: number;
}) => {
  return useQuery({
    queryKey: [...GOALS_SUMMARY_QUERY_KEY, filters || {}],
    queryFn: () => fetchGoalsSummaryService(filters),
  });
};

export const useCreateGoalMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateGoalPayload) => createGoalService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GOALS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: GOALS_SUMMARY_QUERY_KEY });
    },
  });
};

export const useUpdateGoalMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateGoalPayload }) =>
      updateGoalService(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GOALS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: GOALS_SUMMARY_QUERY_KEY });
    },
  });
};

export const useDeleteGoalMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteGoalService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GOALS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: GOALS_SUMMARY_QUERY_KEY });
    },
  });
};
