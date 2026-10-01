import { useQuery } from "@tanstack/react-query";

import { UsersSearchRequestType, UsersSearchResponseType } from "@/services/users/iusers-service";
import { usersSearchService } from "@/services/users/users-service";

export const useUsersSearchApi = (parameter: UsersSearchRequestType, enabled: boolean) => {
  return useQuery<UsersSearchResponseType, Error>({
    queryKey: ['users-search-list', parameter],
    queryFn: () => usersSearchService(parameter),
    enabled
  });
};
