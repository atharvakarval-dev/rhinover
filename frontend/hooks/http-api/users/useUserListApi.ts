import { useQuery } from "@tanstack/react-query";

import { UsersListRequestType, UsersListResponseType } from "@/services/users/iusers-service";
import { usersListService } from "@/services/users/users-service";

export const useUsersListApi = (parameter: UsersListRequestType) => {
  return useQuery<UsersListResponseType, Error>({
    queryKey: ['users-list', parameter],
    queryFn: () => usersListService(parameter),
  });
};