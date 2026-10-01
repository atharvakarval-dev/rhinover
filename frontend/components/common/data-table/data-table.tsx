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
  tableHeaderButtons: React.ReactNode;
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
      <div className="grid grid-cols-12">
        <div className="col-span-4">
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
        <div className="col-start-9 col-span-4 flex justify-end">
          {tableHeaderButtons}
        </div>
      </div>
    <div className="overflow-auto rounded-md border max-h-[calc(100vh-200px)]">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    <Text as="div" weight="medium">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </Text>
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
                    <Text as="div">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </Text>
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                {loading ? <Spinner variant="center"  /> : <Text>No results.</Text>}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
    <div className="flex items-center justify-end space-x-2">
        {pagination ? (
          <>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Text as="span">
                Page {(Math.floor(pagination.skip / pagination.take) + 1) || 0}
                of {(Math.ceil(pagination.total / pagination.take)) || 0}
              </Text>
              <Text as="span">
                ({pagination.total || 0} total items)
              </Text>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const newskip = Math.max(0, pagination.skip - pagination.take);
                pagination.onPaginationChange(newskip, pagination.take);
              }}
              disabled={pagination.skip === 0}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const newskip = pagination.skip + pagination.take;
                pagination.onPaginationChange(newskip, pagination.take);
              }}
              disabled={pagination.skip + pagination.take >= pagination.total}
            >
              Next
            </Button>
          </>
        ) : null}
      </div>
    </div>
  )
}
