"use client"

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { Text } from "@/components/common/text";
import { TextInputSearch } from "@/components/common/text-input-search";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ROW_ACTIONS } from "@/constants/data-table";

interface SearchProps {
  value?: string;
  onSearch: (value: string) => void;
  enabled: boolean;
  placeholder?: string;
}

interface PaginationProps {
  take: number;
  total: number;
  skip: number;
  onPaginationChange: (skip: number, take: number) => void;
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[],
  search?: SearchProps,
  pagination: PaginationProps,
  loading?: boolean;
  tableHeaderButtons?: React.ReactNode;
  onAction?: (row: TData, action: ROW_ACTIONS) => void;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  search,
  pagination,
  loading,
  tableHeaderButtons = null,
  onAction,
}: DataTableProps<TData, TValue>) {
  "use no memo";

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    ...(pagination ? {
      manualPagination: true,
      pageCount: Math.ceil(pagination.total / pagination.take),
    } : {
      getPaginationRowModel: getPaginationRowModel(),
    }),
    meta: {
      onAction
    }
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="w-full sm:max-w-sm">
          {search?.enabled && (
            <TextInputSearch
              placeholder={search.placeholder}
              value={search.value}
              onChange={(event) =>
                search.onSearch(event.target.value)
              }
              onClear={() => search.onSearch('')}
            />
          )}
        </div>
        {tableHeaderButtons && (
          <div className="flex items-center gap-2 justify-end">
            {tableHeaderButtons}
          </div>
        )}
      </div>

      <div className="overflow-auto rounded-[2px] border border-charcoal-100 bg-pure-white max-h-[calc(100vh-230px)] shadow-none">
        <Table className="border-0">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-32 text-center">
                  {loading ? (
                    <Spinner variant="center" />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-spruce-mist">
                      <span className="text-sm font-[475]">No matching records found.</span>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-1 text-xs text-spruce-mist font-[475]">
        {pagination ? (
          loading && data.length === 0 ? (
            <div className="flex items-center gap-2 text-spruce-mist">
              <span>Loading records…</span>
            </div>
          ) : (
          <>
            <div className="flex items-center gap-2">
              <span>
                Page <span className="font-medium text-spruce-900">{pagination.total ? Math.floor(pagination.skip / pagination.take) + 1 : 0}</span> of <span className="font-medium text-spruce-900">{(Math.ceil(pagination.total / pagination.take)) || 0}</span>
              </span>
              <span>
                • ({pagination.total || 0} total records)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const newskip = Math.max(0, pagination.skip - pagination.take);
                  pagination.onPaginationChange(newskip, pagination.take);
                }}
                disabled={pagination.skip === 0}
                className="h-8 px-4 text-xs font-[475]"
              >
                &larr; Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const newskip = pagination.skip + pagination.take;
                  pagination.onPaginationChange(newskip, pagination.take);
                }}
                disabled={pagination.skip + pagination.take >= pagination.total}
                className="h-8 px-4 text-xs font-[475]"
              >
                Next &rarr;
              </Button>
            </div>
          </>
          )
        ) : null}
      </div>
    </div>
  )
}
