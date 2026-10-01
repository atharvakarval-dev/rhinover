import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { useDealTasksFetchApi } from "@/hooks/http-api/deals/useDealTasksFetchApi";
import { useTaskDeleteApi } from "@/hooks/http-api/tasks/useTaskDeleteApi";
import { DealTasksListResponseType } from "@/services/deals/ideals-service";

export const useDealTasks = () => {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const apiParams = {
    id: Number(params.id),
    take: 100,
    skip: PAGINATION_DEFAULT.skip,
  };

  const { data, isLoading } = useDealTasksFetchApi(apiParams);
  const tasks = data?.tasks ?? [];

  const { mutate: handleTaskRemove } = useTaskDeleteApi((params) => {
    queryClient.setQueryData<DealTasksListResponseType>(
      ["tasks-list", apiParams],
      (current) =>
        current
          ? {
              ...current,
              tasks: current.tasks.filter((task) => task.id !== params.id),
            }
          : current,
    );
  });

  return { data, tasks, isLoading, handleTaskRemove };
};
