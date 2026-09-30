import { ColumnDef } from "@tanstack/react-table"
import { Trash2, Pencil, MoreHorizontal } from "lucide-react"
import Link from "next/link"

import { DataTableColumnHeader } from "@/components/common/data-table/column-header"
import { Icon } from "@/components/common/icon"
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ROW_ACTIONS } from "@/constants/data-table"
import { ROUTES } from "@/constants/routes"
import { DATE_TIME_FORMAT } from "@/constants/utils"
import { TaskDetailType } from "@/services/tasks/itasks-service"
import { formatDateAndTime } from "@/utils/date"
import { AssociationRecord } from "@/components/common/association-record/association-record"

interface AssociatedTo {
  link: string | null;
  linkText: string | null;
  label: string | null;
  text:  string | null;
}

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
  // {
  //   id: "actions",
  //   cell: ({ row, table }) => {
  //     return (
  //       <DropdownMenu>
  //         <DropdownMenuTrigger asChild>
  //           <Button variant="ghost" className="h-8 w-8 p-0">
  //             <span className="sr-only">Open menu</span>
  //             <MoreHorizontal className="h-4 w-4" />
  //           </Button>
  //         </DropdownMenuTrigger>
  //         <DropdownMenuContent align="end" >
  //           <DropdownMenuItem
  //             onClick={() => table.options.meta?.onAction(row.original, ROW_ACTIONS.EDIT) }
  //           >
  //             <Icon icon={Pencil}  />Edit
  //           </DropdownMenuItem>
  //           <DropdownMenuItem
  //             onClick={() => table.options.meta?.onAction(row.original, ROW_ACTIONS.DELETE) }
  //           >
  //             <Icon icon={Trash2} />Delete
  //           </DropdownMenuItem>
  //         </DropdownMenuContent>
  //       </DropdownMenu>
  //     )
  //   },
  // },

]
