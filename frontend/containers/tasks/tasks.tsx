"use client";

import React from "react";

import { Container } from "@/components/common/container";
import { DataTable } from "@/components/common/data-table/data-table";
import { Button } from "@/components/ui/button";
import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { useList } from "@/hooks/common/useList";
import { useTasksListApi } from "@/hooks/http-api/tasks/useTasksListApi";

import { columns } from "./columns";
import { TaskCreateDrawer } from "./task-create-drawer";
import { TaskQueuesPanel } from "./task-queues-panel";
import { TaskUpdateDrawer } from "./task-update-drawer";

const Tasks = () => {
  const {
    data,
    listParams,
    isLoading,
    handleSearch,
    handleFilterApply,
    handlePaginationChange,
    handleRowActions,
    handleUpdateSuccess,
    editItemId,
  } = useList({
    initialParams: {
      skip: PAGINATION_DEFAULT.skip,
      take: PAGINATION_DEFAULT.take,
    },
    useListApi: useTasksListApi,
  });

  return (
    <Container className="w-full h-full">
      <DataTable
        columns={columns}
        pagination={{
          skip: listParams.skip,
          take: listParams.take,
          total: data?.total || 0,
          onPaginationChange: handlePaginationChange,
        }}
        data={data?.tasks || []}
        loading={isLoading}
        onAction={handleRowActions}
        search={{
          enabled: true,
          onSearch: handleSearch,
          placeholder: "Search tasks by title",
        }}
        tableHeaderButtons={
          <div className="flex">
            <Button
              type="button"
              variant={listParams.filter?.mine ? "default" : "outline"}
              aria-pressed={Boolean(listParams.filter?.mine)}
              onClick={() =>
                handleFilterApply({ mine: !listParams.filter?.mine })
              }
            >
              My tasks
            </Button>
            <TaskCreateDrawer />
          </div>
        }
      />
      <TaskUpdateDrawer
        id={typeof editItemId === "number" ? editItemId : 0}
        onUpdateSuccess={handleUpdateSuccess}
      />
      <TaskQueuesPanel availableTasks={data?.tasks ?? []} />
    </Container>
  );
};

export default Tasks;
