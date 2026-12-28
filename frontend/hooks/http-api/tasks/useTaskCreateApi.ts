import { useMutation, useQueryClient } from "@tanstack/react-query";

import { TaskCreateRequestType, TaskCreateResponseType } from "@/services/tasks/itasks-service";
import { taskCreateService } from "@/services/tasks/tasks-service";

export const useTaskCreateApi = (onSuccess: (response: TaskCreateResponseType) => void) => {
  const queryClient = useQueryClient();

  return useMutation<TaskCreateResponseType, Error, TaskCreateRequestType>({
    mutationFn: taskCreateService,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['tasks-list'] });
      void queryClient.invalidateQueries({ queryKey: ["task-queues"] });
      void queryClient.invalidateQueries({ queryKey: ["task-queue-tasks"] });
      onSuccess(response);
    },
  });
}
