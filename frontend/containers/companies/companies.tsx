"use client";

import { CrmCsv } from "@/components/common/crm-csv";
import React, { useState } from "react";

import { useRouter } from "next/navigation";
import { Building2 } from "lucide-react";

import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { DataTable } from "@/components/common/data-table/data-table";
import { CompanyForm } from "@/components/forms/company-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ROW_ACTIONS, PAGINATION_DEFAULT } from "@/constants/data-table";
import { ROUTES } from "@/constants/routes";
import { useList } from "@/hooks/common/useList";
import { useCompanyArchiveApi } from "@/hooks/http-api/companies/useCompanyArchiveApi";
import { useCompaniesListApi } from "@/hooks/http-api/companies/useCompanyListApi";

import { columns } from "./columns";

const Companies = () => {
  const router = useRouter();
  const [pendingArchive, setPendingArchive] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const { mutate: archiveCompany, isPending: isArchiving } = useCompanyArchiveApi();
  const {
    data,
    listParams,
    isLoading,
    handleSearch,
    handlePaginationChange,
    handleRowActions,
    handleUpdateSuccess,
    editItemId,
  } = useList({
    initialParams: {
      skip: PAGINATION_DEFAULT.skip,
      take: PAGINATION_DEFAULT.take,
    },
    useListApi: useCompaniesListApi,
    onRowAction: (row, action) => {
      if (action === ROW_ACTIONS.VIEW) {
        router.push(ROUTES.COMPANY_DETAIL.url(row.id.toString()));
        return true;
      }
      if (action === ROW_ACTIONS.DELETE) {
        setPendingArchive({ id: row.id, name: row.name || `Company #${row.id}` });
        return true;
      }
    },
  });

  const confirmArchive = () => {
    if (!pendingArchive) return;
    archiveCompany(pendingArchive.id, {
      onSettled: () => setPendingArchive(null),
    });
  };

  return (
    <Container className="w-full h-full pb-8">
      <PageHeader
        icon={Building2}
        title="Accounts & Organizations"
        badge={isLoading && !data ? "…" : (data?.total ?? 0)}
        description="Directory of managed company records, account owners, and pipeline involvement."
        actions={
          <>
            <CrmCsv resource="companies" />
            <CompanyForm id={editItemId} onClose={handleUpdateSuccess} />
          </>
        }
      />

      <DataTable
        columns={columns}
        pagination={{
          skip: listParams.skip,
          take: listParams.take,
          total: data?.total || 0,
          onPaginationChange: handlePaginationChange,
        }}
        data={data?.companies || []}
        loading={isLoading}
        onAction={handleRowActions}
        search={{
          enabled: true,
          onSearch: handleSearch,
          placeholder: "Search by company name or domain…",
        }}
      />

      <Dialog
        open={!!pendingArchive}
        onOpenChange={(open) => {
          if (!open && !isArchiving) setPendingArchive(null);
        }}
      >
        <DialogContent className="sm:max-w-md bg-pure-white border-charcoal-200">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-spruce-950">
              Archive company?
            </DialogTitle>
            <DialogDescription className="text-xs text-spruce-600">
              {pendingArchive?.name} will be archived. You can restore it immediately from the Undo toast.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isArchiving}
              onClick={() => setPendingArchive(null)}
              className="h-9 px-4 text-xs border-charcoal-200 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isArchiving}
              onClick={confirmArchive}
              className="h-9 px-4 text-xs cursor-pointer"
            >
              {isArchiving ? "Archiving…" : "Archive Company"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default Companies;
