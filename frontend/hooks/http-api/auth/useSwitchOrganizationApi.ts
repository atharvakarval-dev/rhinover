import { useMutation } from '@tanstack/react-query';

import { Response } from '@/config/http-api/http-api.d';
import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';
import { OrganizationSummary } from '@/services/auth-service/iauth-service';

export interface SwitchOrganizationRequest {
  organizationId: number;
}

export interface SwitchOrganizationResponse {
  organization: OrganizationSummary;
  token: string;
}

export type SwitchOrganizationResponseType = Response<SwitchOrganizationResponse>;

const switchOrganizationService = async (
  body: SwitchOrganizationRequest
): Promise<SwitchOrganizationResponseType> =>
  await handleRequest<SwitchOrganizationResponseType, SwitchOrganizationRequest>(
    'post',
    apiEndpoints.switchOrganization,
    body
  );

export const useSwitchOrganizationApi = (
  onSuccess: (response: SwitchOrganizationResponseType) => void
) => {
  return useMutation<SwitchOrganizationResponseType, Error, SwitchOrganizationRequest>({
    mutationFn: switchOrganizationService,
    onSuccess,
  });
};