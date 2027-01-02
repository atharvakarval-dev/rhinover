import { ColumnDef } from "@tanstack/react-table"

import { AssociationRecord } from "@/components/common/association-record/association-record"
import { DataTableColumnHeader } from "@/components/common/data-table/column-header"
import { Button } from "@/components/ui/button"
import { ROW_ACTIONS } from "@/constants/data-table"
import { TaskStatus } from "@/constants/tasks"
import { useTaskUpdateApi } from "@/hooks/http-api/tasks/useTaskUpdateApi"
import { toast } from "sonner"
import { DATE_TIME_FORMAT } from "@/constants/utils"
import { TaskDetailType } from "@/services/tasks/itasks-service"
import { formatDateAndTime } from "@/utils/date"

export const columns: ColumnDef<TaskDetailType>[] = [
  {
    accessorKey: "title",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Title" />
    ),
    cell: ({ row }) => {
      return row.getValue("title");
    },
    enableSorting: false,
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
      return row.getValue("type");
    },
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => {
      const priority = row.getValue("priority") as string;
      const colorMap: Record<string, string> = {
        'Low': 'text-success',
        'Medium': 'text-warning/90',
        'High': 'text-destructive/90',
      };
      return (
        <span className={colorMap[priority] || ''}>
          {priority}
        </span>
      );
    },
  },
  {
    accessorKey: "associations",
    header: "Associated To",
    cell: ({ row }) => {
      return <AssociationRecord associations={row.original.associations} />
    },
  },
  {
    accessorKey: "dueOn",
    header: "Due On",
    cell: ({ row }) => {
      return formatDateAndTime(row.getValue("dueOn"), DATE_TIME_FORMAT.dateTime12h);
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      return row.original.status;
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => {
      return formatDateAndTime(row.getValue("createdAt"), DATE_TIME_FORMAT.dateTime12h);
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row, table }) => (
      <TaskRowActions task={row.original} onEdit={() => table.options.meta?.onAction?.(row.original, ROW_ACTIONS.EDIT)} />
    ),
  },
]

function TaskRowActions({ task, onEdit }: { task: TaskDetailType; onEdit: () => void }) {
  const update = useTaskUpdateApi(() => toast.success("Task completed"));
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" onClick={onEdit}>Edit</Button>
      {task.status !== TaskStatus.COMPLETED && (
        <Button size="sm" variant="outline" disabled={update.isPending}
          onClick={() => update.mutate({ id: task.id, status: TaskStatus.COMPLETED }, { onError: () => toast.error("Could not complete task") })}>
          Mark complete
        </Button>
      )}
    </div>
  );
}
