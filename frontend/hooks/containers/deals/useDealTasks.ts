import { useEffect, useState } from 'react';

import { useParams } from 'next/navigation';
// import { uniqBy } from "lodash";

import { PAGINATION_DEFAULT } from '@/constants/data-table';
import { useDealTasksFetchApi } from '@/hooks/http-api/deals/useDealTasksFetchApi';
import { useTaskDeleteApi } from '@/hooks/http-api/tasks/useTaskDeleteApi';
import { DealTask } from '@/services/deals/ideals-service';

export const useDealTasks = () => {
  const params: any = useParams();
  const [tasks, setTasks] = useState<DealTask[]>([]);

  const { data, isLoading } = useDealTasksFetchApi({
    id: params.id, take: 100, skip: PAGINATION_DEFAULT.skip
  });

  useEffect(() => {
    if(data?.tasks) {
      setTasks(data.tasks);
    }
  }, [data]);

  const { mutate: handleTaskRemove } = useTaskDeleteApi((params) => {
    setTasks((prev) => {
      return prev.filter((task) => task.id !== params.id);
    })
  });

  return { data, tasks, isLoading, handleTaskRemove };
}
