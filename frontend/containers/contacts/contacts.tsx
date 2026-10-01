'use client';

import React from 'react';

import { useRouter } from 'next/navigation';

import { Container } from '@/components/common/container';
import { DataTable } from '@/components/common/data-table/data-table';
import { ContactForm } from '@/components/forms/contact-form';
import { ROW_ACTIONS , PAGINATION_DEFAULT } from '@/constants/data-table';
import { ROUTES } from '@/constants/routes';
import { useList } from '@/hooks/common/useList';
import { useContactsListApi } from '@/hooks/http-api/contacts/useContactsListApi';
import { useContactArchiveApi } from '@/hooks/http-api/contacts/useContactArchiveApi';

import { columns } from './columns';

const Contacts = () => {
    const router = useRouter();
    const { mutate: archiveContact } = useContactArchiveApi();
    const { data, listParams, isLoading, handleSearch, handlePaginationChange, handleRowActions, handleUpdateSuccess, editItemId } = useList({
        initialParams: { skip: PAGINATION_DEFAULT.skip, take: PAGINATION_DEFAULT.take },
        useListApi: useContactsListApi,
        onRowAction: (data, action) => {
            if (action === ROW_ACTIONS.VIEW) {
                router.push(ROUTES.CONTACT_DETAIL.url(data.id.toString()));
                return true;
            }
            if (action === ROW_ACTIONS.DELETE) {
                archiveContact(data.id);
                return true;
            }
        }
    });

    return (
        <Container className="w-full h-full">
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
                    placeholder: 'Search contact by name, email, phone number',
                }}
                tableHeaderButtons={
                    <div className="flex">
                        <ContactForm id={editItemId} onClose={handleUpdateSuccess} />
                    </div>
                }
            />
        </Container>
    );
}

export default Contacts;
