"use client";

import React from "react";
import { CheckSquare } from "lucide-react";

import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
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
      <PageHeader
        icon={CheckSquare}
        title="Action Items & Tasks"
        badge={data?.total ?? 0}
        description="Track follow-ups, calls, reminders, and cross-team execution items."
        actions={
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
              className="h-8.5 px-3 text-xs font-medium rounded-[4px] border-charcoal-200 text-spruce-700 hover:bg-charcoal-mist shadow-xs cursor-pointer"
            >
              {listParams.filter?.mine ? "Assigned to Me" : "All Team Tasks"}
            </Button>
            <TaskQueuesPanel availableTasks={data?.tasks || []} />
            <TaskCreateDrawer />
          </div>
        }
      />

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
      />
      <TaskUpdateDrawer id={Number(editItemId) || 0} onUpdateSuccess={handleUpdateSuccess} />
    </Container>
  );
};

export default Tasks;
