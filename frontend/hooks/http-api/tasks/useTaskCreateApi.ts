import { refreshCrm } from "../refresh-crm";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { TaskCreateRequestType, TaskCreateResponseType } from "@/services/tasks/itasks-service";
import { taskCreateService } from "@/services/tasks/tasks-service";

export const useTaskCreateApi = (onSuccess: (response: TaskCreateResponseType) => void) => {
  const queryClient = useQueryClient();

  return useMutation<TaskCreateResponseType, Error, TaskCreateRequestType>({
    mutationFn: taskCreateService,
    onSuccess: async (response) => {
      await refreshCrm(queryClient, "tasks-list", "task-queues", "task-queue-tasks");
      onSuccess(response);
    },
  });
}
