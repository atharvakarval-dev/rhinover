import { useQuery, useQueryClient } from "@tanstack/react-query";

import { UserDetailRequestType, UserDetailType } from "@/services/users/iusers-service";
import { fetchUsereDetailService } from "@/services/users/users-service";

export const useUserDetailApi = (params: UserDetailRequestType) => {
  const queryClient = useQueryClient();

  const clearUserDetailCache = () => {
    queryClient.invalidateQueries({ queryKey: ['user-detail', params.id] });
  }

  const query = useQuery<UserDetailType, Error>({
    queryKey: ['user-detail', params.id],
    queryFn: () => fetchUsereDetailService(params),
    enabled: !!params.id,
  });

  return { ...query, clearUserDetailCache };
};