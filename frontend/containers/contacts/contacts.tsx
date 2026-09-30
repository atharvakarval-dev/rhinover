'use client';

import React from 'react';
import { DataTable } from '@/components/common/data-table/data-table';
import { columns } from './columns';
import { Container } from '@/components/common/container';
import { ContactForm } from '@/components/forms/contact-form';
import { useList } from '@/hooks/common/useList';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { ROW_ACTIONS } from '@/constants/data-table';
import { useContactsListApi } from '@/hooks/http-api/contacts/useContactsListApi';
import { PAGINATION_DEFAULT } from '@/constants/data-table';

const Contacts = () => {
    const router = useRouter();
    const { data, listParams, isLoading, handleSearch, handlePaginationChange, handleRowActions, handleUpdateSuccess, editItemId } = useList({
        initialParams: { skip: PAGINATION_DEFAULT.skip, take: PAGINATION_DEFAULT.take }, 
        useListApi: useContactsListApi,
        onRowAction: (data, action) => {
            if (action === ROW_ACTIONS.VIEW) {
                router.push(ROUTES.CONTACT_DETAIL.url(data.id.toString()));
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
