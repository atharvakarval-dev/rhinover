"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useTaskQueuesApi } from "@/hooks/http-api/tasks/useTaskQueuesApi";
import type { TaskDetailType } from "@/services/tasks/itasks-service";

interface TaskQueuesPanelProps {
  availableTasks: TaskDetailType[];
}

export function TaskQueuesPanel({ availableTasks }: TaskQueuesPanelProps) {
  const [queueId, setQueueId] = useState<number>();
  const [queueName, setQueueName] = useState("");
  const [open, setOpen] = useState(false);
  const { queuesQuery, tasksQuery, createQueue, addTask, removeTask } =
    useTaskQueuesApi(queueId);
  const queues = queuesQuery.data?.queues ?? [];
  const queuedTaskIds = new Set(
    (tasksQuery.data?.tasks ?? []).map((task) => task.id),
  );

  function createQueueFromForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = queueName.trim();
    if (!name) {return;}
    createQueue.mutate(name, {
      onSuccess: (response) => {
        setQueueName("");
        if (typeof response.id === "number") {setQueueId(response.id);}
      },
    });
  }

  return (
    <section className="mt-4 rounded-md border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Task queues</h2>
          <p className="text-sm text-muted-foreground">
            Keep a shared, ordered list of tasks for your organization.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Hide queues" : "Manage queues"}
        </Button>
      </div>

      {open && (
        <div className="mt-4 space-y-4">
          <form onSubmit={createQueueFromForm} className="flex gap-2">
            <label className="sr-only" htmlFor="task-queue-name">
              New queue name
            </label>
            <input
              id="task-queue-name"
              value={queueName}
              maxLength={80}
              onChange={(event) => setQueueName(event.target.value)}
              placeholder="New queue name"
              className="min-w-0 flex-1 rounded border bg-background p-2"
            />
            <Button type="submit" disabled={createQueue.isPending}>
              Create queue
            </Button>
          </form>

          {queuesQuery.isError && (
            <p role="alert" className="text-sm text-destructive">
              Queues could not be loaded.
            </p>
          )}
          {queues.length > 0 ? (
            <label className="grid max-w-sm gap-1 text-sm">
              Queue
              <select
                value={queueId ?? ""}
                onChange={(event) =>
                  setQueueId(
                    event.target.value ? Number(event.target.value) : undefined,
                  )
                }
                className="rounded border bg-background p-2"
              >
                <option value="">Choose a queue</option>
                {queues.map((queue) => (
                  <option key={queue.id} value={queue.id}>
                    {queue.name} ({queue.taskCount})
                  </option>
                ))}
              </select>
            </label>
          ) : (
            !queuesQuery.isLoading && (
              <p className="text-sm text-muted-foreground">
                Create a queue to organize tasks.
              </p>
            )
          )}

          {queueId !== undefined && (
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-sm font-medium">Tasks in this queue</h3>
                {tasksQuery.data?.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 border-t py-2 text-sm"
                  >
                    <span>{task.title}</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeTask.mutate({ taskId: task.id })}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                {tasksQuery.data?.tasks.length === 0 && (
                  <p className="text-sm text-muted-foreground">Queue is empty.</p>
                )}
              </div>
              <div>
                <h3 className="mb-2 text-sm font-medium">Add a task from this page</h3>
                {availableTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 border-t py-2 text-sm"
                  >
                    <span>{task.title}</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={queuedTaskIds.has(task.id) || addTask.isPending}
                      onClick={() => addTask.mutate({ taskId: task.id })}
                    >
                      {queuedTaskIds.has(task.id) ? "Added" : "Add"}
                    </Button>
                  </div>
                ))}
                {availableTasks.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No tasks on this page to add.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
