import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchNurtureDueService,
  fetchNurtureUpcomingService,
  fetchNurtureSnoozedService,
  fetchAllNurtureService,
  completeNurtureService,
  snoozeNurtureService,
  exitNurtureService,
  createNurtureService,
  NurtureListResponse
} from "@/services/nurture/nurture-service";

export const useNurtureDueApi = (params?: any) => {
  return useQuery<NurtureListResponse, Error>({
    queryKey: ['nurture', 'due', params],
    queryFn: () => fetchNurtureDueService(params),
  });
};

export const useNurtureUpcomingApi = (params?: any) => {
  return useQuery<NurtureListResponse, Error>({
    queryKey: ['nurture', 'upcoming', params],
    queryFn: () => fetchNurtureUpcomingService(params),
  });
};

export const useNurtureSnoozedApi = (params?: any) => {
  return useQuery<NurtureListResponse, Error>({
    queryKey: ['nurture', 'snoozed', params],
    queryFn: () => fetchNurtureSnoozedService(params),
  });
};

export const useAllNurtureApi = (params?: any) => {
  return useQuery<NurtureListResponse, Error>({
    queryKey: ['nurture', 'all', params],
    queryFn: () => fetchAllNurtureService(params),
  });
};

export const useCompleteNurtureApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => completeNurtureService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nurture'] });
    },
  });
};

export const useSnoozeNurtureApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, until }: { id: number, until: string }) => snoozeNurtureService(id, until),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nurture'] });
    },
  });
};

export const useExitNurtureApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number, reason: string }) => exitNurtureService(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nurture'] });
    },
  });
};

export const useCreateNurtureApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => createNurtureService(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nurture'] });
    },
  });
};
