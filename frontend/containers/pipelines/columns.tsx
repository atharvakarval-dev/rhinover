import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

import { DataTableColumnHeader } from "@/components/common/data-table/column-header";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROW_ACTIONS } from "@/constants/data-table";
import { formatDateAndTime } from "@/utils/date";

export interface Pipeline {
  id: number;
  name: string;
  number_of_deals: number;
  total_deal_value: number;
  created_at: string;
  status: "Active" | "Inactive";
}

export const columns: ColumnDef<Pipeline>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => {
      return `${row.original.name} `;
    },
    enableSorting: false,
  },

  {
    accessorKey: "createdAt",
    header: "Created Date",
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
                table.options.meta?.onAction?.(row.original, ROW_ACTIONS.VIEW)
              }
            >
              Detail
            </DropdownMenuItem>
            {/* <DropdownMenuItem onClick={() => table.options.meta?.onAction(row.original, ROW_ACTIONS.DELETE) }>Delete</DropdownMenuItem> */}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
