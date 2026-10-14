import React from "react";
import { Spinner } from "@/components/ui/spinner";
import { useDealTasks } from "@/hooks/containers/deals/useDealTasks";

import { DealTaskCard } from "./deal-task-card";
import { TaskCreate } from "./task-create";
import { NoData } from "../components/no-data";

const TasksTab = () => {
  const { data, isLoading, handleTaskRemove, tasks } = useDealTasks();

  return (
    <div className="space-y-3">
      {tasks && tasks.length > 0 && (
        <div className="flex items-center justify-between pb-1">
          <span className="text-xs font-semibold text-spruce-900">
            {tasks.length} {tasks.length === 1 ? "Task" : "Tasks"}
          </span>
          <TaskCreate />
        </div>
      )}

      {!isLoading && (!tasks || tasks.length === 0) ? (
        <NoData
          message="No tasks assigned yet"
          description="Drive deal momentum by creating actionable to-dos with due dates and assignments."
          action={
            <TaskCreate>
              <button
                type="button"
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 h-8 rounded-[6px] bg-spruce-900 hover:bg-spruce-800 text-pure-white text-xs font-medium shadow-xs transition-colors cursor-pointer"
              >
                + Create Task
              </button>
            </TaskCreate>
          }
        />
      ) : null}

      {tasks?.map((task) => (
        <DealTaskCard
          onRemove={(id: number) => handleTaskRemove({ id })}
          key={task.id}
          task={task}
        />
      ))}
      {isLoading && <Spinner variant="center" />}
    </div>
  );
};

export default TasksTab;