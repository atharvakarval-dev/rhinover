import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  addTaskToQueueService,
  createTaskQueueService,
  removeTaskFromQueueService,
  taskQueueTasksService,
  taskQueuesService,
} from "@/services/tasks/tasks-service";

export const useTaskQueuesApi = (queueId?: number) => {
  const queryClient = useQueryClient();
  const queuesQuery = useQuery({
    queryKey: ["task-queues"],
    queryFn: taskQueuesService,
  });
  const tasksQuery = useQuery({
    queryKey: ["task-queue-tasks", queueId],
    queryFn: () => taskQueueTasksService(queueId ?? 0),
    enabled: typeof queueId === "number",
  });
  const createQueue = useMutation({
    mutationFn: createTaskQueueService,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["task-queues"] }),
  });
  const addTask = useMutation({
    mutationFn: ({ taskId }: { taskId: number }) =>
      addTaskToQueueService(queueId ?? 0, taskId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["task-queue-tasks", queueId],
      });
      void queryClient.invalidateQueries({ queryKey: ["task-queues"] });
    },
  });
  const removeTask = useMutation({
    mutationFn: ({ taskId }: { taskId: number }) =>
      removeTaskFromQueueService(queueId ?? 0, taskId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["task-queue-tasks", queueId],
      });
      void queryClient.invalidateQueries({ queryKey: ["task-queues"] });
    },
  });

  return { queuesQuery, tasksQuery, createQueue, addTask, removeTask };
};
