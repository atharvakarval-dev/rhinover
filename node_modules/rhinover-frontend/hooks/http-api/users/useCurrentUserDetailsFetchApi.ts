import { useQuery } from "@tanstack/react-query";
import { userProfileFetchService } from "@/services/users/users-service";
import { CurrentUserDetailFetchResponseType } from "@/services/users/iusers-service";

export const useCurrentUserDetailsApi = () => {
  return useQuery<CurrentUserDetailFetchResponseType, Error>({
    queryKey: ['current-user-details'],
    queryFn: userProfileFetchService,
  });
};