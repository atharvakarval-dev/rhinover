import { useQuery } from "@tanstack/react-query";

import { CurrentUserDetailFetchResponseType } from "@/services/users/iusers-service";
import { userProfileFetchService } from "@/services/users/users-service";

export const useCurrentUserDetailsApi = () => {
  return useQuery<CurrentUserDetailFetchResponseType, Error>({
    queryKey: ['current-user-details'],
    queryFn: userProfileFetchService,
  });
};