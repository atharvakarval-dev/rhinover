import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createFormService,
  deleteFormService,
  fetchFormsService,
  fetchFormSubmissionsService,
  updateFormService,
} from '@/services/forms/forms-service';
import {
  CreateFormPayload,
  ListFormsQuery,
  UpdateFormPayload,
} from '@/services/forms/iforms-service';

export const FORMS_QUERY_KEY = ['forms'] as const;

export const useFormsListApi = (query: ListFormsQuery) =>
  useQuery({
    queryKey: [...FORMS_QUERY_KEY, query],
    queryFn: () => fetchFormsService(query),
  });

export const useFormSubmissionsApi = (
  formId: number | null,
  params?: { page?: number; limit?: number },
) =>
  useQuery({
    queryKey: [...FORMS_QUERY_KEY, 'submissions', formId, params],
    queryFn: () => fetchFormSubmissionsService(formId!, params),
    enabled: Boolean(formId),
  });

export const useCreateFormMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFormPayload) => createFormService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FORMS_QUERY_KEY });
    },
  });
};

export const useUpdateFormMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateFormPayload }) =>
      updateFormService(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FORMS_QUERY_KEY });
    },
  });
};

export const useDeleteFormMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteFormService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FORMS_QUERY_KEY });
    },
  });
};
