import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  OrganisationRegisterRequestType,
  OrganisationRegisterResponseType,
} from "@/services/organisation-service/iorganisation-service";
import {
  createOrganizationService,
  updateOrganizationService,
  setDefaultOrganizationService,
  UpdateOrganizationRequest,
  UpdateOrganizationResponseType,
  SetDefaultOrganizationResponseType,
} from "@/services/organisation-service/organisation-service";

export const useCreateOrganizationApi = (
  onSuccess?: (response: OrganisationRegisterResponseType) => void,
) => {
  const queryClient = useQueryClient();

  return useMutation<
    OrganisationRegisterResponseType,
    Error,
    OrganisationRegisterRequestType
  >({
    mutationFn: createOrganizationService,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["userOrganisations"] });
      onSuccess?.(response);
    },
  });
};

export const useUpdateOrganizationApi = (
  onSuccess?: (response: UpdateOrganizationResponseType) => void,
) => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateOrganizationResponseType,
    Error,
    { id: number; data: UpdateOrganizationRequest }
  >({
    mutationFn: ({ id, data }) => updateOrganizationService(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["userOrganisations"] });
      onSuccess?.(response);
    },
  });
};

export const useSetDefaultOrganizationApi = (
  onSuccess?: (response: SetDefaultOrganizationResponseType) => void,
) => {
  const queryClient = useQueryClient();

  return useMutation<SetDefaultOrganizationResponseType, Error, number>({
    mutationFn: setDefaultOrganizationService,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["userOrganisations"] });
      onSuccess?.(response);
    },
  });
};
