import { useQuery } from "@tanstack/react-query";

import { fetchNurtureContactsService } from "@/services/dashboard/dashboard-service";
import { NurtureContactsResponseType } from "@/services/dashboard/idashboard-service";

export const useNurtureContactsApi = () => {
  return useQuery<NurtureContactsResponseType, Error>({
    queryKey: ['nurture-contacts'],
    queryFn: fetchNurtureContactsService,
  });
};
