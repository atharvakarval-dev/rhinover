import { useState } from 'react';

import { useParams } from 'next/navigation';

import { PAGINATION_DEFAULT } from '@/constants/data-table';
import { useContactTasksApi } from "@/hooks/http-api/contacts/useContactTasksApi";

export const useContactTasks = () => {
  const params = useParams<{ id: string }>();
  const [apiParams, setApiParams] = useState({
    id: Number(params.id), take: 100, skip: PAGINATION_DEFAULT.skip
  })

  const { data, isLoading } = useContactTasksApi(apiParams);
  const tasks = data?.tasks ?? [];

  const handleLoadMore = () => {
    setApiParams((prev) => {
      return { ...prev, skip: tasks.length };
    });
  }

  return { data, tasks, isLoading, handleLoadMore };
}
