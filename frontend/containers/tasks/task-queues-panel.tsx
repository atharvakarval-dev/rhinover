"use client";

import { useState, type FormEvent } from "react";
import { ListOrdered, X, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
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
    if (!name) return;
    createQueue.mutate(name, {
      onSuccess: (response) => {
        setQueueName("");
        if (typeof response.id === "number") {
          setQueueId(response.id);
        }
      },
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="h-8.5 px-3 text-xs font-medium rounded-[4px] border-charcoal-200 text-spruce-700 hover:bg-charcoal-mist hover:text-spruce-900 shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <ListOrdered className="size-3.5 text-spruce-500" />
        Task Queues
      </Button>

      <Drawer open={open} onClose={() => setOpen(false)} direction="right">
        <DrawerContent className="bg-pure-white border-l border-charcoal-100 max-w-lg w-full">
          <DrawerTitle hidden />
          {/* Header */}
          <div className="bg-spruce-900 px-6 py-4 flex items-center justify-between border-b border-spruce-700/60 shadow-[inset_0_-1px_0_rgba(161,194,198,0.08)]">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-verdant-300">
                <span className="size-1.5 rounded-full bg-verdant-300 shadow-[0_0_6px_#abffae]" />
                Work Distribution
              </div>
              <h2 className="text-base font-semibold text-pure-white tracking-[-0.01em]">
                Manage Task Queues
              </h2>
            </div>
            <button
              type="button"
              className="size-8 rounded-[4px] border border-spruce-700/80 bg-spruce-800 text-pure-white hover:bg-spruce-700 hover:border-verdant-400/50 transition-all flex items-center justify-center cursor-pointer shadow-xs"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <X className="size-4 text-pure-white stroke-[2.5]" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="p-6 space-y-6 max-h-[calc(100vh-80px)] overflow-y-auto">
            {/* Create Queue Form */}
            <div className="bg-charcoal-50/60 border border-charcoal-100 rounded-[5px] p-4">
              <label className="block text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-2">
                Create New Queue
              </label>
              <form onSubmit={createQueueFromForm} className="flex gap-2">
                <input
                  id="task-queue-name"
                  value={queueName}
                  maxLength={80}
                  onChange={(event) => setQueueName(event.target.value)}
                  placeholder="e.g. Inbound Escalations..."
                  className="min-w-0 flex-1 rounded-[4px] border border-charcoal-200 bg-pure-white px-3 py-1.5 text-xs text-spruce-900 placeholder:text-spruce-400 focus:outline-none focus:ring-1 focus:ring-spruce-600"
                />
                <Button
                  type="submit"
                  disabled={createQueue.isPending || !queueName.trim()}
                  className="h-8.5 px-3 text-xs bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[4px]"
                >
                  <Plus className="size-3.5 mr-1" />
                  Create
                </Button>
              </form>
            </div>

            {/* Select Queue */}
            {queuesQuery.isError && (
              <p role="alert" className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-2.5 rounded-[4px]">
                Queues could not be loaded.
              </p>
            )}

            {queues.length > 0 ? (
              <div>
                <label className="block text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-1.5">
                  Select Active Queue
                </label>
                <select
                  value={queueId ?? ""}
                  onChange={(event) =>
                    setQueueId(
                      event.target.value ? Number(event.target.value) : undefined,
                    )
                  }
                  className="w-full rounded-[4px] border border-charcoal-200 bg-pure-white px-3 py-2 text-xs text-spruce-900 focus:outline-none focus:ring-1 focus:ring-spruce-600"
                >
                  <option value="">Choose a queue to manage</option>
                  {queues.map((queue) => (
                    <option key={queue.id} value={queue.id}>
                      {queue.name} ({queue.taskCount} tasks)
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              !queuesQuery.isLoading && (
                <div className="text-center py-6 border border-dashed border-charcoal-200 rounded-[5px] text-xs text-spruce-500">
                  No queues created yet. Create a queue above to organize tasks.
                </div>
              )
            )}

            {/* Queue Tasks & Adding Tasks */}
            {queueId !== undefined && (
              <div className="space-y-5 pt-2">
                {/* Current Tasks */}
                <div>
                  <h3 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-2">
                    Tasks in this Queue ({tasksQuery.data?.tasks?.length || 0})
                  </h3>
                  <div className="border border-charcoal-100 rounded-[5px] divide-y divide-charcoal-100 max-h-52 overflow-y-auto bg-pure-white">
                    {tasksQuery.data?.tasks?.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 text-xs hover:bg-charcoal-50/50"
                      >
                        <span className="font-medium text-spruce-900 truncate">{task.title}</span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => removeTask.mutate({ taskId: task.id })}
                          className="h-6 px-2 text-[11px] text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="size-3 mr-1" />
                          Remove
                        </Button>
                      </div>
                    ))}
                    {tasksQuery.data?.tasks?.length === 0 && (
                      <p className="p-4 text-center text-xs text-spruce-400">Queue is empty.</p>
                    )}
                  </div>
                </div>

                {/* Add from this page */}
                <div>
                  <h3 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-2">
                    Add Tasks to this Queue
                  </h3>
                  <div className="border border-charcoal-100 rounded-[5px] divide-y divide-charcoal-100 max-h-52 overflow-y-auto bg-pure-white">
                    {availableTasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 text-xs hover:bg-charcoal-50/50"
                      >
                        <span className="font-medium text-spruce-800 truncate">{task.title}</span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={queuedTaskIds.has(task.id) || addTask.isPending}
                          onClick={() => addTask.mutate({ taskId: task.id })}
                          className="h-6 px-2 text-[11px] rounded-[3px] border-charcoal-200"
                        >
                          {queuedTaskIds.has(task.id) ? "In Queue" : "+ Add"}
                        </Button>
                      </div>
                    ))}
                    {availableTasks.length === 0 && (
                      <p className="p-4 text-center text-xs text-spruce-400">No tasks on this page to add.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
