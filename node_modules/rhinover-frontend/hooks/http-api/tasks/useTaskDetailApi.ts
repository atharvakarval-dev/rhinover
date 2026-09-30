import { useQuery } from "@tanstack/react-query";

import { TaskDetailType } from "@/services/tasks/itasks-service";
import { fetchTaskDetailService } from "@/services/tasks/tasks-service";

export const useTaskDetailApi = (id: number) => {
  return useQuery<TaskDetailType, Error>({
    queryKey: ['task-detail', id],
    queryFn: () => fetchTaskDetailService(id),
    enabled: !!id,
  });
};
