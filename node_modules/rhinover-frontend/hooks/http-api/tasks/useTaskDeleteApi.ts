import { useMutation } from "@tanstack/react-query";

import { TaskDeleteRequestType, TaskDeleteResponseType } from "@/services/tasks/itasks-service";
import { taskDeleteService } from "@/services/tasks/tasks-service";

export const useTaskDeleteApi = (onSuccess: (params: TaskDeleteRequestType) => void) => {
  return useMutation<TaskDeleteResponseType, Error, TaskDeleteRequestType>({
    mutationFn: taskDeleteService,
    onSuccess: (_response, variables) => {
      onSuccess(variables);
    },
  });
}