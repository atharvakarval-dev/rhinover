import { ColumnDef } from "@tanstack/react-table";
import { Trash2, Pencil, MoreHorizontal } from "lucide-react";

import { DataTableColumnHeader } from "@/components/common/data-table/column-header";
import { Icon } from "@/components/common/icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROW_ACTIONS } from "@/constants/data-table";
import { UserDetailType } from "@/services/users/iusers-service";
import { formatDateAndTime } from "@/utils/date";

export const columns: ColumnDef<UserDetailType>[] = [
  {
    accessorKey: "firstName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => {
      return `${row.original.firstName} ${row.original.lastName}`;
    },
    enableSorting: false,
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => {
      return row.getValue("email");
    },
  },
  {
    accessorKey: "mobileNumber",
    header: "Phone Number",
    cell: ({ row }) => {
      return row.original.mobileNumber
        ? `${row.original.countryCode} ${row.original.mobileNumber}`
        : "-";
    },
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => {
      return row.original.role;
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      return row.original.isActive ? "Active" : "In Active";
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => {
      return formatDateAndTime(row.getValue("createdAt"));
    },
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
      const payment = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() =>
                table.options.meta?.onAction?.(row.original, ROW_ACTIONS.EDIT)
              }
            >
              <Icon icon={Pencil} />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                table.options.meta?.onAction?.(row.original, ROW_ACTIONS.DELETE)
              }
            >
              <Icon icon={Trash2} />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
