import { useMutation } from "@tanstack/react-query";

import { TaskAssociationRemoveRequestType, TaskAssociationRemoveResponseType } from "@/services/tasks/itasks-service";
import { taskAssociationRemoveService } from "@/services/tasks/tasks-service";

export const useTaskAssociationRemove = (
  onSuccess: (params: TaskAssociationRemoveRequestType) => void
) => {
  return useMutation<TaskAssociationRemoveResponseType, Error, TaskAssociationRemoveRequestType>({
    mutationFn: taskAssociationRemoveService,
    onSuccess: (_response, variables) => {
      onSuccess(variables);
    },
  });
}