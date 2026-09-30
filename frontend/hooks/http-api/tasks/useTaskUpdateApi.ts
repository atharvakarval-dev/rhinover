import { useMutation } from "@tanstack/react-query";

import { UpdateTaskRequestType, UpdateTaskResponseType } from "@/services/tasks/itasks-service";
import { updateTaskService } from "@/services/tasks/tasks-service";

export const useTaskUpdateApi = (onSuccess: (response: UpdateTaskRequestType) => void) => {
  // const queryClient = useQueryClient();

  return useMutation<UpdateTaskResponseType, Error, UpdateTaskRequestType>({
    mutationFn: updateTaskService,
    onSuccess: (_response, variable) => {
      onSuccess(variable);
      // queryClient.invalidateQueries({ queryKey: ['tasks-list'] });
      // onSuccess(variable);
    },
  });
};
