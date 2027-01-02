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
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] text-xs font-semibold bg-spruce-900/5 text-spruce-800 border border-charcoal-100">
          {row.original.roleName ?? row.original.role}
        </span>
      );
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      const active = row.original.isActive;
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-xs font-medium ${
            active
              ? "bg-verdant-100/80 text-verdant-800 border border-verdant-300"
              : "bg-charcoal-mist text-spruce-700 border border-charcoal-200"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              active ? "bg-verdant-500" : "bg-charcoal-400"
            }`}
          />
          {active ? "Active" : "Inactive"}
        </span>
      );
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
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0 rounded-full hover:bg-spruce-100">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-[2px] border-charcoal-100">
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
