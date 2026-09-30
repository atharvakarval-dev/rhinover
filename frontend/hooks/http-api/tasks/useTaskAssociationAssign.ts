import { useMutation } from "@tanstack/react-query";

import { AssociationAssignRequestType, AssociationAssignResponseType } from "@/services/associations/iassociations-service";
import { taskAssociationAssignService } from "@/services/tasks/tasks-service";

export const useTaskAssociationAssign = (
  onSuccess: (
    response: AssociationAssignResponseType, params: AssociationAssignRequestType
  ) => void
) => {
  return useMutation<AssociationAssignResponseType, Error, AssociationAssignRequestType>({
    mutationFn: taskAssociationAssignService,
    onSuccess: (response, variables) => {
      onSuccess(response, variables);
    },
  });
}