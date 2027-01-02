"use client";

import { CrmCsv } from "@/components/common/crm-csv";
import React from "react";

import { useRouter } from "next/navigation";
import { Users } from "lucide-react";

import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { DataTable } from "@/components/common/data-table/data-table";
import { ContactForm } from "@/components/forms/contact-form";
import { ROW_ACTIONS, PAGINATION_DEFAULT } from "@/constants/data-table";
import { ROUTES } from "@/constants/routes";
import { useList } from "@/hooks/common/useList";
import { useContactArchiveApi } from "@/hooks/http-api/contacts/useContactArchiveApi";
import { useContactsListApi } from "@/hooks/http-api/contacts/useContactsListApi";

import { columns } from "./columns";

const Contacts = () => {
  const router = useRouter();
  const { mutate: archiveContact } = useContactArchiveApi();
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
    useListApi: useContactsListApi,
    onRowAction: (data, action) => {
      if (action === ROW_ACTIONS.VIEW) {
        router.push(ROUTES.CONTACT_DETAIL.url(data.id.toString()));
        return true;
      }
      if (action === ROW_ACTIONS.DELETE) {
        if (window.confirm("Archive this contact?")) archiveContact(data.id);
        return true;
      }
    },
  });

  return (
    <Container className="w-full h-full pb-8">
      <PageHeader
        icon={Users}
        title="Client & Partner Contacts"
        badge={isLoading && !data ? "…" : (data?.total ?? 0)}
        description="People intelligence, communication history, and nurture touchpoints across your network."
        actions={<><CrmCsv resource="contacts" /><ContactForm id={editItemId} onClose={handleUpdateSuccess} /></>}
      />

      <DataTable
        columns={columns}
        pagination={{
          skip: listParams.skip,
          take: listParams.take,
          total: data?.total || 0,
          onPaginationChange: handlePaginationChange,
        }}
        data={data?.contacts || []}
        loading={isLoading}
        onAction={handleRowActions}
        search={{
          enabled: true,
          onSearch: handleSearch,
          placeholder: "Search contacts by name, email, phone…",
        }}
      />
    </Container>
  );
};

export default Contacts;
