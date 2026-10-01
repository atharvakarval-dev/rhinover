import { useMutation } from "@tanstack/react-query";

import { TaskAssociationAssignRequestType, TaskAssociationAssignResponseType } from "@/services/tasks/itasks-service";
import { taskAssociationAssignService } from "@/services/tasks/tasks-service";

export const useTaskAssociationAssign = (
  onSuccess: (
    response: TaskAssociationAssignResponseType, params: TaskAssociationAssignRequestType
  ) => void
) => {
  return useMutation<TaskAssociationAssignResponseType, Error, TaskAssociationAssignRequestType>({
    mutationFn: taskAssociationAssignService,
    onSuccess: (response, variables) => {
      onSuccess(response, variables);
    },
  });
}
