import { ColumnDef } from "@tanstack/react-table";
import { Pencil, MoreHorizontal, Eye, Trash2 } from "lucide-react";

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
import { ContactDetailType } from "@/services/contacts/icontacts-service";
import { formatDateAndTime } from "@/utils/date";

export const columns: ColumnDef<ContactDetailType>[] = [
  {
    accessorKey: "name",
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
    accessorKey: "contactNumber",
    header: "Contact Number",
    cell: ({ row }) => {
      return row.getValue("contactNumber");
    },
  },
  {
    accessorKey: "company",
    header: "Company",
    cell: ({ row }) => {
      return row.getValue("company") || "-";
    },
  },
  {
    accessorKey: "jobTitle",
    header: "Job Title",
    cell: ({ row }) => {
      return row.getValue("jobTitle") || "-";
    },
  },
  {
    accessorKey: "owner",
    header: "Owner",
    cell: ({ row }) => {
      const owner = row.getValue("owner") as
        { firstName: string; lastName: string } | undefined;
      return owner ? `${owner.firstName} ${owner.lastName}` : "-";
    },
  },
  {
    accessorKey: "originalSource",
    header: "Original Source",
    cell: ({ row }) => {
      return row.getValue("originalSource") || "-";
    },
  },
  {
    accessorKey: "marketingTouchCount",
    header: "Marketing Touches",
    cell: ({ row }) => {
      return row.getValue("marketingTouchCount") || "0";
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
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() =>
                table.options.meta?.onAction?.(row.original, ROW_ACTIONS.VIEW)
              }
            >
              <Icon icon={Eye} />
              View
            </DropdownMenuItem>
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
              Archive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
