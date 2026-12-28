import { useQuery } from "@tanstack/react-query";

import { TasksListRequestType, TasksListResponseType } from "@/services/tasks/itasks-service";
import { tasksListService } from "@/services/tasks/tasks-service";

export const useTasksListApi = (parameter: TasksListRequestType) => {
  return useQuery<TasksListResponseType, Error>({
    queryKey: ['tasks-list', parameter],
    queryFn: () => tasksListService(parameter),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
};
