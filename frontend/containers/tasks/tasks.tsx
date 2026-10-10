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
    <Container className="w-full h-full pb-8">
      {/* Page Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-[475] tracking-tight text-spruce-900 leading-tight">
            Action Items & <span className="text-[#0a6de6]">Tasks</span>
          </h1>
          <p className="text-xs sm:text-sm font-[475] text-spruce-mist mt-1">
            Track follow-ups, calls, reminders, and cross-team execution items.
          </p>
        </div>
      </div>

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
          placeholder: "Search tasks by title…",
        }}
        tableHeaderButtons={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={listParams.filter?.mine ? "default" : "outline"}
              aria-pressed={Boolean(listParams.filter?.mine)}
              onClick={() =>
                handleFilterApply({
                  ...listParams.filter,
                  mine: !listParams.filter?.mine,
                })
              }
              className="h-9 px-4 text-xs font-[475] rounded-full"
            >
              {listParams.filter?.mine ? "Assigned to Me" : "All Team Tasks"}
            </Button>
            <TaskQueuesPanel availableTasks={data?.tasks || []} />
            <TaskCreateDrawer />
          </div>
        }
      />
      <TaskUpdateDrawer id={Number(editItemId) || 0} onUpdateSuccess={handleUpdateSuccess} />
    </Container>
  );
};

export default Tasks;
