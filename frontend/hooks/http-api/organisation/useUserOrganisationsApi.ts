import { useQuery } from '@tanstack/react-query';

import { Response } from '@/config/http-api/http-api.d';
import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

export interface UserOrganisation {
  id: number;
  name: string;
  phoneNumber?: string;
  website?: string;
  industry?: string;
  teamSize?: string;
  role?: string;
  isDefault?: boolean;
}

export type UserOrganisationsResponseType = Response<UserOrganisation[]>;

const getUserOrganisationsService = async (): Promise<UserOrganisationsResponseType> =>
  await handleRequest<UserOrganisationsResponseType, void>(
    'get',
    apiEndpoints.userOrganisations
  );

export const useUserOrganisationsApi = () => {
  return useQuery({
    queryKey: ['userOrganisations'],
    queryFn: getUserOrganisationsService,
    select: (data) => data,
  });
};