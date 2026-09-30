import { useEffect, useState } from 'react';

import { useParams } from 'next/navigation';

import { PAGINATION_DEFAULT } from '@/constants/data-table';
import { useContactTasksApi } from "@/hooks/http-api/contacts/useContactTasksApi";

export const useContactTasks = () => {
  const params: any = useParams();
  const [apiParams, setApiParams] = useState({
    id: params.id, take: 100, skip: PAGINATION_DEFAULT.skip
  })
  const [tasks, setTasks] = useState([]);

  const { data, isLoading } = useContactTasksApi(apiParams);

  useEffect(() => {
    if(data?.tasks) {
      setTasks(data.tasks);
    }
  }, [data, isLoading])

  const handleLoadMore = () => {
    setApiParams((prev) => {
      return { ...prev, skip: tasks.length };
    });
  }

  return { data, tasks, isLoading, handleLoadMore };
}
