"use client";

import React from "react";
import { CheckSquare } from "lucide-react";

import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { DataTable } from "@/components/common/data-table/data-table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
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
        badge={isLoading && !data ? "…" : (data?.total ?? 0)}
        description="Track follow-ups, calls, reminders, and cross-team execution items."
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-pure-white border border-charcoal-200 p-0.5 rounded-[4px] shadow-xs h-8.5">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  handleFilterApply({
                    ...listParams.filter,
                    mine: true,
                  })
                }
                className={cn(
                  "h-7.5 px-2.5 text-xs rounded-[3px] font-medium transition-colors cursor-pointer",
                  listParams.filter?.mine
                    ? "bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs"
                    : "text-spruce-600 hover:text-spruce-900 hover:bg-transparent"
                )}
              >
                Assigned to Me
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  handleFilterApply({
                    ...listParams.filter,
                    mine: false,
                  })
                }
                className={cn(
                  "h-7.5 px-2.5 text-xs rounded-[3px] font-medium transition-colors cursor-pointer",
                  !listParams.filter?.mine
                    ? "bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs"
                    : "text-spruce-600 hover:text-spruce-900 hover:bg-transparent"
                )}
              >
                All Tasks
              </Button>
            </div>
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
