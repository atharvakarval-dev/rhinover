import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createOrganizationService,
  updateOrganizationService,
  setDefaultOrganizationService,
  CreateOrganizationRequest,
  UpdateOrganizationRequest,
  CreateOrganizationResponseType,
  UpdateOrganizationResponseType,
  SetDefaultOrganizationResponseType
} from '@/services/organisation-service/organisation-service';

export const useCreateOrganizationApi = (
  onSuccess?: (response: CreateOrganizationResponseType) => void
) => {
  const queryClient = useQueryClient();
  
  return useMutation<CreateOrganizationResponseType, Error, CreateOrganizationRequest>({
    mutationFn: createOrganizationService,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['userOrganisations'] });
      onSuccess?.(response);
    },
  });
};

export const useUpdateOrganizationApi = (
  onSuccess?: (response: UpdateOrganizationResponseType) => void
) => {
  const queryClient = useQueryClient();
  
  return useMutation<UpdateOrganizationResponseType, Error, { id: number; data: UpdateOrganizationRequest }>({
    mutationFn: ({ id, data }) => updateOrganizationService(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['userOrganisations'] });
      onSuccess?.(response);
    },
  });
};

export const useSetDefaultOrganizationApi = (
  onSuccess?: (response: SetDefaultOrganizationResponseType) => void
) => {
  const queryClient = useQueryClient();
  
  return useMutation<SetDefaultOrganizationResponseType, Error, number>({
    mutationFn: setDefaultOrganizationService,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['userOrganisations'] });
      onSuccess?.(response);
    },
  });
};