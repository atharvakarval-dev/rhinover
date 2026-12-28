import { useMutation, useQueryClient } from "@tanstack/react-query";

import { UpdateTaskRequestType, UpdateTaskResponseType } from "@/services/tasks/itasks-service";
import { updateTaskService } from "@/services/tasks/tasks-service";

export const useTaskUpdateApi = (onSuccess: (response: UpdateTaskRequestType) => void) => {
  const queryClient = useQueryClient();

  return useMutation<UpdateTaskResponseType, Error, UpdateTaskRequestType>({
    mutationFn: updateTaskService,
    onSuccess: (_response, variable) => {
      void queryClient.invalidateQueries({ queryKey: ["task-detail", variable.id] });
      void queryClient.invalidateQueries({ queryKey: ["tasks-list"] });
      void queryClient.invalidateQueries({ queryKey: ["task-queue-tasks"] });
      void queryClient.invalidateQueries({ queryKey: ["task-queues"] });
      onSuccess(variable);
    },
  });
};
